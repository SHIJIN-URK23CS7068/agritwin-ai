"""Cloud-side MQTT subscriber. Runs in a background thread (paho-mqtt's own
network loop thread) started from the FastAPI app lifespan. Subscribes to
every farm's sensor topic via a wildcard and persists each reading straight
into the same database the REST API reads from.

Non-fatal if the broker isn't reachable at startup -- the API still serves
normally, sensor data just won't stream in until a broker is available
(matches the edge simulator's own offline-first resilience).
"""

import json
import logging

import paho.mqtt.client as mqtt

from app.config import settings
from app.database import SessionLocal
from app.models.sensor import SensorReading

logger = logging.getLogger("cloud.mqtt")


def _on_connect(client, userdata, flags, reason_code, properties=None):
    if reason_code == 0:
        client.subscribe(settings.mqtt_sensor_topic, qos=1)
        logger.info("Subscribed to %s", settings.mqtt_sensor_topic)
    else:
        logger.warning("MQTT connect failed with reason code %s", reason_code)


def _on_message(client, userdata, message):
    try:
        payload = json.loads(message.payload.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        logger.warning("Dropping malformed MQTT message on %s: %s", message.topic, exc)
        return

    db = SessionLocal()
    try:
        reading = SensorReading(
            farm_id=payload["farm_id"],
            soil_moisture_pct=payload["soil_moisture_pct"],
            soil_temperature_c=payload["soil_temperature_c"],
            air_temperature_c=payload["air_temperature_c"],
            humidity_pct=payload["humidity_pct"],
            soil_ph=payload["soil_ph"],
            light_intensity_lux=payload["light_intensity_lux"],
            rainfall_mm=payload.get("rainfall_mm", 0.0),
            source=payload.get("source", "edge-simulated"),
        )
        db.add(reading)
        db.commit()
        logger.info("Stored reading for farm %s", payload["farm_id"])
    except (KeyError, TypeError) as exc:
        logger.warning("Dropping reading with unexpected schema on %s: %s", message.topic, exc)
    finally:
        db.close()


class CloudMqttSubscriber:
    def __init__(self) -> None:
        self._client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
        self._client.on_connect = _on_connect
        self._client.on_message = _on_message

    def start(self) -> None:
        # connect_async + loop_start hands connection (and reconnection) off to
        # paho's own network thread, which retries with backoff indefinitely --
        # unlike a plain connect(), a broker that's down at startup or that
        # restarts later won't leave ingestion permanently stuck off.
        self._client.reconnect_delay_set(min_delay=1, max_delay=30)
        self._client.connect_async(settings.mqtt_broker_host, settings.mqtt_broker_port, keepalive=30)
        self._client.loop_start()

    def stop(self) -> None:
        self._client.loop_stop()
        self._client.disconnect()


subscriber = CloudMqttSubscriber()
