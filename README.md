# Spa AI Assistant

[![Add this repository to Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=derekpurdy&repository=ha-spa-ai-assistant&category=integration)

Spa AI Assistant adds a Home Assistant sidebar for Arctic Spas water-care
guidance. It sends configured pH, ORP, optional temperature, other sensor
readings, and read-only pump and heater states to a selected AI Task entity.
You can also provide test results without configured sensors, such as
alkalinity, salt, or combined chlorine.

## Affiliation

This is an independent community project. It is not affiliated with, endorsed
by, or sponsored by Arctic Spas. Product-specific guidance is currently limited
to Arctic Spas products.

## Requirements

- Home Assistant with pH and ORP sensors. The community
  [ha-arctic-spas integration](https://github.com/jkol/ha-arctic-spas) is one
  option for providing these entities; its pH and ORP sensors require Spa Boy.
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
other spa water sensors, up to 5 pump entities (Pump 1 as a read-only `select`,
such as `select.back_yard_spa_pump_1`, and Pumps 2–5 as read-only `switch`
entities, such as `switch.back_yard_spa_pump_2`), and up to 2 heater state
`sensor` entities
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

## Using the sidebar

![Friendly polar bear relaxing in a hot tub](./custom_components/spa_ai_assistant/www/polar-bear.svg)

The panel shows configured readings in cards. pH and ORP cards indicate their
status against Arctic Spas target ranges. Current water temperature and
temperature setpoint share a card, while other configured sensors appear
separately. Pump and heater cards show how many entities are configured, not
their live states; those states are still included in assessments.

Ask a question or leave it blank for an assessment of the available readings.
You can add manual test results and optionally include recent recorder history.
Twenty-four hours is often more useful than 30 minutes for slow pH and ORP
trends. Use **Integration settings** in the panel header to change the selected
entities.

When pumps are configured, each assessment checks their recorder history for
the previous hour. If history clearly shows that every configured pump was
inactive, the assistant asks you to run the pumps on high for 20 minutes and
start a fresh assessment rather than interpret potentially unmixed readings.
If history is unavailable or unclear, it will not assume the pumps were idle.
The 20-minute cycle is described in the Arctic Spas manual for mixing before
reassessing low ORP; it is not presented as a universal testing requirement.

Select **Analyze water readings** to request guidance from the configured AI
Task entity. The latest saved assessment is restored when you reopen the panel,
and **Copy** copies its text. Advice is general information, not a substitute
for testing the water or following official Arctic Spas instructions. Verify
readings with a suitable test kit. The integration provides product-specific
assistance only for Arctic Spas and does not control spa equipment or provide
exact chemical dosing quantities.

## Data and privacy

Questions, readings, and advice from the latest 20 completed exchanges are
stored locally in Home Assistant and shared among users of this configured
spa. Previous exchanges may be sent as context in later requests. Use
**Clear saved memory** in the sidebar or call
`spa_ai_assistant.clear_memory` to delete it. Call
`spa_ai_assistant.get_latest_advice` to retrieve the latest saved assessment.

Each assessment fetches excerpts from the official
[Arctic Spas International Owner's Manual][arctic-manual] and
[Arctic Spas salt-water care guidance][salt-water-guidance]. Home Assistant
needs internet access. Readings and questions are not sent to those websites;
retrieved excerpts, configured readings, your question, and relevant saved
context are sent to the selected AI Task provider. If neither official source
is available, the request fails rather than claiming to have used current
guidance.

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
unknown, non-numeric, or non-finite pH or ORP reading causes an error instead
of sending incomplete primary readings to the AI provider. Unavailable
optional sensor readings are identified as unavailable, not replaced with old
values. The response includes links to official online references supplied to
the AI.

## Development

See [AGENTS.md](./AGENTS.md) for contributor guidance and validation commands.

[arctic-manual]: https://ownersmanual.arcticspas.com/
[salt-water-guidance]: https://www.arcticspas.com/salt-water-hot-tubs/
