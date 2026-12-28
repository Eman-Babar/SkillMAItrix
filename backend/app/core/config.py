from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "SkillMAItrix"
    app_env: str = "development"
    database_url: str = "postgresql+psycopg://skillmatrix:skillmatrix@localhost:5432/skillmatrix"
    jwt_secret: str = "change-this-development-secret"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 15

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

