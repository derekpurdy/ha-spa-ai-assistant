"""Config flow for Arctic Spa Water Care AI Assistant."""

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
    CONF_ORP_SENSOR,
    CONF_PH_SENSOR,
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

    def required(key: str) -> probatio.Required:
        if defaults is None:
            return probatio.Required(key)
        return probatio.Required(key, default=defaults[key])

    return probatio.Schema(
        {
            required(CONF_AI_TASK_ENTITY): ai_task_selector,
            required(CONF_PH_SENSOR): sensor_selector,
            required(CONF_ORP_SENSOR): sensor_selector,
            probatio.Optional(
                CONF_ADDITIONAL_SENSORS,
                default=(defaults or {}).get(CONF_ADDITIONAL_SENSORS, []),
            ): additional_sensor_selector,
        }
    )


class ArcticSpaAIAssistantConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Arctic Spa Water Care AI Assistant."""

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
            data_schema=_entity_schema(),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Get the options flow for this handler."""
        return ArcticSpaAIAssistantOptionsFlow(config_entry)


class ArcticSpaAIAssistantOptionsFlow(OptionsFlow):
    """Handle options for Arctic Spa Water Care AI Assistant."""

    def __init__(self, config_entry: ConfigEntry) -> None:
        """Initialize the options flow."""
        self._config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Update selected entities."""
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        defaults = self._config_entry.options or self._config_entry.data
        return self.async_show_form(
            step_id="init",
            data_schema=_entity_schema(defaults),
        )
