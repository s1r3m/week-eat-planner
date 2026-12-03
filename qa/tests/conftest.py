from collections.abc import Generator

import pytest

from wep_qa.actions import Actions
from wep_qa.constants import EMAIL
from wep_qa.qa_models import User, Week


@pytest.fixture
def actions() -> Generator[Actions]:
    wep_actions = Actions()

    yield wep_actions

    wep_actions.cleanup()


@pytest.fixture
def user() -> User:
    return User(email=EMAIL, username=f'User_{EMAIL}')


@pytest.fixture
def created_user(actions: Actions) -> User:
    user = User(email='user_1@wep.com', password='Us3rPas$w04d_1', username='User 1')
    response = actions.user.register_user(user)
    body = response.json()
    user.id = body['id']
    user.activation_token = actions.user.get_activation_token(user)

    return user


@pytest.fixture
def created_user_2(actions: Actions) -> User:
    user = User(email='user_2@wep.com', password='Us3rPas$w04d_2', username='User 2')
    response = actions.user.register_user(user)
    body = response.json()
    user.id = body['id']
    user.activation_token = actions.user.get_activation_token(user)

    return user


@pytest.fixture
def auth_user(actions: Actions, created_user: User) -> User:
    actions.user.login_user(created_user)

    return created_user


@pytest.fixture
def activated_user(actions: Actions, auth_user: User) -> User:
    activation_token = actions.user.get_activation_token(auth_user)
    actions.user.verify_user_email(auth_user, activation_token)
    auth_user.activation_token = activation_token

    return auth_user


@pytest.fixture
def auth_user_2(actions: Actions, created_user_2: User) -> User:
    actions.user.login_user(created_user_2)

    return created_user_2


@pytest.fixture
def week(actions: Actions, activated_user: User) -> Week:
    week = Week(user=activated_user)
    actions.user.create_week(activated_user, week)

    return week


@pytest.fixture
def week_2(actions: Actions, activated_user: User) -> Week:
    week = Week(user=activated_user)
    actions.user.create_week(activated_user, week)

    return week


@pytest.fixture
def user_2_week(actions: Actions, auth_user_2: User) -> Week:
    week = Week(user=auth_user_2)
    actions.user.create_week(auth_user_2, week)

    return week
