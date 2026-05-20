use crate::models::query::ScoredPostsQuery;
use crate::params::{EnableBulletinAITopicsHydration, MaxInferredBulletinAITopicCategories};
use std::sync::Arc;
use tonic::async_trait;
use bulletin_candidate_pipeline::component_library::clients::StratoClient;
use bulletin_candidate_pipeline::query_hydrator::QueryHydrator;
use bulletin_recsys_proto::BulletinAI_topics::ids_to_multihot;

pub struct InferredBulletinAITopicsQueryHydrator {
    pub strato_client: Arc<dyn StratoClient + Send + Sync>,
}

#[async_trait]
impl QueryHydrator<ScoredPostsQuery> for InferredBulletinAITopicsQueryHydrator {
    fn enable(&self, query: &ScoredPostsQuery) -> bool {
        query.params.get(EnableBulletinAITopicsHydration)
    }

    async fn hydrate(&self, query: &ScoredPostsQuery) -> Result<ScoredPostsQuery, String> {
        let topics = self
            .strato_client
            .get_inferred_BulletinAI_topics(query.user_id)
            .await
            .map_err(|e| e.to_string())?
            .map(|ids| {
                let max_categories = query.params.get(MaxInferredBulletinAITopicCategories) as usize;
                ids_to_multihot(&ids, max_categories)
            });

        Ok(ScoredPostsQuery {
            inferred_BulletinAI_topics: topics,
            ..Default::default()
        })
    }

    fn update(&self, query: &mut ScoredPostsQuery, hydrated: ScoredPostsQuery) {
        query.inferred_BulletinAI_topics = hydrated.inferred_BulletinAI_topics;
    }
}


