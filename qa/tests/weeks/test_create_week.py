from wep_qa.qa_models import Week


def test_create_week__valid_data__week_created(actions, activated_user):
    week = Week(name='test')

    response = actions.user.create_week(activated_user, week)

    actions.assertion.check_create_week_response(response, activated_user, week)
    actions.assertion.check_user_weeks(activated_user)
