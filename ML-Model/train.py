"""
Train / retrain the Sonzal crop-recommendation model.

Usage (from the ML-Model folder, with the venv active):
    ./venv/bin/python train.py            # train + evaluate + save model.pkl + minmaxscaler.pkl
    ./venv/bin/python train.py --tune     # also grid-search RandomForest hyperparameters
    ./venv/bin/python train.py --no-save  # evaluate only, don't overwrite the .pkl files

The label integers MUST match crop_dict in flask_app.py (Rice=1 ... Coffee=22),
otherwise the served crop names won't line up with the model's predictions.
"""
import argparse
import pickle

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.preprocessing import MinMaxScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

DATA = "Crop_recommendation.csv"
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]

# Must match crop_dict in flask_app.py exactly
CROP_MAP = {
    "rice": 1, "maize": 2, "jute": 3, "cotton": 4, "coconut": 5, "papaya": 6,
    "orange": 7, "apple": 8, "muskmelon": 9, "watermelon": 10, "grapes": 11,
    "mango": 12, "banana": 13, "pomegranate": 14, "lentil": 15, "blackgram": 16,
    "mungbean": 17, "mothbeans": 18, "pigeonpeas": 19, "kidneybeans": 20,
    "chickpea": 21, "coffee": 22,
    # Kashmir / temperate crops (agronomically-synthesized samples)
    "walnut": 23, "saffron": 24, "cherry": 25, "almond": 26,
}
ID_TO_CROP = {v: k.capitalize() for k, v in CROP_MAP.items()}


def load_data():
    df = pd.read_csv(DATA)
    labels = df["label"].str.lower().str.strip()
    unmapped = set(labels.unique()) - set(CROP_MAP)
    if unmapped:
        raise SystemExit(f"Labels in CSV not in CROP_MAP: {unmapped}")
    y = labels.map(CROP_MAP).values
    X = df[FEATURES].values.astype(float)
    print(f"Loaded {len(df)} rows, {len(set(y))} crops, {len(FEATURES)} features")
    return X, y


def build_model(tune, Xtr_s, ytr):
    if not tune:
        return RandomForestClassifier(n_estimators=400, random_state=42, n_jobs=-1)
    grid = {
        "n_estimators": [200, 400, 600],
        "max_depth": [None, 20, 30],
        "min_samples_leaf": [1, 2],
    }
    gs = GridSearchCV(
        RandomForestClassifier(random_state=42, n_jobs=-1),
        grid, cv=5, scoring="accuracy", n_jobs=-1,
    )
    gs.fit(Xtr_s, ytr)
    print(f"Best params: {gs.best_params_}  (cv acc {gs.best_score_:.4f})")
    return RandomForestClassifier(random_state=42, n_jobs=-1, **gs.best_params_)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tune", action="store_true", help="grid-search hyperparameters")
    ap.add_argument("--no-save", action="store_true", help="evaluate only, don't write .pkl")
    args = ap.parse_args()

    X, y = load_data()

    # --- Honest held-out evaluation ---
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    scaler = MinMaxScaler().fit(Xtr)
    model = build_model(args.tune, scaler.transform(Xtr), ytr)
    model.fit(scaler.transform(Xtr), ytr)

    pred = model.predict(scaler.transform(Xte))
    print(f"\nHeld-out accuracy: {accuracy_score(yte, pred):.4f}")

    cv = cross_val_score(model, MinMaxScaler().fit_transform(X), y, cv=5, n_jobs=-1)
    print(f"5-fold CV accuracy: {cv.mean():.4f} (+/- {cv.std():.4f})")

    # Per-crop report + which ones it confuses (where any real accuracy gain would come from)
    names = [ID_TO_CROP[i] for i in sorted(set(yte))]
    print("\nPer-crop report (held-out):")
    print(classification_report(yte, pred, target_names=names, zero_division=0))
    miss = np.where(pred != yte)[0]
    if len(miss):
        print("Misclassified:")
        for i in miss:
            print(f"  predicted {ID_TO_CROP[pred[i]]:14s} actually {ID_TO_CROP[yte[i]]}")
    else:
        print("No misclassifications on the held-out set.")

    if args.no_save:
        print("\n--no-save: not writing model files.")
        return

    # --- Final artifact: fit on ALL data, co-fit scaler, save ---
    final_scaler = MinMaxScaler().fit(X)
    final_model = model.__class__(**model.get_params())
    final_model.fit(final_scaler.transform(X), y)
    pickle.dump(final_model, open("model.pkl", "wb"))
    pickle.dump(final_scaler, open("minmaxscaler.pkl", "wb"))
    print("\nSaved model.pkl + minmaxscaler.pkl")


if __name__ == "__main__":
    main()
