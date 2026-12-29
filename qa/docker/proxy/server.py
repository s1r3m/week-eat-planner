import asyncio
import os
from collections.abc import Callable
from typing import Any
from xmlrpc.server import SimpleXMLRPCServer

from week_eat_planner.db.session_maker import db

from .methods import check_db_isolation, remove_user, wait_for_db_idle

server = SimpleXMLRPCServer(
    ('0.0.0.0', 9000),
    allow_none=True,
    use_builtin_types=True,
)


def register_rpc(function: Callable[..., Any]) -> None:
    server.register_function(function)


register_rpc(check_db_isolation)
register_rpc(remove_user)
register_rpc(wait_for_db_idle)

loop = asyncio.new_event_loop()
asyncio.set_event_loop(loop)
try:
    loop.run_until_complete(db.init(os.environ['DB_URL']))
    try:
        server.serve_forever()
    finally:
        loop.run_until_complete(db.close())
finally:
    server.server_close()
    loop.close()
    asyncio.set_event_loop(None)
