from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from .database import Base

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    venue_capacity = Column(Integer, nullable=False)
    no_show_rate = Column(Float, nullable=False)
    max_registrations = Column(Integer, nullable=False)
    event_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Registration(Base):
    __tablename__ = "registrations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    attendee_name = Column(String, nullable=False)
    attendee_email = Column(String, nullable=False)
    status = Column(String, default="registered")
    confidence = Column(String, default="high")
    waitlist_position = Column(Integer, nullable=True)
    checked_in = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
