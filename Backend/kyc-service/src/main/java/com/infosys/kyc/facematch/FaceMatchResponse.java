package com.infosys.kyc.facematch;

import lombok.Data;

@Data
public class FaceMatchResponse {

    private boolean matched;
    private double confidence;
    private String status;
}