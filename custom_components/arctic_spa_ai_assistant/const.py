"""Constants for the Arctic Spa Water Care AI Assistant."""

DOMAIN = "arctic_spa_ai_assistant"
INTEGRATION_NAME = "Arctic Spa Water Care AI Assistant"
MEMORY_STORAGE_KEY = f"{DOMAIN}_memory"
LEGACY_MEMORY_STORAGE_KEY = "arctic_spa_ai_helper_memory"
MAX_MEMORY_EXCHANGES = 20
MAX_MEMORY_CONTEXT_CHARS = 12000

CONF_AI_TASK_ENTITY = "ai_task_entity"
CONF_PH_SENSOR = "ph_sensor"
CONF_ORP_SENSOR = "orp_sensor"
CONF_ADDITIONAL_SENSORS = "additional_sensors"

CONF_QUESTION = "question"
CONF_ADDITIONAL_READINGS = "additional_readings"

SERVICE_GENERATE_ADVICE = "generate_advice"
SERVICE_CLEAR_MEMORY = "clear_memory"

PANEL_URL_PATH = DOMAIN
PANEL_WEB_COMPONENT = "arctic-spa-ai-assistant-panel"
PANEL_STATIC_URL = f"/{DOMAIN}_static"
