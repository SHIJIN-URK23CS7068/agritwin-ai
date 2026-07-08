"""Local SQLite buffer for the edge node -- readings are always written here
first, then a best-effort attempt is made to publish over MQTT / sync to the
cloud. If that fails (no connectivity), the row simply stays unsynced and
gets retried on a later tick -- this is the "store data locally ...
synchronize with cloud when connectivity returns" edge-computing requirement.
"""

import json
import sqlite3
from contextlib import closing

from config import LOCAL_DB_PATH

_SCHEMA = """
CREATE TABLE IF NOT EXISTS readings_buffer (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farm_id INTEGER NOT NULL,
    payload TEXT NOT NULL,
    created_at REAL NOT NULL,
    synced INTEGER NOT NULL DEFAULT 0
)
"""


def init_db() -> None:
    with closing(sqlite3.connect(LOCAL_DB_PATH)) as conn:
        conn.execute(_SCHEMA)
        conn.commit()


def buffer_reading(reading: dict, created_at: float) -> int:
    with closing(sqlite3.connect(LOCAL_DB_PATH)) as conn:
        cur = conn.execute(
            "INSERT INTO readings_buffer (farm_id, payload, created_at, synced) VALUES (?, ?, ?, 0)",
            (reading["farm_id"], json.dumps(reading), created_at),
        )
        conn.commit()
        return cur.lastrowid


def mark_synced(row_id: int) -> None:
    with closing(sqlite3.connect(LOCAL_DB_PATH)) as conn:
        conn.execute("UPDATE readings_buffer SET synced = 1 WHERE id = ?", (row_id,))
        conn.commit()


def get_unsynced(limit: int = 100) -> list[tuple[int, dict]]:
    with closing(sqlite3.connect(LOCAL_DB_PATH)) as conn:
        rows = conn.execute(
            "SELECT id, payload FROM readings_buffer WHERE synced = 0 ORDER BY id ASC LIMIT ?",
            (limit,),
        ).fetchall()
        return [(row_id, json.loads(payload)) for row_id, payload in rows]
