from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, List
from recommender import generate_hybrid_recommendations

app = FastAPI(
    title="SmartRecom Hybrid Recommendation API",
    version="1.0.0",
    description="Python FastAPI microservice for Content + Collaborative + Popularity + Diversity recommendations.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecommendationRequest(BaseModel):
    user: Dict[str, Any]
    catalog: List[Dict[str, Any]]
    all_users: List[Dict[str, Any]]
    top_n: int = 5


@app.get("/health")
def health():
    return {"status": "ok", "engine": "SmartRecom Hybrid v1.0"}


@app.post("/recommendations")
def get_recommendations(payload: RecommendationRequest):
    recs = generate_hybrid_recommendations(
        user=payload.user,
        catalog=payload.catalog,
        all_users=payload.all_users,
        top_n=payload.top_n,
    )
    return {"user_id": payload.user.get("id"), "recommendations": recs}
