from dataclasses import dataclass
from enum import Enum, StrEnum
from http import HTTPStatus

EMAIL = 'user@wep.com'
PASSWORD = 'S3cr3tPa$$'
AUTH_SESSION = 'wep_session'


class DayOfWeek(StrEnum):
    MONDAY = 'MONDAY'
    TUESDAY = 'TUESDAY'
    WEDNESDAY = 'WEDNESDAY'
    THURSDAY = 'THURSDAY'
    FRIDAY = 'FRIDAY'
    SATURDAY = 'SATURDAY'
    SUNDAY = 'SUNDAY'


class MealType(StrEnum):
    BREAKFAST = 'BREAKFAST'
    LUNCH = 'LUNCH'
    DINNER = 'DINNER'
    SNACK = 'SNACK'


@dataclass
class ErrorData:
    code: HTTPStatus
    detail: str


class Error(ErrorData, Enum):
    ALREADY_ACTIVATED_USER = HTTPStatus.CONFLICT, 'A user is already activated'
    BAD_ACTIVATION_TOKEN = HTTPStatus.CONFLICT, 'Bad activation token'
    BAD_CREDENTIALS = HTTPStatus.UNAUTHORIZED, 'Could not validate credentials'
    EMAIL_IS_TAKEN = HTTPStatus.CONFLICT, 'User already exists'
    NO_SESSION_IN_REQUEST = HTTPStatus.UNAUTHORIZED, 'No session token in request'
    AT_LEAST_ONE_SYMBOL = HTTPStatus.UNPROCESSABLE_CONTENT, 'String should have at least 1 character'
    WEEK_FORBIDDEN_TPL = HTTPStatus.FORBIDDEN, 'Week {} forbidden'
    WEEK_NOT_FOUND_TPL = HTTPStatus.CONFLICT, 'Week {} not found'

    def fill(self, *args: str) -> ErrorData:
        return ErrorData(code=self.code, detail=self.detail.format(*args))


class Header(StrEnum):
    COOKIE = 'Cookie'
    SET_COOKIE = 'set-cookie'
