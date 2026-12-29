import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error
from wep_qa.qa_models import Week

VALID_NAME = 'new valid name'


def test_edit_week__new_name__week_renamed(actions, activated_user, week):
    response = actions.user.rename_week(activated_user, week, VALID_NAME)

    actions.assertion.check_edit_week_response(response, week)
    actions.assertion.check_user_weeks(activated_user)


def test_edit_week__empty_name__error_response(actions, activated_user, week):
    bad_name = ''

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.rename_week(activated_user, week, bad_name)

    actions.assertion.check_validation_error_response(exc, Error.AT_LEAST_ONE_SYMBOL)


def test_edit_week__no_session__error_response(actions, user, week):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.rename_week(user, week, VALID_NAME)

    actions.assertion.check_error_response(exc, Error.NO_SESSION_IN_REQUEST)


def test_edit_week__other_user_week__error_response(actions, activated_user, user_2_week):
    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.rename_week(activated_user, user_2_week, VALID_NAME)

    actions.assertion.check_error_response(exc, Error.WEEK_FORBIDDEN_TPL.fill(user_2_week.id))


def test_edit_week__no_week__error_response(actions, activated_user):
    missing_id = 'missing_id'
    missing_week = Week(id=missing_id, user=activated_user)

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.rename_week(activated_user, missing_week, VALID_NAME)

    actions.assertion.check_error_response(exc, Error.WEEK_NOT_FOUND_TPL.fill(missing_id))
