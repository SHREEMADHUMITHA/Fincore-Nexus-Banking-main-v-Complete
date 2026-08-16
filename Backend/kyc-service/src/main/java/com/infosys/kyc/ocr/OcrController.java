package com.infosys.kyc.ocr;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ocr")
public class OcrController {

    private final OcrService ocrService;

    public OcrController(OcrService ocrService) {
        this.ocrService = ocrService;
    }

    @PostMapping("/verify")
    public OcrResponse verifyDocument(
            @RequestBody OcrResponse request) {

        return ocrService.verifyDocument(
                request.getDocumentType(),
                request.getDocumentNumber()
        );
    }
}