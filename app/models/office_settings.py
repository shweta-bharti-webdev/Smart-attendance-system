from sqlalchemy import Column, Integer, String, Float, Time

from app.database import Base


class OfficeSettings(Base):

    __tablename__ = "office_settings"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    office_name = Column(
        String,
        nullable=False
    )

    office_latitude = Column(
        Float,
        nullable=False
    )

    office_longitude = Column(
        Float,
        nullable=False
    )

    office_radius = Column(
        Integer,
        default=100
    )

    office_start_time = Column(
        Time,
        nullable=False
    )

    office_end_time = Column(
        Time,
        nullable=False
    )

    grace_minutes = Column(
        Integer,
        default=10
    )

    working_hours = Column(
        Float,
        default=8
    )

    weekend = Column(
        String,
        default="Sunday"
    )