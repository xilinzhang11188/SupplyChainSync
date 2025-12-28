from sqlalchemy import Column, String, Integer, Enum
import enum
from ..database import Base


class ForecastStatus(str, enum.Enum):
    ACTIVE = "Active"
    ARCHIVED = "Archived"


class SalesForecast(Base):
    __tablename__ = "sales_forecasts"
    
    id = Column(String, primary_key=True, index=True)
    product_id = Column(String, nullable=False, index=True)
    product_name = Column(String, nullable=False)
    period = Column(String, nullable=False, index=True)  # e.g., "2023-11"
    target_units = Column(Integer, nullable=False)
    status = Column(Enum(ForecastStatus), nullable=False, default=ForecastStatus.ACTIVE)