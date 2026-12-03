import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error


def test_get_week__user_week__week_in_response(actions, activated_user, week):
    response = actions.user.get_week(activated_user, week)
    actions.assertion.check_get_week_response(response, activated_user, week)


def test_get_week__no_session_private_week__error_response(actions, user, week):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(user, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))


def test_get_week__private_other_user_week__error_response(actions, week, user_2):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(user_2, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))
