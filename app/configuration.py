from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


# 步骤 2：定义配置类，清晰声明所有配置项及其默认值、类型
class Settings(BaseSettings):
    # 模型配置（可扩展）
    model_config = SettingsConfigDict(
        env_file=".env",  # 从项目根目录的 .env 文件加载
        env_file_encoding="utf-8",
        case_sensitive=False,  # 环境变量名不区分大小写
        extra="ignore",  # .env 里未在模型中声明的键不导致校验失败
    )
    # ========== HEAD模型配置 ==========
    head_model_name:str=Field(default="",description="主agent模型")
    base_url:str=Field(default="",description="deepseekURL")
    api_key:str=Field(default="",description="deepseekAPIKey")


    # ========== 模型配置 ==========
    openrouter_api_key: str = Field(default="", description="OpenRouter API密钥")
    model_name: str = Field(default="", description="主模型名称")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="生成温度")
    max_tokens: int = Field(default=1024, ge=1, description="最大生成token数")
    model_provider: str = Field(default="openrouter")


    debug: bool=False

# 步骤 3：在应用入口处实例化，获取配置对象
settings = Settings(debug=False)

# print(settings.model_dump())
