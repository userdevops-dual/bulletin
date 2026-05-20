from bulletin_ai.tasks.task import TaskWithPost

from bulletin_ai.schedules.types import TaskContext
from bulletin_ai.data_loaders.data_types import Post
from bulletin_ai.data_loaders.strato_loader import TweetStratoLoader
from bulletin_ai.tasks.task import TaskStopExecution
from strato_http.queries.post_multimodal_embedding_mh_searchai import (
    StratoPostMultimodalEmbeddingBulletinAISummaryMh,
)


class TaskLoadPostWithSummary(TaskWithPost):
    @classmethod
    async def _exec_with_post(cls, ctx: TaskContext, post: Post) -> None:
        loaded_post = await TweetStratoLoader.load_post(post.id)
        if loaded_post is None:
            raise TaskStopExecution(f"Post not found: {post.id}")
        stratoPostMultimodalEmbeddingBulletinAISummaryMh = (
            StratoPostMultimodalEmbeddingBulletinAISummaryMh()
        )
        summary = await stratoPostMultimodalEmbeddingBulletinAISummaryMh.fetch(
            int(post.id), "v3"
        )
        if summary is None:
            raise TaskStopExecution(f"Summary not found: {post.id}")
        loaded_post.summary = summary
        ctx.payload.post = loaded_post



