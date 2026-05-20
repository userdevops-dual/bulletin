from bulletin_ai.plans.plan import Plan
from bulletin_ai.tasks.task_pub import TaskUpsertTweetBoolMetadataToUnifiedPostAnnotation
from bulletin_ai.schedules.types import TaskEligibility
from bulletin_ai.tasks.task_filters import TaskPostSafetyDeluxeFilter
from bulletin_ai.tasks.task_media import TaskMediaHydrationBanger
from bulletin_ai.tasks.task_post_safety_screen_deluxe import TaskPostSafetyScreenDeluxe
from bulletin_ai.tasks.task_rate_limit import TaskRateLimitPostSafetyAnnotationWithPost
from bulletin_ai.tasks.task_BulletinAI_upa_action_with_labels import TaskBulletinAIUpaActionWithLabels


class PlanPostSafety(Plan):
    REQUIRED_ELIGIBILITY = TaskEligibility.POST_SAFETY

    TASKS = {
        "task_post_safety_deluxe_filter": TaskPostSafetyDeluxeFilter,
        "task_post_safety_annotation_rate_limit": TaskRateLimitPostSafetyAnnotationWithPost,
        "task_media_hydration": TaskMediaHydrationBanger,
        "task_post_safety_screen_deluxe": TaskPostSafetyScreenDeluxe,
        "task_BulletinAI_upa_action_with_labels": TaskBulletinAIUpaActionWithLabels,
        "task_upsert_tweet_bool_metadata_to_unified_post_annotations_manhattan": TaskUpsertTweetBoolMetadataToUnifiedPostAnnotation,
    }

    TASK_DEPENDENCIES = {
        "task_post_safety_deluxe_filter": set(),
        "task_post_safety_annotation_rate_limit": {"task_post_safety_deluxe_filter"},
        "task_media_hydration": {"task_post_safety_annotation_rate_limit"},
        "task_post_safety_screen_deluxe": {"task_media_hydration"},
        "task_BulletinAI_upa_action_with_labels": {"task_post_safety_screen_deluxe"},
        "task_upsert_tweet_bool_metadata_to_unified_post_annotations_manhattan": {
            "task_post_safety_screen_deluxe"
        },
    }



