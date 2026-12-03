def test_delete_week__created_week__week_deleted(actions, activated_user, week):
    response = actions.user.delete_week(activated_user, week)

    actions.assertion.check_delete_week_response(response)
    actions.assertion.check_user_weeks(activated_user)
