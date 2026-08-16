package com.infosys.kyc.liveness;

import org.springframework.stereotype.Service;

@Service
public class LivenessService {

    public LivenessResponse checkLiveness(String input) {

        LivenessResponse response = new LivenessResponse();

        if (input != null && !input.isBlank()) {
            response.setLive(true);
            response.setConfidence(96.0);
            response.setStatus("LIVE");
        } else {
            response.setLive(false);
            response.setConfidence(0.0);
            response.setStatus("NOT_LIVE");
        }

        return response;
    }
}