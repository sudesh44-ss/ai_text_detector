"""
Unit Tests for AI Detection Pipeline, Scoring, and Reliability Guard.
"""
import pytest
from app.detection.pipeline import detection_pipeline
from app.schemas.detection import get_score_color

def test_score_color_mapping():
    assert get_score_color(0.0) == "red"
    assert get_score_color(25.0) == "red"
    assert get_score_color(26.0) == "orange"
    assert get_score_color(50.0) == "orange"
    assert get_score_color(51.0) == "yellow"
    assert get_score_color(75.0) == "yellow"
    assert get_score_color(76.0) == "lightblue"
    assert get_score_color(99.0) == "lightblue"
    assert get_score_color(100.0) == "green"

def test_short_text_triggers_uncertainty():
    short_text = "The cat sat on the mat."
    res = detection_pipeline.analyze(short_text)
    assert res.word_count < 25
    assert res.reliability == "UNCERTAIN"
    assert any("short text" in r.lower() for r in res.reliability_reasons)

def test_full_detection_response_structure():
    sample_text = (
        "Furthermore, it is important to consider the multifaceted nature of automated systems. "
        "These methodologies play a crucial role in modern technological integration. "
        "Consequently, empirical observations underscore the necessity of rigorous evaluation.\n\n"
        "In contrast, natural human text often flows with idiosyncratic rhythm and colloquial phrasing. "
        "Sometimes sentences are abruptly short! Other times, an author might meander through thoughts."
    )
    res = detection_pipeline.analyze(sample_text)
    
    assert 0.0 <= res.human_score <= 100.0
    assert 0.0 <= res.ai_score <= 100.0
    assert round(res.human_score + res.ai_score, 1) == 100.0
    assert res.word_count > 0
    assert len(res.sentences) >= 4
    assert len(res.paragraphs) == 2
    assert res.statistics.burstiness_score >= 0.0
    assert res.linguistic.transition_word_density >= 0.0
    assert res.model_version is not None
