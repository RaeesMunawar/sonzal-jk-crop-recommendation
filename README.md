# Sonzal: J&K Region-Aware Crop Recommendation & Decision Support System

Sonzal is a team-developed crop recommendation and decision-support application
designed around agricultural conditions relevant to Jammu & Kashmir.

This repository contains the complete team project. My primary contribution was
the **data and machine-learning component**; the web application, backend,
frontend, and deployment were developed as part of the broader team effort.

## My Contribution

- Curated and developed the **J&K-specific agronomic dataset**, including
  region-specific crop, soil, and climate parameterization.
- Performed exploratory and statistical analysis of the agricultural data.
- Developed the data preprocessing workflow using Pandas, NumPy, and
  Scikit-learn.
- Trained and evaluated multiple classification algorithms for crop
  recommendation.
- Compared model performance using held-out evaluation and classification
  metrics.
- Prepared the selected ML model and scaler for integration into the complete
  Sonzal application.

## Machine Learning

The ML component uses the following seven input features:

- Nitrogen (N)
- Phosphorus (P)
- Potassium (K)
- Temperature
- Humidity
- pH
- Rainfall

The project includes a comparative classification workflow and a training
script (`ML-Model/train.py`) using Scikit-learn.

The current training script evaluates a Random Forest model using a stratified
80/20 held-out split and 5-fold cross-validation, and serializes the trained
model and Min-Max scaler for application use.

## Project Structure

```text
.
├── ML-Model/
│   ├── Crop Classification With Recommendation System (1).ipynb
│   ├── Crop_recommendation.csv
│   ├── soil_npk.csv
│   ├── soil_dataset_updated (2).csv
│   ├── train.py
│   ├── flask_app.py
│   └── ...
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
└── README.md
```

## Full Team Application

The repository also contains the complete application developed by the team,
including the Flask ML service, Node.js/Express backend, frontend, and
associated application components.

Those components are included to preserve the project as a complete artifact;
they should not be interpreted as my individual contribution.

## Dataset Note

Some datasets in this repository originate from different stages of the
project. The project report documents the J&K Agronomic Crop Dataset (JKAC)
as a region-specific synthetic benchmark. Check the associated notebook,
training scripts, and project report when reproducing a particular experiment.

## Security

Do not commit API keys, passwords, JWT secrets, database credentials, or
production `.env` files.

The production frontend environment file has intentionally been excluded from
this public repository. Use `frontend/.env.example` as the configuration
template.

## Author

**Mohd Raies Lone**

B.Tech. Computer Science & Engineering  
National Institute of Technology Srinagar, 2026
