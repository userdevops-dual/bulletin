# 📰 Bulletin Algorithm: Launch Guide

Welcome to the **Bulletin** project! This is your private, high-performance recommendation system powered by **bulletin_ai AI**.

## Project Components
- **`bulletin_ai/`**: The AI heart (bulletin_ai transformer models and classifiers).
- **`thunder/`**: Real-time ingestion engine (Bulletin Post Store).
- **`home-mixer/`**: The orchestration layer for the Bulletin feed.
- **`phoenix/`**: The ML retrieval and ranking pipelines.
- **`candidate-pipeline/`**: Core shared framework.

## Quick Start
1. **Explore the Code**: All files are now 100% sanitized and branded as **Bulletin**.
2. **Local Development**: The system is set to use Mock data by default. You can test the logic without any external databases.
3. **Database Integration**: To use your own real data, modify the clients in `thunder/strato_client.rs` to connect to your database.

## Safety Check
- No connection to legacy social media servers.
- No telemetry or tracking.
- Fully private and independent.
