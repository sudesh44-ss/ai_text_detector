"""
API Endpoint Integration Tests using FastAPI TestClient.
"""
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data
    assert data["device"] == "cpu"

def test_models_info_endpoint():
    response = client.get("/api/v1/models")
    assert response.status_code == 200
    data = response.json()
    assert "active_model" in data
    assert len(data["candidates"]) >= 4

def test_detect_endpoint_valid_payload():
    payload = {
        "text": (
            "Furthermore, modern generative models leverage transformer attention to produce fluent discourse. "
            "In contrast, traditional human prose exhibits natural variability and stylistic asymmetry."
        )
    }
    response = client.post("/api/v1/detect", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "human_score" in data
    assert "ai_score" in data
    assert "classification" in data
    assert "color" in data
    assert "sentences" in data
    assert "paragraphs" in data
    assert "statistics" in data
    assert "linguistic" in data
    assert len(data["sentences"]) >= 2

def test_detect_endpoint_empty_text():
    response = client.post("/api/v1/detect", json={"text": "   "})
    assert response.status_code in (400, 422)

def test_detect_endpoint_word_limit():
    excessive_text = "exceed " * 31000
    response = client.post("/api/v1/detect", json={"text": excessive_text})
    assert response.status_code in (400, 413)
