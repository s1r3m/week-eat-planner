import allure
from httpx import Response

from wep_qa.actions.base_actions import BaseActions
from wep_qa.constants import AUTH_SESSION, Header
from wep_qa.qa_models import MealSlot, User, Week
from wep_qa.utils import parse_response_header


class UserActions(BaseActions):
    @allure.step
    def ping(self) -> Response:
        return self._clients.api.get_ping()

    @allure.step
    def register_user(self, user: User) -> Response:
        response = self._clients.api.post_register(email=user.email, password=user.password, username=user.username)
        body = response.json()
        user.id = body['id']
        assert user.id, 'User was not assigned an id!'

        self._repo.users.add(user)

        return response

    @allure.step
    def login_user(self, user: User) -> Response:
        response = self._clients.api.post_login(email=user.email, password=user.password)
        headers = parse_response_header(response, Header.SET_COOKIE)
        session = headers.get(AUTH_SESSION)
        if not session:
            raise ValueError(f'No session in response: {headers}')

        user.session = session

        return response

    @allure.step
    def logout_user(self, user: User) -> Response:
        response = self._clients.api.post_logout(user.session)
        return response

    @allure.step
    def get_activation_token(self, user: User) -> str:
        return self._clients.mail.get_activation_token(user.email)

    @allure.step
    def verify_user_email(self, user: User, token: str) -> Response:
        response = self._clients.api.activate_email(token)
        user.is_email_activated = True
        return response

    @allure.step
    def resend_activation_token(self, user: User) -> Response:
        response = self._clients.api.post_resend_activation(user.session)
        return response

    @allure.step
    def create_week(self, user: User, week: Week) -> Response:
        response = self._clients.api.post_weeks(week.name, user.session)

        body = response.json()
        week.id = body['id']
        assert week.id, 'Week was not assigned an id!'
        week.meal_slots = [MealSlot(**slot) for slot in body['meal_slots']]
        user.weeks.append(week)

        return response

    @allure.step
    def get_weeks(self, user: User) -> Response:
        return self._clients.api.get_weeks(user.session)

    @allure.step
    def get_week(self, user: User, week: Week) -> Response:
        return self._clients.api.get_week(user.session, week.id or '')

    @allure.step
    def delete_week(self, user: User, week: Week) -> Response:
        assert week.id, f'The week {week.name} was not created'
        response = self._clients.api.delete_week(user.session, week.id)

        user.weeks.remove(week)
        return response

    @allure.step
    def rename_week(self, user: User, week: Week, new_name: str) -> Response:
        assert week.id, f'The week {week.name} was not created'
        response = self._clients.api.patch_week(user.session, week_id=week.id, name=new_name)

        week.name = new_name
        return response
