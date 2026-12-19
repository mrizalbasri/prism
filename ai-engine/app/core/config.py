import json
from functools import lru_cache
from typing import List, Union
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings validated with Pydantic V2."""

    PROJECT_NAME: str = "PRISM AI Engine"
    VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Server configuration
    HOST: str = "127.0.0.1"
    PORT: int = 8000

    # Internal security token for Next.js <-> FastAPI communication
    INTERNAL_API_KEY: Union[str, None] = None

    # CORS origins
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # LLM Services
    LLM_PROVIDER: str = "gemini"
    GEMINI_API_KEY: Union[str, None] = None
    GEMINI_BASE_URL: Union[str, None] = None
    GEMINI_MODEL: str = "gemini-3.6-flash"

    MINIMAX_API_KEY: Union[str, None] = None
    MINIMAX_BASE_URL: str = "https://api.tokenrouter.com/v1"
    MINIMAX_MODEL: str = "MiniMax-M3"


    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        return v

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @model_validator(mode="after")
    def validate_internal_api_key(self) -> "Settings":
        if self.ENVIRONMENT.lower() in {"production", "staging"}:
            if not self.INTERNAL_API_KEY or self.INTERNAL_API_KEY == "prism_internal_secret_change_me":
                raise ValueError("INTERNAL_API_KEY must be configured in production and staging")
        return self


@lru_cache()
def get_settings() -> Settings:
    """Cached settings singleton."""
    return Settings()


settings = get_settings()
