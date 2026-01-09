from fastapi import APIRouter
from pydantic import BaseModel
from services.webrtc_service import create_answer
from core.config import settings

router = APIRouter()

class Offer(BaseModel):
    sdp: str
    type: str

@router.post("/offer")
async def webrtc_offer(offer: Offer):
    answer = await create_answer(offer.sdp, offer.type)
    return answer

@router.post("/start")
async def start_webrtc():
    # 自动生成访问 URL
    url = f"http://{settings.SERVER_HOST}:{settings.SERVER_PORT}/webrtc-client"
    return {"url": url}
