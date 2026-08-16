
package com.infosys.kyc.facematch;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/facematch")
public class FaceMatchController {

    private final FaceMatchService faceMatchService;

    public FaceMatchController(FaceMatchService faceMatchService) {
        this.faceMatchService = faceMatchService;
    }

    @PostMapping("/verify")
    public FaceMatchResponse verify(
            @RequestParam String customerImage,
            @RequestParam String documentImage) {

        return faceMatchService.matchFaces(customerImage, documentImage);
    }
}