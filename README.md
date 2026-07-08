# AgriTwin -- Edge-Cloud Digital Twin + Lightweight LLM Farm Advisory

A B.Tech final-year IEEE-conference project: a smart-agriculture platform combining a simulated IoT edge layer, MQTT, a FastAPI/PostgreSQL cloud backend, a per-farm Digital Twin, four ML models, a locally-run lightweight LLM chatbot, and a React dashboard.

**Scope note (read this first):** this is a software-only MVP built for a few weeks' timeline, not a production deployment. Physical IoT hardware is simulated (no ESP32/Raspberry Pi in this repo), and AI models are trained on small, honestly-disclosed datasets (some real, some domain-informed synthetic -- see [Datasets & honesty disclosures](#datasets--honesty-disclosures) below). Every simplification is a deliberate, documented scope decision, not a hidden shortcut.

## Architecture

```mermaid
flowchart LR
    subgraph Edge["Edge Node (simulated)"]
        SG[Sensor Generator] --> LDB[(Local SQLite buffer)]
        LDB --> MQTTC[MQTT Publisher]
    end

    MQTTC -->|MQTT| Broker[[Mosquitto Broker]]
    Broker -->|MQTT subscribe| Sub[Cloud MQTT Subscriber]

    subgraph Cloud["Cloud (FastAPI)"]
        Sub --> DB[(PostgreSQL)]
        Weather[Open-Meteo Client] --> DB
        DB --> Twin[Digital Twin Engine\n60s recompute]
        Twin --> DB
        Twin --> Alerts[Alerts Engine]
        Alerts --> DB
        DB --> AI[AI Models:\nCrop Rec / Irrigation /\nYield / Disease CNN]
        AI --> DB
        Chat[Chatbot Service] <--> LLM[[Ollama -- local LLM]]
        DB --> API[REST API]
        Chat --> API
    end

    API <-->|HTTPS/JSON| Frontend[React Dashboard]
```

- **Edge**: a Python process simulates multi-sensor readings (soil moisture/temp, air temp, humidity, pH, light, rainfall) with realistic diurnal patterns, buffers them locally in SQLite, and publishes over MQTT -- with genuine offline resilience (if the broker is unreachable, readings stay buffered and sync later).
- **Cloud**: FastAPI + PostgreSQL + JWT auth. A background MQTT subscriber ingests sensor data; APScheduler jobs recompute each farm's Digital Twin every 60s and refresh weather every 15 minutes.
- **Digital Twin**: a live per-farm virtual model (growth stage, soil moisture, weather, pest risk, disease probability, irrigation/fertilizer status, water usage, crop health score).
- **AI models**: crop recommendation (RandomForest), irrigation prediction (RandomForest regressor), yield prediction (RandomForest regressor), and a real tomato disease classifier (MobileNetV3-Small fine-tuned on a small real PlantVillage subset).
- **LLM chatbot**: calls a locally-running Ollama instance (`phi3:mini` or `gemma2:2b`) -- genuinely offline-capable, which is the point of the "data-scarce region" framing. Falls back to a rule-based responder if Ollama isn't installed.
- **Frontend**: React + Vite + Tailwind, with live sensor charts (Recharts), a field map (react-leaflet), alerts, disease-detection upload, recommendation tools, and the chatbot.

See [docs/architecture.md](docs/architecture.md) for more detail and [docs/er_diagram.md](docs/er_diagram.md) for the database schema.

## Folder structure

```
farmtwin_ai/
  backend/           FastAPI app (models, routers, services, ML training + artifacts)
  edge_simulator/     Simulated edge node (sensor generator, MQTT publisher, local buffer)
  frontend/           React + Vite + Tailwind dashboard
  mosquitto/          Mosquitto broker config (used by docker-compose)
  scripts/            Dev-only helper scripts (e.g. a pure-Python MQTT broker for local dev without Docker)
  docs/               Architecture, ER diagram, deployment guide
  docker-compose.yml  Full-stack orchestration (postgres, mosquitto, backend, edge-simulator, frontend, ollama)
```

## Running it

### Option A -- Docker Compose (the intended full-stack demo)

Requires Docker Desktop. From `farmtwin_ai/`:

```bash
docker compose up --build
```

Then: frontend at `http://localhost:5174`, backend Swagger docs at `http://localhost:8000/docs`.

To use the real LLM instead of the fallback responder, pull a model into the `ollama` container once it's running:

```bash
docker compose exec ollama ollama pull phi3:mini
```

### Option B -- native dev (no Docker, what was used to build/verify this project)

1. **Backend** (from `backend/`): `pip install -r requirements.txt`, then `uvicorn app.main:app --reload --port 8000`. Defaults to a local SQLite file (no Postgres needed for dev).
2. **MQTT broker**: either install Mosquitto, or run the included dev-only pure-Python broker: `python scripts/dev_mqtt_broker.py` (needs `pip install amqtt`).
3. **Edge simulator** (from `edge_simulator/`): `pip install -r requirements.txt`, then `python simulator.py`.
4. **Frontend** (from `frontend/`): `npm install`, then `npm run dev` (serves on port 5174 by default).
5. **LLM (optional)**: install [Ollama](https://ollama.com), then `ollama pull phi3:mini`. Without it, the chatbot still works via its rule-based fallback.

### Training the AI models

The trained model artifacts in `backend/app/ml/artifacts/` are already included, but to retrain from scratch (from `backend/`):

```bash
python -m app.ml.train_crop_recommendation
python -m app.ml.train_irrigation
python -m app.ml.train_yield
python -m app.ml.download_disease_dataset   # pulls a small real PlantVillage subset
python -m app.ml.train_disease_cnn
```

## Datasets & honesty disclosures

For an IEEE submission, every claim needs to be defensible -- so here's exactly what each model was trained on:

| Model | Data source | Honest framing |
|---|---|---|
| Crop recommendation | Synthetic, sampled from published typical N-P-K/climate requirement ranges per crop (`backend/app/ml/data_gen.py`) | Learned the intended agronomic heuristic; not validated against real farm records |
| Irrigation prediction | Synthetic, generated from an explicit underlying formula (`data_gen.py`) | Same as above -- the model recovers a designed heuristic, report it as such |
| Yield prediction | Synthetic, same approach | Same as above |
| Disease detection | **Real photos** -- a small subset (15 train / 5 val per class) of the public PlantVillage dataset, 10 tomato disease/healthy classes, pulled directly from the [canonical GitHub repo](https://github.com/spMohanty/PlantVillage-Dataset) | Real data, honestly small-scale: 78% validation accuracy on only 5 images/class -- report this as an MVP-scale result, not a benchmark claim |

This mirrors the same disclosure discipline used in the AgriCompound AI project: synthetic/small-scale data is fine for an MVP as long as it's stated plainly, never dressed up as more than it is.

## What's simulated vs. real in this MVP

| Component | Status |
|---|---|
| IoT sensors | Simulated (no physical ESP32/RPi/sensors) |
| MQTT | **Real** broker (Mosquitto in Docker, or the included dev broker) |
| Cloud backend, DB, auth, digital twin, alerts | **Real**, fully working |
| Weather | **Real** (Open-Meteo, live API) |
| AI models | Real trained models (see disclosure table above) |
| LLM chatbot | **Real** when Ollama is installed; rule-based fallback otherwise |
| Cloud deployment (AWS/Azure/GCP) | **Not provisioned** -- see [docs/deployment_guide.md](docs/deployment_guide.md) for how you would deploy this, without incurring cloud costs to build it |

## Deferred / out of scope for this MVP

- Real IoT hardware integration
- YOLOv8 bounding-box disease detection (used image classification instead -- no bounding-box-labeled data available)
- Actual cloud provisioning (guide only, see docs/deployment_guide.md)
- Redis caching
- Full PWA/offline service worker
- Full formal document suite (SRS, UML sequence diagrams, testing report, PPT, IEEE paper prose) -- build these once the system is stable, they're faster and more accurate to write against a real running system than to speculate in advance
