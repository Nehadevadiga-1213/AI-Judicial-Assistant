
from fastapi import FastAPI, UploadFile, File, HTTPException
from pypdf.errors import PdfReadError

from app.pdf_extractor import extract_pdf_text

app = FastAPI(
    title="AI Judicial Assistant",
    description="AI-powered legal case analysis system",
    version="1.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to AI Judicial Assistant Backend"
    }


@app.post("/api/analyze")
async def analyze_case(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    pdf_content = await file.read()

    if not pdf_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded PDF is empty."
        )

    try:
        result = extract_pdf_text(pdf_content)

        return {
            "message": "PDF extracted successfully",
            "filename": file.filename,
            "status": "success",
            "total_pages": result["total_pages"],
            "pages": result["pages"]
        }

    except (PdfReadError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF. Please upload a valid PDF."
        )


@app.post("/api/ask")
def ask_case():
    return {
        "message": "Ask the Case endpoint is working",
        "status": "success"
    }
