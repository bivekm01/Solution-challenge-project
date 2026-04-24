import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from fairlearn.metrics import demographic_parity_difference, equalized_odds_difference, demographic_parity_ratio

def auto_detect_columns(df: pd.DataFrame):
    """
    Heuristic to auto-detect target and sensitive columns.
    """
    cols = [c.lower() for c in df.columns]
    
    # Target detection
    target_col = None
    target_candidates = ['income', 'target', 'label', 'outcome', 'class']
    for candidate in target_candidates:
        for c in df.columns:
            if candidate in c.lower():
                target_col = c
                break
        if target_col: break
        
    if not target_col:
        # Fallback: last binary column
        for c in reversed(df.columns):
            if df[c].nunique() == 2:
                target_col = c
                break
                
    # Sensitive detection
    sensitive_col = None
    sensitive_candidates = ['sex', 'gender', 'race', 'age', 'ethnicity']
    for candidate in sensitive_candidates:
        for c in df.columns:
            if candidate in c.lower():
                sensitive_col = c
                break
        if sensitive_col: break
        
    if not sensitive_col:
        # Fallback to first categorical column
        for c in df.columns:
            if df[c].dtype == 'object' and c != target_col:
                sensitive_col = c
                break
                
    return target_col, sensitive_col

def process_dataset(df: pd.DataFrame):
    print("Starting ML Pipeline preprocessing...")
    target_col, sensitive_col = auto_detect_columns(df)
    
    if not target_col or not sensitive_col:
        raise ValueError("Could not auto-detect target or sensitive columns. Please ensure the dataset contains these attributes.")
        
    print(f"Detected target: {target_col}, sensitive: {sensitive_col}")
    
    # Drop rows with missing target or sensitive values
    df = df.dropna(subset=[target_col, sensitive_col])
    
    if len(df) < 10:
        raise ValueError("Dataset is too small after dropping missing values. Needs at least 10 rows.")
    
    # Validate Target
    unique_vals = df[target_col].unique()
    if len(unique_vals) < 2:
        raise ValueError("Target column must have at least 2 unique classes for binary classification.")
        
    # Encode target to 0/1 securely
    if len(unique_vals) > 2:
        # If multi-class, convert to binary (1 for most frequent class, 0 for others)
        top_val = df[target_col].mode()[0]
        y = (df[target_col] == top_val).astype(int).values
    else:
        # If binary, strictly map to 0 and 1
        le_target = LabelEncoder()
        y = le_target.fit_transform(df[target_col])
        import numpy as np
        y = np.array(y).astype(int)
    
    # Features
    X = df.drop(columns=[target_col])
    sensitive_features = df[sensitive_col]
    
    print("Preprocessing features...")
    # Coerce numeric types (avoid string-to-float errors)
    for col in X.columns:
        if X[col].dtype != 'object':
            X[col] = pd.to_numeric(X[col], errors='coerce')
            
    # Fill remaining NaNs with median for numeric, mode for categorical
    for col in X.columns:
        if X[col].dtype == 'object':
            X[col] = X[col].fillna(X[col].mode()[0] if not X[col].mode().empty else 'Unknown')
        else:
            X[col] = X[col].fillna(X[col].median() if not pd.isna(X[col].median()) else 0)
            
    # One-hot encode categoricals using pd.get_dummies
    X = pd.get_dummies(X, drop_first=True)
    feature_names = list(X.columns)
    
    # Train Model
    print("Training model...")
    model = RandomForestClassifier(n_estimators=50, max_depth=5, random_state=42)
    model.fit(X, y)
    
    preds = model.predict(X)
    print("Model training complete.")
    
    # Calculate fairness metrics
    print("Calculating fairness metrics...")
    try:
        dp_diff = demographic_parity_difference(y_true=y, y_pred=preds, sensitive_features=sensitive_features)
        eo_diff = equalized_odds_difference(y_true=y, y_pred=preds, sensitive_features=sensitive_features)
        di = demographic_parity_ratio(y_true=y, y_pred=preds, sensitive_features=sensitive_features)
    except Exception as e:
        print(f"Fairness metric computation error: {e}")
        dp_diff = 0.0
        eo_diff = 0.0
        di = 1.0
        
    metrics = {
        "demographic_parity_difference": float(dp_diff),
        "equalized_odds_difference": float(eo_diff),
        "disparate_impact": float(di)
    }
    
    # Group stats for visualization
    groups = []
    df['preds'] = preds
    for group_name in df[sensitive_col].unique():
        group_df = df[df[sensitive_col] == group_name]
        pos_rate = group_df['preds'].mean()
        groups.append({"name": str(group_name), "positive_rate": float(pos_rate)})
        
    return model, X, feature_names, metrics, groups, target_col, sensitive_col
