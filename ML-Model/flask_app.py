from flask import Flask, request, render_template, jsonify
import numpy as np
import pickle
import os

app = Flask(__name__)

# Resolve model files relative to this file so it works no matter the CWD
# (local `python flask_app.py`, gunicorn on Railway, etc.)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load the trained model and scaler
model = pickle.load(open(os.path.join(BASE_DIR, 'model.pkl'), 'rb'))
scaler = pickle.load(open(os.path.join(BASE_DIR, 'minmaxscaler.pkl'), 'rb'))

crop_dict = {
    1: "Rice", 2: "Maize", 3: "Jute", 4: "Cotton", 5: "Coconut", 6: "Papaya", 7: "Orange",
    8: "Apple", 9: "Muskmelon", 10: "Watermelon", 11: "Grapes", 12: "Mango", 13: "Banana",
    14: "Pomegranate", 15: "Lentil", 16: "Blackgram", 17: "Mungbean", 18: "Mothbeans",
    19: "Pigeonpeas", 20: "Kidneybeans", 21: "Chickpea", 22: "Coffee",
    23: "Walnut", 24: "Saffron", 25: "Cherry", 26: "Almond"
}

# ── Per-crop temperature envelope (from the training data) ──────────────────
# Used to reject agronomically-impossible crops the model would otherwise
# extrapolate to for cold inputs the tropical dataset doesn't cover
# (e.g. Coffee 23–28 °C should never be suggested for an 11 °C Kashmir field).
CROP_TEMP = {}
def _load_crop_temp():
    import csv
    name_to_id = {v.lower(): k for k, v in crop_dict.items()}
    path = os.path.join(BASE_DIR, 'Crop_recommendation.csv')
    if not os.path.exists(path):
        return
    acc = {}
    with open(path) as f:
        for r in csv.DictReader(f):
            cid = name_to_id.get(r['label'].strip().lower())
            if cid is None:
                continue
            t = float(r['temperature'])
            lo, hi = acc.get(cid, (t, t))
            acc[cid] = (min(lo, t), max(hi, t))
    CROP_TEMP.update(acc)
_load_crop_temp()

# ── Soil nutrient lookup by location ────────────────────────────────────────
# Real soil samples (N, P, K, pH per village in Jammu). We interpolate them to
# any lat/lon with Inverse-Distance-Weighted k-NN (haversine distance) — the
# standard method for sparse point soil data — then reconcile units to the
# model's training scale (the dataset's Nitrogen is real kg/ha ~139–890, but the
# crop model expects N in 0–140, so N is rescaled; P/K/pH are already compatible).
_soil = []          # list of (lat, lon, N, P, K, ph, village)
_soil_rad = None    # radians [lat, lon] array
_soil_tree = None
_N_MIN = _N_MAX = None
_EARTH_KM = 6371.0

def _load_soil():
    global _soil, _soil_rad, _soil_tree, _N_MIN, _N_MAX
    import csv
    path = os.path.join(BASE_DIR, 'soil_npk.csv')
    if not os.path.exists(path):
        return
    with open(path) as f:
        for row in csv.DictReader(f):
            _soil.append((float(row['lat']), float(row['lon']), float(row['N']),
                          float(row['P']), float(row['K']), float(row['ph']),
                          row['village'], row['district']))
    if not _soil:
        return
    arr = np.array([[r[0], r[1]] for r in _soil])
    _soil_rad = np.radians(arr)
    Ns = [r[2] for r in _soil]
    _N_MIN, _N_MAX = min(Ns), max(Ns)
    try:
        from sklearn.neighbors import BallTree
        _soil_tree = BallTree(_soil_rad, metric='haversine')
    except Exception:
        _soil_tree = None  # fall back to brute-force haversine

def _clamp(v, lo, hi):
    return max(lo, min(hi, v))

def soil_at(lat, lng, k=6, power=2):
    """IDW-interpolated soil for a point, reconciled to the model's input scale."""
    if not _soil:
        return None
    q = np.radians([[lat, lng]])
    if _soil_tree is not None:
        dist, idx = _soil_tree.query(q, k=min(k, len(_soil)))
        dist_km = (dist[0] * _EARTH_KM)
        idx = idx[0]
    else:  # brute-force haversine fallback
        d = np.arccos(np.clip(np.sin(q[0, 0]) * np.sin(_soil_rad[:, 0]) +
                              np.cos(q[0, 0]) * np.cos(_soil_rad[:, 0]) *
                              np.cos(q[0, 1] - _soil_rad[:, 1]), -1, 1)) * _EARTH_KM
        idx = np.argsort(d)[:k]
        dist_km = d[idx]
    w = 1.0 / np.power(dist_km + 1e-6, power)
    rows = [_soil[i] for i in idx]
    N = float(np.average([r[2] for r in rows], weights=w))
    P = float(np.average([r[3] for r in rows], weights=w))
    K = float(np.average([r[4] for r in rows], weights=w))
    ph = float(np.average([r[5] for r in rows], weights=w))

    # Return the REAL soil-card values — the form displays these as-is. Unit
    # reconciliation to the model's training scale happens at prediction time.
    nearest_km = float(np.min(dist_km))
    return {
        "N": round(N),          # whole numbers for the form
        "P": round(P),
        "K": round(K),
        "ph": round(ph, 1),     # pH keeps one decimal
        "nearest_km": round(nearest_km, 1),
        "source": rows[0][6],
        "in_coverage": nearest_km <= 60.0,   # within ~60 km of a real sample
    }

def _to_model_scale(N, P, K, ph):
    """Map real Soil-Health-Card units to the crop model's training scale.
    The dataset's Nitrogen is real kg/ha (~139–890) but the model expects N in
    0–140, so N is rescaled; P/K/pH already share the model's units (clamped)."""
    if _N_MIN is not None and _N_MAX is not None and _N_MAX > _N_MIN:
        N = (N - _N_MIN) / (_N_MAX - _N_MIN) * 140.0
    return _clamp(N, 0, 140), _clamp(P, 5, 145), _clamp(K, 5, 205), _clamp(ph, 3.5, 9.94)

_load_soil()

@app.route('/soil')
def soil():
    try:
        lat = float(request.args['lat'])
        lng = float(request.args['lng'])
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "lat and lng query params are required"}), 400
    result = soil_at(lat, lng)
    if result is None:
        return jsonify({"error": "soil dataset unavailable"}), 503
    return jsonify(result)

@app.route('/village')
def village():
    """Find a village by name in the soil dataset (exact > prefix > contains)."""
    q = (request.args.get('q') or '').strip().lower()
    if not q or not _soil:
        return jsonify({"found": False})
    exact   = [r for r in _soil if r[6].strip().lower() == q]
    prefix  = [r for r in _soil if r[6].strip().lower().startswith(q)]
    contain = [r for r in _soil if q in r[6].strip().lower()]
    match = (exact or prefix or contain)
    if not match:
        return jsonify({"found": False})
    r = match[0]
    soil = soil_at(r[0], r[1]) or {}
    return jsonify({
        "found": True, "lat": r[0], "lon": r[1],
        "village": r[6], "district": r[7],
        "N": soil.get("N"), "P": soil.get("P"), "K": soil.get("K"), "ph": soil.get("ph"),
    })

@app.route('/')
def index():
    return render_template("index.html")

# Health check for Railway / uptime monitors
@app.route('/healthz')
def healthz():
    return jsonify({"status": "ok"})

# ── RAG assistant (retrieval over a knowledge base) ─────────────────────────
try:
    import chatbot
except Exception:
    chatbot = None

@app.after_request
def _add_cors(resp):
    # the chat widget lives in the parent app (different origin), so allow it
    resp.headers['Access-Control-Allow-Origin'] = '*'
    resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    resp.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    return resp

@app.route('/faqs')
def faqs():
    if not chatbot:
        return jsonify({"faqs": [], "all": []})
    return jsonify({"faqs": chatbot.faqs(), "all": chatbot.all_questions()})

@app.route('/chat', methods=['POST', 'OPTIONS'])
def chat():
    if request.method == 'OPTIONS':
        return ('', 204)
    if not chatbot:
        return jsonify({"answer": "The assistant is unavailable right now.", "related": []}), 503
    data = request.get_json(silent=True) or {}
    return jsonify(chatbot.answer(data.get('message', '')))

@app.route("/predict", methods=['POST'])
def predict():
    try:
        data = request.get_json() if request.is_json else request.form

        # Rainfall is annual cm/year — already on the model's scale (~20–300). Feed directly.
        rainfall = float(data['Rainfall'])
        temp = float(data['Temperature'])

        # The form carries REAL soil-card values; convert N/P/K/pH to the model's scale.
        N_m, P_m, K_m, ph_m = _to_model_scale(
            float(data['Nitrogen']), float(data['Phosporus']),
            float(data['Potassium']), float(data['Ph']))

        input_data = [N_m, P_m, K_m, temp, float(data['Humidity']), ph_m, rainfall]
        transformed_features = scaler.transform(np.array([input_data]))
        probs = model.predict_proba(transformed_features)[0]

        # ── Agronomic temperature guard ─────────────────────────────────────
        # Reject crops whose training temperature range can't include this temp (±TOL),
        # so e.g. Coffee (23–28 °C) is never recommended for an 11 °C cold field.
        TOL = 2.0
        eligible = [(int(cid), float(p)) for cid, p in zip(model.classes_, probs)
                    if (CROP_TEMP.get(int(cid)) is None
                        or CROP_TEMP[int(cid)][0] - TOL <= temp <= CROP_TEMP[int(cid)][1] + TOL)]

        if eligible:
            eligible.sort(key=lambda x: x[1], reverse=True)
            total = sum(p for _, p in eligible) or 1.0
            top_label, top_p = eligible[0]
            crop = crop_dict.get(top_label, "Unknown")
            confidence = round(top_p / total * 100, 1)   # renormalised among viable crops
            alternatives = [
                {"crop": crop_dict.get(c, "Unknown"), "confidence": round(p / total * 100, 1)}
                for c, p in eligible[1:4] if (p / total) > 0.02
            ]
            warning = None if confidence >= 55 else (
                "Low confidence — conditions sit at the edge of the dataset; treat as a weak suggestion.")
            result_text = f"{crop} is the optimal crop for this location."
        else:
            # Nothing in the tropical dataset grows this cold
            crop = "No suitable crop"
            confidence = None
            alternatives = []
            warning = (f"No crop in this dataset grows at {temp:.0f}°C — it's a cold-climate field "
                       f"outside the model's coverage (the data is tropical). Kashmir crops like apple, "
                       f"walnut, saffron or cherry would apply but aren't in this dataset.")
            result_text = warning

        payload = {
            "crop": crop,
            "confidence": confidence,
            "alternatives": alternatives,
            "warning": warning,
            "result": result_text,
        }

        if request.is_json:
            return jsonify(payload)
        return render_template('index.html', **payload)

    except Exception as e:
        error_msg = f"Error: {str(e)}"
        if request.is_json:
            return jsonify({"error": error_msg}), 400
        return render_template('index.html', error=error_msg)

if __name__ == "__main__":
    # Railway provides PORT; default to 5004 for local dev.
    port = int(os.environ.get("PORT", 5004))
    app.run(host="0.0.0.0", port=port)