from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
import bcrypt
from models import (
    User, UserCreate, GameMonitoringSettings, GameMonitoringUpdate,
    ChatAnalysisRequest, ChatAnalysisResponse, AIClassifierResponse,
    RiskEvent, Alert, BlockedUser, BlockUserRequest,
    PINVerifyRequest, PINChangeRequest, PINResponse, RiskLevel
)
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Get API key
API_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# AI Safety Classifier
async def classify_chat(game: str, messages: list) -> AIClassifierResponse:
    """
    Use AI to classify chat messages as SAFE, SUSPICIOUS, or DANGEROUS
    """
    system_message = """You are an AI safety classifier monitoring game chats for child safety.

TASK:
- Read all messages
- Consider last 10-20 messages contextually
- Classify into: SAFE, SUSPICIOUS, or DANGEROUS

DETECTION PRIORITY:
- Personal info requests (age, city, school, phone, address)
- Sexual/inappropriate comments
- Attempts to move to private apps (Discord, WhatsApp, Snapchat)
- Grooming patterns
- Threats/blackmail
- Bullying/harassment
- Manipulation ("keep this secret", "don't tell parents")
- Self-harm encouragement
- Coded language indicating risks

OUTPUT FORMAT (MUST be JSON):
{
  "label": "SAFE" | "SUSPICIOUS" | "DANGEROUS",
  "confidence": 0.0-1.0,
  "reason": "Short explanation"
}

RULES:
- If unsure between SAFE and SUSPICIOUS → choose SUSPICIOUS
- If unsure between SUSPICIOUS and DANGEROUS → choose DANGEROUS
- No extra text outside JSON"""

    # Format messages for AI
    messages_text = "\n".join([
        f"{msg['sender']}: {msg['text']}" for msg in messages
    ])
    
    user_message_text = f"""Game: {game}

Messages:
{messages_text}

Analyze these messages and respond with JSON only."""

    try:
        # Initialize chat with OpenAI GPT-4o
        chat = LlmChat(
            api_key=API_KEY,
            session_id=f"classifier_{game}",
            system_message=system_message
        ).with_model("openai", "gpt-4o")
        
        user_message = UserMessage(text=user_message_text)
        response = await chat.send_message(user_message)
        
        # Parse JSON response
        response_text = response.strip()
        # Remove markdown code blocks if present
        if response_text.startswith("```"):
            response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:]
        response_text = response_text.strip()
        
        result = json.loads(response_text)
        
        return AIClassifierResponse(
            label=RiskLevel(result["label"]),
            confidence=result["confidence"],
            reason=result["reason"]
        )
    except Exception as e:
        logger.error(f"AI Classification error: {str(e)}")
        # Default to suspicious if error
        return AIClassifierResponse(
            label=RiskLevel.SUSPICIOUS,
            confidence=0.5,
            reason=f"Error analyzing chat: {str(e)}"
        )


# ===== USER MANAGEMENT =====

@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    """Create a new user with parent PIN"""
    # Hash the PIN
    hashed_pin = bcrypt.hashpw(user_data.parent_pin.encode('utf-8'), bcrypt.gensalt())
    
    user = User(
        role=user_data.role,
        age=user_data.age,
        parent_name=user_data.parent_name,
        parent_phone=user_data.parent_phone,
        parent_pin=hashed_pin.decode('utf-8')
    )
    
    await db.users.insert_one(user.dict())
    
    # Create default game monitoring settings
    settings = GameMonitoringSettings(
        user_id=user.id,
        monitor_roblox=True,
        monitor_minecraft=True
    )
    await db.game_settings.insert_one(settings.dict())
    
    return user


@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    """Get user by ID"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)


# ===== PIN MANAGEMENT =====

@api_router.post("/pin/verify", response_model=PINResponse)
async def verify_pin(request: PINVerifyRequest):
    """Verify parent PIN"""
    user = await db.users.find_one({"id": request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    is_valid = bcrypt.checkpw(
        request.pin.encode('utf-8'),
        user['parent_pin'].encode('utf-8')
    )
    
    return PINResponse(
        success=is_valid,
        message="PIN verified" if is_valid else "Invalid PIN"
    )


@api_router.post("/pin/change", response_model=PINResponse)
async def change_pin(request: PINChangeRequest):
    """Change parent PIN"""
    user = await db.users.find_one({"id": request.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Verify current PIN
    is_valid = bcrypt.checkpw(
        request.current_pin.encode('utf-8'),
        user['parent_pin'].encode('utf-8')
    )
    
    if not is_valid:
        return PINResponse(success=False, message="Current PIN is incorrect")
    
    # Hash new PIN
    new_hashed_pin = bcrypt.hashpw(request.new_pin.encode('utf-8'), bcrypt.gensalt())
    
    # Update in database
    await db.users.update_one(
        {"id": request.user_id},
        {"$set": {"parent_pin": new_hashed_pin.decode('utf-8')}}
    )
    
    return PINResponse(success=True, message="PIN updated successfully")


# ===== GAME MONITORING SETTINGS =====

@api_router.get("/settings/{user_id}", response_model=GameMonitoringSettings)
async def get_settings(user_id: str):
    """Get game monitoring settings"""
    settings = await db.game_settings.find_one({"user_id": user_id})
    if not settings:
        # Create default settings
        settings = GameMonitoringSettings(user_id=user_id)
        await db.game_settings.insert_one(settings.dict())
    return GameMonitoringSettings(**settings)


@api_router.put("/settings/{user_id}", response_model=GameMonitoringSettings)
async def update_settings(user_id: str, update: GameMonitoringUpdate):
    """Update game monitoring settings"""
    settings = await db.game_settings.find_one({"user_id": user_id})
    if not settings:
        raise HTTPException(status_code=404, detail="Settings not found")
    
    update_data = {}
    if update.monitor_roblox is not None:
        update_data["monitor_roblox"] = update.monitor_roblox
    if update.monitor_minecraft is not None:
        update_data["monitor_minecraft"] = update.monitor_minecraft
    
    from datetime import datetime
    update_data["updated_at"] = datetime.utcnow()
    
    await db.game_settings.update_one(
        {"user_id": user_id},
        {"$set": update_data}
    )
    
    updated = await db.game_settings.find_one({"user_id": user_id})
    return GameMonitoringSettings(**updated)


# ===== CHAT ANALYSIS =====

@api_router.post("/analyze", response_model=ChatAnalysisResponse)
async def analyze_chat(request: ChatAnalysisRequest):
    """Analyze chat messages for safety"""
    # Convert messages to dict format
    messages = [msg.dict() for msg in request.messages]
    
    # Classify using AI
    analysis = await classify_chat(request.game, messages)
    
    # Create risk event
    message_snippet = " | ".join([f"{m['sender']}: {m['text'][:50]}" for m in messages[-3:]])
    
    risk_event = RiskEvent(
        user_id=request.user_id,
        game=request.game,
        risk_level=analysis.label,
        confidence=analysis.confidence,
        reason=analysis.reason,
        message_snippet=message_snippet
    )
    await db.risk_events.insert_one(risk_event.dict())
    
    # Determine if should alert
    should_alert = analysis.label in [RiskLevel.SUSPICIOUS, RiskLevel.DANGEROUS]
    alert_id = None
    
    if should_alert:
        # Create alert
        alert = Alert(
            user_id=request.user_id,
            game=request.game,
            risk_level=analysis.label,
            message=f"{analysis.label.value} chat detected in {request.game}",
            details=analysis.reason
        )
        await db.alerts.insert_one(alert.dict())
        alert_id = alert.id
    
    return ChatAnalysisResponse(
        analysis=analysis,
        should_alert=should_alert,
        alert_id=alert_id
    )


# ===== ALERTS =====

@api_router.get("/alerts/{user_id}", response_model=List[Alert])
async def get_alerts(user_id: str):
    """Get all alerts for user"""
    alerts = await db.alerts.find({"user_id": user_id}).sort("created_at", -1).to_list(100)
    return [Alert(**alert) for alert in alerts]


@api_router.put("/alerts/{alert_id}/read")
async def mark_alert_read(alert_id: str):
    """Mark alert as read"""
    result = await db.alerts.update_one(
        {"id": alert_id},
        {"$set": {"read": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"success": True}


# ===== BLOCKED USERS =====

@api_router.post("/blocked/{user_id}", response_model=BlockedUser)
async def block_user(user_id: str, request: BlockUserRequest):
    """Block a user"""
    blocked = BlockedUser(
        user_id=user_id,
        game=request.game,
        blocked_username=request.blocked_username,
        reason=request.reason
    )
    await db.blocked_users.insert_one(blocked.dict())
    return blocked


@api_router.get("/blocked/{user_id}", response_model=List[BlockedUser])
async def get_blocked_users(user_id: str):
    """Get blocked users"""
    blocked = await db.blocked_users.find({"user_id": user_id}).to_list(100)
    return [BlockedUser(**b) for b in blocked]


# ===== APP RESET =====

@api_router.delete("/reset/{user_id}")
async def reset_app(user_id: str):
    """Reset all user data"""
    await db.users.delete_many({"id": user_id})
    await db.game_settings.delete_many({"user_id": user_id})
    await db.risk_events.delete_many({"user_id": user_id})
    await db.alerts.delete_many({"user_id": user_id})
    await db.blocked_users.delete_many({"user_id": user_id})
    return {"success": True, "message": "All user data deleted"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
