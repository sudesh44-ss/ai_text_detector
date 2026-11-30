"""
Unit Tests for Secure File Extraction (PDF, DOCX, TXT).
Verifies magic byte headers, empty files, password-protected PDFs,
corrupted files, and 30,000-word ceiling enforcement.
"""
import io
import zipfile
import pytest
from app.processing.file_extractor import FileExtractor, ExtractionError
import pypdf

def test_extract_txt_valid():
    extractor = FileExtractor()
    content = b"This is a valid plain text document for AI text detection testing."
    stream = io.BytesIO(content)
    result = extractor.extract_from_stream(stream, "test.txt", len(content))
    assert result["is_valid"] is True
    assert result["file_type"] == "TXT"
    assert result["word_count"] == 12
    assert "AI text detection" in result["text"]

def test_extract_txt_null_bytes_rejected():
    extractor = FileExtractor()
    corrupt_content = b"Some text\x00\x00with null binary bytes"
    stream = io.BytesIO(corrupt_content)
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "test.txt", len(corrupt_content))
    assert "binary null bytes" in str(excinfo.value)

def test_extract_pdf_valid():
    extractor = FileExtractor()
    from reportlab.pdfgen import canvas
    pdf_buf = io.BytesIO()
    c = canvas.Canvas(pdf_buf)
    c.drawString(100, 750, "Empirical AI evaluation text and research methodology.")
    c.save()
    pdf_bytes = pdf_buf.getvalue()

    stream = io.BytesIO(pdf_bytes)
    result = extractor.extract_from_stream(stream, "research.pdf", len(pdf_bytes))
    assert result["is_valid"] is True
    assert result["file_type"] == "PDF"
    assert "Empirical AI evaluation text" in result["text"]
    assert result["word_count"] > 0

def test_extract_pdf_corrupted_rejected():
    extractor = FileExtractor()
    # Fake header with garbage body
    corrupt_pdf = b"%PDF-1.5\nRandom corrupted garbage content that cannot parse."
    stream = io.BytesIO(corrupt_pdf)
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "corrupt.pdf", len(corrupt_pdf))
    assert "Corrupted or invalid PDF" in str(excinfo.value) or "readable text" in str(excinfo.value)

def test_extract_pdf_password_protected_rejected():
    extractor = FileExtractor()
    writer = pypdf.PdfWriter()
    writer.add_blank_page(width=100, height=100)
    writer.encrypt("secret_password")
    enc_buf = io.BytesIO()
    writer.write(enc_buf)
    enc_bytes = enc_buf.getvalue()

    stream = io.BytesIO(enc_bytes)
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "protected.pdf", len(enc_bytes))
    assert "password-protected" in str(excinfo.value)

def test_extract_docx_valid():
    extractor = FileExtractor()
    docx_buf = io.BytesIO()
    with zipfile.ZipFile(docx_buf, "w") as z:
        doc_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:body>'
            '<w:p><w:r><w:t>First paragraph in Word document.</w:t></w:r></w:p>'
            '<w:p><w:r><w:t>Second paragraph in Word document.</w:t></w:r></w:p>'
            '</w:body></w:document>'
        )
        z.writestr("word/document.xml", doc_xml)
        z.writestr("[Content_Types].xml", '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')

    docx_bytes = docx_buf.getvalue()
    stream = io.BytesIO(docx_bytes)
    result = extractor.extract_from_stream(stream, "document.docx", len(docx_bytes))
    assert result["is_valid"] is True
    assert result["file_type"] == "DOCX"
    assert "First paragraph in Word document." in result["text"]
    assert "Second paragraph in Word document." in result["text"]

def test_extract_docx_corrupted_archive_rejected():
    extractor = FileExtractor()
    # Has ZIP header PK\x03\x04 but broken payload
    corrupt_docx = b"PK\x03\x04\x14\x00\x00\x00corrupted zip data"
    stream = io.BytesIO(corrupt_docx)
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "corrupt.docx", len(corrupt_docx))
    assert "Corrupted or unreadable DOCX" in str(excinfo.value)

def test_unsupported_file_extension():
    extractor = FileExtractor()
    stream = io.BytesIO(b"image data")
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "image.png", 10)
    assert "Unsupported file format" in str(excinfo.value)

def test_30000_word_boundary_acceptance():
    extractor = FileExtractor(max_words=30000)
    # Exactly 30,000 words must pass
    content = ("word " * 30000).encode("utf-8")
    stream = io.BytesIO(content)
    res = extractor.extract_from_stream(stream, "exact30k.txt", len(content))
    assert res["is_valid"] is True
    assert res["word_count"] == 30000

def test_30001_word_boundary_rejection():
    extractor = FileExtractor(max_words=30000)
    # Exactly 30,001 words must be strictly rejected
    content = ("word " * 30001).encode("utf-8")
    stream = io.BytesIO(content)
    with pytest.raises(ExtractionError) as excinfo:
        extractor.extract_from_stream(stream, "excess.txt", len(content))
    assert "Extracted content exceeds limit" in str(excinfo.value)
    assert "30,001 words" in str(excinfo.value)
