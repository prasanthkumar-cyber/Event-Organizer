from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..schemas import SimulateTimeRequest
from ..services import simulate_time_check

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.post("/simulate-time")
async def simulate_time(data: SimulateTimeRequest, db: AsyncSession = Depends(get_db)):
    count = await simulate_time_check(db, data.event_id)
    return {"message": f"Simulated time check. Updated {count} registrations to low confidence."}
