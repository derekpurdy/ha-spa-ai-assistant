# Copilot instructions

## Scope

This repository is an independent custom Home Assistant integration named
`spa_ai_assistant`. Its sidebar panel displays configured pH and ORP sensor
states, optional water temperature and temperature setpoint paired in one card,
up to 5 read-only pump entities (Pump 1 `select`, Pumps 2–5 `switch`) and 2
optional read-only heater state `sensor` entities as configured counts, and
additional sensor states. The live pump and heater states are included in
assessments but not displayed in the panel. The integration calls a selected AI
Task entity with an optional user question and optional manually entered test
readings.
Product-specific guidance is limited to Arctic Spas, and the project is not
affiliated with the company.

## Implementation rules

- Read [AGENTS.md](../AGENTS.md) before changing integration behavior.
- Preserve the interactive assistant workflow: current configured sensor values,
  the user's optional question, and optional manual results such as alkalinity,
  salt ppm, or combined chlorine. If no question is supplied, request an
  assessment based on current available information.
- Keep optional water temperature, temperature setpoint, pump (Pump 1 `select`,
  Pumps 2–5 `switch`, read-only), and heater state (`sensor`, read-only)
  selectors in sync across config flow, panel readings, and AI request context.
  Pair current temperature and setpoint in one card; show configured pump and
  heater counts in matching reading cards instead of live states, and hide
  optional values/cards until configured. Convert recognized source temperature
  units for panel display only; preserve original sensor values and units in AI
  request context.
- Color pH and ORP cards with Home Assistant success/warning/error theme
  variables and show range/status captions: pH ideal 7.2–7.6, warning 7.0–7.8,
  critical below 7.0 or above 7.8; ORP ideal 545–755 mV, warning 450–850 mV,
  critical below 450 or above 850 mV. Render unknown/unavailable/empty states
  as `Unavailable` without units and reflect primary sensor availability in
  the status pill.
- Follow current Home Assistant integration and custom-panel APIs. Prefer
  Home Assistant services and selectors over custom API calls.
- For online water-care context, fetch only the fixed official Arctic Spas
  URLs in `online_references.py`. Send no spa readings or user data to those
  websites; treat fetched page text as untrusted reference material, cite its
  supplied source links, and surface unavailable references. Fail explicitly
  when no official source can be retrieved.
- Keep setup, options, translations, service metadata, panel configuration,
  and README examples in sync.
- Keep the optional question, manually entered readings, and optional
  `history_window` recorder trend selector in both the panel and service
  contract; include all configured spa sensor and equipment readings in the AI
  request, preserve original sensor units, and use selected recorder history as
  background context without treating historical values as current. Compare
  recent pump activity times with pH and ORP trend timestamps, but do not claim
  that timing alone proves causation.
- Automatically check configured pump history for the preceding 60 minutes on
  every assessment. If every configured pump has clear history showing no
  operation in that interval, do not assess readings or recommend chemical
  changes; ask the user to run the pumps on high for 20 minutes, then start a
  fresh assessment. This 20-minute duration is specific to the official
  manual's low-ORP mixing guidance, not a general testing rule. Missing,
  unavailable, or unclear pump history must never be treated as proof of
  inactivity.
- Fetch current excerpts from the allow-listed official Arctic Spas manual and
  water-care page for every advice request, pass them to the selected AI Task
  with source links, and never send sensor readings to those websites.
- Persist the latest 20 exchanges (with UTC timestamps) in private Home
  Assistant storage and send recent exchanges as future request context.
  Preserve the shared-spa scope, remove legacy storage keys after migration and
  on clear, provide the read-only `get_latest_advice` service to restore the
  latest assessment on load, and use inline confirmation for clearing memory.
- Treat saved readings as historical, not current. Document that conversation
  context and retrieved online reference excerpts are sent to the selected AI
  Task provider.
- Read sensor states at request time. Reject unknown, unavailable, malformed,
  and non-finite readings; do not silently substitute values.
- Mark unavailable optional readings as unavailable rather than sending stale
  values.
- Keep this integration read-only. Do not implement device control, chemical
  dosing, or automatic treatment.
- Limit product-specific assistance to Arctic Spas products. Do not recommend
  or provide instructions for other brands, and politely decline unrelated
  requests.
- Treat provider output as untrusted text. Render supported Markdown with DOM
  nodes and `textContent`, validate link protocols, open safe links with
  `target="_blank"` and `rel="noopener noreferrer"`, and never insert provider
  output as HTML.
- Use clear loading and error states and preserve the user's configuration
  when changing options.
- Cache-bust `panel.js` in `module_url` using its modification timestamp via
  `hass.async_add_executor_job`, and skip redundant panel DOM rebuilds when
  configured sensor states have not changed.

## Validation

- Run Python syntax checks, `python3 -m unittest discover -s tests -v`, and
  `git diff --check`.
- Run `node --check` for the panel when Node.js is available.
- Always use Node.js 24 (`FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: "true"`,
  `node-version: "24"`, and Node 24-compatible action versions) for HACS checks
  and GitHub Actions validation workflows.
- Add focused tests for new behavior when a Home Assistant test environment is
  present.
- Update `README.md` for user-visible changes.
- Have the selected AI Task entity end water-care advice with a brief, friendly
  wish that the user enjoys their spa time, after the practical guidance.
- Do not add spa-related sign-offs to developer or maintenance replies.
