package com.infosys.kyc.liveness;

import lombok.Data;

@Data
public class LivenessResponse {

    private boolean live;
    private double confidence;
    private String status;
}