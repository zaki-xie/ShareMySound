from fastapi import APIRouter
from pydantic import BaseModel
from services.webrtc_service import create_answer

router = APIRouter()

class Offer(BaseModel):
    sdp: str
    type: str

@router.post("/offer")
async def webrtc_offer(offer: Offer):
    answer = await create_answer(offer.sdp, offer.type)
    return answer
