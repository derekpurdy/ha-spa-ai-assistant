# Spa AI Assistant

[![Add this repository to Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=derekpurdy&repository=ha-spa-ai-assistant&category=integration)

Spa AI Assistant is a Home Assistant integration that adds a sidebar for
questions and guidance about spa water. It shares current pH, ORP, optional
water temperature and temperature setpoint, up to 5 spa pump entities
(read-only `select` states), up to 2 heater state sensors (read-only `sensor`
states), and other configured sensor readings with a selected AI Task entity.
You can enter test results that do not
have sensors, such as alkalinity, salt, or combined chlorine.

## Affiliation

This is an independent community project. It is not affiliated with, endorsed
by, or sponsored by Arctic Spas. Product-specific guidance is currently limited
to Arctic Spas products.

## Requirements

- Home Assistant with the Arctic Spa integration providing pH and ORP sensors.
- An AI integration that provides an AI Task entity supporting data generation.

## Installation

If you have HACS installed, use the button above to add this repository as a
custom integration, then install **Spa AI Assistant** from
HACS and restart Home Assistant.

For manual installation, copy `custom_components/spa_ai_assistant` into
the `custom_components` directory in your Home Assistant configuration, then
restart Home Assistant.

Add **Spa AI Assistant** from
**Settings > Devices & services > Add integration**. Select the AI Task entity
and the pH and ORP sensor entities.
You can optionally select water temperature and temperature setpoint sensors,
other spa water sensors, up to 5 pump `select` entities (read-only, such as
`select.back_yard_spa_pump_1`), and up to 2 heater state `sensor` entities
(read-only, such as `sensor.back_yard_spa_heater_1_state`). The integration
will then appear in the sidebar.

Use the integration's **Configure** option to change the selected entities.
Choose Celsius or Fahrenheit as the temperature display unit in setup or
configuration. The sidebar converts recognized temperature readings for display;
the AI receives the original sensor values and units.

When upgrading from a pre-release using the `arctic_spa_ai_assistant` or
`arctic_spa_ai_helper` domain, remove that config entry before adding this
integration. Update service references to `spa_ai_assistant.*`. Saved
conversation memory is migrated from either previous domain.

## Sidebar panel

![Friendly polar bear relaxing in a hot tub](./custom_components/spa_ai_assistant/www/polar-bear.svg)

The panel features a friendly cartoon polar bear and shows the current state
and unit of your selected sensors in themed reading cards. pH and ORP cards show
their ideal range and are highlighted in green when within spec (7.2–7.6 pH and
545–755 mV ORP), yellow when slightly outside spec, and red when further out
of range (below 7.0 or above 7.8 pH, or below 450 or above 850 mV ORP). The status pill indicates when
a primary sensor is unavailable. Ask a specific
question and add manually measured results that do not have sensors, or leave
the question blank for an assessment based on available information. You can
also choose an optional **Include recent sensor history** window (30 minutes,
6 hours, 24 hours, 3 days, or 7 days). The assistant considers all configured
spa readings together, including additional sensors, temperature, and pump or
heater states. When a history window is selected, it also uses the summarized
recorder trends alongside current readings (including pump and heater state
counts and transitions when configured). The assessment can compare recent pump
activity with pH and ORP trend timing as context, not as proof of causation.
Twenty-four hours is usually more informative than 30 minutes for slow pH and
ORP drift. If pumps are configured, each assessment also checks their activity
in the previous hour. When recorder history clearly shows no pump operation, the
assistant recommends running the pumps on high for 20 minutes, then starting a
fresh assessment. If history is unavailable or unclear, it will not assume the
pumps were idle. Select
**Analyze water readings** to send the information to the configured AI Task
entity. The most recent saved assessment and its timestamp are restored when you
reopen the panel, and a **Copy** button lets you copy the assessment text. The
response is displayed as structured content, including formatted headings, lists,
and safe external links.
Current spa temperature and setpoint are paired in one card for easy comparison.
Configured pumps and heaters use matching cards to show equipment counts rather
than live states, while their current values remain available to the assistant
for assessments. Use the **Integration settings** link in the panel header to
change the selected entities.

The result is general information, not a substitute for testing the water or
following official Arctic Spas product instructions. This integration provides
product-specific assistance only for Arctic Spas; it does not recommend or
provide instructions for other brands. Verify readings with an appropriate
test kit before acting. The integration does not provide exact chemical dosing
quantities or control spa equipment. Water-care advice ends with a brief,
friendly wish for your spa time. The selected AI provider receives
configured sensor states, manually entered readings, your optional question or
requested analysis, any selected sensor history summary, and saved conversation
history when you request advice. Each analysis also fetches relevant excerpts
from the official [Arctic Spas International Owner's Manual](https://ownersmanual.arcticspas.com/)
and [Arctic Spas salt-water care guidance](https://www.arcticspas.com/salt-water-hot-tubs/),
then includes those excerpts and source links in the AI request and response.
Home Assistant needs outbound internet access. Sensor readings, questions, and
other Home Assistant data are not sent to the source websites; retrieved text
is sent to the selected AI provider with the analysis context. If neither
official source is available, advice generation returns an explicit error.

## Conversation memory

The integration stores the latest 20 completed exchanges (with UTC timestamps)
in Home Assistant's local `.storage` directory. This shared spa memory includes
your question or requested analysis, sensor readings, manually entered results,
and the AI response. Recent history is included as context in future requests;
old readings are treated as history, not as current values. Up to 12,000
characters of recent memory are included in each AI request. The saved memory is
shared by Home Assistant users for this configured spa.

For each analysis, Home Assistant retrieves relevant current excerpts from the
official Arctic Spas manual and salt-water care page using fixed URLs. It sends
no sensor readings or personal data to those websites. Retrieved excerpts,
configured readings, your question, and saved conversation context are sent to
the selected AI Task provider. If a source is unavailable, the response lists
that limitation; if both sources are unavailable, the request fails rather than
silently claiming to have used online guidance.

Use **Clear saved memory** in the sidebar (with inline confirmation), or call
`spa_ai_assistant.clear_memory`, to delete both current and migrated legacy
memory. Use `spa_ai_assistant.get_latest_advice` to retrieve the most recent
saved assessment. When generating advice, the selected AI provider receives the
recent conversation context as well as the current readings and optional
question or requested analysis.

## Service

The `spa_ai_assistant.generate_advice` service accepts an optional question and
optional manually entered readings. If the question is omitted or blank, the
integration asks the AI Task entity to assess the available information and
identify what cannot be determined. It returns the generated text in its
`advice` response field:

```yaml
action: spa_ai_assistant.generate_advice
data:
  question: "What should I check based on today's readings?"
  history_window: "24h"
  additional_readings: |
    Total alkalinity: 80 ppm
    Combined chlorine: 0.5 ppm
response_variable: water_care
```

The service response is available as `water_care.advice`. An unavailable,
unknown, or non-numeric pH or ORP reading causes an error instead of sending
incomplete primary readings to the AI provider. Unavailable optional sensor
readings are identified as unavailable, not replaced with old values. The
response includes links to official online references supplied to the AI.

## Development

- Integration code: `custom_components/spa_ai_assistant/`
- Online references: `custom_components/spa_ai_assistant/online_references.py`
- Sidebar panel: `custom_components/spa_ai_assistant/www/panel.js`
- Run `python3 -m compileall custom_components/spa_ai_assistant` to check
  Python syntax.
- Run `python3 -m unittest discover -s tests -v` to run the unit tests.
- Run `node --check custom_components/spa_ai_assistant/www/panel.js` when
  Node.js is available.
- Run `git diff --check` before submitting changes.

See [AGENTS.md](./AGENTS.md) for project-specific development guidance.
