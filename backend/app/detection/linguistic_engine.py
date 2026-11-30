"""
Linguistic Analysis Engine.
Extracts grammatical and syntactic characteristics:
- Parts of Speech (POS) distribution
- Passive voice frequency
- Subordinate clause complexity
- Formal transition word density (a hallmark of generated expository text)
- Syntactic opening repetition index
"""
import re
from app.schemas.detection import LinguisticMetrics
from app.processing.text_processor import SentenceSpan

# Formal discourse transition words heavily favored by LLMs
TRANSITION_PHRASES = [
    "furthermore", "moreover", "consequently", "in addition", "nevertheless",
    "on the other hand", "specifically", "in summary", "to summarize",
    "as a result", "importantly", "notably", "significantly", "ultimately",
    "in conclusion", "it is worth noting", "delve into", "plays a crucial role",
    "testament to", "tapestry", "multifaceted", "paramount"
]

SUBORDINATING_MARKERS = {
    "although", "because", "since", "unless", "while", "whereas", "even though",
    "if", "provided that", "as long as", "so that", "in order that", "which", "who", "whom", "whose"
}

BE_FORMS = {"is", "are", "was", "were", "been", "being", "be"}

class LinguisticEngine:
    def __init__(self):
        # Compile transition regex
        pattern = r'\b(?:' + '|'.join(re.escape(tp) for tp in TRANSITION_PHRASES) + r')\b'
        self.transition_regex = re.compile(pattern, re.IGNORECASE)

    def analyze(self, raw_text: str, sentences: list[SentenceSpan]) -> LinguisticMetrics:
        """
        Analyze linguistic patterns across sentences and raw text.
        """
        total_sentences = len(sentences)
        if total_sentences == 0:
            return LinguisticMetrics(
                pos_distribution={},
                passive_voice_ratio=0.0,
                clause_complexity_score=0.0,
                transition_word_density=0.0,
                syntax_repetition_index=0.0
            )

        lower_text = raw_text.lower()
        words = re.findall(r'\b[\w\'-]+\b', lower_text)
        total_words = len(words)

        # 1. Transition word density (transitions per 100 words)
        transition_matches = self.transition_regex.findall(lower_text)
        transition_count = len(transition_matches)
        transition_density = (transition_count / total_words * 100.0) if total_words > 0 else 0.0

        # 2. Passive Voice Detection
        # Pattern: [be form] + (optional adverb) + [verb ending in -ed / past participle]
        passive_pattern = re.compile(
            r'\b(?:is|are|was|were|been|being|be)\s+(?:\w+ly\s+)?([a-z]+ed|[a-z]+en|done|seen|made|given|taken|written|chosen)\b',
            re.IGNORECASE
        )
        passive_matches = passive_pattern.findall(lower_text)
        passive_count = len(passive_matches)
        passive_ratio = passive_count / total_sentences if total_sentences > 0 else 0.0

        # 3. Clause complexity (subordinating markers per sentence)
        subordinate_count = sum(1 for w in words if w in SUBORDINATING_MARKERS)
        clause_complexity = subordinate_count / total_sentences if total_sentences > 0 else 0.0

        # 4. Syntactic opening repetition index
        # Evaluates how frequently sentences start with identical lexical shapes
        first_words = []
        for s in sentences:
            s_tokens = s.text.strip().split()
            if s_tokens:
                # Strip leading quotes/parentheses and lowercase
                w = re.sub(r'^[^\w]+', '', s_tokens[0]).lower()
                if w:
                    first_words.append(w)

        repeated_openings = 0
        for i in range(1, len(first_words)):
            if first_words[i] == first_words[i - 1]:
                repeated_openings += 1
        
        syntax_rep_index = (repeated_openings / (len(first_words) - 1)) if len(first_words) > 1 else 0.0

        # 5. Approximate POS distribution based on morphological suffixes
        noun_count = len(re.findall(r'\b[a-z]+(?:tion|ment|ness|ity|ism|ence|ance|ship|or|er)s?\b', lower_text))
        verb_count = len(re.findall(r'\b[a-z]+(?:ing|ed|ize|ise|ate)s?\b', lower_text))
        adj_count = len(re.findall(r'\b[a-z]+(?:ful|ous|able|ible|ic|ive|al|less)\b', lower_text))
        adv_count = len(re.findall(r'\b[a-z]+ly\b', lower_text))

        pos_dist = {
            "nominal_density": round((noun_count / total_words), 3) if total_words > 0 else 0.0,
            "verbal_density": round((verb_count / total_words), 3) if total_words > 0 else 0.0,
            "adjectival_density": round((adj_count / total_words), 3) if total_words > 0 else 0.0,
            "adverbial_density": round((adv_count / total_words), 3) if total_words > 0 else 0.0,
        }

        return LinguisticMetrics(
            pos_distribution=pos_dist,
            passive_voice_ratio=round(passive_ratio, 3),
            clause_complexity_score=round(clause_complexity, 3),
            transition_word_density=round(transition_density, 3),
            syntax_repetition_index=round(syntax_rep_index, 3)
        )
