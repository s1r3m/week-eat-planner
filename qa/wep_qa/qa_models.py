from dataclasses import dataclass, field

from wep_qa.constants import PASSWORD, DayOfWeek, MealType
from wep_qa.utils import get_unique_number


@dataclass(slots=True)
class MealSlot:
    id: str
    recipe_id: str | None
    day_of_week: DayOfWeek
    meal_type: MealType


@dataclass(slots=True)
class Week:
    user: User
    id: str | None = None
    name: str = field(default_factory=lambda: f'Week_{get_unique_number()}')
    meal_slots: list[MealSlot] = field(default_factory=list)


@dataclass(slots=True)
class User:
    email: str
    username: str
    is_email_activated: bool = False
    activation_token: str | None = None
    session: str = ''
    password: str = PASSWORD
    id: str | None = None
    weeks: list[Week] = field(default_factory=list)

    def __hash__(self) -> int:
        return hash(id)


@dataclass(slots=True)
class Repo:
    users: set[User] = field(default_factory=set)
