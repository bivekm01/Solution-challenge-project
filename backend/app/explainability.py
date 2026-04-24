import shap
import pandas as pd
import numpy as np

def explain_model(model, X_train: pd.DataFrame, feature_names: list) -> list[dict]:
    """
    Uses SHAP to calculate feature importances.
    Returns fallback explanations if SHAP fails.
    """
    try:
        # Sample the background data to make it faster
        background = shap.sample(X_train, min(100, len(X_train)))
        explainer = shap.TreeExplainer(model, background)
        
        shap_values = explainer.shap_values(background)
        
        # shap_values is a list for classifier (one for each class). We take class 1.
        if isinstance(shap_values, list):
            # Binary classification usually has 2 classes, so take index 1
            # If there's only 1 for some reason, take 0
            if len(shap_values) > 1:
                shap_vals = shap_values[1]
            else:
                shap_vals = shap_values[0]
        else:
            shap_vals = shap_values
            
        # Calculate mean absolute SHAP value for each feature
        # Make sure we don't hit 0-dimensional array issues
        mean_shap = np.abs(shap_vals).mean(axis=0)
        
        # Normalize to 0-1
        total_shap = mean_shap.sum()
        if total_shap > 0:
            mean_shap = mean_shap / total_shap
            
        importances = []
        for i, name in enumerate(feature_names):
            # Safely get float value
            val = float(mean_shap[i].item() if hasattr(mean_shap[i], 'item') else mean_shap[i])
            importances.append({
                "feature": name,
                "importance": val
            })
            
        # Sort by importance
        importances.sort(key=lambda x: x["importance"], reverse=True)
        return importances[:5] # Return top 5 features
    except Exception as e:
        print(f"SHAP explanation failed: {e}")
        # Safe fallback mechanism if SHAP fails
        importances = []
        # Try to use model's built-in feature_importances_ if available
        if hasattr(model, 'feature_importances_'):
            fi = model.feature_importances_
            for i, name in enumerate(feature_names):
                val = float(fi[i].item() if hasattr(fi[i], 'item') else fi[i])
                importances.append({
                    "feature": name,
                    "importance": val
                })
            importances.sort(key=lambda x: x["importance"], reverse=True)
            return importances[:5]
        else:
            return [{"feature": name, "importance": 0.0} for name in feature_names[:5]]
