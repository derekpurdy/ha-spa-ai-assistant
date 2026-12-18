# Copilot instructions

## Scope

This repository is an independent custom Home Assistant integration named
`spa_ai_assistant`. Its sidebar panel displays configured pH and ORP sensor
states, optional water temperature and temperature setpoint in the selected
Celsius or Fahrenheit display unit, and additional sensor states. It calls a
selected AI Task entity with an optional user question and optional manually
entered test readings.
Product-specific guidance is limited to Arctic Spas, and the project is not
affiliated with the company.

## Implementation rules

- Read [AGENTS.md](../AGENTS.md) before changing integration behavior.
- Preserve the interactive assistant workflow: current configured sensor values,
  the user's optional question, and optional manual results such as alkalinity,
  salt ppm, or combined chlorine. If no question is supplied, request an
  assessment based on current available information.
- Keep optional water temperature and temperature setpoint selectors in sync
  across config flow, panel readings, and AI request context. Convert
  recognized source temperature units for panel display only; preserve
  original sensor values and units in AI request context.
- Follow current Home Assistant integration and custom-panel APIs. Prefer
  Home Assistant services and selectors over custom API calls.
- Keep setup, options, translations, service metadata, panel configuration,
  and README examples in sync.
- Keep the optional question and manually entered readings in both the panel
  and service contract; include optional configured sensor readings with the
  AI request.
- Persist the latest 20 exchanges in private Home Assistant storage and send
  recent exchanges as future request context. Preserve the shared-spa scope and
  the clear-memory action.
- Treat saved readings as historical, not current. Document that conversation
  context is sent to the selected AI Task provider.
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
  nodes and `textContent`, validate link protocols, and never insert provider
  output as HTML.
- Use clear loading and error states and preserve the user's configuration
  when changing options.

## Validation

- Run Python syntax checks and `git diff --check`.
- Run `node --check` for the panel when Node.js is available.
- Add focused tests for new behavior when a Home Assistant test environment is
  present.
- Update `README.md` for user-visible changes.
- Have the selected AI Task entity end water-care advice with a brief, friendly
  wish that the user enjoys their spa time, after the practical guidance.
- Do not add spa-related sign-offs to developer or maintenance replies.
