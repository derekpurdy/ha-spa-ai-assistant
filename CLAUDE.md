# Claude Code guidance

Follow [AGENTS.md](./AGENTS.md) for the project architecture, Home Assistant
behavior, frontend requirements, and validation commands.

Before changing the integration, inspect the related config flow, service,
panel, translations, and README together. Keep the configured AI Task and
sensor entity IDs consistent across all of them. Preserve configured optional
water sensors, an optional user question, and manually entered readings when
updating the AI request contract. If no question is provided, request an
assessment based on the current available information.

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
