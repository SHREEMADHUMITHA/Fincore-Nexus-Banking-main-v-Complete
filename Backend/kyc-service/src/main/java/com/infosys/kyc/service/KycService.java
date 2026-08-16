package com.infosys.kyc.service;

import com.infosys.kyc.audit.Audit;
import com.infosys.kyc.audit.AuditService;
import com.infosys.kyc.entity.Kyc;
import com.infosys.kyc.repository.KycRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KycService {

    private final KycRepository kycRepository;
    private final AuditService auditService;

    public KycService(
            KycRepository kycRepository,
            AuditService auditService) {

        this.kycRepository = kycRepository;
        this.auditService = auditService;
    }

    public Kyc saveKyc(Kyc kyc) {

        Kyc savedKyc = kycRepository.save(kyc);

        Audit audit = new Audit();
        audit.setKycId(savedKyc.getKycId());
        audit.setCustomerId(savedKyc.getCustomerId());
        audit.setAction("KYC_SUBMITTED");
        audit.setStatus("PENDING");
        audit.setRemarks("KYC submitted for verification");

        auditService.createAudit(audit);

        return savedKyc;
    }

    public Kyc getKycById(Long id) {
        return kycRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("KYC not found"));
    }

    public List<Kyc> getAllKyc() {
        return kycRepository.findAll();
    }

    public List<Kyc> getKycByCustomerId(Long customerId) {
        return kycRepository.findByCustomerId(customerId);
    }

    public Kyc updateKyc(Long id, Kyc updatedKyc) {

        Kyc existingKyc = kycRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("KYC not found"));

        existingKyc.setCustomerId(updatedKyc.getCustomerId());
        existingKyc.setFullName(updatedKyc.getFullName());
        existingKyc.setAadhaarNumber(updatedKyc.getAadhaarNumber());
        existingKyc.setPanNumber(updatedKyc.getPanNumber());
        existingKyc.setDateOfBirth(updatedKyc.getDateOfBirth());
        existingKyc.setAddress(updatedKyc.getAddress());
        existingKyc.setStatus(updatedKyc.getStatus());
        existingKyc.setRemarks(updatedKyc.getRemarks());

        Kyc savedKyc = kycRepository.save(existingKyc);

        // Automatically update audit when KYC is approved
        if ("APPROVED".equalsIgnoreCase(savedKyc.getStatus())) {

            auditService.updateAuditByKycId(
                    savedKyc.getKycId(),
                    savedKyc.getCustomerId(),
                    "APPROVED",
                    "KYC_APPROVED",
                    "KYC approved successfully"
            );
        }

        return savedKyc;
    }

    public void deleteKyc(Long id) {
        if (!kycRepository.existsById(id)) {
            throw new RuntimeException("KYC not found");
        }

        kycRepository.deleteById(id);
    }
}