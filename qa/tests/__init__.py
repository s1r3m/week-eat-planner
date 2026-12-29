import pytest

# Override asserts in module assert_actions (use pytest asserts).
pytest.register_assert_rewrite('wep_qa.actions.assertion_actions')
