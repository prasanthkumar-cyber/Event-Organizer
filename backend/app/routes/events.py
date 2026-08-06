from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from ..database import get_db
from ..schemas import EventCreate, EventResponse, RegisterRequest, RegistrationResponse, EventDashboard
from ..services import (
    create_event, 
    register_attendee, 
    get_dashboard_metrics, 
    check_in_next
)
from ..models import Event

router = APIRouter(prefix="/api/events", tags=["events"])

@router.post("/", response_model=EventResponse)
async def create_new_event(data: EventCreate, db: AsyncSession = Depends(get_db)):
    try:
        return await create_event(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[EventResponse])
async def list_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event))
    return list(result.scalars().all())

@router.get("/{event_id}", response_model=EventResponse)
async def get_event(event_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.post("/{event_id}/register", response_model=RegistrationResponse)
async def register(event_id: int, data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    reg = await register_attendee(db, event_id, data)
    if not reg:
        raise HTTPException(status_code=404, detail="Event not found")
    return reg

@router.get("/{event_id}/dashboard", response_model=EventDashboard)
async def dashboard(event_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    metrics = await get_dashboard_metrics(db, event_id)
    return metrics

@router.post("/{event_id}/checkin", response_model=RegistrationResponse)
async def checkin(event_id: int, db: AsyncSession = Depends(get_db)):
    reg = await check_in_next(db, event_id)
    if not reg:
        raise HTTPException(status_code=404, detail="No confirmed attendee waiting to check in")
    return reg
