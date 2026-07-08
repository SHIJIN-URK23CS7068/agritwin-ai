import json
import logging

import paho.mqtt.client as mqtt

from config import MQTT_BROKER_HOST, MQTT_BROKER_PORT, MQTT_TOPIC_TEMPLATE

logger = logging.getLogger("edge.mqtt")


class EdgeMqttPublisher:
    """Thin wrapper around paho-mqtt that never raises on a failed publish --
    the caller decides what to do (buffer locally, retry later) instead of
    the whole edge process crashing because the broker is unreachable, which
    is the realistic offline-first behavior for a data-scarce region."""

    def __init__(self) -> None:
        self._client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
        self._connected = False

    def connect(self) -> bool:
        try:
            self._client.connect(MQTT_BROKER_HOST, MQTT_BROKER_PORT, keepalive=30)
            self._client.loop_start()
            self._connected = True
        except (OSError, ConnectionRefusedError) as exc:
            logger.warning("MQTT broker unreachable (%s) -- will operate offline", exc)
            self._connected = False
        return self._connected

    def publish_reading(self, reading: dict) -> bool:
        if not self._connected and not self.connect():
            return False
        topic = MQTT_TOPIC_TEMPLATE.format(farm_id=reading["farm_id"])
        try:
            result = self._client.publish(topic, json.dumps(reading), qos=1)
            result.wait_for_publish(timeout=5)
            return result.is_published()
        except (OSError, RuntimeError) as exc:
            logger.warning("Publish failed (%s) -- reading stays buffered", exc)
            self._connected = False
            return False

    def close(self) -> None:
        if self._connected:
            self._client.loop_stop()
            self._client.disconnect()
