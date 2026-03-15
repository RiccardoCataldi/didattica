from PyPDF2 import PdfReader
from fastapi import UploadFile


# Funzione per estrarre il testo da un PDF
def extract_text_from_pdf(pdf_file: UploadFile):
    pdf_reader = PdfReader(pdf_file.file)
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() or ""
    return text
