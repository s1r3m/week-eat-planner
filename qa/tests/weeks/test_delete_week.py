import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error
from wep_qa.qa_models import Week


def test_delete_week__created_week__week_deleted(actions, activated_user, week):
    response = actions.user.delete_week(activated_user, week)

    actions.assertion.check_delete_week_response(response)
    actions.assertion.check_user_weeks(activated_user)


def test_delete_week__no_week__error_raised(actions, activated_user):
    missing_id = 'missing_id'
    missing_week = Week(id=missing_id, user=activated_user)

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.delete_week(activated_user, missing_week)

    actions.assertion.check_error_response(exc, Error.WEEK_NOT_FOUND_TPL.fill(missing_id))


def test_delete_week__other_user_week__error_raised(actions, auth_user_2, week):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.delete_week(auth_user_2, week)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(week.id))
