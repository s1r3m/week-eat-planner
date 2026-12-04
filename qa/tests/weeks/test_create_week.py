import pytest

from wep_qa.clients.api_client import UnexpectedStatusCodeError
from wep_qa.constants import Error
from wep_qa.qa_models import Week


def test_create_week__valid_data__week_created(actions, activated_user):
    week = Week(user=activated_user)

    response = actions.user.create_week(activated_user, week)

    actions.assertion.check_create_week_response(response, week)
    actions.assertion.check_user_weeks(activated_user)


def test_create_week__same_name__week_created(actions, activated_user, week):
    week_2 = Week(user=activated_user, name=week.name)

    response = actions.user.create_week(activated_user, week_2)

    actions.assertion.check_create_week_response(response, week_2)
    actions.assertion.check_user_weeks(activated_user)


@pytest.mark.xfail(reason='WEP-138')
def test_create_week__empty_name__error_raised(actions, activated_user):
    bad_week = Week(user=activated_user, name='')

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.create_week(activated_user, bad_week)

    actions.assertion.check_error_response(exc, Error.WEEK_EMPTY_NAME)


def test_create_week__no_session__error_raied(actions, user):
    week = Week(user=user, name='No auth')

    with pytest.raises(UnexpectedStatusCodeError) as exc:
        actions.user.create_week(user, week)

    actions.assertion.check_error_response(exc, Error.NO_SESSION_IN_REQUEST)
