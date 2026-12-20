"""Fetch current Arctic Spas water-care references from fixed official URLs."""

from __future__ import annotations

import asyncio
import logging
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession

_LOGGER = logging.getLogger(__name__)

_REQUEST_TIMEOUT_SECONDS = 12
_MAX_RESPONSE_BYTES = 2_000_000
_MAX_MANUAL_CHARS = 8_000
_MAX_WATER_CARE_PAGE_CHARS = 4_000
_MANUAL_URL = "https://ownersmanual.arcticspas.com/"
_WATER_CARE_URL = "https://www.arcticspas.com/salt-water-hot-tubs/"
_MANUAL_PAGE_NUMBERS = (
    *range(20, 27),
    *range(79, 87),
    91,
    94,
    *range(101, 108),
    *range(110, 116),
)
_BLOCK_TAGS = {
    "article",
    "br",
    "div",
    "h1",
    "h2",
    "h3",
    "h4",
    "li",
    "p",
    "section",
    "tr",
}
_MANUAL_SKIP_TAGS = {"details", "nav", "noscript", "script", "style", "svg"}
_PAGE_SKIP_TAGS = {
    "footer",
    "form",
    "header",
    "nav",
    "noscript",
    "script",
    "style",
    "svg",
}


@dataclass(frozen=True)
class _Source:
    title: str
    url: str
    manual_pages: tuple[int, ...] = ()


@dataclass(frozen=True)
class OnlineReference:
    title: str
    url: str
    content: str


@dataclass(frozen=True)
class OnlineGuidance:
    references: tuple[OnlineReference, ...]
    unavailable: tuple[str, ...]
    fetched_at: datetime

    def prompt_context(self) -> str:
        sections = [
            "Official online reference excerpts, retrieved "
            f"{self.fetched_at.isoformat(timespec='seconds')}."
        ]
        sections.extend(
            f"{reference.title}\nSource: {reference.url}\n"
            f"{reference.content}"
            for reference in self.references
        )
        if self.unavailable:
            sections.append(
                "Some official references could not be retrieved: "
                + "; ".join(self.unavailable)
                + ". Do not claim to have consulted them."
            )
        return "\n\n".join(sections)

    def markdown_references(self) -> str:
        lines = [
            f"- [{reference.title}]({reference.url})"
            for reference in self.references
        ]
        if self.unavailable:
            lines.append(
                "**Unavailable online references:** "
                + "; ".join(self.unavailable)
                + "."
            )
        return (
            "### Official online references\n\n"
            + "\n".join(lines)
            + f"\n\nRetrieved {self.fetched_at.strftime('%Y-%m-%d %H:%M UTC')}."
        )


_SOURCES = (
    _Source(
        "Arctic Spas International Owner's Manual (water care and system guidance)",
        _MANUAL_URL,
        _MANUAL_PAGE_NUMBERS,
    ),
    _Source("Arctic Spas salt-water care guidance", _WATER_CARE_URL),
)


class _ManualPageParser(HTMLParser):
    def __init__(self, wanted_pages: set[int]) -> None:
        super().__init__()
        self._wanted_pages = wanted_pages
        self._current_page: int | None = None
        self._skip_depth = 0
        self._parts: list[str] = []
        self.pages: dict[int, str] = {}

    def handle_starttag(
        self, tag: str, attrs: list[tuple[str, str | None]]
    ) -> None:
        if tag == "article":
            page_id = dict(attrs).get("id", "") or ""
            match = re.fullmatch(r"page-(\d+)", page_id)
            if match and int(match.group(1)) in self._wanted_pages:
                self._current_page = int(match.group(1))
                self._parts = []
            return
        if self._current_page is None:
            return
        if tag in _MANUAL_SKIP_TAGS:
            self._skip_depth += 1
        elif self._skip_depth == 0 and tag in _BLOCK_TAGS:
            self._parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag == "article" and self._current_page is not None:
            text = _normalize_text("".join(self._parts))
            if text:
                self.pages[self._current_page] = text
            self._current_page = None
            self._parts = []
            self._skip_depth = 0
            return
        if self._current_page is None:
            return
        if tag in _MANUAL_SKIP_TAGS and self._skip_depth:
            self._skip_depth -= 1
        elif self._skip_depth == 0 and tag in _BLOCK_TAGS:
            self._parts.append("\n")

    def handle_data(self, data: str) -> None:
        if self._current_page is not None and self._skip_depth == 0:
            self._parts.append(data)


class _VisibleTextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._skip_depth = 0
        self.parts: list[str] = []

    def handle_starttag(
        self, tag: str, _attrs: list[tuple[str, str | None]]
    ) -> None:
        if tag in _PAGE_SKIP_TAGS:
            self._skip_depth += 1
        elif self._skip_depth == 0 and tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in _PAGE_SKIP_TAGS and self._skip_depth:
            self._skip_depth -= 1
        elif self._skip_depth == 0 and tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0:
            self.parts.append(data)


def _normalize_text(value: str) -> str:
    return "\n".join(
        re.sub(r"\s+", " ", line).strip()
        for line in value.splitlines()
        if line.strip()
    )


def _extract_manual_text(html: str, page_numbers: tuple[int, ...]) -> str:
    parser = _ManualPageParser(set(page_numbers))
    parser.feed(html)
    sections = [
        f"Manual page {page}: {parser.pages[page]} "
        f"[Source: {_MANUAL_URL}#page-{page}]"
        for page in page_numbers
        if page in parser.pages
    ]
    return "\n\n".join(sections)[:_MAX_MANUAL_CHARS]


def _extract_page_text(html: str) -> str:
    parser = _VisibleTextParser()
    parser.feed(html)
    return _normalize_text("".join(parser.parts))[:_MAX_WATER_CARE_PAGE_CHARS]


class _ReferenceFetchError(Exception):
    """Expected failure while retrieving or extracting a fixed reference."""


async def _read_source(session: Any, source: _Source) -> str:
    async with session.get(source.url, allow_redirects=False) as response:
        if response.status != 200:
            raise _ReferenceFetchError(f"HTTP {response.status}")
        content_type = response.headers.get("Content-Type", "").lower()
        if "text/html" not in content_type:
            raise _ReferenceFetchError("response was not HTML")
        chunks = []
        total_bytes = 0
        async for chunk in response.content.iter_chunked(16_384):
            total_bytes += len(chunk)
            if total_bytes > _MAX_RESPONSE_BYTES:
                raise _ReferenceFetchError("response exceeded the size limit")
            chunks.append(chunk)
        body = b"".join(chunks)
    html = body.decode("utf-8", errors="replace")
    if source.manual_pages:
        content = _extract_manual_text(html, source.manual_pages)
    else:
        content = _extract_page_text(html)
    if not content:
        raise _ReferenceFetchError("no relevant text could be extracted")
    return content


async def _fetch_source(session: Any, source: _Source) -> tuple[
    OnlineReference | None, str | None
]:
    import aiohttp

    try:
        content = await asyncio.wait_for(
            _read_source(session, source), timeout=_REQUEST_TIMEOUT_SECONDS
        )
    except asyncio.TimeoutError:
        _LOGGER.warning("Timed out retrieving official online source %s", source.url)
        return None, f"{source.title} (request timed out)"
    except aiohttp.ClientError as err:
        _LOGGER.warning(
            "Unable to retrieve official online source %s: %s",
            source.url,
            type(err).__name__,
        )
        return None, f"{source.title} (network request failed)"
    except _ReferenceFetchError as err:
        _LOGGER.warning(
            "Unable to use official online source %s: %s", source.url, err
        )
        return None, f"{source.title} ({err})"
    return OnlineReference(source.title, source.url, content), None


async def async_fetch_online_guidance(hass: HomeAssistant) -> OnlineGuidance:
    """Fetch current reference text from the fixed official Arctic Spas URLs."""
    session = async_get_clientsession(hass)
    results = await asyncio.gather(
        *(_fetch_source(session, source) for source in _SOURCES)
    )
    references = tuple(reference for reference, _ in results if reference)
    unavailable = tuple(failure for _, failure in results if failure)
    if not references:
        raise HomeAssistantError(
            "Unable to retrieve official Arctic Spas online guidance. "
            "Check Home Assistant's internet connection and try again."
        )
    return OnlineGuidance(
        references=references,
        unavailable=unavailable,
        fetched_at=datetime.now(timezone.utc),
    )
