"""
VeritasAI — Phase 3 Feature Extraction Pipeline.

Extracts structured statistical and linguistic vectors from text samples
using the backend's StatisticalEngine, LinguisticEngine, and TextProcessor.
"""
import sys
from pathlib import Path
from typing import Dict, Any, List, Tuple
import numpy as np

# Ensure backend app is importable
BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.processing.text_processor import TextProcessor
from app.detection.statistical_engine import StatisticalEngine
from app.detection.linguistic_engine import LinguisticEngine

FEATURE_NAMES = [
    "word_count",
    "unique_words",
    "vocabulary_diversity",      # TTR
    "avg_sentence_length",
    "median_sentence_length",
    "sentence_length_std_dev",
    "burstiness_score",          # std / mean sentence length
    "repeated_bigrams_count",
    "repeated_trigrams_count",
    "function_word_ratio",
    "content_word_ratio",
    "total_punctuation",
    "passive_voice_ratio",
    "clause_complexity_score",
    "transition_word_density",
    "syntax_repetition_index",
    "pos_noun_ratio",
    "pos_verb_ratio",
    "pos_adj_ratio",
    "pos_adv_ratio"
]

class DatasetFeatureExtractor:
    def __init__(self):
        self.processor = TextProcessor(max_words=30000)
        self.stat_engine = StatisticalEngine()
        self.ling_engine = LinguisticEngine()

    def extract_features(self, text: str) -> Dict[str, float]:
        proc_doc = self.processor.process(text)
        sentences = proc_doc.sentences
        
        stat_metrics = self.stat_engine.analyze(text, sentences)
        ling_metrics = self.ling_engine.analyze(text, sentences)
        
        punct_count = sum(stat_metrics.punctuation_distribution.values()) if stat_metrics.punctuation_distribution else 0
        pos_dist = ling_metrics.pos_distribution or {}
        
        features = {
            "word_count": float(stat_metrics.word_count),
            "unique_words": float(stat_metrics.unique_words),
            "vocabulary_diversity": float(stat_metrics.vocabulary_diversity),
            "avg_sentence_length": float(stat_metrics.avg_sentence_length),
            "median_sentence_length": float(stat_metrics.median_sentence_length),
            "sentence_length_std_dev": float(stat_metrics.sentence_length_std_dev),
            "burstiness_score": float(stat_metrics.burstiness_score),
            "repeated_bigrams_count": float(stat_metrics.repeated_bigrams_count),
            "repeated_trigrams_count": float(stat_metrics.repeated_trigrams_count),
            "function_word_ratio": float(stat_metrics.function_word_ratio),
            "content_word_ratio": float(stat_metrics.content_word_ratio),
            "total_punctuation": float(punct_count),
            "passive_voice_ratio": float(ling_metrics.passive_voice_ratio),
            "clause_complexity_score": float(ling_metrics.clause_complexity_score),
            "transition_word_density": float(ling_metrics.transition_word_density),
            "syntax_repetition_index": float(ling_metrics.syntax_repetition_index),
            "pos_noun_ratio": float(pos_dist.get("NOUN", 0.0)),
            "pos_verb_ratio": float(pos_dist.get("VERB", 0.0)),
            "pos_adj_ratio": float(pos_dist.get("ADJ", 0.0)),
            "pos_adv_ratio": float(pos_dist.get("ADV", 0.0))
        }
        return features

    def extract_matrix(self, samples: List[Dict[str, Any]]) -> Tuple[np.ndarray, np.ndarray, List[str]]:
        X = []
        y = []
        domains = []
        for s in samples:
            feats = self.extract_features(s["text"])
            vec = [feats[name] for name in FEATURE_NAMES]
            X.append(vec)
            y.append(s["label"])
            domains.append(s["domain"])
            
        return np.array(X, dtype=np.float32), np.array(y, dtype=np.int32), domains

if __name__ == "__main__":
    extractor = DatasetFeatureExtractor()
    test_text = "This is a rigorous empirical test of stochastic gradient descent. Engel et al. (2007) observed quantum coherence."
    feats = extractor.extract_features(test_text)
    print("Features extracted successfully:")
    for k, v in feats.items():
        print(f"  {k}: {v:.4f}")
