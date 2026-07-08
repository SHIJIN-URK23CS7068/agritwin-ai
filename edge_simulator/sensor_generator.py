"""Generates realistic-looking synthetic sensor readings for one simulated
farm. There is no physical hardware in this MVP (see project docs) -- this
stands in for the ESP32/soil-probe/weather-station layer, producing diurnal
patterns and gradual drift instead of pure random noise so the digital twin
and charts have something meaningful to show.
"""

import math
import random
import time
from dataclasses import dataclass, field


@dataclass
class FarmSensorState:
    farm_id: int
    soil_moisture_pct: float = field(default_factory=lambda: random.uniform(35, 55))
    soil_ph: float = field(default_factory=lambda: random.uniform(6.0, 7.2))
    _last_rain_ts: float = field(default_factory=lambda: 0.0)

    def _diurnal_fraction(self, now: float) -> float:
        """0 at midnight, 1 at noon, back to 0 at midnight -- a smooth day/night cycle."""
        seconds_in_day = 24 * 3600
        t = (now % seconds_in_day) / seconds_in_day
        return max(0.0, math.sin((t - 0.25) * 2 * math.pi))

    def generate(self, now: float | None = None) -> dict:
        now = now if now is not None else time.time()
        daylight = self._diurnal_fraction(now)

        air_temperature_c = 20 + 10 * daylight + random.gauss(0, 0.8)
        humidity_pct = max(20.0, min(95.0, 80 - 30 * daylight + random.gauss(0, 3)))
        light_intensity_lux = max(0.0, 60000 * daylight + random.gauss(0, 1500))

        # Occasional rain event: small chance per tick, replenishes soil moisture.
        rainfall_mm = 0.0
        if random.random() < 0.03:
            rainfall_mm = round(random.uniform(1.0, 15.0), 1)
            self.soil_moisture_pct = min(100.0, self.soil_moisture_pct + rainfall_mm * 1.5)
            self._last_rain_ts = now

        # Moisture naturally drains over time (evapotranspiration), faster in heat/light.
        drain = 0.15 + 0.25 * daylight
        self.soil_moisture_pct = max(0.0, self.soil_moisture_pct - drain + random.gauss(0, 0.3))

        soil_temperature_c = air_temperature_c * 0.6 + 12 + random.gauss(0, 0.5)
        self.soil_ph = max(4.5, min(8.5, self.soil_ph + random.gauss(0, 0.02)))

        return {
            "farm_id": self.farm_id,
            "soil_moisture_pct": round(self.soil_moisture_pct, 2),
            "soil_temperature_c": round(soil_temperature_c, 2),
            "air_temperature_c": round(air_temperature_c, 2),
            "humidity_pct": round(humidity_pct, 2),
            "soil_ph": round(self.soil_ph, 2),
            "light_intensity_lux": round(light_intensity_lux, 1),
            "rainfall_mm": rainfall_mm,
            "source": "edge-simulated",
        }
