# Claude Code guidance

Follow [AGENTS.md](./AGENTS.md) for the project architecture, Home Assistant
behavior, frontend requirements, and validation commands.

Before changing the integration, inspect the related config flow, service,
panel, translations, and README together. Keep the configured AI Task and
sensor entity IDs consistent across all of them. Preserve configured optional
water temperature and setpoint sensors, the Celsius/Fahrenheit display
preference, other water sensors, up to 5 optional read-only pump entities
(Pump 1 `select`, Pumps 2–5 `switch`), and up to 2 optional read-only heater state `sensor` entities.
Preserve an optional user question and
manually entered readings in the AI request contract. Convert recognized
temperature units only in the panel; keep original sensor values and units in
AI context. If no question is provided, request an assessment based on the
current available information.

Keep conversation memory in private Home Assistant storage, retain only the
latest 20 exchanges, and preserve the clear-memory control. Explain that prior
conversation context is sent to the configured AI Task provider on later
requests.

Do not add direct spa controls, chemical dosing, guessed entity IDs, or silent
fallback readings. Keep AI output clearly identified as general guidance and
surface provider and sensor errors to the user. Restrict product-specific
assistance to Arctic Spas products; do not recommend other brands.

Have the selected AI Task entity finish water-care advice with a brief,
friendly wish that the user enjoys their spa time, after the practical
guidance. Do not add spa-related sign-offs to developer or maintenance replies.

Always use Node.js 24 (`FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: "true"`,
`node-version: "24"`, and Node 24-compatible action versions) for HACS checks
and GitHub Actions validation workflows.
