"""
Comprehensive Modular Detection Pipeline.
Executes document segmentation, statistical analysis, linguistic analysis,
neural chunking inference, reliability checks, and calibrated score fusion.
"""
import time
import uuid
from datetime import datetime, timezone
from app.core.config import settings
from app.processing.text_processor import TextProcessor
from app.detection.statistical_engine import StatisticalEngine
from app.detection.linguistic_engine import LinguisticEngine
from app.detection.ai_classifier import AIClassifierEngine
from app.detection.reliability_engine import ReliabilityEngine
from app.detection.score_fusion import ScoreFusionEngine
from app.schemas.detection import (
    DetectionResponse,
    SentenceResult,
    ParagraphResult,
    get_score_color,
    get_classification_label
)

class DetectionPipeline:
    def __init__(self):
        self.text_processor = TextProcessor(max_words=settings.MAX_WORD_COUNT)
        self.stat_engine = StatisticalEngine()
        self.ling_engine = LinguisticEngine()
        self.classifier = AIClassifierEngine(
            model_name=settings.PRIMARY_MODEL_NAME,
            chunk_size=settings.CHUNK_SIZE,
            overlap=settings.CHUNK_OVERLAP
        )
        self.classifier.load_model()
        self.reliability_engine = ReliabilityEngine()
        self.fusion_engine = ScoreFusionEngine()

    def analyze(self, raw_text: str) -> DetectionResponse:
        start_time = time.perf_counter()
        analysis_id = str(uuid.uuid4())
        current_time = datetime.now(timezone.utc).isoformat()

        # Step 1: Text Processing, Normalization and Coordinate Offset Segmentation
        processed_doc = self.text_processor.process(raw_text)

        # Step 2: Statistical Feature Extraction
        stats = self.stat_engine.analyze(processed_doc.original_text, processed_doc.sentences)

        # Step 3: Linguistic Pattern Analysis
        ling = self.ling_engine.analyze(processed_doc.original_text, processed_doc.sentences)

        # Step 4: Neural Classifier Inference (Controlled Token Chunks)
        raw_classifier_ai_prob = self.classifier.predict_document(processed_doc.original_text)

        # Step 5: Reliability Assessment (False Positive Academic Guard)
        reliability, reliability_reasons = self.reliability_engine.assess(
            raw_text=processed_doc.original_text,
            word_count=processed_doc.word_count,
            sentence_count=len(processed_doc.sentences),
            stats=stats,
            ling=ling,
            raw_ai_score=raw_classifier_ai_prob * 100.0,
            language=processed_doc.language
        )
        academic_guard = any("academic" in r.lower() or "scholarly" in r.lower() for r in reliability_reasons)

        # Step 6: Calibrated Score Fusion for Document
        doc_human_score, doc_ai_score, doc_color, doc_classification = self.fusion_engine.fuse_document_score(
            classifier_ai_prob=raw_classifier_ai_prob,
            stats=stats,
            ling=ling,
            reliability=reliability,
            academic_guard=academic_guard
        )

        # Step 7: Sentence-Level Detection with Exact Offsets
        sentence_results: list[SentenceResult] = []
        sentence_human_scores: dict[int, list[float]] = {}

        for s in processed_doc.sentences:
            s_human, s_ai, s_color, s_class, s_signals = self.fusion_engine.compute_sentence_score(
                sentence_text=s.text,
                sentence_word_count=s.word_count,
                context_ai_prob=raw_classifier_ai_prob,
                doc_burstiness=stats.burstiness_score
            )
            s_res = SentenceResult(
                sentence_id=s.sentence_id,
                paragraph_id=s.paragraph_id,
                text=s.text,
                start_char=s.start_char,
                end_char=s.end_char,
                word_count=s.word_count,
                human_score=s_human,
                ai_score=s_ai,
                classification=s_class,
                color=s_color,
                signals=s_signals,
                reliability=reliability
            )
            sentence_results.append(s_res)
            sentence_human_scores.setdefault(s.paragraph_id, []).append(s_human)

        # Step 8: Paragraph-Level Detection with Exact Offsets
        paragraph_results: list[ParagraphResult] = []
        for p in processed_doc.paragraphs:
            p_sent_scores = sentence_human_scores.get(p.paragraph_id, [doc_human_score])
            p_human, p_ai, p_color, p_class, p_signals = self.fusion_engine.compute_paragraph_score(
                paragraph_text=p.text,
                sentence_scores=p_sent_scores,
                context_ai_prob=raw_classifier_ai_prob
            )
            paragraph_results.append(ParagraphResult(
                paragraph_id=p.paragraph_id,
                text=p.text,
                start_char=p.start_char,
                end_char=p.end_char,
                sentence_count=p.sentence_count,
                word_count=p.word_count,
                human_score=p_human,
                ai_score=p_ai,
                classification=p_class,
                color=p_color,
                signals=p_signals,
                reliability=reliability
            ))

        elapsed_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

        return DetectionResponse(
            id=analysis_id,
            timestamp=current_time,
            human_score=doc_human_score,
            ai_score=doc_ai_score,
            classification=doc_classification,
            color=doc_color,
            reliability=reliability,
            reliability_reasons=reliability_reasons,
            word_count=processed_doc.word_count,
            sentence_count=len(processed_doc.sentences),
            paragraph_count=len(processed_doc.paragraphs),
            language=processed_doc.language,
            model_version=settings.MODEL_VERSION,
            processing_time_ms=elapsed_ms,
            sentences=sentence_results,
            paragraphs=paragraph_results,
            statistics=stats,
            linguistic=ling
        )

# Pipeline Singleton
detection_pipeline = DetectionPipeline()
