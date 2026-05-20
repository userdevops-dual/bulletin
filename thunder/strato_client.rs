use anyhow::Result;
use async_trait::async_trait;
use std::collections::HashSet;

/// A generic client for fetching user relationship data.
/// Replaces the legacy StratoClient to allow using your own database.
#[async_trait]
pub trait StratoClient: Send + Sync {
    async fn get_following_user_ids(&self, user_id: i64) -> Result<HashSet<i64>>;
}

pub struct ProdStratoClient {
    // You can add your database connection pool here (e.g., sqlx::PgPool)
}

impl ProdStratoClient {
    pub async fn new() -> Self {
        Self {}
    }
}

#[async_trait]
impl StratoClient for ProdStratoClient {
    async fn get_following_user_ids(&self, _user_id: i64) -> Result<HashSet<i64>> {
        // TODO: Implement your database lookup here.
        // For now, it returns an empty set to prevent errors.
        Ok(HashSet::new())
    }
}

pub struct MockStratoClient {
    following_ids: HashSet<i64>,
}

impl MockStratoClient {
    pub fn new(following_ids: Vec<i64>) -> Self {
        Self {
            following_ids: following_ids.into_iter().collect(),
        }
    }
}

#[async_trait]
impl StratoClient for MockStratoClient {
    async fn get_following_user_ids(&self, _user_id: i64) -> Result<HashSet<i64>> {
        Ok(self.following_ids.clone())
    }
}

