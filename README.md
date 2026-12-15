# Student Performance Predictor

An AI-powered academic performance prediction application using Random Forest Regression and Google Gemini AI.

## Features
- Exam score prediction using 19 student-related features.
- Tuned Random Forest Regression model.
- AI-generated performance explanations.
- Student strengths and improvement areas.
- Personalized study recommendations.
- Weekly study plan.
- Responsive web dashboard.
- Flask REST API.
- Gemini failure fallback.

## Technology Stack
- Python
- Pandas and NumPy
- Scikit-learn
- Random Forest Regressor
- Flask and Flask-CORS
- Google Gemini API
- HTML, CSS and JavaScript

## Model Performance

| Metric | Result |
|---|---:|
| Training records | 6,606 |
| Input features | 19 |
| Test MAE | 0.9948 |
| Test RMSE | 1.8763 |
| Test R2 | 0.7338 |

These metrics were measured on the held-out test set before the final model was retrained on all 6,606 cleaned records.

The dataset contains very few high-scoring examples. The model may underestimate unusually high exam scores.

## Project Structure
```text
Student_Performance_Predictor/
├── backend/
│   ├── __init__.py
│   └── app.py
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── models/
│   ├── student_performance_model.pkl
│   └── model_info.json
├── requirements.txt
├── render.yaml
├── .gitignore
└── README.md
```

## Installation
Install dependencies:
```bash
pip install -r requirements.txt
```

Set environment variables:
```text
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Run the application:
```bash
python backend/app.py
```

Open http://127.0.0.1:5000

## Deployment
The project includes a Render configuration. Set GEMINI_API_KEY in Render environment variables.

Never upload API keys or .env files to GitHub.

## Disclaimer
Predictions are machine-learning estimates and do not guarantee actual examination results.
