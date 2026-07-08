from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Falls back to a local SQLite file so the API runs with zero external
    # dependencies during development; docker-compose overrides this to Postgres.
    database_url: str = "sqlite:///./farmtwin.db"

    jwt_secret_key: str = "change-me-in-prod"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24

    mqtt_broker_host: str = "localhost"
    mqtt_broker_port: int = 1883
    mqtt_sensor_topic: str = "farmtwin/+/sensors"

    open_meteo_base_url: str = "https://api.open-meteo.com/v1/forecast"

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "phi3:mini"

    digital_twin_refresh_seconds: int = 60


settings = Settings()
