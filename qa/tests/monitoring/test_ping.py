def test_ping__always__return_pong(actions) -> None:
    response = actions.user.ping()
    actions.assertion.check_ping_response(response)
