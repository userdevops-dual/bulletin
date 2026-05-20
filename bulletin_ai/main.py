import signal
import asyncio
import logging

from bulletin_ai.engine import Engine
from bulletin_ai.service import GrpcServer
from bulletin_ai.dispatcher import Dispatcher
from bulletin_ai.config.config import BulletinAI_config
from bulletin_ai.schedules.init import init_proc
from bulletin_ai.schedules.context import (
    cleanup,
    new_context,
    shutdown_context,
    queue_connection_shutdown_context,
)

logger = logging.getLogger(__name__)
shutdown = asyncio.Event()


async def serve():
    await init_proc("main")
    logger.info(f"Starting bulletin_ai server...")
    context = new_context()
    engine = Engine(context)
    dispatcher = Dispatcher(context)
    grpc_server = GrpcServer(context)

    await engine.start()
    await dispatcher.start()
    await grpc_server.start()

    logger.info("bulletin_ai server started")
    event_loop = asyncio.get_running_loop()
    event_loop.add_signal_handler(signal.SIGINT, lambda: shutdown.set())
    event_loop.add_signal_handler(signal.SIGTERM, lambda: shutdown.set())

    await shutdown.wait()
    logger.warning("bulletin_ai server shutting down...")
    queue_connection_shutdown_context(context)
    await asyncio.sleep(300)

    shutdown_context(context)
    await asyncio.gather(
        grpc_server.stop(),
        dispatcher.stop(),
        engine.stop(),
    )
    cleanup()
    logger.warning("bulletin_ai server stopped")


if __name__ == "__main__":
    asyncio.run(serve())



