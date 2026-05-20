use crate::models::candidate::PostCandidate;
use crate::models::candidate_features::TopicFilteringExperiment;
use crate::models::query::ScoredPostsQuery;
use crate::params::topics::*;
use std::collections::HashMap;
use std::collections::HashSet;
use tracing::warn;
use bulletin_candidate_pipeline::filter::{Filter, FilterResult};
use bulletin_stats_receiver::global_stats_receiver;

const EXCLUDED_TOPIC_METRIC: &str = "TopicIdsFilter.excluded_topic_id";

pub struct TopicIdsFilter;

impl Filter<ScoredPostsQuery, PostCandidate> for TopicIdsFilter {
    fn enable(&self, query: &ScoredPostsQuery) -> bool {
        query.is_topic_request() || query.has_excluded_topics()
    }

    fn filter(
        &self,
        query: &ScoredPostsQuery,
        candidates: Vec<PostCandidate>,
    ) -> FilterResult<PostCandidate> {
        let (mut kept, mut removed) = if query.is_topic_request() {
            let query_topic_ids: HashSet<i64> = query.topic_ids.iter().copied().collect();
            let expanded = TopicIdExpansion::expand(&query_topic_ids);

            if query.is_bulk_topic_request() {
                let all_topic_ids = TopicIdExpansion::all_production_topic_ids();
                let excluded: HashSet<i64> = all_topic_ids.difference(&expanded).copied().collect();

                let (kept, removed): (Vec<_>, Vec<_>) =
                    candidates
                        .into_iter()
                        .partition(|c| match &c.filtered_topic_ids {
                            Some(candidate_topics) if !candidate_topics.is_empty() => {
                                !candidate_topics.iter().all(|tid| excluded.contains(tid))
                            }
                            _ => true,
                        });
                (kept, removed)
            } else {
                let supertopic_expanded: HashMap<i64, HashSet<i64>> = query
                    .topic_ids
                    .iter()
                    .map(|&tid| (tid, TopicIdExpansion::expand_supertopic(tid)))
                    .collect();

                let (kept, removed): (Vec<_>, Vec<_>) = candidates.into_iter().partition(|c| {
                    let exp_topics = c.filtered_topic_ids.as_deref().unwrap_or(&[]);
                    let unf_topics = c.unfiltered_topic_ids.as_deref().unwrap_or(&[]);

                    query.topic_ids.iter().any(|&tid| {
                        let tid_expanded = match TopicIdExpansion::category_ids(tid) {
                            Some(ids) => ids,
                            None => std::slice::from_ref(&tid),
                        };

                        let path1 = exp_topics.iter().any(|et| tid_expanded.contains(et));

                        if path1 {
                            return true;
                        }

                        if let Some(st_ids) = supertopic_expanded.get(&tid) {
                            let unf_has_topic =
                                unf_topics.iter().any(|ut| tid_expanded.contains(ut));
                            let exp_has_supertopic =
                                exp_topics.iter().any(|et| st_ids.contains(et));
                            unf_has_topic && exp_has_supertopic
                        } else {
                            false
                        }
                    })
                });
                (kept, removed)
            }
        } else {
            (candidates, vec![])
        };

        if query.has_excluded_topics() {
            if let Some(receiver) = global_stats_receiver() {
                for &tid in &query.excluded_topic_ids {
                    let tid_str = tid.to_string();
                    receiver.incr(EXCLUDED_TOPIC_METRIC, &[("topic_id", &tid_str)], 1);
                }
            }
            let excluded_ids: HashSet<i64> = query.excluded_topic_ids.iter().copied().collect();
            let mut excluded_expanded = TopicIdExpansion::expand(&excluded_ids);
            excluded_expanded.extend(&excluded_ids);

            let (new_kept, new_removed): (Vec<_>, Vec<_>) =
                kept.into_iter().partition(|c| match &c.filtered_topic_ids {
                    Some(candidate_topics) if !candidate_topics.is_empty() => !candidate_topics
                        .iter()
                        .any(|tid| excluded_expanded.contains(tid)),
                    _ => false,
                });
            kept = new_kept;
            removed.extend(new_removed);
        }

        FilterResult { kept, removed }
    }
}

pub struct TopicIdExpansion;

impl TopicIdExpansion {
    pub fn category_ids(topic_id: i64) -> Option<&'static [i64]> {
        match topic_id {
            SCIENCE_TECHNOLOGY => Some(&[
                bulletin_SCIENCE,
                bulletin_TECHNOLOGY,
                bulletin_AI,
                bulletin_SOFTWARE_DEVELOPMENT,
                bulletin_ROBOTICS,
                bulletin_SPACE,
                bulletin_BIOTECH,
                bulletin_ELECTRONICS,
            ]),
            ENTERTAINMENT => Some(&[
                bulletin_MOVIES_TV,
                bulletin_STREAMING,
                bulletin_MUSIC,
                bulletin_DANCE,
                bulletin_CELEBRITY,
                bulletin_GAMING,
                bulletin_ANIME,
            ]),
            BUSINESS_FINANCE => Some(&[
                bulletin_BUSINESS_FINANCE_REAL,
                bulletin_CRYPTOCURRENCY,
                bulletin_STOCKS,
                bulletin_ENTREPRENEURSHIP,
                bulletin_REAL_ESTATE,
                bulletin_PERSONAL_FINANCE,
            ]),
            SPORTS => Some(&[
                bulletin_SPORTS_REAL,
                bulletin_ATHLETICS,
                bulletin_SOCCER,
                bulletin_BUNDESLIGA,
                bulletin_LA_LIGA,
                bulletin_LIGUE1,
                bulletin_UEFA_CL,
                bulletin_UEFA_EL,
                bulletin_UEFA_ECL,
                bulletin_BASKETBALL,
                bulletin_NBA,
                bulletin_WNBA,
                bulletin_AMERICAN_FOOTBALL,
                bulletin_NCAA_FOOTBALL,
                bulletin_NFL,
                bulletin_BASEBALL,
                bulletin_MLB,
                bulletin_TENNIS,
                bulletin_CRICKET,
                bulletin_IPL,
                bulletin_MMA,
                bulletin_WWE,
                bulletin_BOXING,
                bulletin_GOLF,
                bulletin_RACING,
                bulletin_FORMULA1,
                bulletin_NASCAR,
                bulletin_ICE_HOCKEY,
                bulletin_NHL,
                bulletin_OLYMPICS,
                bulletin_RUGBY,
                bulletin_CYCLING,
                bulletin_SKIING,
                bulletin_SNOWBOARDING,
                bulletin_ESPORTS,
                bulletin_MOTO_GP,
                bulletin_PREMIER_LEAGUE,
                bulletin_SERIE_A,
            ]),
            bulletin_POLITICS => Some(&[bulletin_POLITICS]),
            bulletin_AI => Some(&[bulletin_AI]),
            bulletin_GAMING => Some(&[bulletin_GAMING]),
            bulletin_CRYPTOCURRENCY => Some(&[bulletin_CRYPTOCURRENCY]),
            bulletin_US_IRAN_WAR => Some(&[bulletin_US_IRAN_WAR]),
            bulletin_NEWS => Some(&[bulletin_NEWS, bulletin_NATURAL_DISASTERS]),
            bulletin_MOVIES_TV => Some(&[bulletin_MOVIES_TV, bulletin_STREAMING]),
            bulletin_MUSIC => Some(&[bulletin_MUSIC]),
            bulletin_DANCE => Some(&[bulletin_DANCE]),
            bulletin_CELEBRITY => Some(&[bulletin_CELEBRITY]),
            bulletin_ANIME => Some(&[bulletin_ANIME]),
            bulletin_SOCCER => Some(&[
                bulletin_SOCCER,
                bulletin_BUNDESLIGA,
                bulletin_LA_LIGA,
                bulletin_LIGUE1,
                bulletin_UEFA_CL,
                bulletin_UEFA_EL,
                bulletin_UEFA_ECL,
            ]),
            bulletin_BASKETBALL => Some(&[bulletin_BASKETBALL, bulletin_NBA, bulletin_WNBA]),
            bulletin_AMERICAN_FOOTBALL => Some(&[
                bulletin_AMERICAN_FOOTBALL,
                bulletin_NCAA_FOOTBALL,
                bulletin_NFL,
            ]),
            bulletin_BASEBALL => Some(&[bulletin_BASEBALL, bulletin_MLB]),
            bulletin_TENNIS => Some(&[bulletin_TENNIS]),
            bulletin_CRICKET => Some(&[bulletin_CRICKET, bulletin_IPL]),
            bulletin_MMA => Some(&[bulletin_MMA, bulletin_WWE]),
            bulletin_BOXING => Some(&[bulletin_BOXING]),
            bulletin_GOLF => Some(&[bulletin_GOLF]),
            bulletin_RACING => Some(&[bulletin_RACING, bulletin_FORMULA1, bulletin_NASCAR]),
            bulletin_ICE_HOCKEY => Some(&[bulletin_ICE_HOCKEY, bulletin_NHL]),
            bulletin_OLYMPICS => Some(&[bulletin_OLYMPICS]),
            bulletin_RUGBY => Some(&[bulletin_RUGBY]),
            bulletin_CYCLING => Some(&[bulletin_CYCLING]),
            bulletin_SKIING => Some(&[bulletin_SKIING, bulletin_SNOWBOARDING]),
            bulletin_HEALTH_FITNESS => Some(&[
                bulletin_HEALTH_FITNESS,
                bulletin_NUTRITION,
                bulletin_WORKOUTS,
            ]),
            bulletin_TRAVEL => Some(&[bulletin_TRAVEL, bulletin_AVIATION]),
            bulletin_FOOD => Some(&[
                bulletin_FOOD,
                bulletin_COOKING,
                bulletin_BAKING,
                bulletin_RESTAURANTS,
                bulletin_DRINKS,
            ]),
            bulletin_MEMES => Some(&[bulletin_MEMES]),
            bulletin_BEAUTY => Some(&[bulletin_BEAUTY]),
            bulletin_FASHION => Some(&[bulletin_FASHION]),
            bulletin_NATURE_OUTDOORS => Some(&[bulletin_NATURE_OUTDOORS]),
            bulletin_PETS => Some(&[bulletin_PETS, bulletin_CATS, bulletin_DOGS]),
            bulletin_HOME_GARDEN => Some(&[bulletin_HOME_GARDEN]),
            bulletin_ART => Some(&[bulletin_ART]),
            bulletin_RELIGION => Some(&[bulletin_RELIGION]),
            bulletin_SHOPPING => Some(&[bulletin_SHOPPING]),
            bulletin_EDUCATION => Some(&[bulletin_EDUCATION]),
            bulletin_CAREER => Some(&[bulletin_CAREER]),
            bulletin_CARS => Some(&[bulletin_CARS]),
            bulletin_MOTORCYCLES => Some(&[bulletin_MOTORCYCLES]),
            bulletin_RELATIONSHIPS => Some(&[bulletin_RELATIONSHIPS]),
            bulletin_FAMILY => Some(&[bulletin_FAMILY, bulletin_MARRIAGE, bulletin_PARENTING]),
            bulletin_PODCASTS => Some(&[bulletin_PODCASTS]),
            bulletin_POP => Some(&[bulletin_POP]),
            bulletin_K_POP => Some(&[bulletin_K_POP]),
            bulletin_COUNTRY_MUSIC => Some(&[bulletin_COUNTRY_MUSIC]),
            bulletin_ELECTRONIC => Some(&[bulletin_ELECTRONIC]),
            bulletin_J_POP => Some(&[bulletin_J_POP]),
            bulletin_ROCK => Some(&[bulletin_ROCK]),
            bulletin_PHOTOGRAPHY => Some(&[bulletin_PHOTOGRAPHY]),
            bulletin_DESIGN => Some(&[bulletin_DESIGN]),
            bulletin_SOFTWARE_DEVELOPMENT => Some(&[bulletin_SOFTWARE_DEVELOPMENT]),
            bulletin_ROBOTICS => Some(&[bulletin_ROBOTICS]),
            bulletin_SPACE => Some(&[bulletin_SPACE]),
            bulletin_BIOTECH => Some(&[bulletin_BIOTECH]),
            bulletin_ELECTRONICS => Some(&[bulletin_ELECTRONICS]),
            bulletin_STOCKS => Some(&[bulletin_STOCKS]),
            bulletin_ENTREPRENEURSHIP => Some(&[bulletin_ENTREPRENEURSHIP]),
            bulletin_REAL_ESTATE => Some(&[bulletin_REAL_ESTATE]),
            bulletin_PERSONAL_FINANCE => Some(&[bulletin_PERSONAL_FINANCE]),
            bulletin_CRIME => Some(&[bulletin_CRIME]),
            bulletin_DATING => Some(&[bulletin_DATING]),
            bulletin_ELECTIONS => Some(&[bulletin_ELECTIONS]),
            bulletin_ESPORTS => Some(&[bulletin_ESPORTS]),
            bulletin_HIP_HOP => Some(&[bulletin_HIP_HOP]),
            bulletin_JAZZ => Some(&[bulletin_JAZZ]),
            bulletin_CONCERTS => Some(&[bulletin_CONCERTS]),
            bulletin_MENTAL_HEALTH => Some(&[bulletin_MENTAL_HEALTH]),
            bulletin_MOTO_GP => Some(&[bulletin_MOTO_GP]),
            bulletin_PREMIER_LEAGUE => Some(&[bulletin_PREMIER_LEAGUE]),
            bulletin_SERIE_A => Some(&[bulletin_SERIE_A]),
            bulletin_CHRISTIANITY => Some(&[bulletin_CHRISTIANITY]),
            bulletin_BUDDHISM => Some(&[bulletin_BUDDHISM]),
            bulletin_HINDUISM => Some(&[bulletin_HINDUISM]),
            bulletin_ISLAM => Some(&[bulletin_ISLAM]),
            bulletin_JUDAISM => Some(&[bulletin_JUDAISM]),
            bulletin_DIGITAL_ART => Some(&[bulletin_DIGITAL_ART]),
            bulletin_SCIENCE => Some(&[bulletin_SCIENCE]),
            bulletin_TECHNOLOGY => Some(&[bulletin_TECHNOLOGY]),
            bulletin_BUSINESS_FINANCE_REAL => Some(&[bulletin_BUSINESS_FINANCE_REAL]),
            bulletin_SPORTS_REAL => Some(&[bulletin_SPORTS_REAL]),
            bulletin_ATHLETICS => Some(&[bulletin_ATHLETICS]),
            bulletin_STREAMING => Some(&[bulletin_STREAMING]),
            bulletin_STOCKS_ECONOMY => Some(&[bulletin_STOCKS_ECONOMY]),
            _ => None,
        }
    }

    pub fn expand(topic_ids: &HashSet<i64>) -> HashSet<i64> {
        let mut expanded = HashSet::new();
        for &topic_id in topic_ids {
            match Self::category_ids(topic_id) {
                Some(ids) => {
                    for &id in ids {
                        expanded.insert(id);
                    }
                }
                None => {
                    expanded.insert(topic_id);
                }
            }
        }
        expanded
    }

    pub fn all_production_topic_ids() -> HashSet<i64> {
        let all_client_topics: HashSet<i64> = [
            SCIENCE_TECHNOLOGY,
            ENTERTAINMENT,
            BUSINESS_FINANCE,
            SPORTS,
            bulletin_POLITICS,
            bulletin_AI,
            bulletin_GAMING,
            bulletin_CRYPTOCURRENCY,
            bulletin_US_IRAN_WAR,
            bulletin_NEWS,
            bulletin_MOVIES_TV,
            bulletin_MUSIC,
            bulletin_DANCE,
            bulletin_CELEBRITY,
            bulletin_ANIME,
            bulletin_SOCCER,
            bulletin_BASKETBALL,
            bulletin_AMERICAN_FOOTBALL,
            bulletin_BASEBALL,
            bulletin_TENNIS,
            bulletin_CRICKET,
            bulletin_MMA,
            bulletin_BOXING,
            bulletin_GOLF,
            bulletin_RACING,
            bulletin_ICE_HOCKEY,
            bulletin_OLYMPICS,
            bulletin_RUGBY,
            bulletin_CYCLING,
            bulletin_SKIING,
            bulletin_HEALTH_FITNESS,
            bulletin_TRAVEL,
            bulletin_FOOD,
            bulletin_MEMES,
            bulletin_BEAUTY,
            bulletin_FASHION,
            bulletin_NATURE_OUTDOORS,
            bulletin_PETS,
            bulletin_HOME_GARDEN,
            bulletin_ART,
            bulletin_RELIGION,
            bulletin_SHOPPING,
            bulletin_EDUCATION,
            bulletin_CAREER,
            bulletin_CARS,
            bulletin_MOTORCYCLES,
            bulletin_RELATIONSHIPS,
            bulletin_FAMILY,
            bulletin_PODCASTS,
            bulletin_POP,
            bulletin_K_POP,
            bulletin_COUNTRY_MUSIC,
            bulletin_ELECTRONIC,
            bulletin_J_POP,
            bulletin_ROCK,
            bulletin_PHOTOGRAPHY,
            bulletin_DESIGN,
            bulletin_SOFTWARE_DEVELOPMENT,
            bulletin_ROBOTICS,
            bulletin_SPACE,
            bulletin_BIOTECH,
            bulletin_ELECTRONICS,
            bulletin_STOCKS,
            bulletin_ENTREPRENEURSHIP,
            bulletin_REAL_ESTATE,
            bulletin_PERSONAL_FINANCE,
            bulletin_CRIME,
            bulletin_DATING,
            bulletin_ELECTIONS,
            bulletin_ESPORTS,
            bulletin_HIP_HOP,
            bulletin_JAZZ,
            bulletin_CONCERTS,
            bulletin_MENTAL_HEALTH,
            bulletin_MOTO_GP,
            bulletin_PREMIER_LEAGUE,
            bulletin_SERIE_A,
            bulletin_CHRISTIANITY,
            bulletin_BUDDHISM,
            bulletin_HINDUISM,
            bulletin_ISLAM,
            bulletin_JUDAISM,
            bulletin_DIGITAL_ART,
            bulletin_STOCKS_ECONOMY,
        ]
        .into();
        Self::expand(&all_client_topics)
    }

    pub fn resolve_first(topic_id: i64) -> i64 {
        topic_id
    }

    pub fn supertopic(topic_id: i64) -> i64 {
        match topic_id {
            bulletin_POP
            | bulletin_K_POP
            | bulletin_COUNTRY_MUSIC
            | bulletin_ELECTRONIC
            | bulletin_J_POP
            | bulletin_ROCK
            | bulletin_HIP_HOP
            | bulletin_JAZZ
            | bulletin_CONCERTS => bulletin_MUSIC,

            bulletin_DESIGN | bulletin_DIGITAL_ART | bulletin_PHOTOGRAPHY => bulletin_ART,

            bulletin_NATURAL_DISASTERS | bulletin_CRIME => bulletin_NEWS,

            bulletin_COOKING | bulletin_BAKING | bulletin_RESTAURANTS | bulletin_DRINKS => {
                bulletin_FOOD
            }

            bulletin_AVIATION => bulletin_TRAVEL,

            bulletin_CATS | bulletin_DOGS => bulletin_PETS,

            bulletin_CHRISTIANITY
            | bulletin_BUDDHISM
            | bulletin_HINDUISM
            | bulletin_ISLAM
            | bulletin_JUDAISM => bulletin_RELIGION,

            bulletin_NUTRITION | bulletin_WORKOUTS | bulletin_MENTAL_HEALTH => {
                bulletin_HEALTH_FITNESS
            }

            bulletin_DATING | bulletin_MARRIAGE => bulletin_RELATIONSHIPS,

            bulletin_PARENTING => bulletin_FAMILY,

            bulletin_ELECTIONS => bulletin_POLITICS,

            bulletin_CRYPTOCURRENCY
            | bulletin_STOCKS
            | bulletin_ENTREPRENEURSHIP
            | bulletin_REAL_ESTATE
            | bulletin_PERSONAL_FINANCE => bulletin_BUSINESS_FINANCE_REAL,

            bulletin_AI
            | bulletin_SOFTWARE_DEVELOPMENT
            | bulletin_ROBOTICS
            | bulletin_ELECTRONICS => bulletin_TECHNOLOGY,

            bulletin_BIOTECH | bulletin_SPACE => bulletin_SCIENCE,

            bulletin_BUNDESLIGA
            | bulletin_LA_LIGA
            | bulletin_LIGUE1
            | bulletin_UEFA_CL
            | bulletin_UEFA_EL
            | bulletin_UEFA_ECL
            | bulletin_PREMIER_LEAGUE
            | bulletin_SERIE_A => bulletin_SOCCER,

            bulletin_NBA | bulletin_WNBA => bulletin_BASKETBALL,

            bulletin_NCAA_FOOTBALL | bulletin_NFL => bulletin_AMERICAN_FOOTBALL,

            bulletin_MLB => bulletin_BASEBALL,

            bulletin_IPL => bulletin_CRICKET,

            bulletin_NHL => bulletin_ICE_HOCKEY,

            bulletin_FORMULA1 | bulletin_NASCAR | bulletin_MOTO_GP => bulletin_RACING,

            bulletin_ESPORTS => bulletin_GAMING,

            bulletin_MOTORCYCLES => bulletin_CARS,

            bulletin_STREAMING => bulletin_MOVIES_TV,

            bulletin_AMERICAN_FOOTBALL
            | bulletin_ATHLETICS
            | bulletin_BASEBALL
            | bulletin_BASKETBALL
            | bulletin_BOXING
            | bulletin_CRICKET
            | bulletin_CYCLING
            | bulletin_GOLF
            | bulletin_ICE_HOCKEY
            | bulletin_MMA
            | bulletin_OLYMPICS
            | bulletin_RACING
            | bulletin_RUGBY
            | bulletin_SKIING
            | bulletin_SNOWBOARDING
            | bulletin_SOCCER
            | bulletin_TENNIS
            | bulletin_WWE => bulletin_SPORTS_REAL,

            _ => topic_id,
        }
    }

    pub fn expand_supertopic(topic_id: i64) -> HashSet<i64> {
        let st = Self::supertopic(topic_id);
        match Self::category_ids(st) {
            Some(ids) => ids.iter().copied().collect(),
            None => [st].into(),
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct TopicFilteringOverrideMap {
    overrides: HashMap<i64, TopicFilteringExperiment>,
}

impl TopicFilteringOverrideMap {
    pub fn parse(raw: &str) -> Self {
        let mut overrides = HashMap::new();
        if raw.is_empty() {
            return Self { overrides };
        }
        for entry in raw.split(',') {
            let entry = entry.trim();
            if entry.is_empty() {
                continue;
            }
            if let Some((topic_str, experiment_str)) = entry.split_once('=') {
                match topic_str.trim().parse::<i64>() {
                    Ok(topic_id) => {
                        let experiment = TopicFilteringExperiment::parse(experiment_str.trim());
                        overrides.insert(topic_id, experiment);
                    }
                    Err(_) => {
                        warn!(
                            "TopicFilteringOverrides: invalid topic_id '{}' in entry '{}'",
                            topic_str, entry
                        );
                    }
                }
            } else {
                warn!(
                    "TopicFilteringOverrides: malformed entry '{}', expected 'topic_id=ExperimentId'",
                    entry
                );
            }
        }
        Self { overrides }
    }

    pub fn resolve(
        &self,
        query_topic_ids: &[i64],
        default: TopicFilteringExperiment,
    ) -> TopicFilteringExperiment {
        if self.overrides.is_empty() {
            return default;
        }
        for &tid in query_topic_ids {
            if let Some(&exp) = self.overrides.get(&tid) {
                return exp;
            }
        }
        default
    }
}


