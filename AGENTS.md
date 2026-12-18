# Project guidance

## Purpose and structure

This repository contains the `spa_ai_assistant` custom Home Assistant
integration. It uses an existing AI Task entity to provide water-care guidance
for Arctic Spas products from user-selected spa sensor states, an optional user
question, and manually entered water-test readings. The project is independent
and is not affiliated with Arctic Spas.

- `custom_components/spa_ai_assistant/manifest.json` defines the
  integration and its Home Assistant dependencies.
- `config_flow.py` collects and edits the AI Task, pH, ORP, optional water
  temperature and setpoint, temperature display unit, and additional sensor
  entity IDs.
- `__init__.py` registers the response-capable service and sidebar panel.
- `www/panel.js` implements the custom sidebar panel.
- `translations/en.json` contains user-facing setup and service strings.
- Keep this guidance aligned with `README.md` and `.copilot/instructions.md`.

## Home Assistant behavior

- Product direction: the sidebar is an interactive water-care assistant. Each
  request includes current configured sensor values and optionally the user's
  question. If no question is supplied, assess the available current readings
  and explain what can and cannot be concluded.
  Users can enter missing test results such as alkalinity, salt ppm, or
  combined chlorine when no sensor provides them.
- Use the configured AI Task entity only for `ai_task.generate_data`; do not
  create a new AI provider or bypass Home Assistant's AI Task service.
- Read current sensor states whenever advice is requested. Do not cache sensor
  values or fetch them through an Arctic Spa-specific API.
- Include the user's question when provided and any manually entered
  water-test results in the AI Task request. When no question is provided,
  request an assessment based on available information. Clearly distinguish
  user-entered values from sensor readings.
- Include selected water temperature and temperature setpoint sensor readings
  with the other configured readings.
- Display selected temperatures in the configured Celsius or Fahrenheit unit.
  Convert only recognized source units for the panel; keep original sensor
  values and units in AI request context.
- Persist the latest 20 completed exchanges in private Home Assistant storage
  and include recent history as context on later requests. Keep the memory
  shared for this configured spa and provide a clear-memory control.
- Treat past readings as historical context, not as current sensor values.
- Surface unavailable, unknown, malformed, and non-finite sensor values as
  errors. Never substitute zero or a previous reading.
- Treat unavailable optional sensor values as unavailable and identify them in
  the request; never substitute a stale value.
- The integration is read-only. Do not add spa controls, chemical dosing, or
  unattended treatment behavior.
- Limit product-specific advice to Arctic Spas products. Do not recommend or
  provide instructions for other brands; politely decline unrelated requests.
- Keep all water sensor selectors limited to `sensor` entities and the AI
  selector limited to AI Task entities that support data generation.
- Keep the options flow synchronized with the panel configuration and service.
- Keep user-facing text in `translations/en.json` and service metadata in
  `services.yaml`.
- Let users know that sensor readings, manual test results, questions, and
  previous responses are stored locally and sent as context to the selected AI
  provider on later requests.

## Frontend behavior

- Use the Home Assistant custom-panel registration and static-path APIs.
- Render supported Markdown in AI responses with DOM nodes and `textContent`;
  validate link protocols and never insert provider output as HTML.
- Keep the panel keyboard-accessible, responsive, and styled with Home
  Assistant theme variables.
- Show loading and error states. Do not display success when the AI service
  fails or returns an empty result.
- Include accessible inputs for the optional question and manual readings.
- Remove the registered panel when the config entry unloads.

## Validation

- Check Python syntax with
  `python3 -m compileall custom_components/spa_ai_assistant`.
- Check the panel syntax with `node --check
  custom_components/spa_ai_assistant/www/panel.js` when Node.js is
  available.
- Validate JSON files and run `git diff --check`.
- When a Home Assistant test environment is available, cover config flow,
  entity selection, service response/error behavior, and panel registration.

## Response style

- Ask the selected AI Task entity to end water-care advice with a brief,
  friendly wish that the user enjoys their spa time, after the practical
  guidance.
- Do not add spa-related sign-offs to developer or maintenance replies.

## References

- [Home Assistant integration file structure](https://contributors.home-assistant.io/core/integrations/file-structure/)
- [Home Assistant config flows](https://contributors.home-assistant.io/core/integrations/config-flow/)
- [Home Assistant AI Task entities](https://contributors.home-assistant.io/core/entities/ai-task/)
- [Home Assistant custom panels](https://contributors.home-assistant.io/frontend/custom-ui/panel/)
