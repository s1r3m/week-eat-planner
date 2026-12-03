def test_get_weeks__no_weeks__empty_response(actions, activated_user):
    response = actions.user.get_weeks(activated_user)
    actions.assertion.check_weeks_response(response, activated_user)
