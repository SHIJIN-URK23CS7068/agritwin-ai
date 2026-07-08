"""Entry point for the edge node simulator. Run one process per (simulated)
physical site; it stands in for an ESP32/Raspberry Pi collecting sensor data,
buffering it locally, and pushing it upstream over MQTT whenever the broker
is reachable -- see docs/architecture.md for how this fits the edge-cloud
split.
"""

import logging
import time

from config import FARM_IDS, LOCAL_IRRIGATION_THRESHOLD_PCT, PUBLISH_INTERVAL_SECONDS
from local_db import buffer_reading, get_unsynced, init_db, mark_synced
from mqtt_client import EdgeMqttPublisher
from sensor_generator import FarmSensorState

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
logger = logging.getLogger("edge.simulator")


def local_irrigation_check(reading: dict) -> str | None:
    """Runs entirely offline -- no cloud round trip needed. This is the
    'generate recommendations without internet' requirement: a simple
    threshold rule, not the fuller ML-based recommendation the cloud
    produces once connectivity is available."""
    if reading["soil_moisture_pct"] < LOCAL_IRRIGATION_THRESHOLD_PCT:
        return f"Soil moisture {reading['soil_moisture_pct']}% below {LOCAL_IRRIGATION_THRESHOLD_PCT}% threshold -- irrigation recommended (edge, offline)"
    return None


def main() -> None:
    init_db()
    publisher = EdgeMqttPublisher()
    publisher.connect()

    farm_states = {farm_id: FarmSensorState(farm_id=farm_id) for farm_id in FARM_IDS}
    logger.info("Edge simulator started for farms: %s", FARM_IDS)

    try:
        while True:
            for farm_id, state in farm_states.items():
                reading = state.generate()

                local_advice = local_irrigation_check(reading)
                if local_advice:
                    logger.info("[farm %s] %s", farm_id, local_advice)

                row_id = buffer_reading(reading, created_at=time.time())
                if publisher.publish_reading(reading):
                    mark_synced(row_id)
                    logger.info("[farm %s] published + synced: %s", farm_id, reading)
                else:
                    logger.info("[farm %s] buffered locally (offline): %s", farm_id, reading)

            # Retry any previously buffered, unsynced readings now that we're here.
            for row_id, reading in get_unsynced(limit=50):
                if publisher.publish_reading(reading):
                    mark_synced(row_id)
                    logger.info("[farm %s] backlog synced: %s", reading["farm_id"], reading)

            time.sleep(PUBLISH_INTERVAL_SECONDS)
    except KeyboardInterrupt:
        logger.info("Shutting down edge simulator")
    finally:
        publisher.close()


if __name__ == "__main__":
    main()
