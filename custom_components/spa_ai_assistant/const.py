"""Constants for Spa AI Assistant."""

DOMAIN = "spa_ai_assistant"
INTEGRATION_NAME = "Spa AI Assistant"
MEMORY_STORAGE_KEY = f"{DOMAIN}_memory"
LEGACY_MEMORY_STORAGE_KEYS = (
    "arctic_spa_ai_assistant_memory",
    "arctic_spa_ai_helper_memory",
)
MAX_MEMORY_EXCHANGES = 20
MAX_MEMORY_CONTEXT_CHARS = 12000

CONF_AI_TASK_ENTITY = "ai_task_entity"
CONF_PH_SENSOR = "ph_sensor"
CONF_ORP_SENSOR = "orp_sensor"
CONF_WATER_TEMPERATURE_SENSOR = "water_temperature_sensor"
CONF_TEMPERATURE_SETPOINT_SENSOR = "temperature_setpoint_sensor"
CONF_TEMPERATURE_UNIT = "temperature_unit"
CONF_ADDITIONAL_SENSORS = "additional_sensors"

CONF_QUESTION = "question"
CONF_ADDITIONAL_READINGS = "additional_readings"

SERVICE_GENERATE_ADVICE = "generate_advice"
SERVICE_GET_LATEST_ADVICE = "get_latest_advice"
SERVICE_CLEAR_MEMORY = "clear_memory"

PANEL_URL_PATH = DOMAIN
PANEL_WEB_COMPONENT = "spa-ai-assistant-panel"
PANEL_STATIC_URL = f"/{DOMAIN}_static"
