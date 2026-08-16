package com.infosys.kyc.ocr;

public class OcrResponse {

    private String documentType;
    private String documentNumber;
    private String extractedName;
    private String status;

    public OcrResponse() {
    }

    public OcrResponse(String documentType, String documentNumber,
                       String extractedName, String status) {
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        this.extractedName = extractedName;
        this.status = status;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }

    public String getExtractedName() {
        return extractedName;
    }

    public void setExtractedName(String extractedName) {
        this.extractedName = extractedName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}