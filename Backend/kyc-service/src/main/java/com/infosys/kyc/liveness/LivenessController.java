package com.infosys.kyc.liveness;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/liveness")
public class LivenessController {

    private final LivenessService livenessService;

    public LivenessController(LivenessService livenessService) {
        this.livenessService = livenessService;
    }

    @PostMapping("/check")
    public LivenessResponse checkLiveness(
            @RequestParam String input) {

        return livenessService.checkLiveness(input);
    }
}