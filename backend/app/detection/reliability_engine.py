"""
Reliability and Uncertainty Engine.
Evaluates detection reliability without forcing uncertain inputs into a false binary.
Protects against false positives on academic, technical, quoted, or very short text.
"""
import re
from app.schemas.detection import ReliabilityLevel, StatisticalMetrics, LinguisticMetrics

class ReliabilityEngine:
    @staticmethod
    def assess(
        raw_text: str,
        word_count: int,
        sentence_count: int,
        stats: StatisticalMetrics,
        ling: LinguisticMetrics,
        raw_ai_score: float,
        language: str
    ) -> tuple[ReliabilityLevel, list[str]]:
        """
        Returns (ReliabilityLevel, list_of_reasons).
        """
        reasons: list[str] = []

        # 1. Unsupported or unknown language
        if language != "en":
            reasons.append(f"Language '{language}' has reduced validation coverage compared to English.")
            return "LOW", reasons

        # 2. Text Length Constraints
        if word_count < 25:
            reasons.append("Very short text (under 25 words) provides insufficient statistical and contextual evidence.")
            return "UNCERTAIN", reasons
        elif word_count < 60:
            reasons.append("Short text (under 60 words) has reduced detection confidence.")

        # 3. Academic & Technical Writing Characteristics (False Positive Guard)
        # Academic citations: [1], [12], (Smith et al., 2021), etc.
        has_citations = bool(re.search(r'\[\d+\]|\([A-Z][a-z]+(?:\s+et\s+al\.?)?,\s*\d{4}\)', raw_text))
        has_academic_headers = bool(re.search(r'\b(?:Abstract|Methodology|Discussion|References|Theorem|Lemma)\b', raw_text))
        if has_citations or has_academic_headers:
            reasons.append("Academic citation patterns or scholarly structure detected. Scoring calibrated to prevent false positives.")

        # 4. Quotations and formulas
        quote_chars = raw_text.count('"') + raw_text.count("'") + raw_text.count('“') + raw_text.count('”')
        if quote_chars > 8 and (quote_chars / (word_count + 1) > 0.05):
            reasons.append("High quotation density present; quoted material may skew stylistic indicators.")

        # 5. Conflicting detection signals
        # e.g., High neural AI score, but high human burstiness (> 0.6) and high vocabulary diversity (> 0.65)
        if raw_ai_score > 60.0 and stats.burstiness_score > 0.60 and stats.vocabulary_diversity > 0.65:
            reasons.append("Conflicting signals: Neural classifier detected AI patterns, but sentence burstiness and lexical diversity align with human writing.")
            return "UNCERTAIN", reasons

        # 6. Borderline / Ambiguous Zone (Score between 40 and 60)
        if 40.0 <= raw_ai_score <= 60.0:
            reasons.append("Detection score falls within the borderline zone where AI-like and human-like signals are balanced.")
            return "MEDIUM", reasons

        # 7. Low sentence count
        if sentence_count < 3 and word_count >= 25:
            reasons.append("Document has fewer than 3 sentences, limiting sentence variation analysis.")
            return "MEDIUM", reasons

        # Default high reliability when requirements are met
        if not reasons:
            reasons.append("Document length, structure, and signal concordance meet high reliability criteria.")
            return "HIGH", reasons

        return "MEDIUM", reasons
