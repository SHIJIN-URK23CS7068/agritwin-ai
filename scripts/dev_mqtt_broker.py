"""Dev-only MQTT broker for local testing without Docker Desktop installed.

Not part of the deployed system -- docker-compose.yml uses the real
eclipse-mosquitto image for that. This just lets the edge simulator and the
backend's MQTT subscriber be exercised against a real broker on a dev
machine that doesn't have Docker.

Run: python scripts/dev_mqtt_broker.py
"""

import asyncio
import logging

from amqtt.broker import Broker

logging.basicConfig(level=logging.INFO)

CONFIG = {
    "listeners": {
        "default": {"type": "tcp", "bind": "0.0.0.0:1883"},
    },
    "sys_interval": 0,
    "auth": {"allow-anonymous": True},
}


async def main() -> None:
    broker = Broker(CONFIG)
    await broker.start()
    await asyncio.Event().wait()


if __name__ == "__main__":
    asyncio.run(main())
