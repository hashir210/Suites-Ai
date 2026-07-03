import os
import logging

logger = logging.getLogger(__name__)

def extract_text_from_file(file_path: str, max_chars: int = 15000) -> str:
    """
    Extracts text from a document (PDF or TXT) and returns it.
    Limits the total characters to avoid exceeding model context token limits.
    """
    if not os.path.exists(file_path):
        logger.warning(f"File not found: {file_path}")
        return ""

    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == ".txt":
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read(max_chars)
                return _clean_text(content)
        except Exception as e:
            logger.error(f"Error reading TXT file {file_path}: {str(e)}")
            return ""
            
    elif ext == ".pdf":
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            text_parts = []
            char_count = 0
            
            # Read page by page up to limits
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    cleaned_page = _clean_text(page_text)
                    text_parts.append(cleaned_page)
                    char_count += len(cleaned_page)
                    if char_count >= max_chars:
                        break
                        
            full_text = "\n".join(text_parts)
            return full_text[:max_chars]
        except ImportError:
            logger.error("pypdf is not installed. Cannot parse PDF file content.")
            return "[Error: PDF parser not installed on server]"
        except Exception as e:
            logger.error(f"Error reading PDF file {file_path}: {str(e)}")
            return f"[Error: Failed to parse PDF: {str(e)}]"
            
    else:
        logger.warning(f"Unsupported file type for content extraction: {ext}")
        return ""

def _clean_text(text: str) -> str:
    """
    Removes excessive whitespaces and duplicate newlines for clean prompt context.
    """
    lines = [line.strip() for line in text.splitlines()]
    non_empty_lines = [line for line in lines if line]
    return "\n".join(non_empty_lines)
