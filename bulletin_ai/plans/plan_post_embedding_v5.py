from bulletin_ai.plans.plan import Plan
from bulletin_ai.schedules.types import TaskEligibility
from bulletin_ai.tasks.task_media import TaskMediaHydration
from bulletin_ai.tasks.task_multimodal_post_embedding import TaskMultimodalPostEmbeddingV5
from bulletin_ai.tasks.task_write_mm_embedding_sink import (
    TaskWriteMMEmbeddingSinkV5SkipKafkaForReplies,
)
from bulletin_ai.tasks.task_rate_limit import TaskRateLimitEmbeddingV5
from bulletin_ai.tasks.task_asr import TaskASRTranscription


class PlanPostEmbeddingV5(Plan):
    REQUIRED_ELIGIBILITY = TaskEligibility.MM_EMB_V5

    TASKS = {
        "task_post_embedding_rate_limit": TaskRateLimitEmbeddingV5,
        "task_media_hydration": TaskMediaHydration,
        "task_asr_transcription": TaskASRTranscription,
        "task_multimodal_post_embedding_v5": TaskMultimodalPostEmbeddingV5,
        "task_write_post_embedding_sink_v5": TaskWriteMMEmbeddingSinkV5SkipKafkaForReplies,
    }

    TASK_DEPENDENCIES = {
        "task_post_embedding_rate_limit": set(),
        "task_media_hydration": {"task_post_embedding_rate_limit"},
        "task_asr_transcription": {"task_media_hydration"},
        "task_multimodal_post_embedding_v5": {"task_asr_transcription"},
        "task_write_post_embedding_sink_v5": {"task_multimodal_post_embedding_v5"},
    }



