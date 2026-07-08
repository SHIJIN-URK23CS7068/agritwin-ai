from contextlib import asynccontextmanager

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401 -- ensures all models are registered on Base before create_all
from app.config import settings
from app.database import Base, engine
from app.routers import alerts, auth, chatbot, digital_twin, farms, public, recommendations, sensors, weather
from app.services.digital_twin_engine import recompute_all_twins
from app.services.mqtt_subscriber import subscriber
from app.services.weather_service import scheduled_refresh_all_weather

scheduler = BackgroundScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    subscriber.start()
    scheduler.add_job(
        recompute_all_twins,
        "interval",
        seconds=settings.digital_twin_refresh_seconds,
        id="digital_twin_refresh",
    )
    scheduler.add_job(
        scheduled_refresh_all_weather,
        "interval",
        minutes=15,
        id="weather_refresh",
    )
    scheduler.start()
    yield
    scheduler.shutdown(wait=False)
    subscriber.stop()


app = FastAPI(title="AgriTwin API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(farms.router)
app.include_router(sensors.router)
app.include_router(digital_twin.router)
app.include_router(recommendations.router)
app.include_router(weather.router)
app.include_router(alerts.router)
app.include_router(chatbot.router)
app.include_router(public.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
