import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error
from wep_qa.qa_models import Week


def test_get_week__user_week__week_in_response(actions, activated_user, week):
    response = actions.user.get_week(activated_user, week)
    actions.assertion.check_get_week_response(response, activated_user, week)


def test_get_week__no_session_private_week__error_response(actions, user, week):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(user, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))


def test_get_week__private_other_user_week__error_response(actions, week, auth_user_2):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(auth_user_2, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))


def test_get_week__private_week_no_auth__error_response(actions, week, user):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(user, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))


def test_get_week__no_week__error_raised(actions, activated_user):
    missing_id = 'missing_id'
    missing_week = Week(id=missing_id, name='no week')

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.get_week(activated_user, missing_week)

    actions.assertion.check_error_response(exc, Error.WEEK_NOT_FOUND_TPL.fill(missing_id))
