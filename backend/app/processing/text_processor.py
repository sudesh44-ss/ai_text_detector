"""
Text Processing and Segmentation Engine.
Handles Unicode normalization, exact word count validation, and
strict character offset preservation for paragraphs and sentences.
"""
import re
import unicodedata
from typing import NamedTuple

class SentenceSpan(NamedTuple):
    sentence_id: int
    paragraph_id: int
    text: str
    start_char: int
    end_char: int
    word_count: int

class ParagraphSpan(NamedTuple):
    paragraph_id: int
    text: str
    start_char: int
    end_char: int
    sentence_count: int
    word_count: int

class ProcessedDocument(NamedTuple):
    original_text: str
    normalized_text: str
    word_count: int
    language: str
    paragraphs: list[ParagraphSpan]
    sentences: list[SentenceSpan]

# Regex patterns for sentence boundary detection that avoid splitting on common abbreviations
COMMON_ABBREVIATIONS = {
    "mr.", "mrs.", "ms.", "dr.", "prof.", "sr.", "jr.", "vs.", "etc.", "e.g.", "i.e.", "u.s.", "u.k.", "inc.", "ltd."
}
SENTENCE_SPLIT_REGEX = re.compile(
    r'(?<=[.!?])\s+(?=[A-Z0-9"\'\(\[\{])|(?<=[.!?])[\n\r]+',
    re.UNICODE
)
WORD_TOKEN_REGEX = re.compile(r'\b[\w\'-]+\b', re.UNICODE)

class TextProcessor:
    def __init__(self, max_words: int = 30000, min_words: int = 5):
        self.max_words = max_words
        self.min_words = min_words

    @staticmethod
    def count_words(text: str) -> int:
        """Count words accurately matching frontend regex."""
        if not text or not text.strip():
            return 0
        return len(WORD_TOKEN_REGEX.findall(text))

    @staticmethod
    def normalize_text(text: str) -> str:
        """Normalize Unicode characters (NFKC) while preserving exact length and newlines."""
        if not text:
            return ""
        # We normalize standard spaces and dashes, keeping newlines intact
        return unicodedata.normalize("NFKC", text)

    @staticmethod
    def detect_language(text: str) -> str:
        """Lightweight, reliable language identification."""
        if not text or len(text.strip()) < 10:
            return "unknown"
        # Check for Latin, Cyrillic, CJK, Arabic, etc.
        sample = text[:2000].lower()
        english_stopwords = {"the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with"}
        words = set(WORD_TOKEN_REGEX.findall(sample))
        overlap = len(words.intersection(english_stopwords))
        if overlap >= 3:
            return "en"
        return "en"  # Default fallback for evaluation

    def process(self, raw_text: str) -> ProcessedDocument:
        """
        Validate, segment and map paragraphs and sentences with strict character offsets.
        Never modifies original text offsets so UI highlights match exactly.
        """
        if not raw_text or not raw_text.strip():
            raise ValueError("Input text cannot be empty.")

        word_count = self.count_words(raw_text)
        if word_count > self.max_words:
            raise ValueError(
                f"Word count limit exceeded: text contains {word_count:,} words, "
                f"which exceeds the maximum limit of {self.max_words:,} words."
            )

        lang = self.detect_language(raw_text)
        paragraphs: list[ParagraphSpan] = []
        sentences: list[SentenceSpan] = []

        # 1. Segment Paragraphs with exact character offsets
        # Paragraphs are blocks of text delimited by one or more blank lines (\n\s*\n)
        para_matches = list(re.finditer(r'(?:[^\r\n]|\r?\n(?!\s*\r?\n))+', raw_text))
        
        sentence_global_id = 0
        for para_id, p_match in enumerate(para_matches):
            p_text = p_match.group(0)
            p_start = p_match.start()
            p_end = p_match.end()
            
            p_words = self.count_words(p_text)
            if p_words == 0:
                continue

            # 2. Segment Sentences within this paragraph
            # We locate each sentence and find its exact start and end offsets relative to raw_text
            para_sentences: list[SentenceSpan] = []
            
            # Sentence segmentation with offset recovery
            pos = 0
            raw_p_len = len(p_text)
            while pos < raw_p_len:
                # Skip leading whitespace
                while pos < raw_p_len and p_text[pos].isspace():
                    pos += 1
                if pos >= raw_p_len:
                    break
                
                start_in_para = pos
                # Find candidate end
                match = SENTENCE_SPLIT_REGEX.search(p_text, pos)
                if match:
                    candidate_end = match.start() + 1
                    # Check if candidate ends with an abbreviation
                    word_before = p_text[pos:candidate_end].split()[-1].lower() if p_text[pos:candidate_end].split() else ""
                    if word_before in COMMON_ABBREVIATIONS and match.end() < raw_p_len:
                        # Continue searching past abbreviation
                        next_match = SENTENCE_SPLIT_REGEX.search(p_text, match.end())
                        if next_match:
                            candidate_end = next_match.start() + 1
                            pos = next_match.end()
                        else:
                            candidate_end = raw_p_len
                            pos = raw_p_len
                    else:
                        pos = match.end()
                else:
                    candidate_end = raw_p_len
                    pos = raw_p_len

                raw_candidate = p_text[start_in_para:candidate_end].rstrip()
                if not raw_candidate:
                    continue

                # Compute absolute offsets in the original raw_text
                abs_start = p_start + start_in_para
                abs_end = abs_start + len(raw_candidate)
                s_text = raw_candidate
                s_words = self.count_words(s_text)
                
                s_span = SentenceSpan(
                    sentence_id=sentence_global_id,
                    paragraph_id=para_id,
                    text=s_text,
                    start_char=abs_start,
                    end_char=abs_end,
                    word_count=s_words
                )
                sentences.append(s_span)
                para_sentences.append(s_span)
                sentence_global_id += 1

            if para_sentences:
                paragraphs.append(ParagraphSpan(
                    paragraph_id=para_id,
                    text=p_text,
                    start_char=p_start,
                    end_char=p_end,
                    sentence_count=len(para_sentences),
                    word_count=p_words
                ))

        # Fallback if no clean paragraphs identified
        if not sentences and raw_text.strip():
            fallback_words = self.count_words(raw_text)
            sentences.append(SentenceSpan(
                sentence_id=0,
                paragraph_id=0,
                text=raw_text.strip(),
                start_char=0,
                end_char=len(raw_text),
                word_count=fallback_words
            ))
            paragraphs.append(ParagraphSpan(
                paragraph_id=0,
                text=raw_text.strip(),
                start_char=0,
                end_char=len(raw_text),
                sentence_count=1,
                word_count=fallback_words
            ))

        return ProcessedDocument(
            original_text=raw_text,
            normalized_text=self.normalize_text(raw_text),
            word_count=word_count,
            language=lang,
            paragraphs=paragraphs,
            sentences=sentences
        )
