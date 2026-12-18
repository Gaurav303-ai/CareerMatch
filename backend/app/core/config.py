from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: SecretStr | None = None
    allow_demo_user_in_production: bool = False
    gemini_api_key: SecretStr | None = None
    app_env: str = "production"
    supabase_url: str | None = None
    supabase_service_role_key: SecretStr | None = None
    default_user_id: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
