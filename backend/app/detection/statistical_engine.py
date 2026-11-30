"""
Statistical Analysis Engine.
Extracts empirical statistical signals of text generation:
- Lexical diversity (Type-Token Ratio)
- Sentence length metrics & Burstiness
- Repeated n-grams (bigrams, trigrams)
- Sentence starters distribution
- Punctuation frequencies
- Function word vs Content word ratios
"""
import re
import math
import statistics
from collections import Counter
from app.schemas.detection import StatisticalMetrics, RepeatedPhrase
from app.processing.text_processor import SentenceSpan

# Standard English function words (closed-class words)
FUNCTION_WORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
    "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
    "can", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing",
    "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
    "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here", "here's", "hers", "herself",
    "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is",
    "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself",
    "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves",
    "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so",
    "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
    "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to",
    "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
    "weren't", "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's",
    "whom", "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've",
    "your", "yours", "yourself", "yourselves"
}

PUNCTUATION_CHARS = {",": "comma", ";": "semicolon", ":": "colon", "-": "hyphen_dash", "--": "em_dash", "(": "parenthesis", "\"": "quotes"}

class StatisticalEngine:
    @staticmethod
    def extract_ngrams(tokens: list[str], n: int) -> list[tuple[str, ...]]:
        return [tuple(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]

    def analyze(self, raw_text: str, sentences: list[SentenceSpan]) -> StatisticalMetrics:
        """
        Compute empirical statistical features across text and sentences.
        """
        raw_words = re.findall(r'\b[\w\'-]+\b', raw_text.lower())
        total_words = len(raw_words)
        
        if total_words == 0:
            return StatisticalMetrics(
                word_count=0,
                unique_words=0,
                vocabulary_diversity=0.0,
                avg_sentence_length=0.0,
                median_sentence_length=0.0,
                sentence_length_std_dev=0.0,
                burstiness_score=0.0,
                repeated_bigrams_count=0,
                repeated_trigrams_count=0,
                top_repeated_phrases=[],
                punctuation_distribution={},
                function_word_ratio=0.0,
                content_word_ratio=0.0
            )

        unique_words = len(set(raw_words))
        # Type-Token Ratio (TTR) with root-TTR normalization to prevent length penalty
        ttr = unique_words / total_words
        root_ttr = unique_words / math.sqrt(total_words) if total_words > 0 else 0.0

        # Sentence length metrics
        sent_lengths = [s.word_count for s in sentences if s.word_count > 0]
        if not sent_lengths:
            sent_lengths = [total_words]

        avg_sent_len = float(statistics.mean(sent_lengths))
        median_sent_len = float(statistics.median(sent_lengths))
        sent_len_std = float(statistics.stdev(sent_lengths)) if len(sent_lengths) > 1 else 0.0

        # Burstiness: variance in sentence lengths / (mean + 1e-5)
        # AI text typically has lower burstiness (monotonous sentence pacing)
        burstiness = sent_len_std / (avg_sent_len + 1e-5)

        # Repeated N-grams
        bigrams = self.extract_ngrams(raw_words, 2)
        trigrams = self.extract_ngrams(raw_words, 3)

        bigram_counts = Counter(bigrams)
        trigram_counts = Counter(trigrams)

        repeated_bigrams = sum(1 for count in bigram_counts.values() if count > 1)
        repeated_trigrams = sum(1 for count in trigram_counts.values() if count > 1)

        # Top repeated phrases (excluding purely function words)
        top_phrases: list[RepeatedPhrase] = []
        for phrase_tuple, count in trigram_counts.most_common(10):
            if count > 1:
                top_phrases.append(RepeatedPhrase(phrase=" ".join(phrase_tuple), count=count))

        # Punctuation counts
        punct_dist: dict[str, int] = {}
        for char, name in PUNCTUATION_CHARS.items():
            punct_dist[name] = raw_text.count(char)

        # Function words vs Content words
        func_word_count = sum(1 for w in raw_words if w in FUNCTION_WORDS)
        content_word_count = total_words - func_word_count
        func_ratio = func_word_count / total_words if total_words > 0 else 0.0
        content_ratio = content_word_count / total_words if total_words > 0 else 0.0

        return StatisticalMetrics(
            word_count=total_words,
            unique_words=unique_words,
            vocabulary_diversity=round(ttr, 4),
            avg_sentence_length=round(avg_sent_len, 2),
            median_sentence_length=round(median_sent_len, 2),
            sentence_length_std_dev=round(sent_len_std, 2),
            burstiness_score=round(burstiness, 3),
            repeated_bigrams_count=repeated_bigrams,
            repeated_trigrams_count=repeated_trigrams,
            top_repeated_phrases=top_phrases[:5],
            punctuation_distribution=punct_dist,
            function_word_ratio=round(func_ratio, 3),
            content_word_ratio=round(content_ratio, 3)
        )
