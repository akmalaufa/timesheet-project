# ==============================================================================
# CENTRALIZED CONFIGURATION: TIMESHEET CDC ENGINE
# Standard: 12-Factor App (Strict Environment Variables, Zero Hardcoded Values)
# ==============================================================================

import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Muat file .env jika variabel lingkungan belum terpasang di sistem/container
if not os.getenv("POSTGRES_HOST"):
    current_dir = Path(__file__).resolve().parent
    env_paths = [
        current_dir / ".env",
        current_dir.parent / ".env",
    ]
    for env_path in env_paths:
        if env_path.exists():
            load_dotenv(dotenv_path=env_path)
            break


def get_required_env(key: str) -> str:
    """Mengambil environment variable dengan validasi ketat (Fail-Fast jika tidak ada)."""
    val = os.getenv(key)
    if val is None or val.strip() == "":
        raise ValueError(
            f"[Config Error] Variabel lingkungan '{key}' wajib didefinisikan di file .env dan tidak boleh kosong!"
        )
    return val.strip()


class PostgresConfig:
    HOST: str = get_required_env("POSTGRES_HOST")
    PORT: int = int(get_required_env("POSTGRES_PORT"))
    DB: str = get_required_env("POSTGRES_DB")
    USER: str = get_required_env("POSTGRES_USER")
    PASSWORD: str = get_required_env("POSTGRES_PASSWORD")
    
    # Logical Replication Slot Settings
    SLOT_NAME: str = get_required_env("CDC_SLOT_NAME")
    PLUGIN: str = get_required_env("CDC_PLUGIN")

    @classmethod
    def get_dsn(cls) -> str:
        return f"dbname={cls.DB} user={cls.USER} password={cls.PASSWORD} host={cls.HOST} port={cls.PORT}"


class MongoConfig:
    HOST: str = get_required_env("MONGO_HOST")
    PORT: int = int(get_required_env("MONGO_PORT"))
    USER: str = get_required_env("MONGO_INITDB_ROOT_USERNAME")
    PASSWORD: str = get_required_env("MONGO_INITDB_ROOT_PASSWORD")
    DB: str = get_required_env("MONGO_DB")
    
    # Target Collections dari .env
    PROJECTION_COLLECTION: str = get_required_env("MONGO_PROJECTION_COLLECTION")
    CHECKPOINT_COLLECTION: str = get_required_env("MONGO_CHECKPOINT_COLLECTION")

    @classmethod
    def get_uri(cls) -> str:
        return f"mongodb://{cls.USER}:{cls.PASSWORD}@{cls.HOST}:{cls.PORT}/{cls.DB}?authSource=admin"


if __name__ == "__main__":
    print("=================================================================")
    print(" VERIFIKASI KONFIGURASI CDC ENGINE (100% DINAMIS DARI .ENV)")
    print("=================================================================")
    print(f"PostgreSQL Target     : {PostgresConfig.HOST}:{PostgresConfig.PORT} / DB: '{PostgresConfig.DB}' (User: '{PostgresConfig.USER}')")
    print(f"Replication Slot      : '{PostgresConfig.SLOT_NAME}' (Plugin: '{PostgresConfig.PLUGIN}')")
    print(f"MongoDB Target        : {MongoConfig.HOST}:{MongoConfig.PORT} / DB: '{MongoConfig.DB}' (User: '{MongoConfig.USER}')")
    print(f"Projection Collection : '{MongoConfig.PROJECTION_COLLECTION}'")
    print(f"Checkpoint Collection : '{MongoConfig.CHECKPOINT_COLLECTION}'")
    print(f"Connection URI        : {MongoConfig.get_uri()}")
    print("=================================================================")
    print("Status: SEMUA VARIABEL LENGKAP & VALID (ZERO HARDCODE)")
    print("=================================================================")
