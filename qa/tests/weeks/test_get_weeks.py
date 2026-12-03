import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error


def test_get_weeks__no_weeks__empty_response(actions, activated_user):
    response = actions.user.get_weeks(activated_user)
    actions.assertion.check_weeks_response(response, activated_user)


def test_get_weeks__user_weeks__week_in_response(actions, activated_user, week, week_2):
    response = actions.user.get_weeks(activated_user)
    actions.assertion.check_weeks_response(response, activated_user, week, week_2)


@pytest.mark.usefixtures('week')
def test_get_weeks__no_weeks__no_weeks_in_response(actions, auth_user_2, user_2_week):
    response = actions.user.get_weeks(auth_user_2)
    actions.assertion.check_weeks_response(response, auth_user_2, user_2_week)


def test_get_weeks__no_session__error_raised(actions, user):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_weeks(user)

    actions.assertion.check_error_response(exc, Error.NO_SESSION_IN_REQUEST)
