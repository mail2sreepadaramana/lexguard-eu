"""Production-grade legal PDF parser using IBM Docling.
Preserves multi-column layouts, tables, footnotes, and clause numbering
for downstream deterministic rule evaluation.
"""
from pathlib import Path
from typing import Dict, Any

def parse_legal_pdf(file_path: str) -> Dict[str, Any]:
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Document not found: {file_path}")

    try:
        from docling.document_converter import DocumentConverter
        converter = DocumentConverter()
        result = converter.convert(str(path))
        return {
            "filename": path.name,
            "engine": "ibm-docling",
            "markdown": result.document.export_to_markdown(),
            "structured_json": result.document.export_to_dict(),
        }
    except ImportError:
        return {
            "filename": path.name,
            "engine": "docling-not-installed",
            "error": "Install with: pip install docling",
        }
