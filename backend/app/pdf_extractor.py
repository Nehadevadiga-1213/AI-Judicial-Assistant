
from pypdf import PdfReader
from io import BytesIO


def extract_pdf_text(pdf_content):
    """
    Extract text from a PDF and preserve page references.
    """

    pdf_file = BytesIO(pdf_content)
    reader = PdfReader(pdf_file)

    extracted_pages = []

    for page_number, page in enumerate(reader.pages, start=1):

        text = page.extract_text() or ""

        paragraphs = [
            paragraph.strip()
            for paragraph in text.split("\n\n")
            if paragraph.strip()
        ]

        extracted_pages.append({
            "page": page_number,
            "text": text,
            "paragraphs": paragraphs
        })

    return {
        "total_pages": len(reader.pages),
        "pages": extracted_pages
    }
