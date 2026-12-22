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
    CONF_PUMP_1,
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
    pump_1_selector = selector.EntitySelector({"filter": {"domain": "select"}})
    pump_switch_selector = selector.EntitySelector(
        {"filter": {"domain": "switch"}}
    )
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

    def optional_entity(key: str) -> probatio.Optional:
        value = (defaults or {}).get(key)
        if value:
            return probatio.Optional(
                key, description={"suggested_value": value}
            )
        return probatio.Optional(key)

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
        pump_selector = (
            pump_1_selector
            if pump_key == CONF_PUMP_1
            else pump_switch_selector
        )
        schema_fields[optional_entity(pump_key)] = pump_selector
    for heater_key in CONF_HEATER_ENTITIES:
        schema_fields[optional_entity(heater_key)] = sensor_selector
    return probatio.Schema(schema_fields)


def _normalize_optional_entities(
    user_input: dict[str, Any], base_data: dict[str, Any] | None = None
) -> dict[str, Any]:
    """Normalize omitted or cleared optional pump and heater fields."""
    cleaned = dict(user_input)
    for key in (*CONF_PUMP_ENTITIES, *CONF_HEATER_ENTITIES):
        value = cleaned.get(key)
        if isinstance(value, str):
            value = value.strip() or None
        if value:
            cleaned[key] = value
        elif base_data and base_data.get(key):
            cleaned[key] = None
        else:
            cleaned.pop(key, None)
    return cleaned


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
                data=_normalize_optional_entities(user_input),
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
            return self.async_create_entry(
                title="",
                data=_normalize_optional_entities(
                    user_input, base_data=self._config_entry.data
                ),
            )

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
