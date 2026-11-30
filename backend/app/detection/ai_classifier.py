"""
Real Neural AI Classifier Engine with Token Chunking.
Uses pretrained transformer classification models (e.g. roberta-base-openai-detector)
with batched token chunking (512 tokens / 64 overlap) and PyTorch CPU inference.
"""
import logging
from typing import Optional
import numpy as np
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from app.core.config import settings

logger = logging.getLogger(__name__)

class AIClassifierEngine:
    """
    Manages transformer inference and token-chunk aggregation for document and sentence detection.
    Optimized for multi-threaded CPU inference.
    """
    def __init__(self, model_name: Optional[str] = None, chunk_size: int = settings.CHUNK_SIZE, overlap: int = settings.CHUNK_OVERLAP):
        adapted_path = settings.BASE_DIR.parent / "evaluation" / "models" / "roberta_frontier_adapted"
        if not model_name and adapted_path.exists() and (adapted_path / "model.safetensors").exists():
            self.model_name = str(adapted_path)
            logger.info(f"Using Phase 3 fine-tuned model: {self.model_name}")
        else:
            self.model_name = model_name or settings.PRIMARY_MODEL_NAME
        self.chunk_size = chunk_size
        self.overlap = overlap
        self.device = "cpu"
        self._is_loaded = False
        self._tokenizer = None
        self._model = None

    def load_model(self):
        """
        Loads the real pretrained transformer model and tokenizer into memory.
        Configures CPU threading and warms up the pipeline.
        """
        try:
            torch.set_num_threads(4)
            logger.info(f"Loading transformer tokenizer and weights for '{self.model_name}'...")
            self._tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self._model = AutoModelForSequenceClassification.from_pretrained(self.model_name)
            self._model.to(self.device)
            self._model.eval()

            # Warm-up pass
            warmup_inputs = self._tokenizer("VeritasAI engine initialization warm-up sequence.", return_tensors="pt")
            with torch.no_grad():
                _ = self._model(**warmup_inputs)

            self._is_loaded = True
            logger.info(f"Model '{self.model_name}' successfully loaded and verified on CPU.")
        except Exception as e:
            logger.error(f"Failed to load neural model '{self.model_name}': {e}. Fallback enabled.")
            self._is_loaded = False

    def chunk_text(self, text: str) -> list[str]:
        """
        Partitions long text into token-bounded chunks respecting paragraph/sentence flow.
        """
        words = text.split()
        if not words:
            return []
        
        words_per_chunk = int(self.chunk_size / 1.3)
        words_overlap = int(self.overlap / 1.3)
        step = max(1, words_per_chunk - words_overlap)

        chunks = []
        for i in range(0, len(words), step):
            chunk_words = words[i:i + words_per_chunk]
            if chunk_words:
                chunks.append(" ".join(chunk_words))
            if i + words_per_chunk >= len(words):
                break

        return chunks if chunks else [text]

    def predict_chunk(self, chunk: str) -> float:
        """
        Executes real neural inference on a single text chunk.
        Returns the probability of AI generation (0.0 to 1.0).
        """
        if not chunk or not chunk.strip():
            return 0.50

        # Execute real neural transformer inference if loaded
        if self._is_loaded and self._model is not None and self._tokenizer is not None:
            try:
                inputs = self._tokenizer(
                    chunk,
                    return_tensors="pt",
                    truncation=True,
                    max_length=self.chunk_size
                )
                with torch.no_grad():
                    outputs = self._model(**inputs)
                
                probs = torch.softmax(outputs.logits, dim=-1)
                # roberta-base-openai-detector: class 0 = Fake (AI), class 1 = Real (Human)
                ai_prob = float(probs[0][0].item())
                return ai_prob
            except Exception as e:
                logger.warning(f"Inference error on chunk: {e}. Utilizing fallback proxy.")

        # Robust statistical fallback proxy if neural weights are temporarily unavailable
        return self._heuristic_proxy(chunk)

    def _heuristic_proxy(self, chunk: str) -> float:
        words = chunk.lower().split()
        if len(words) < 5:
            return 0.50
        unique_ratio = len(set(words)) / len(words)
        ai_phrases = ["furthermore", "moreover", "in summary", "consequently", "specifically", "plays a crucial role"]
        phrase_hits = sum(1 for p in ai_phrases if p in chunk.lower())
        score = 0.50
        if phrase_hits >= 2:
            score += 0.20
        elif phrase_hits == 1:
            score += 0.10
        if unique_ratio < 0.45 and len(words) > 50:
            score += 0.15
        elif unique_ratio > 0.70 and len(words) > 30:
            score -= 0.15
        return float(max(0.05, min(0.95, score)))

    def predict_document(self, text: str) -> float:
        """
        Executes chunked inference across document and aggregates via trimmed mean.
        """
        chunks = self.chunk_text(text)
        if not chunks:
            return 0.50

        chunk_scores = [self.predict_chunk(c) for c in chunks]
        
        if len(chunk_scores) == 1:
            return chunk_scores[0]

        if len(chunk_scores) >= 4:
            sorted_scores = sorted(chunk_scores)
            trimmed = sorted_scores[1:-1]
            return float(np.mean(trimmed))

        return float(np.mean(chunk_scores))
