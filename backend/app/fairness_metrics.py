import numpy as np

def compute_bias_score(metrics: dict) -> float:
    """
    Computes a single bias score (0 to 100) based on fairness metrics.
    Higher score = MORE bias.
    """
    dp = metrics.get('demographic_parity_difference', 0)
    eo = metrics.get('equalized_odds_difference', 0)
    di = metrics.get('disparate_impact', 1.0)
    
    # DI is ideal at 1.0. The further from 1, the worse.
    di_penalty = abs(1 - di) * 50 
    dp_penalty = dp * 100
    eo_penalty = eo * 100
    
    # Simple weighted average for the score
    score = (0.4 * dp_penalty) + (0.4 * eo_penalty) + (0.2 * di_penalty)
    
    # Cap between 0 and 100
    return float(np.clip(score, 0, 100))

def generate_suggestions(score: float, sensitive_col: str) -> list[str]:
    suggestions = []
    if score > 50:
        suggestions.append(f"Consider dropping the sensitive attribute '{sensitive_col}' if it's not legally or logically required.")
        suggestions.append("Apply reweighing techniques to the training data to balance outcomes.")
        suggestions.append("Use Fairlearn's ExponentiatedGradient or GridSearch to train a fairer model.")
    elif score > 20:
        suggestions.append(f"Monitor the model's performance specifically for different groups in '{sensitive_col}'.")
        suggestions.append("Check if any other features are acting as a proxy for the sensitive attribute.")
    else:
        suggestions.append("The model appears to be relatively fair on these metrics.")
        suggestions.append("Continue monitoring bias in production as data distributions shift.")
    return suggestions

def generate_message(score: float, sensitive_col: str) -> str:
    if score > 50:
        return f"Critical bias detected. The model's predictions differ significantly across different groups of '{sensitive_col}'."
    elif score > 20:
        return f"Moderate bias present. Some disparity exists across '{sensitive_col}' groups, but it might be within acceptable ranges depending on the use case."
    else:
        return f"The dataset appears to be relatively fair regarding '{sensitive_col}'. No significant disparity detected."

