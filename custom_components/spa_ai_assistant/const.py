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
CONF_PUMP_1 = "pump_1"
CONF_PUMP_2 = "pump_2"
CONF_PUMP_3 = "pump_3"
CONF_PUMP_4 = "pump_4"
CONF_PUMP_5 = "pump_5"
CONF_PUMP_ENTITIES = (
    CONF_PUMP_1,
    CONF_PUMP_2,
    CONF_PUMP_3,
    CONF_PUMP_4,
    CONF_PUMP_5,
)
CONF_HEATER_1 = "heater_1"
CONF_HEATER_2 = "heater_2"
CONF_HEATER_ENTITIES = (
    CONF_HEATER_1,
    CONF_HEATER_2,
)

CONF_QUESTION = "question"
CONF_ADDITIONAL_READINGS = "additional_readings"
CONF_HISTORY_WINDOW = "history_window"

HISTORY_WINDOW_NONE = "none"
HISTORY_WINDOWS: dict[str, tuple[str, int]] = {
    HISTORY_WINDOW_NONE: ("None (current readings only)", 0),
    "30m": ("Last 30 minutes", 30),
    "6h": ("Last 6 hours", 6 * 60),
    "24h": ("Last 24 hours", 24 * 60),
    "72h": ("Last 3 days", 72 * 60),
    "7d": ("Last 7 days", 7 * 24 * 60),
}
PUMP_ACTIVITY_LOOKBACK_MINUTES = 60
MAX_HISTORY_TREND_POINTS = 8

SERVICE_GENERATE_ADVICE = "generate_advice"
SERVICE_GET_LATEST_ADVICE = "get_latest_advice"
SERVICE_CLEAR_MEMORY = "clear_memory"

PANEL_URL_PATH = DOMAIN
PANEL_WEB_COMPONENT = "spa-ai-assistant-panel"
PANEL_STATIC_URL = f"/{DOMAIN}_static"
