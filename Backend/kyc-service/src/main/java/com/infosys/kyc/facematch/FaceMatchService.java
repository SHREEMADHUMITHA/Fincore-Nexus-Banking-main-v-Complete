package com.infosys.kyc.facematch;

import org.springframework.stereotype.Service;

@Service
public class FaceMatchService {

    public FaceMatchResponse matchFaces(String customerImage, String documentImage) {

        FaceMatchResponse response = new FaceMatchResponse();

        if (customerImage != null && !customerImage.isBlank()
                && documentImage != null && !documentImage.isBlank()) {

            response.setMatched(true);
            response.setConfidence(95.0);
            response.setStatus("MATCHED");

        } else {

            response.setMatched(false);
            response.setConfidence(0.0);
            response.setStatus("NOT_MATCHED");
        }

        return response;
    }
}