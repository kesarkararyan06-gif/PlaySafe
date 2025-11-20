from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    PARENT = "parent"
    TEEN = "teen"
    KID = "kid"


class RiskLevel(str, Enum):
    SAFE = "SAFE"
    SUSPICIOUS = "SUSPICIOUS"
    DANGEROUS = "DANGEROUS"


# User Model
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    role: UserRole
    age: Optional[int] = None
    parent_name: str
    parent_phone: str
    parent_pin: str  # Hashed
    created_at: datetime = Field(default_factory=datetime.utcnow)
    

class UserCreate(BaseModel):
    role: UserRole
    age: Optional[int] = None
    parent_name: str
    parent_phone: str
    parent_pin: str


# Game Monitoring Settings
class GameMonitoringSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    user_id: str
    monitor_roblox: bool = True
    monitor_minecraft: bool = True
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class GameMonitoringUpdate(BaseModel):
    monitor_roblox: Optional[bool] = None
    monitor_minecraft: Optional[bool] = None


# Chat Message
class ChatMessage(BaseModel):
    sender: Literal["child", "other"]
    text: str
    timestamp: Optional[str] = None


class ChatAnalysisRequest(BaseModel):
    user_id: str
    game: str  # "Roblox" or "Minecraft"
    messages: List[ChatMessage]


class AIClassifierResponse(BaseModel):
    label: RiskLevel
    confidence: float
    reason: str


class ChatAnalysisResponse(BaseModel):
    analysis: AIClassifierResponse
    should_alert: bool
    alert_id: Optional[str] = None


# Risk Event
class RiskEvent(BaseModel):
    id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    user_id: str
    game: str
    risk_level: RiskLevel
    confidence: float
    reason: str
    message_snippet: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Alert
class Alert(BaseModel):
    id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    user_id: str
    game: str
    risk_level: RiskLevel
    message: str
    details: str
    read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Blocked User
class BlockedUser(BaseModel):
    id: str = Field(default_factory=lambda: str(__import__('uuid').uuid4()))
    user_id: str
    game: str
    blocked_username: str
    reason: str
    blocked_at: datetime = Field(default_factory=datetime.utcnow)


class BlockUserRequest(BaseModel):
    game: str
    blocked_username: str
    reason: str


# PIN Management
class PINVerifyRequest(BaseModel):
    user_id: str
    pin: str


class PINChangeRequest(BaseModel):
    user_id: str
    current_pin: str
    new_pin: str


class PINResponse(BaseModel):
    success: bool
    message: str
