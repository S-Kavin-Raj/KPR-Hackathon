from fastapi import FastAPI
import joblib
import numpy as np

# 🔹 Load trained model
model = joblib.load("trainnedmodel.pkl")

app = FastAPI()

@app.post("/predict")
def predict(data: dict):

    try:
        # 🔹 Safe input extraction (no crash)
        speed_before = data.get("speed_before", 0)
        speed_after = data.get("speed_after", 0)
        impact = data.get("impact", 0)
        time_to_stop = data.get("time_to_stop", 0)
        jerk = data.get("jerk", 0)
        location_type = data.get("location_type", 0)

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
        prediction = model.predict(array)[0]
        probability = model.predict_proba(array)[0][1]

        # 🔥 HYBRID DECISION LOGIC (VERY IMPORTANT)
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