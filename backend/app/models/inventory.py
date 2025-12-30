from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..database import Base


class Location(str, enum.Enum):
    CHINA = "China"
    MEXICO = "Mexico"
    US_DC = "US_DC"
    US_FACTORY = "US_Factory"
    PRIVATE_STORAGE = "Private_Storage"
    IN_TRANSIT = "InTransit"


class ItemType(str, enum.Enum):
    PART = "Part"
    PRODUCT = "Product"


class InventoryItem(Base):
    __tablename__ = "inventory_items"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    location = Column(Enum(Location), nullable=False, index=True)
    type = Column(Enum(ItemType), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    reorder_threshold = Column(Integer, nullable=False, default=0)
    unit_cost = Column(Float, nullable=False)
    notes = Column(Text, nullable=True)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    logs = relationship("InventoryLog", back_populates="item", cascade="all, delete-orphan")


class LogAction(str, enum.Enum):
    CREATE = "Create"
    UPDATE = "Update"
    DELETE = "Delete"


class InventoryLog(Base):
    __tablename__ = "inventory_logs"
    
    id = Column(String, primary_key=True, index=True)
    item_id = Column(String, ForeignKey("inventory_items.id"), nullable=False, index=True)
    item_name = Column(String, nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    user_name = Column(String, nullable=False)
    action = Column(Enum(LogAction), nullable=False)
    previous_quantity = Column(Integer, nullable=True)
    new_quantity = Column(Integer, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    note = Column(Text, nullable=True)
    
    # Relationships
    item = relationship("InventoryItem", back_populates="logs")
    user = relationship("User", back_populates="inventory_logs")