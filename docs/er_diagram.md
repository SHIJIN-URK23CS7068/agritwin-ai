# Entity-Relationship Diagram

Matches the SQLAlchemy models in `backend/app/models/`.

```mermaid
erDiagram
    USERS ||--o{ FARMS : owns
    FARMS ||--o{ CROPS : grows
    FARMS ||--o{ SENSOR_READINGS : produces
    FARMS ||--o{ WEATHER_SNAPSHOTS : has
    FARMS ||--o{ DISEASE_DETECTIONS : has
    FARMS ||--o{ ALERTS : has
    FARMS ||--o{ RECOMMENDATIONS : has
    FARMS ||--o| DIGITAL_TWIN_STATES : "has one live"
    USERS ||--o{ CHAT_MESSAGES : sends
    FARMS ||--o{ CHAT_MESSAGES : "about (optional)"
    CROPS ||--o{ DISEASE_DETECTIONS : "affected (optional)"

    USERS {
        int id PK
        string email
        string hashed_password
        string full_name
        string phone
        string preferred_language
        datetime created_at
    }
    FARMS {
        int id PK
        int owner_id FK
        string name
        float latitude
        float longitude
        float area_hectares
        string soil_type
        datetime created_at
    }
    CROPS {
        int id PK
        int farm_id FK
        string name
        string variety
        date planting_date
        date expected_harvest_date
        string growth_stage
        string status
    }
    SENSOR_READINGS {
        int id PK
        int farm_id FK
        datetime recorded_at
        float soil_moisture_pct
        float soil_temperature_c
        float air_temperature_c
        float humidity_pct
        float soil_ph
        float light_intensity_lux
        float rainfall_mm
        string source
    }
    WEATHER_SNAPSHOTS {
        int id PK
        int farm_id FK
        datetime recorded_at
        float temperature_c
        float humidity_pct
        float rain_probability_pct
        float wind_speed_kmh
        float uv_index
        json raw
    }
    DISEASE_DETECTIONS {
        int id PK
        int farm_id FK
        int crop_id FK
        datetime detected_at
        string image_path
        string disease_name
        float confidence_pct
        string severity
        text recommended_treatment
        text prevention_tips
    }
    ALERTS {
        int id PK
        int farm_id FK
        string alert_type
        string severity
        text message
        bool is_read
        datetime created_at
    }
    RECOMMENDATIONS {
        int id PK
        int farm_id FK
        string recommendation_type
        json payload
        datetime created_at
    }
    CHAT_MESSAGES {
        int id PK
        int user_id FK
        int farm_id FK
        string role
        text content
        string language
        datetime created_at
    }
    DIGITAL_TWIN_STATES {
        int id PK
        int farm_id FK
        datetime updated_at
        string crop_growth_stage
        float soil_moisture_pct
        string weather_condition
        string pest_risk
        float disease_probability_pct
        string irrigation_status
        string fertilizer_status
        float water_usage_liters
        float crop_health_score
        json details
    }
```
