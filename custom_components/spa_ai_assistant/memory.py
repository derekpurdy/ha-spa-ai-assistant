"""Persistent local memory for Spa AI Assistant."""

import asyncio
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store

from .const import (
    LEGACY_MEMORY_STORAGE_KEYS,
    MAX_MEMORY_EXCHANGES,
    MEMORY_STORAGE_KEY,
)

_EXCHANGE_FIELDS = (
    "question",
    "sensor_readings",
    "additional_readings",
    "advice",
)


class SpaConversationMemory:
    """Store recent spa conversations in Home Assistant local storage."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize local storage."""
        self._store: Store[dict[str, Any]] = Store(
            hass,
            1,
            MEMORY_STORAGE_KEY,
            private=True,
            atomic_writes=True,
        )
        self._legacy_stores = [
            Store(
                hass,
                1,
                storage_key,
                private=True,
                atomic_writes=True,
            )
            for storage_key in LEGACY_MEMORY_STORAGE_KEYS
        ]
        self._exchanges: list[dict[str, str]] = []
        self._lock = asyncio.Lock()
        self.request_lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Load and validate saved exchanges."""
        stored = await self._store.async_load()
        migrating = False
        if stored is None:
            for legacy_store in self._legacy_stores:
                stored = await legacy_store.async_load()
                if stored is not None:
                    migrating = True
                    break
        if stored is None:
            return
        if not isinstance(stored, dict):
            raise HomeAssistantError("Saved spa memory has an invalid format.")

        exchanges = stored.get("exchanges", [])
        if not isinstance(exchanges, list) or any(
            not isinstance(exchange, dict)
            or any(
                not isinstance(exchange.get(field), str)
                for field in _EXCHANGE_FIELDS
            )
            for exchange in exchanges
        ):
            raise HomeAssistantError("Saved spa memory has an invalid format.")

        self._exchanges = [
            {field: exchange[field] for field in _EXCHANGE_FIELDS}
            for exchange in exchanges[-MAX_MEMORY_EXCHANGES:]
        ]
        if migrating:
            await self._store.async_save({"exchanges": self._exchanges})

    async def async_get_exchanges(self) -> list[dict[str, str]]:
        """Return a copy of the stored exchanges."""
        async with self._lock:
            return [exchange.copy() for exchange in self._exchanges]

    async def async_add_exchange(
        self,
        *,
        question: str,
        sensor_readings: str,
        additional_readings: str,
        advice: str,
    ) -> None:
        """Persist a completed exchange and keep the latest 20."""
        exchange = {
            "question": question,
            "sensor_readings": sensor_readings,
            "additional_readings": additional_readings,
            "advice": advice,
        }
        async with self._lock:
            exchanges = [*self._exchanges, exchange][-MAX_MEMORY_EXCHANGES:]
            await self._store.async_save({"exchanges": exchanges})
            self._exchanges = exchanges

    async def async_clear(self) -> None:
        """Remove saved exchanges from local storage."""
        async with self._lock:
            await self._store.async_remove()
            self._exchanges.clear()
