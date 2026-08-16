package com.infosys.kyc.ocr;

import org.springframework.stereotype.Service;

@Service
public class OcrService {

    public OcrResponse verifyDocument(String documentType, String documentNumber) {

        OcrResponse response = new OcrResponse();

        response.setDocumentType(documentType);
        response.setDocumentNumber(documentNumber);

        // Mock OCR verification
        if (documentType != null && documentNumber != null
                && !documentType.isBlank() && !documentNumber.isBlank()) {

            response.setExtractedName("Jane Doe");
            response.setStatus("Verified");

        } else {
            response.setStatus("Rejected");
        }

        return response;
    }
}
