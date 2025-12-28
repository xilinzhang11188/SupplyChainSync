from sqlalchemy import Column, String, Enum
from sqlalchemy.orm import relationship
import enum
from ..database import Base


class UserRole(str, enum.Enum):
    ADMIN = "Admin"
    EDITOR = "Editor"
    LOCATION_EDITOR = "LocationEditor"
    VIEWER = "Viewer"


class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.VIEWER)
    avatar = Column(String, nullable=True)
    assigned_location = Column(String, nullable=True)  # For LocationEditor role
    
    # Relationships
    inventory_logs = relationship("InventoryLog", back_populates="user")