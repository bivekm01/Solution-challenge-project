from pydantic import BaseModel
from typing import List, Dict, Any

class GroupStat(BaseModel):
    name: str
    positive_rate: float

class ShapValue(BaseModel):
    feature: str
    importance: float

class Metrics(BaseModel):
    demographic_parity_difference: float
    equalized_odds_difference: float
    disparate_impact: float

class AnalysisResponse(BaseModel):
    bias_score: float
    metrics: Metrics
    sensitive_feature: str
    target_feature: str
    groups: List[GroupStat]
    feature_importance: List[ShapValue]
    suggestions: List[str]
    biased_features: List[str]
    message: str
