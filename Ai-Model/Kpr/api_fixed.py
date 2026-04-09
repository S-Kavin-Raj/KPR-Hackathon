from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np

# Load trained model
try:
    model = joblib.load("trainnedmodel.pkl")
except Exception:
    model = joblib.load("Kpr/trainnedmodel.pkl")

app = FastAPI(title="ResqAI ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/predict")
def predict(data: dict):
    try:
        speed_before = float(data.get("speed_before", 0))
        speed_after = float(data.get("speed_after", 0))
        impact = float(data.get("impact", 0))
        time_to_stop = float(data.get("time_to_stop", 0))
        jerk = float(data.get("jerk", 0))
        location_type = int(data.get("location_type", 0))

        features = [
            speed_before,
            speed_after,
            impact,
            time_to_stop,
            jerk,
            location_type,
        ]

        array = np.array([features])
        prediction = int(model.predict(array)[0])
        probability = float(model.predict_proba(array)[0][1])

        accident = False

        # Hybrid logic
        if probability > 0.6 and speed_before > 40 and impact > 5:
            accident = True
        if speed_before > 70 and speed_after < 20 and impact > 7:
            accident = True
        if probability > 0.8:
            accident = True
        if speed_before < 20 and impact < 3:
            accident = False

        severity = "P3"
        if probability > 0.85:
            severity = "P1"
        elif probability > 0.7:
            severity = "P2"

        if speed_before > 80:
            severity = "P1"

        return {
            "prediction": prediction,
            "probability": probability,
            "accident": accident,
            "severity": severity if accident else None,
        }
    except Exception as e:
        return {
            "error": str(e),
            "prediction": 0,
            "probability": 0,
            "accident": False,
            "severity": None,
        }


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "ResqAI ML Service"}


@app.get("/")
def root():
    return {
        "service": "ResqAI - Accident Detection ML Service",
        "version": "1.0.0",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
