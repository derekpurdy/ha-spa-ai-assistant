"""Config flow for Spa AI Assistant."""

from typing import Any

import probatio

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_ADDITIONAL_SENSORS,
    CONF_AI_TASK_ENTITY,
    CONF_HEATER_ENTITIES,
    CONF_ORP_SENSOR,
    CONF_PH_SENSOR,
    CONF_PUMP_ENTITIES,
    CONF_TEMPERATURE_SETPOINT_SENSOR,
    CONF_TEMPERATURE_UNIT,
    CONF_WATER_TEMPERATURE_SENSOR,
    DOMAIN,
    INTEGRATION_NAME,
)


def _entity_schema(defaults: dict[str, Any] | None = None) -> probatio.Schema:
    """Create the entity selector schema."""
    ai_task_selector = selector.EntitySelector(
        {
            "filter": {
                "domain": "ai_task",
                "supported_features": [
                    "ai_task.AITaskEntityFeature.GENERATE_DATA"
                ],
            }
        }
    )
    sensor_selector = selector.EntitySelector({"filter": {"domain": "sensor"}})
    additional_sensor_selector = selector.EntitySelector(
        {"filter": {"domain": "sensor"}, "multiple": True}
    )
    pump_selector = selector.EntitySelector({"filter": {"domain": "select"}})
    temperature_unit_selector = selector.SelectSelector(
        {
            "options": [
                {"value": "°C", "label": "Celsius (°C)"},
                {"value": "°F", "label": "Fahrenheit (°F)"},
            ],
            "mode": "dropdown",
        }
    )

    def required(key: str) -> probatio.Required:
        if defaults is None or key not in defaults:
            return probatio.Required(key)
        return probatio.Required(key, default=defaults[key])

    schema_fields: dict[Any, Any] = {
        required(CONF_AI_TASK_ENTITY): ai_task_selector,
        required(CONF_PH_SENSOR): sensor_selector,
        required(CONF_ORP_SENSOR): sensor_selector,
        probatio.Optional(
            CONF_WATER_TEMPERATURE_SENSOR,
            default=(defaults or {}).get(CONF_WATER_TEMPERATURE_SENSOR),
        ): sensor_selector,
        probatio.Optional(
            CONF_TEMPERATURE_SETPOINT_SENSOR,
            default=(defaults or {}).get(CONF_TEMPERATURE_SETPOINT_SENSOR),
        ): sensor_selector,
        probatio.Optional(
            CONF_TEMPERATURE_UNIT,
            default=(defaults or {}).get(
                CONF_TEMPERATURE_UNIT,
                "°C",
            ),
        ): temperature_unit_selector,
        probatio.Optional(
            CONF_ADDITIONAL_SENSORS,
            default=(defaults or {}).get(CONF_ADDITIONAL_SENSORS, []),
        ): additional_sensor_selector,
    }
    for pump_key in CONF_PUMP_ENTITIES:
        schema_fields[
            probatio.Optional(
                pump_key,
                default=(defaults or {}).get(pump_key),
            )
        ] = pump_selector
    for heater_key in CONF_HEATER_ENTITIES:
        schema_fields[
            probatio.Optional(
                heater_key,
                default=(defaults or {}).get(heater_key),
            )
        ] = sensor_selector
    return probatio.Schema(schema_fields)


class SpaAIAssistantConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Spa AI Assistant."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Set up the integration."""
        if user_input is not None:
            await self.async_set_unique_id(DOMAIN)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(
                title=INTEGRATION_NAME,
                data=user_input,
            )

        return self.async_show_form(
            step_id="user",
            data_schema=_entity_schema(
                {CONF_TEMPERATURE_UNIT: self.hass.config.units.temperature_unit}
            ),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Get the options flow for this handler."""
        return SpaAIAssistantOptionsFlow(config_entry)


class SpaAIAssistantOptionsFlow(OptionsFlow):
    """Handle options for Spa AI Assistant."""

    def __init__(self, config_entry: ConfigEntry) -> None:
        """Initialize the options flow."""
        self._config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Update selected entities."""
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        defaults = {
            **self._config_entry.data,
            **self._config_entry.options,
        }
        if not defaults.get(CONF_TEMPERATURE_UNIT):
            defaults[CONF_TEMPERATURE_UNIT] = (
                self.hass.config.units.temperature_unit
            )
        return self.async_show_form(
            step_id="init",
            data_schema=_entity_schema(defaults),
        )
