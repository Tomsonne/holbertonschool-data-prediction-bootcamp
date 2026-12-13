import os
from datetime import datetime

import joblib
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from pymongo import MongoClient

from backend.main import ATTRACTIONS, MODEL_PATH, app, mongo

CONDITIONS = {
    "day_of_week": "Saturday",
    "hour": 14,
    "weather": "Sunny",
    "is_school_holiday": 1,
}


@pytest.fixture(scope="module")
def logs():
    """Base de test, pour ne pas écrire dans jurassic_park."""
    serveur = MongoClient(os.environ["MONGO_URI"])
    yield serveur["jurassic_park_test"]["prediction_logs"]
    serveur.drop_database("jurassic_park_test")


@pytest.fixture(scope="module")
def client(logs):
    with TestClient(app) as client:
        mongo["logs"] = logs
        yield client


@pytest.fixture(scope="module")
def artefact():
    return joblib.load(MODEL_PATH)


def test_health(client, artefact):
    reponse = client.get("/health")

    assert reponse.status_code == 200
    assert reponse.json() == {
        "status": "ok",
        "model_version": artefact["model_version"],
    }


def test_predict_valide(client, artefact, logs):
    avant = logs.count_documents({})
    reponse = client.post("/predict", json=CONDITIONS)

    assert reponse.status_code == 200
    contenu = reponse.json()
    assert set(contenu) == {"predictions", "model_name", "model_version"}
    assert contenu["model_name"] == artefact["model_name"]
    assert contenu["model_version"] == artefact["model_version"]

    lignes = [{"attraction_id": a, **CONDITIONS} for a in ATTRACTIONS]
    X = pd.DataFrame(lignes, columns=artefact["feature_columns"])
    attendu = dict(zip(ATTRACTIONS, artefact["pipeline"].predict(X)))

    assert len(contenu["predictions"]) == 3
    for prediction in contenu["predictions"]:
        valeur = prediction["predicted_wait_time"]
        assert set(prediction) == {"attraction_id", "predicted_wait_time"}
        assert valeur >= 0
        assert valeur == pytest.approx(attendu[prediction["attraction_id"]])

    assert logs.count_documents({}) == avant + 1
    document = logs.find_one(sort=[("_id", -1)])
    assert document["input"] == CONDITIONS
    assert document["predictions"] == contenu["predictions"]
    assert document["model_version"] == contenu["model_version"]
    assert isinstance(document["timestamp_utc"], datetime)


@pytest.mark.parametrize(
    "payload",
    [
        {**CONDITIONS, "hour": 99},
        {**CONDITIONS, "weather": "Snowy"},
        {**CONDITIONS, "day_of_week": "Funday"},
        {**CONDITIONS, "is_school_holiday": 2},
        {**CONDITIONS, "champ_inconnu": "x"},
        {"hour": 14, "weather": "Sunny", "is_school_holiday": 1},
    ],
)
def test_predict_invalide(client, logs, payload):
    avant = logs.count_documents({})
    reponse = client.post("/predict", json=payload)

    assert reponse.status_code == 422
    assert logs.count_documents({}) == avant


def test_mongo_indisponible(client, monkeypatch):
    injoignable = MongoClient("mongodb://127.0.0.1:1",
                              serverSelectionTimeoutMS=300)
    collection = injoignable["jurassic_park"]["prediction_logs"]
    monkeypatch.setitem(mongo, "logs", collection)

    reponse = client.post("/predict", json=CONDITIONS)

    assert reponse.status_code == 503
    assert "predictions" not in reponse.json()
    assert "mongodb://" not in reponse.text
