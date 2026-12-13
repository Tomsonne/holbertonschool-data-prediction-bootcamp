import logging
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from pymongo import MongoClient
from pymongo.errors import PyMongoError

load_dotenv()
logger = logging.getLogger("uvicorn.error")

MODEL_PATH = Path(__file__).parent / "assets" / "jurassic_model.joblib"
ATTRACTIONS = ["t_rex_escape", "raptor_river", "jurassic_safari"]

artefact = {}
mongo = {}


@asynccontextmanager
async def lifespan(app):
    try:
        artefact.update(joblib.load(MODEL_PATH))
    except Exception:
        logger.exception("Chargement du modèle impossible")

    client = MongoClient(os.environ["MONGO_URI"],
                         serverSelectionTimeoutMS=3000)
    mongo["logs"] = client["jurassic_park"]["prediction_logs"]
    yield
    client.close()
    artefact.clear()


app = FastAPI(title="Jurassic Wait API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "").split(","),
    allow_methods=["POST"],
)


class VisitConditions(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    day_of_week: Literal[
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday",
    ]
    hour: int = Field(ge=9, le=20)
    weather: Literal["Sunny", "Cloudy", "Rainy", "Storm"]
    is_school_holiday: int = Field(ge=0, le=1)


class Prediction(BaseModel):
    attraction_id: str
    predicted_wait_time: float = Field(ge=0, allow_inf_nan=False)


class PredictResponse(BaseModel):
    predictions: list[Prediction]
    model_name: str
    model_version: str


def get_pipeline():
    if "pipeline" not in artefact:
        raise HTTPException(status_code=503, detail="Modèle indisponible")
    return artefact["pipeline"]


@app.get("/health")
def health():
    get_pipeline()
    return {"status": "ok", "model_version": artefact["model_version"]}


@app.post("/predict", response_model=PredictResponse)
def predict(conditions: VisitConditions):
    pipeline = get_pipeline()
    lignes = [
        {"attraction_id": a, **conditions.model_dump()} for a in ATTRACTIONS
    ]
    X = pd.DataFrame(lignes, columns=artefact["feature_columns"])

    reponse = PredictResponse(
        predictions=[
            Prediction(attraction_id=a, predicted_wait_time=float(e))
            for a, e in zip(ATTRACTIONS, pipeline.predict(X))
        ],
        model_name=artefact["model_name"],
        model_version=artefact["model_version"],
    )

    try:
        mongo["logs"].insert_one({
            "input": conditions.model_dump(),
            **reponse.model_dump(),
            "timestamp_utc": datetime.now(timezone.utc),
        })
    except PyMongoError as erreur:
        logger.error("Échec de la journalisation MongoDB : %s", erreur)
        raise HTTPException(
            status_code=503,
            detail="Journal indisponible : prédiction non enregistrée, "
                   "réessayez plus tard",
        )

    return reponse
