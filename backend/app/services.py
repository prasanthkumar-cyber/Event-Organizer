import math
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from .models import Event, Registration
from .schemas import EventCreate, RegisterRequest

def compute_max_registrations(venue_capacity: int, no_show_rate: float) -> int:
    if no_show_rate >= 1.0:
        raise ValueError("No-show rate must be less than 1.0")
    return math.floor(venue_capacity / (1 - no_show_rate))

async def create_event(db: AsyncSession, data: EventCreate) -> Event:
    max_reg = compute_max_registrations(data.venue_capacity, data.no_show_rate)
    event = Event(
        name=data.name,
        venue_capacity=data.venue_capacity,
        no_show_rate=data.no_show_rate,
        max_registrations=max_reg,
        event_date=data.event_date
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event

async def register_attendee(db: AsyncSession, event_id: int, data: RegisterRequest) -> Registration:
    event_result = await db.execute(select(Event).where(Event.id == event_id))
    event = event_result.scalar_one_or_none()
    if not event:
        return None

    count_result = await db.execute(
        select(func.count(Registration.id))
        .where(Registration.event_id == event_id)
        .where(Registration.status.in_(["registered", "confirmed", "promoted"]))
    )
    current_reg_count = count_result.scalar_one()

    reg = Registration(
        event_id=event_id,
        attendee_name=data.attendee_name,
        attendee_email=data.attendee_email,
    )

    if current_reg_count < event.max_registrations:
        reg.status = "registered"
    else:
        reg.status = "waitlisted"
        waitlist_count_result = await db.execute(
            select(func.count(Registration.id))
            .where(Registration.event_id == event_id)
            .where(Registration.status == "waitlisted")
        )
        waitlist_count = waitlist_count_result.scalar_one()
        reg.waitlist_position = waitlist_count + 1

    db.add(reg)
    await db.commit()
    await db.refresh(reg)
    return reg

async def promote_from_waitlist(db: AsyncSession, event_id: int) -> Registration:
    result = await db.execute(
        select(Registration)
        .where(Registration.event_id == event_id)
        .where(Registration.status == "waitlisted")
        .order_by(Registration.waitlist_position.asc())
        .limit(1)
    )
    reg = result.scalar_one_or_none()
    if reg:
        reg.status = "promoted"
        reg.waitlist_position = None
        await db.commit()
        await db.refresh(reg)
        return reg
    return None

async def reconfirm_registration(db: AsyncSession, registration_id: int, confirmed: bool) -> Registration:
    result = await db.execute(select(Registration).where(Registration.id == registration_id))
    reg = result.scalar_one_or_none()
    if not reg:
        return None

    if confirmed:
        reg.status = "confirmed"
        await db.commit()
        await db.refresh(reg)
    else:
        reg.status = "declined"
        await db.commit()
        await promote_from_waitlist(db, reg.event_id)
        await db.refresh(reg)
    return reg

async def simulate_time_check(db: AsyncSession, event_id: int) -> int:
    result = await db.execute(
        select(Registration)
        .where(Registration.event_id == event_id)
        .where(Registration.status == "registered")
    )
    regs = result.scalars().all()
    count = len(regs)
    for reg in regs:
        reg.confidence = "low"
    await db.commit()
    return count

async def get_dashboard_metrics(db: AsyncSession, event_id: int) -> dict:
    result = await db.execute(
        select(Registration.status, Registration.confidence, Registration.checked_in)
        .where(Registration.event_id == event_id)
    )
    regs = result.all()
    
    total_registered = 0
    confirmed_count = 0
    checked_in_count = 0
    waitlisted_count = 0
    low_confidence_count = 0

    for status, confidence, checked_in in regs:
        if status in ["registered", "confirmed", "promoted"]:
            total_registered += 1
        if status == "confirmed":
            confirmed_count += 1
        if checked_in:
            checked_in_count += 1
        if status == "waitlisted":
            waitlisted_count += 1
        if confidence == "low" and status == "registered":
            low_confidence_count += 1

    return {
        "event_id": event_id,
        "total_registered": total_registered,
        "confirmed_count": confirmed_count,
        "checked_in_count": checked_in_count,
        "waitlisted_count": waitlisted_count,
        "low_confidence_count": low_confidence_count,
    }

async def check_in_next(db: AsyncSession, event_id: int) -> Registration:
    result = await db.execute(
        select(Registration)
        .where(Registration.event_id == event_id)
        .where(Registration.status == "confirmed")
        .where(Registration.checked_in == False)
        .order_by(Registration.created_at.asc())
        .limit(1)
    )
    reg = result.scalar_one_or_none()
    if reg:
        reg.checked_in = True
        await db.commit()
        await db.refresh(reg)
    return reg
