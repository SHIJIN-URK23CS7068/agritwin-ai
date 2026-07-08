# System Architecture

## Component overview

```mermaid
flowchart TB
    subgraph EdgeLayer["Edge Layer (simulated, per farm)"]
        Sensors["Sensor Generator\n(diurnal patterns + noise)"] --> LocalDB[("Local SQLite\nbuffer")]
        LocalDB --> EdgeRule["Offline irrigation rule\n(threshold check, no cloud needed)"]
        LocalDB --> Publisher["MQTT Publisher\n(paho-mqtt)"]
    end

    Publisher -- "farmtwin/{farm_id}/sensors" --> Broker[["MQTT Broker\n(Mosquitto)"]]

    subgraph CloudLayer["Cloud Layer (FastAPI)"]
        Broker --> Subscriber["MQTT Subscriber\n(background thread)"]
        Subscriber --> Postgres[("PostgreSQL")]

        Scheduler["APScheduler"] -- "every 60s" --> TwinEngine["Digital Twin Engine"]
        Scheduler -- "every 15 min" --> WeatherClient["Open-Meteo Client"]
        WeatherClient --> Postgres
        TwinEngine --> Postgres
        TwinEngine --> AlertsEngine["Alerts Engine\n(threshold rules)"]
        AlertsEngine --> Postgres

        Postgres --> RestAPI["REST API\n(JWT-authenticated)"]
        MLModels["ML Models\n(crop rec / irrigation /\nyield / disease CNN)"] --> RestAPI
        ChatbotService["Chatbot Service"] <--> Ollama[["Ollama\n(local LLM)"]]
        ChatbotService --> RestAPI
    end

    RestAPI <-- "HTTPS/JSON" --> WebApp["React Dashboard"]
```

## Why this split maps to the paper's "Edge-Cloud" claim

- **Edge autonomy**: the edge node makes an irrigation call using nothing but a local threshold rule and its own buffered data -- no cloud round-trip, no internet required. This is what "edge computing... generate recommendations without internet" means concretely in this repo (`edge_simulator/simulator.py::local_irrigation_check`).
- **Graceful degradation both ways**: if the MQTT broker is down, the edge node keeps buffering locally and retries every tick (`edge_simulator/mqtt_client.py`). If the cloud's own MQTT subscriber can't reach the broker at startup, the REST API still serves normally -- sensor ingestion just pauses until connectivity returns (`backend/app/services/mqtt_subscriber.py`).
- **Cloud does the heavy lifting**: the ML models, the LLM chatbot, and the Digital Twin recompute all live server-side, where compute is available -- this is the appropriate division of labor for a lightweight edge device (real ESP32/RPi hardware, in a future iteration, would be far too resource-constrained to run any of these).

## Digital Twin recompute cycle

Every 60 seconds (`app/main.py`'s APScheduler job), for every farm:

1. Pull the latest `SensorReading` and `WeatherSnapshot`.
2. Estimate crop growth stage from planting/harvest dates (if an active crop is set).
3. Compute pest risk from a humidity/temperature heuristic.
4. Compute irrigation status from soil moisture + rain probability.
5. Compute a 0-100 crop health score from moisture, pH, pest risk, and disease probability.
6. Write the new `DigitalTwinState` row (one per farm, overwritten each cycle).
7. Run the alerts engine against the same data (low moisture, heavy rainfall, frost risk, high pest risk).

See `backend/app/services/digital_twin_engine.py` for the actual heuristics -- they're intentionally simple, disclosed rules, not black-box ML, so they're easy to defend in a viva.

## LLM chatbot design

The chatbot calls a **locally-running** Ollama instance rather than a hosted API. This is a deliberate choice, not an implementation shortcut: the paper's premise is real-time advisory *in data-scarce regions*, and a hosted LLM API requires a live internet connection the target users may not reliably have. Ollama keeps inference entirely on-device. If Ollama isn't installed (e.g. during early development), the chatbot falls back to a small rule-based responder so the endpoint still returns something useful -- see `backend/app/services/llm_service.py`.
