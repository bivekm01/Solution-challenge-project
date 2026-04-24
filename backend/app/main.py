from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import pandas as pd
import io
import os

from .schemas import AnalysisResponse
from .ml_pipeline import process_dataset
from .fairness_metrics import compute_bias_score, generate_suggestions, generate_message
from .explainability import explain_model
import traceback

app = FastAPI(title="FairLens AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/upload", response_model=AnalysisResponse)
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
        
    try:
        contents = await file.read()
        try:
            df = pd.read_csv(io.BytesIO(contents), encoding='utf-8')
        except UnicodeDecodeError:
            df = pd.read_csv(io.BytesIO(contents), encoding='latin-1')
        
        # Process and analyze
        model, X, feature_names, metrics, groups, target_col, sensitive_col = process_dataset(df)
        
        # Explain
        shap_values = explain_model(model, X, feature_names)
        
        # Score & Suggestions
        bias_score = compute_bias_score(metrics)
        suggestions = generate_suggestions(bias_score, sensitive_col)
        message = generate_message(bias_score, sensitive_col)
        
        biased_features = [s["feature"] for s in shap_values[:3]]
        
        return AnalysisResponse(
            bias_score=bias_score,
            metrics=metrics,
            sensitive_feature=sensitive_col,
            target_feature=target_col,
            groups=groups,
            feature_importance=shap_values,
            suggestions=suggestions,
            biased_features=biased_features,
            message=message
        )
    except Exception as e:
        print("Error during upload_dataset:")
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})

@app.post("/api/analyze-demo", response_model=AnalysisResponse)
async def analyze_demo():
    try:
        # Use the built in demo dataset
        df = pd.read_csv("../sample_data/adult_income_sample.csv")
        
        # Process and analyze
        model, X, feature_names, metrics, groups, target_col, sensitive_col = process_dataset(df)
        
        # Explain
        shap_values = explain_model(model, X, feature_names)
        
        # Score & Suggestions
        bias_score = compute_bias_score(metrics)
        suggestions = generate_suggestions(bias_score, sensitive_col)
        message = generate_message(bias_score, sensitive_col)
        
        biased_features = [s["feature"] for s in shap_values[:3]]
        
        return AnalysisResponse(
            bias_score=bias_score,
            metrics=metrics,
            sensitive_feature=sensitive_col,
            target_feature=target_col,
            groups=groups,
            feature_importance=shap_values,
            suggestions=suggestions,
            biased_features=biased_features,
            message=message
        )
    except Exception as e:
        print("Error during analyze_demo:")
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})

# Serve static files for the React frontend
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend_dist")

# If the frontend_dist directory exists, serve it
if os.path.isdir(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")
    
    @app.get("/{catchall:path}")
    async def serve_frontend(catchall: str):
        # Allow requests to /api/ to pass through if they 404 (though API routes are defined above)
        if catchall.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        
        # Serve index.html for all other routes (SPA fallback)
        index_path = os.path.join(frontend_dist, "index.html")
        if os.path.isfile(index_path):
            return FileResponse(index_path)
        
        return JSONResponse(status_code=404, content={"error": "Frontend build not found"})

