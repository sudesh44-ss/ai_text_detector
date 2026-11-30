"""
Pydantic Schemas for Detection API Requests and Responses.
Strict typing and validation matching specification Part 4, 5, 11, 12.
"""
from typing import Literal
from pydantic import BaseModel, Field

ScoreColor = Literal["red", "orange", "yellow", "lightblue", "green"]
ReliabilityLevel = Literal["HIGH", "MEDIUM", "LOW", "UNCERTAIN"]
ClassificationType = Literal[
    "Strong AI-like signals",
    "Moderate AI-like signals",
    "Mixed or uncertain signals",
    "Moderate human-like signals",
    "Strong human-like signals",
    "Insufficient text",
    "Unsupported language",
    "Low reliability"
]

def get_score_color(score: float) -> ScoreColor:
    """Exact color rules from Specification Part 5:
    0–25: Red
    26–50: Orange
    51–75: Yellow
    76–99: Light Blue
    100: Green
    """
    if score <= 25.0:
        return "red"
    elif score <= 50.0:
        return "orange"
    elif score <= 75.0:
        return "yellow"
    elif score < 100.0:
        return "lightblue"
    else:
        return "green"

def get_classification_label(score: float, is_reliable: bool = True) -> ClassificationType:
    if not is_reliable:
        return "Low reliability"
    if score <= 25.0:
        return "Strong AI-like signals"
    elif score <= 50.0:
        return "Moderate AI-like signals"
    elif score <= 75.0:
        return "Mixed or uncertain signals"
    elif score < 100.0:
        return "Moderate human-like signals"
    else:
        return "Strong human-like signals"

class SentenceResult(BaseModel):
    sentence_id: int
    paragraph_id: int
    text: str
    start_char: int
    end_char: int
    word_count: int
    human_score: float = Field(..., ge=0.0, le=100.0)
    ai_score: float = Field(..., ge=0.0, le=100.0)
    classification: str
    color: ScoreColor
    signals: list[str] = Field(default_factory=list)
    reliability: ReliabilityLevel

class ParagraphResult(BaseModel):
    paragraph_id: int
    text: str
    start_char: int
    end_char: int
    sentence_count: int
    word_count: int
    human_score: float = Field(..., ge=0.0, le=100.0)
    ai_score: float = Field(..., ge=0.0, le=100.0)
    classification: str
    color: ScoreColor
    signals: list[str] = Field(default_factory=list)
    reliability: ReliabilityLevel

class RepeatedPhrase(BaseModel):
    phrase: str
    count: int

class StatisticalMetrics(BaseModel):
    word_count: int
    unique_words: int
    vocabulary_diversity: float = Field(..., description="Type-Token Ratio (TTR)")
    avg_sentence_length: float
    median_sentence_length: float
    sentence_length_std_dev: float
    burstiness_score: float
    repeated_bigrams_count: int
    repeated_trigrams_count: int
    top_repeated_phrases: list[RepeatedPhrase] = Field(default_factory=list)
    punctuation_distribution: dict[str, int] = Field(default_factory=dict)
    function_word_ratio: float
    content_word_ratio: float

class LinguisticMetrics(BaseModel):
    pos_distribution: dict[str, float] = Field(default_factory=dict)
    passive_voice_ratio: float
    clause_complexity_score: float
    transition_word_density: float
    syntax_repetition_index: float

class DetectionRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Text to analyze, up to 30,000 words.")

class DetectionResponse(BaseModel):
    id: str
    timestamp: str
    human_score: float = Field(..., ge=0.0, le=100.0, description="100 = Strongest human-like, 0 = Strongest AI-like")
    ai_score: float = Field(..., ge=0.0, le=100.0)
    classification: str
    color: ScoreColor
    reliability: ReliabilityLevel
    reliability_reasons: list[str] = Field(default_factory=list)
    word_count: int
    sentence_count: int
    paragraph_count: int
    language: str
    model_version: str
    processing_time_ms: float
    sentences: list[SentenceResult]
    paragraphs: list[ParagraphResult]
    statistics: StatisticalMetrics
    linguistic: LinguisticMetrics
    limitations_disclaimer: str = (
        "Notice: Detection scores represent an empirical statistical and neural estimate of AI-like vs. human-like "
        "writing signals. They do not constitute definitive legal or academic proof of human or AI authorship."
    )
