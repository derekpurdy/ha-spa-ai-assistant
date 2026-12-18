# Arctic Spa Water Care AI Assistant

[![Add this repository to Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=derekpurdy&repository=ha-arctic-spa-ai-helper&category=integration)

Arctic Spa Water Care AI Assistant is a Home Assistant integration that adds a
sidebar where you can ask questions about your spa water. It shares current
pH, ORP, and other configured sensor readings with a selected AI Task entity.
You can enter test results that do not have sensors, such as alkalinity, salt,
or combined chlorine.

## Affiliation

This is an independent community project. It is not affiliated with, endorsed
by, or sponsored by Arctic Spas.

## Requirements

- Home Assistant with the Arctic Spa integration providing pH and ORP sensors.
- An AI integration that provides an AI Task entity supporting data generation.

## Installation

If you have HACS installed, use the button above to add this repository as a
custom integration, then install **Arctic Spa Water Care AI Assistant** from
HACS and restart Home Assistant.

For manual installation, copy `custom_components/arctic_spa_ai_assistant` into
the `custom_components` directory in your Home Assistant configuration, then
restart Home Assistant.

Add **Arctic Spa Water Care AI Assistant** from
**Settings > Devices & services > Add integration**. Select the AI Task entity
and the pH and ORP sensor entities.
You can optionally select other spa water sensors. The integration will then
appear in the sidebar.

Use the integration's **Configure** option to change the selected entities.

When replacing a pre-release using the `arctic_spa_ai_helper` domain, remove
that config entry before adding this integration. Update any service references
to `arctic_spa_ai_assistant.*`. Saved conversation memory is migrated
automatically.

## Sidebar panel

![Friendly polar bear relaxing in a hot tub](./custom_components/arctic_spa_ai_assistant/www/polar-bear.svg)

The panel features a friendly cartoon polar bear and shows the current state
and unit of your selected sensors in themed reading cards. Ask a specific
question and add manually measured results that do not have sensors, or leave
the question blank for an assessment based on available information. Select
**Analyze water readings** to send the information to the configured AI Task
entity. The response is displayed as structured content, including formatted
headings, lists, and emphasis.

The result is general information, not a substitute for testing the water or
following official Arctic Spas product instructions. This integration provides
product-specific assistance only for Arctic Spas; it does not recommend or
provide instructions for other brands. Verify readings with an appropriate
test kit before acting. The integration does not provide exact chemical dosing
quantities or control spa equipment. Water-care advice ends with a brief,
friendly wish for your spa time. The selected AI provider receives
configured sensor states, manually entered readings, your optional question or
requested analysis, and saved conversation history when you request advice.

## Conversation memory

The integration stores the latest 20 completed exchanges in Home Assistant's
local `.storage` directory. This shared spa memory includes your question or
requested analysis, sensor readings, manually entered results, and the AI
response. Recent history is included as context in future requests; old
readings are treated as history, not as current values. Up to 12,000 characters
of recent memory are included in each AI request. The saved memory is shared
by Home Assistant users for this configured spa.

Use **Clear saved memory** in the sidebar, or call
`arctic_spa_ai_assistant.clear_memory`, to delete it. When generating advice, the
selected AI provider receives the recent conversation context as well as the
current readings and optional question or requested analysis.

## Service

The `arctic_spa_ai_assistant.generate_advice` service accepts an optional question
and optional manually entered readings. If the question is omitted or blank,
the integration asks the AI Task entity to assess the available information and
identify what cannot be determined. It returns the generated text in its
`advice` response field:

```yaml
action: arctic_spa_ai_assistant.generate_advice
data:
  question: "What should I check based on today's readings?"
  additional_readings: |
    Total alkalinity: 80 ppm
    Combined chlorine: 0.5 ppm
response_variable: water_care
```

The service response is available as `water_care.advice`. An unavailable,
unknown, or non-numeric pH or ORP reading causes an error instead of sending
incomplete primary readings to the AI provider. Unavailable optional sensor
readings are identified as unavailable, not replaced with old values.

## Development

- Integration code: `custom_components/arctic_spa_ai_assistant/`
- Sidebar panel: `custom_components/arctic_spa_ai_assistant/www/panel.js`
- Run `python3 -m compileall custom_components/arctic_spa_ai_assistant` to check
  Python syntax.
- Run `git diff --check` before submitting changes.

See [AGENTS.md](./AGENTS.md) for project-specific development guidance.
