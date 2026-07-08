import os


def _int(name: str, default: int) -> int:
    return int(os.environ.get(name, default))


def _float(name: str, default: float) -> float:
    return float(os.environ.get(name, default))


MQTT_BROKER_HOST = os.environ.get("MQTT_BROKER_HOST", "localhost")
MQTT_BROKER_PORT = _int("MQTT_BROKER_PORT", 1883)
MQTT_TOPIC_TEMPLATE = os.environ.get("MQTT_TOPIC_TEMPLATE", "farmtwin/{farm_id}/sensors")

CLOUD_API_BASE_URL = os.environ.get("CLOUD_API_BASE_URL", "http://localhost:8000")

NUM_FARMS = _int("NUM_FARMS", 3)
# IDs of farms already registered in the cloud DB that this edge node simulates
# sensors for. In the docker-compose demo these line up with farms seeded via
# the API before the simulator starts.
FARM_IDS = [int(x) for x in os.environ.get("FARM_IDS", "").split(",") if x.strip()] or list(range(1, NUM_FARMS + 1))

PUBLISH_INTERVAL_SECONDS = _float("PUBLISH_INTERVAL_SECONDS", 10.0)
LOCAL_DB_PATH = os.environ.get("LOCAL_DB_PATH", "edge_buffer.db")

# Offline-capable rule-of-thumb threshold: below this soil moisture %, the
# edge node flags irrigation as needed *without* needing the cloud's ML model
# or any internet connectivity -- this is the "edge computing" half of the
# edge-cloud split described in the paper.
LOCAL_IRRIGATION_THRESHOLD_PCT = _float("LOCAL_IRRIGATION_THRESHOLD_PCT", 30.0)
