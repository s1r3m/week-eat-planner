def test_get_week__user_week__week_in_response(actions, activated_user, week):
    response = actions.user.get_week(activated_user, week)
    actions.assertion.check_get_week_response(response, activated_user, week)
