"""Week schemas and conversion of flat meal slots into daily groups."""

from datetime import datetime
from typing import Annotated, Any

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

from week_eat_planner.api.schemas.common import OwnerId, RecordId
from week_eat_planner.api.schemas.meal_slot import MealSlotMinimal, MealSlotRead
from week_eat_planner.db.models import DayOfWeek, Week


class WeekBase(BaseModel):
    """Base schema for week data.

    Attributes:
        name: The name or label for the week.
    """

    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)] = Field(description='Name')


class WeekCreate(WeekBase):
    """Schema for creating a new week."""

    pass


class WeekUpdate(WeekBase):
    """Schema for updating a week's data."""

    pass


class WeekReadMinimal(WeekBase, OwnerId, RecordId):
    """Schema for a minimal representation of a week."""

    created_at: datetime
    meal_slots: list[MealSlotMinimal]

    model_config = ConfigDict(from_attributes=True)


class WeekDayRead(BaseModel):
    """Schema for a single day with meal_slots.

    Attributes:
        name: a day that it represents.
        slots: actual slots of the day.
    """

    name: DayOfWeek
    slots: list[MealSlotRead]


class WeekRead(WeekBase, OwnerId, RecordId):
    """Schema for a detailed representation of a week, including meal slots.

    Attributes:
        week_days: A structured list of days, each containing its assigned meal slots.
    """

    week_days: list[WeekDayRead]

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode='before')
    @classmethod
    def structure_week_days(cls, week: Week) -> dict[str, Any]:
        """Group an ORM week's flat meal slots into one entry per day.

        Args:
            week: ORM week with its meal_slots relationship loaded.

        Returns:
            Week identifiers and name, plus daily groups in DayOfWeek order. Each
            group contains the slots matching that day, including unassigned slots.
        """
        return {
            'id': week.id,
            'user_id': week.user_id,
            'name': week.name,
            'week_days': [
                {
                    'name': day,
                    'slots': [slot for slot in week.meal_slots if slot.day_of_week == day],
                }
                for day in DayOfWeek
            ],
        }
