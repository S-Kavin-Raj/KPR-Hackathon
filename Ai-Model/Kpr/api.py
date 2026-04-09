from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np

# 🔹 Load trained model
try:
    model = joblib.load("trainnedmodel.pkl")
except:
    model = joblib.load("Kpr/trainnedmodel.pkl")

app = FastAPI(title="ResqAI ML Service", version="1.0.0")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/predict")
def predict(data: dict):
    """
    Accident Prediction Endpoint
    Hybrid ML + Rule-based system for accident detection
    """
    try:
        # 🔹 Safe input extraction
        speed_before = float(data.get("speed_before", 0))
        speed_after = float(data.get("speed_after", 0))
        impact = float(data.get("impact", 0))
        time_to_stop = float(data.get("time_to_stop", 0))
        jerk = float(data.get("jerk", 0))
        location_type = int(data.get("location_type", 0))

        # 🔹 Prepare input for model
        features = [
            speed_before,
            speed_after,
            impact,
            time_to_stop,
            jerk,
            location_type
        ]

        array = np.array([features])

        # 🔹 ML Prediction
        prediction = int(model.predict(array)[0])
        probability = float(model.predict_proba(array)[0][1])

        # 🔹 HYBRID DECISION LOGIC (VERY IMPORTANT)
        accident = False

        # Rule 1: High confidence with reasonable impact
        if probability > 0.6 and speed_before > 40 and impact > 5:
            accident = True

        # Rule 2: Very high speed with sudden stop
        if speed_before > 70 and speed_after < 20 and impact > 7:
            accident = True

        # Rule 3: Very confidence and impact
        if probability > 0.8:
            accident = True

        # Rule 4: Override - low speed, low impact = NOT accident (false positive filter)
        if speed_before < 20 and impact < 3:
            accident = False

        # 🔥 Severity Classification
        severity = "P3"  # Default medium

        if probability > 0.85:
            severity = "P1"  # Critical
        elif probability > 0.7:
            severity = "P2"  # High
        
        # Speed-based severity override
        if speed_before > 80:
            severity = "P1"  # High speed = critical
        elif speed_before > 50:
            severity = max(severity, "P2")  # Medium speed = at least P2

        return {
            "prediction": prediction,
            "probability": probability,
            "accident": accident,
            "severity": severity if accident else None,
            "speed_before": speed_before,
            "speed_after": speed_after,
            "impact": impact,
            "jerk": jerk,
            "location_type": location_type,
            "model_info": {
                "version": "1.0",
                "type": "XGBoost Hybrid",
                "algorithm": "ML + Rule-Based",
            }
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
    """Health check endpoint"""
    return {"status": "healthy", "service": "ResqAI ML Service"}

@app.get("/")
def root():
    """API Info"""
    return {
        "service": "ResqAI - Accident Detection ML Service",
        "version": "1.0.0",
        "endpoints": {
            "POST /predict": "Send sensor data for accident prediction",
            "GET /health": "Health check",
            "GET /": "API info"
        }
    }

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting ResqAI ML Service on http://127.0.0.1:8000")
    print("📡 Endpoints: /predict (POST), /health (GET), / (GET)")
    uvicorn.run(app, host="127.0.0.1", port=8000)

        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # 
        # HYBRID DECISION LOGIC (VERY IMPORTANT)
        accident = False

        if (
            (probability > 0.5 and speed_before > 40 and impact > 6)
            or
            (speed_before > 60 and speed_after == 0 and impact > 7)
        ):
            accident = True

        # 🔥 Severity Classification
        severity = "P3"

        if probability > 0.8:
            severity = "P1"
        elif probability > 0.5:
            severity = "P2"

        # 🔹 Final Response
        return {
            "prediction": int(prediction),
            "probability": float(probability),
            "accident": accident,
            "severity": severity
        }

    except Exception as e:
        return {"error": str(e)}