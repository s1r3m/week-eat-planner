import allure
import pytest
from httpx import Response

from wep_qa.actions.base_actions import BaseActions
from wep_qa.constants import AUTH_SESSION, DayOfWeek, Error, Header, MealType
from wep_qa.qa_models import User, Week
from wep_qa.utils import parse_response_header


class AssertionActions(BaseActions):
    @allure.step
    def check_ping_response(self, response: Response) -> None:
        assert response.text == 'pong'

    @allure.step
    def check_error_response(self, exc: pytest.ExceptionInfo, error: Error) -> None:
        response: Response = exc.value.response
        assert response.status_code == error.code
        assert response.json() == {'detail': error.detail}

    @allure.step
    def check_validation_error_response(self, exc: pytest.ExceptionInfo, error: Error) -> None:
        response: Response = exc.value.response
        assert response.status_code == error.code
        body = response.json()
        assert body['detail'][0]['msg'] == error.detail

    @allure.step
    def check_register_user_response(self, response: Response, user: User) -> None:
        self._check_user_response(response, user)

    @allure.step
    def check_login_response(self, response: Response, user: User) -> None:
        set_cookies = parse_response_header(response, Header.SET_COOKIE)
        assert set_cookies.get(AUTH_SESSION)
        self._check_user_response(response, user)

    @allure.step
    def check_logout_response(self, response: Response) -> None:
        assert not response.text
        set_cookies = parse_response_header(response, Header.SET_COOKIE)
        assert not set_cookies[AUTH_SESSION]
        assert not response.cookies

    @allure.step
    def check_verify_email_response(self, response: Response) -> None:
        self._check_successful_response(response)

    @allure.step
    def check_resend_activation_token_response(self, response: Response) -> None:
        self._check_successful_response(response)

    @allure.step
    def check_resend_activation_token(self, user: User) -> None:
        token = self._clients.mail.get_activation_token(user.email)
        assert token != user.activation_token

    def _check_successful_response(self, response: Response) -> None:
        assert response.json() == {'status': 'success'}

    @allure.step
    def check_user(self, user: User) -> None:
        response = self._clients.api.get_user(user.session)
        self._check_user_response(response, user)

    def _check_user_response(self, response: Response, user: User) -> None:
        assert response.json() == {
            'id': user.id,
            'email': user.email,
            'username': user.username,
            'is_email_verified': user.is_email_activated,
            'avatar_url': None,
            'oauth_provider': None,
        }

    @allure.step
    def check_create_week_response(self, response: Response, week: Week) -> None:
        self._check_week_preview_response(response, week)

    @allure.step
    def check_edit_week_response(self, response: Response, week: Week) -> None:
        self._check_week_preview_response(response, week)

    def _check_week_preview_response(self, response: Response, week: Week) -> None:
        assert week.id, f'week {week.name} was not created'
        body = response.json()
        assert body.pop('created_at')
        assert body == {
            'id': week.id,
            'user_id': week.user.id,
            'name': week.name,
            'meal_slots': [
                {
                    'id': slot.id,
                    'day_of_week': slot.day_of_week,
                    'meal_type': slot.meal_type,
                    'recipe_id': slot.recipe_id,
                }
                for slot in week.meal_slots
            ],
        }

    @allure.step
    def check_user_weeks(self, user: User) -> None:
        response = self._clients.api.get_weeks(user.session)
        self._check_weeks_response(response, *user.weeks)

    @allure.step
    def check_weeks_response(self, response: Response, *weeks: Week) -> None:
        self._check_weeks_response(response, *weeks)

    def _check_weeks_response(self, response: Response, *weeks: Week) -> None:
        body = response.json()
        for week_body in body:
            assert week_body.pop('created_at')
        expected = [
            {
                'id': week.id,
                'user_id': week.user.id,
                'name': week.name,
                'meal_slots': [
                    {
                        'id': slot.id,
                        'day_of_week': slot.day_of_week,
                        'meal_type': slot.meal_type,
                        'recipe_id': slot.recipe_id,
                    }
                    for slot in week.meal_slots
                ],
            }
            for week in weeks
        ]
        actual = sorted(body, key=lambda week: week['id'])
        assert actual == sorted(expected, key=lambda week: week['id'] or '')  # Thanks, mypy

    @allure.step
    def check_get_week_response(self, response: Response, week: Week) -> None:
        expected_body = response.json()
        week_days = expected_body.pop('week_days')
        assert len(week_days) == len(DayOfWeek)
        for day in week_days:
            assert len(day['slots']) == len(MealType)
            assert day['slots'] == [
                {
                    'id': slot.id,
                    'day_of_week': slot.day_of_week,
                    'meal_type': slot.meal_type,
                    'recipe': slot.recipe_id,  # TODO: fix when recipes are here
                }
                for slot in week.meal_slots
                if slot.day_of_week == day['name']
            ]
        assert expected_body == {
            'id': week.id,
            'user_id': week.user.id,
            'name': week.name,
        }

    @allure.step
    def check_delete_week_response(self, response: Response) -> None:
        assert not response.text
