"""
Unit Tests for Text Processing and Offset Preservation.
Verifies that extracted character coordinates precisely slice the original raw string.
"""
import pytest
from app.processing.text_processor import TextProcessor

def test_character_offsets_exact_match():
    processor = TextProcessor(max_words=30000)
    raw_text = (
        "Artificial intelligence models process language using deep neural networks. "
        "However, human writers exhibit spontaneous burstiness and varied sentence lengths.\n\n"
        "This is a second distinct paragraph. It tests multi-paragraph offset tracking."
    )
    
    doc = processor.process(raw_text)
    
    # Assert word counts
    assert doc.word_count > 0
    assert len(doc.paragraphs) == 2
    assert len(doc.sentences) == 4
    
    # Verify each sentence offset exactly matches substring in original text
    for s in doc.sentences:
        sliced = raw_text[s.start_char:s.end_char]
        assert sliced == s.text, f"Offset mismatch: expected '{s.text}' but got '{sliced}'"

def test_word_limit_enforcement():
    processor = TextProcessor(max_words=50)
    normal_text = "This is a normal paragraph well within the configured word limit."
    doc = processor.process(normal_text)
    assert doc.word_count == 11

    # Generate text exceeding 50 words
    excessive_text = "word " * 55
    with pytest.raises(ValueError) as excinfo:
        processor.process(excessive_text)
    assert "Word count limit exceeded" in str(excinfo.value)

def test_empty_input_rejection():
    processor = TextProcessor(max_words=30000)
    with pytest.raises(ValueError):
        processor.process("")
    with pytest.raises(ValueError):
        processor.process("   \n\t  ")
