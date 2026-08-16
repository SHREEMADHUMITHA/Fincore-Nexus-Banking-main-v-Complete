package com.infosys.kyc.controller;

import com.infosys.kyc.entity.Kyc;
import com.infosys.kyc.service.KycService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/kyc")
public class KycController {

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    // Create KYC
    @PostMapping
    public ResponseEntity<Kyc> createKyc(
            @Valid @RequestBody Kyc kyc) {

        return ResponseEntity.ok(
                kycService.saveKyc(kyc)
        );
    }

    // Get all KYC
    @GetMapping
    public ResponseEntity<List<Kyc>> getAllKyc() {

        return ResponseEntity.ok(
                kycService.getAllKyc()
        );
    }

    // Get KYC by ID
    @GetMapping("/{id}")
    public ResponseEntity<Kyc> getKycById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                kycService.getKycById(id)
        );
    }

    // Get KYC by Customer ID
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Kyc>> getKycByCustomerId(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                kycService.getKycByCustomerId(customerId)
        );
    }

    // Update KYC
    @PutMapping("/{id}")
    public ResponseEntity<Kyc> updateKyc(
            @PathVariable Long id,
            @Valid @RequestBody Kyc kyc) {

        return ResponseEntity.ok(
                kycService.updateKyc(id, kyc)
        );
    }

    // Delete KYC
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteKyc(
            @PathVariable Long id) {

        kycService.deleteKyc(id);

        return ResponseEntity.ok(
                "KYC deleted successfully"
        );
    }
}