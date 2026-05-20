from bulletin_ai.plans.plan import Plan
from bulletin_ai.schedules.types import TaskEligibility
from bulletin_ai.tasks.task_media import TaskMediaHydration
from bulletin_ai.tasks.task_filters import TaskSafetyPtosFilter
from bulletin_ai.tasks.task_safety_ptos_category import TaskSafetyPtosCategoryDetection
from bulletin_ai.tasks.task_safety_ptos_policy import TaskSafetyPtosPolicyDetection
from bulletin_ai.tasks.task_rate_limit import TaskRateLimitSafetyPtosAnnotationWithPost
from bulletin_ai.tasks.task_write_safety_post_annotations_result_sink import (
    TaskWriteSafetyPostAnnotationsResultSink,
)


class PlanSafetyPtos(Plan):
    REQUIRED_ELIGIBILITY = TaskEligibility.SAFETY_PTOS

    TASKS = {
        "task_safety_ptos_filter": TaskSafetyPtosFilter,
        "task_safety_ptos_annotation_rate_limit": TaskRateLimitSafetyPtosAnnotationWithPost,
        "task_media_hydration": TaskMediaHydration,
        "task_safety_ptos_category_detection": TaskSafetyPtosCategoryDetection,
        "task_safety_ptos_policy_detection": TaskSafetyPtosPolicyDetection,
        "task_write_safety_post_annotations_result_sink": TaskWriteSafetyPostAnnotationsResultSink,
    }

    TASK_DEPENDENCIES = {
        "task_safety_ptos_filter": {},
        "task_safety_ptos_annotation_rate_limit": {"task_safety_ptos_filter"},
        "task_media_hydration": {"task_safety_ptos_annotation_rate_limit"},
        "task_safety_ptos_category_detection": {"task_media_hydration"},
        "task_safety_ptos_policy_detection": {"task_safety_ptos_category_detection"},
        "task_write_safety_post_annotations_result_sink": {"task_safety_ptos_policy_detection"},
    }



