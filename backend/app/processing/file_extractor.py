"""
Secure Document Extraction Engine.
Supports PDF (via PyMuPDF), DOCX (via python-docx), and TXT.
Strictly validates file signatures, limits, encryption, corruption, and 30,000-word ceiling.
"""
from pathlib import Path
from typing import BinaryIO
import io
import logging

logger = logging.getLogger(__name__)

# Primary: PyMuPDF; Fallback: pypdf (pure Python, impervious to Windows AppLocker/WDAC)
try:
    import fitz
    _HAS_PYMUPDF = True
except (ImportError, Exception):
    _HAS_PYMUPDF = False

try:
    import pypdf
    _HAS_PYPDF = True
except (ImportError, Exception):
    _HAS_PYPDF = False

import zipfile
import xml.etree.ElementTree as ET

try:
    from docx import Document  # python-docx
    _HAS_DOCX = True
except (ImportError, Exception):
    _HAS_DOCX = False
from app.core.config import settings
from app.processing.text_processor import TextProcessor

class ExtractionError(Exception):
    """Custom exception for file extraction errors."""
    pass

class FileExtractor:
    def __init__(self, max_words: int = settings.MAX_WORD_COUNT, max_bytes: int = settings.MAX_FILE_SIZE_BYTES):
        self.max_words = max_words
        self.max_bytes = max_bytes
        self.text_processor = TextProcessor(max_words=max_words)

    @staticmethod
    def validate_file_signature(filename: str, header_bytes: bytes) -> str:
        """Verify actual magic bytes match extension."""
        ext = Path(filename).suffix.lower()
        if ext not in settings.ALLOWED_EXTENSIONS:
            raise ExtractionError(
                f"Unsupported file format '{ext}'. Only PDF (.pdf), DOCX (.docx), and TXT (.txt) are supported."
            )

        if ext == ".pdf":
            if not header_bytes.startswith(b"%PDF"):
                raise ExtractionError("Invalid PDF file: Missing standard %PDF file header signature.")
        elif ext == ".docx":
            if not header_bytes.startswith(b"PK\x03\x04"):
                raise ExtractionError("Invalid DOCX file: Missing standard OpenXML ZIP header signature.")
        elif ext == ".txt":
            # Check for suspicious binary null bytes
            if b"\x00" in header_bytes[:512]:
                raise ExtractionError("Invalid TXT file: File contains binary null bytes and cannot be read as text.")

        return ext

    def extract_from_stream(self, file_stream: BinaryIO, filename: str, file_size: int) -> dict:
        """
        Extract text safely from an in-memory or temporary stream.
        Enforces size limits and the 30,000-word ceiling.
        """
        if file_size > self.max_bytes:
            raise ExtractionError(
                f"File size ({file_size / (1024*1024):.1f} MB) exceeds maximum allowed size of {self.max_bytes / (1024*1024):.0f} MB."
            )

        header = file_stream.read(1024)
        file_stream.seek(0)
        ext = self.validate_file_signature(filename, header)

        extracted_text = ""
        try:
            if ext == ".pdf":
                extracted_text = self._extract_pdf(file_stream)
            elif ext == ".docx":
                extracted_text = self._extract_docx(file_stream)
            elif ext == ".txt":
                extracted_text = self._extract_txt(file_stream)
        except ExtractionError:
            raise
        except Exception as e:
            raise ExtractionError(f"Failed to process {ext.upper()} file: {str(e)}")

        if not extracted_text or not extracted_text.strip():
            raise ExtractionError("The uploaded file does not contain any readable text.")

        word_count = self.text_processor.count_words(extracted_text)
        if word_count > self.max_words:
            raise ExtractionError(
                f"Extracted content exceeds limit: file contains {word_count:,} words, "
                f"which exceeds the maximum limit of {self.max_words:,} words. Please reduce document size."
            )

        return {
            "filename": filename,
            "file_type": ext.lstrip(".").upper(),
            "file_size_bytes": file_size,
            "word_count": word_count,
            "char_count": len(extracted_text),
            "text": extracted_text,
            "is_valid": True,
            "error_message": None
        }

    def _extract_pdf(self, stream: BinaryIO) -> str:
        stream_bytes = stream.read()
        
        # 1. Try PyMuPDF if available
        if _HAS_PYMUPDF:
            try:
                doc = fitz.open(stream=stream_bytes, filetype="pdf")
                if doc.is_encrypted or doc.needs_pass:
                    doc.close()
                    raise ExtractionError("The PDF document is password-protected or encrypted. Please remove encryption to analyze.")
                text_parts = []
                for page_idx in range(len(doc)):
                    page = doc[page_idx]
                    page_text = page.get_text("text")
                    if page_text:
                        text_parts.append(page_text.strip())
                doc.close()
                return "\n\n".join(text_parts)
            except ExtractionError:
                raise
            except Exception as e:
                logger.warning(f"PyMuPDF failed ({e}), attempting pypdf fallback.")

        # 2. Resilient Fallback: pypdf
        if _HAS_PYPDF:
            try:
                reader = pypdf.PdfReader(io.BytesIO(stream_bytes))
                if reader.is_encrypted:
                    raise ExtractionError("The PDF document is password-protected or encrypted. Please remove encryption to analyze.")
                text_parts = []
                for page in reader.pages:
                    txt = page.extract_text()
                    if txt:
                        text_parts.append(txt.strip())
                return "\n\n".join(text_parts)
            except ExtractionError:
                raise
            except Exception as e:
                raise ExtractionError(f"Corrupted or invalid PDF file: {str(e)}")

        raise ExtractionError("No PDF extraction engine is currently available in the environment.")

    def _extract_docx(self, stream: BinaryIO) -> str:
        stream_bytes = stream.read()
        
        # 1. Try python-docx if available
        if _HAS_DOCX:
            try:
                doc = Document(io.BytesIO(stream_bytes))
                text_parts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
                for table in doc.tables:
                    for row in table.rows:
                        row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                        if row_texts:
                            text_parts.append(" | ".join(row_texts))
                return "\n\n".join(text_parts)
            except Exception as e:
                logger.warning(f"python-docx failed ({e}), falling back to standard library XML parser.")

        # 2. Resilient Fallback: Standard Library zipfile + xml.etree (Zero C-dependency)
        try:
            with zipfile.ZipFile(io.BytesIO(stream_bytes)) as z:
                xml_content = z.read("word/document.xml")
                tree = ET.fromstring(xml_content)
                ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
                paragraphs = []
                for p in tree.iterfind('.//w:p', ns):
                    runs = [node.text for node in p.iterfind('.//w:t', ns) if node.text]
                    if runs:
                        p_str = "".join(runs).strip()
                        if p_str:
                            paragraphs.append(p_str)
                return "\n\n".join(paragraphs)
        except Exception as e:
            raise ExtractionError(f"Corrupted or unreadable DOCX document: {str(e)}")

    def _extract_txt(self, stream: BinaryIO) -> str:
        raw_bytes = stream.read()
        # Attempt UTF-8, then fallback to Latin-1 / UTF-16
        for encoding in ["utf-8", "utf-16", "latin-1", "cp1252"]:
            try:
                return raw_bytes.decode(encoding)
            except UnicodeDecodeError:
                continue
        raise ExtractionError("Unable to decode text file. Please ensure it is saved in UTF-8 format.")
