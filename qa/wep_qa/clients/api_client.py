from collections.abc import Callable
from http import HTTPMethod, HTTPStatus

import allure
from httpx import Client, HTTPStatusError, Request, Response
from loguru import logger

from wep_qa.constants import AUTH_SESSION


class UnexpectedStatusCodeError(HTTPStatusError):
    """Exception raised when the API returns an unexpected status code."""


class BaseApiClient:
    """Base class for API clients."""

    def __init__(self, base_url: str, *, wait_for_db_idle: Callable[[], None]) -> None:
        """Initialize the API client.

        Args:
            base_url (str): The base URL for the API.
            wait_for_db_idle: Barrier for outstanding backend database transactions.
        """
        self.client = Client(base_url=base_url)
        self._base_url = base_url
        self._wait_for_db_idle = wait_for_db_idle

    def _call(
        self,
        method: str,
        url: str,
        headers: dict[str, str] | None = None,
        json: dict | None = None,
        cookies: dict[str, str] | None = None,
        expected_status_code: HTTPStatus | None = None,
    ) -> Response:
        """Perform an HTTP request and validate the response status code.

        Args:
            method (str): The HTTP method (GET, POST, etc.).
            url (str): The URL to request.
            headers (dict): Optional request headers.
            json (dict): The optional json body that is sent with request.
            cookies (dict): Optional request cookies, merged with the client's cookie jar.
            expected_status_code (HTTPStatus): The status code expected from the API.
            raise_for_status (bool): Whether to call raise_for_status() on the response. Defaults to True.

        Returns:
            Response: The HTTP response object.

        Raises:
            UnexpectedStatusCodeError: If the response status code does not match expected_status_code.
            HTTPStatusError: If raise_for_status is True and the response has an error status code.
        """
        request = self.client.build_request(method, url, json=json, headers=headers, cookies=cookies)
        self._attach_request(request)

        response = self.client.send(request)
        self._attach_response(response)
        # The HTTP body can arrive before the backend finishes its transaction.
        # Wait before another request or fixture teardown uses the same data.
        self._wait_for_db_idle()
        if expected_status_code and response.status_code != expected_status_code:
            err_msg = f'Unexpected status code: {response.status_code}, expected: {expected_status_code}'
            logger.error(f'{err_msg}: {response.text}')
            raise UnexpectedStatusCodeError(err_msg, request=request, response=response)

        # TODO: add json schema validation

        return response

    def _attach_request(self, request: Request) -> None:
        allure.attach(
            f'{request.method} {request.url}\n'
            f'Headers:\n{dict(request.headers)}\n'
            f'Body:\n{request.content.decode(errors="replace")}',
            name='HTTP request',
            attachment_type=allure.attachment_type.TEXT,
        )

    def _attach_response(self, response: Response) -> None:
        allure.attach(
            f'Status: {response.status_code}\nHeaders:\n{dict(response.headers)}\nBody:\n{response.text}',
            name='HTTP response',
            attachment_type=allure.attachment_type.TEXT,
        )


class WepApiClient(BaseApiClient):
    PING = '/api/ping'

    AUTH_LOGIN = '/api/auth/login'
    AUTH_LOGOUT = '/api/auth/logout'
    AUTH_RESEND = '/api/auth/reactivate'
    AUTH_SIGNUP = '/api/auth/signup'
    AUTH_VERIFY = '/api/auth/verify'

    WEEKS = '/api/weeks'
    WEEK_TPL = '/api/weeks/{}'

    USER = '/api/user'

    @allure.step
    def get_ping(self) -> Response:
        return self._call(HTTPMethod.GET, url=self.PING, expected_status_code=HTTPStatus.OK)

    @allure.step
    def post_login(self, email: str, password: str) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.AUTH_LOGIN,
            json={'email': email, 'password': password},
            expected_status_code=HTTPStatus.OK,
        )

    @allure.step
    def post_register(self, email: str, password: str, username: str) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.AUTH_SIGNUP,
            json={'email': email, 'password': password, 'username': username},
            expected_status_code=HTTPStatus.CREATED,
        )

    @allure.step
    def post_logout(self, session: str | None) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.AUTH_LOGOUT,
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.NO_CONTENT,
        )

    @allure.step
    def activate_email(self, token: str) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.AUTH_VERIFY,
            json={'token': token},
            expected_status_code=HTTPStatus.OK,
        )

    @allure.step
    def get_user(self, session: str) -> Response:
        return self._call(
            method=HTTPMethod.GET,
            url=self.USER,
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.OK,
        )

    @allure.step
    def post_resend_activation(self, session: str) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.AUTH_RESEND,
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.CREATED,
        )

    @allure.step
    def post_weeks(self, name: str, session: str) -> Response:
        return self._call(
            method=HTTPMethod.POST,
            url=self.WEEKS,
            cookies={AUTH_SESSION: session or ''},
            json={'name': name},
            expected_status_code=HTTPStatus.CREATED,
        )

    @allure.step
    def get_weeks(self, session: str) -> Response:
        return self._call(
            method=HTTPMethod.GET,
            url=self.WEEKS,
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.OK,
        )

    @allure.step
    def get_week(self, session: str, week_id: str) -> Response:
        return self._call(
            method=HTTPMethod.GET,
            url=self.WEEK_TPL.format(week_id),
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.OK,
        )

    @allure.step
    def delete_week(self, session: str, week_id: str) -> Response:
        return self._call(
            method=HTTPMethod.DELETE,
            url=self.WEEK_TPL.format(week_id),
            cookies={AUTH_SESSION: session or ''},
            expected_status_code=HTTPStatus.NO_CONTENT,
        )

    @allure.step
    def patch_week(self, session: str, week_id: str, name: str) -> Response:
        return self._call(
            method=HTTPMethod.PATCH,
            url=self.WEEK_TPL.format(week_id),
            cookies={AUTH_SESSION: session or ''},
            json={'name': name},
            expected_status_code=HTTPStatus.OK,
        )
