from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..schemas import ReconfirmRequest, RegistrationResponse
from ..services import reconfirm_registration

router = APIRouter(prefix="/api/registrations", tags=["registrations"])

@router.post("/{registration_id}/reconfirm", response_model=RegistrationResponse)
async def reconfirm(registration_id: int, data: ReconfirmRequest, db: AsyncSession = Depends(get_db)):
    reg = await reconfirm_registration(db, registration_id, data.confirmed)
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    return reg
