from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class EventCreate(BaseModel):
    name: str
    venue_capacity: int
    no_show_rate: float
    event_date: Optional[datetime] = None

class EventResponse(BaseModel):
    id: int
    name: str
    venue_capacity: int
    no_show_rate: float
    max_registrations: int
    event_date: Optional[datetime]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class EventDashboard(BaseModel):
    event_id: int
    total_registered: int
    confirmed_count: int
    checked_in_count: int
    waitlisted_count: int
    low_confidence_count: int

class RegisterRequest(BaseModel):
    attendee_name: str
    attendee_email: str

class RegistrationResponse(BaseModel):
    id: int
    event_id: int
    attendee_name: str
    attendee_email: str
    status: str
    confidence: str
    waitlist_position: Optional[int]
    checked_in: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ReconfirmRequest(BaseModel):
    confirmed: bool

class SimulateTimeRequest(BaseModel):
    event_id: int
