# Deployment Guide (AWS / Azure / GCP)

**Nothing described here has been provisioned or deployed.** This is a guide for *how you would* deploy this system to a real cloud, written so the choice is documented for the report/paper without spending money building it. The MVP itself runs entirely locally via `docker compose up` (see the root README).

The `docker-compose.yml` in this repo maps cleanly onto managed equivalents on any major cloud:

| Local service | AWS | Azure | GCP |
|---|---|---|---|
| `backend` (FastAPI container) | ECS Fargate / App Runner | Container Apps / App Service | Cloud Run |
| `frontend` (static build) | S3 + CloudFront | Static Web Apps | Cloud Storage + Cloud CDN |
| `postgres` | RDS for PostgreSQL | Azure Database for PostgreSQL | Cloud SQL for PostgreSQL |
| `mosquitto` | IoT Core (or self-hosted Mosquitto on EC2) | Azure IoT Hub | Cloud IoT Core equivalent / self-hosted on Compute Engine |
| `ollama` | EC2 with GPU (g4/g5 instance) for real-time inference | Azure VM with GPU | Compute Engine with GPU |
| `edge-simulator` | Would not be deployed to cloud in production -- it stands in for real ESP32/Raspberry Pi devices at farm sites | same | same |

## Suggested minimal production path (any provider)

1. **Database**: managed Postgres (RDS/Azure DB/Cloud SQL) -- don't self-host Postgres in production, get automatic backups/patching for free.
2. **Backend**: containerized FastAPI app behind a managed container runtime (Fargate/Cloud Run/Container Apps) -- these scale to zero when idle, which matters for a low-traffic agricultural advisory tool.
3. **MQTT ingestion**: for real hardware, a managed IoT message broker (AWS IoT Core, Azure IoT Hub) handles device auth/TLS certificates properly -- self-hosted Mosquitto (as used in this MVP) is fine for a demo but not for internet-facing production device traffic.
4. **LLM**: real-time local inference needs a GPU instance if you want low latency; alternatively, keep inference at the edge device itself (a Jetson Nano or similar) once real hardware is introduced, which is actually closer to the paper's "data-scarce region" framing than a cloud GPU would be.
5. **Frontend**: static build behind a CDN (S3+CloudFront / Cloud Storage+CDN / Static Web Apps) -- cheap, fast, no server to manage.
6. **Secrets**: move `JWT_SECRET_KEY` and any API keys out of `.env` files into the provider's secret manager (AWS Secrets Manager / Azure Key Vault / GCP Secret Manager) before any real deployment.

## Environment variables to change before any real deployment

- `JWT_SECRET_KEY` -- generate a real random secret, never use the `.env.example` default.
- `DATABASE_URL` -- point at the managed Postgres instance's connection string.
- `MQTT_BROKER_HOST` / `MQTT_BROKER_PORT` -- point at the managed IoT broker or a properly secured (TLS, authenticated) Mosquitto deployment, not the anonymous-auth config used for local dev (`mosquitto/mosquitto.conf`).
- `OLLAMA_BASE_URL` -- point at wherever the LLM is actually hosted.
