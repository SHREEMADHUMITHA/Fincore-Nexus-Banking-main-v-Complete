import { useEffect, useState } from "react";
import axios from "axios";

import {
    ShieldCheck,
    FileText,
    ScanFace,
    Activity,
    Gauge,
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    Loader2,
} from "lucide-react";

import CustomerLayout from "../../components/layout/CustomerLayout";
import "./CustomerKyc.css";

const KYC_API = "http://localhost:8080/kyc";
const OCR_API = "http://localhost:8080/ocr";
const FACEMATCH_API = "http://localhost:8080/facematch";
const LIVENESS_API = "http://localhost:8080/liveness";
const RISK_API = "http://localhost:8080/risk";
const COMPLIANCE_API = "http://localhost:8080/compliance";

function getLoggedInUser() {
    try {
        return JSON.parse(localStorage.getItem("user") || "{}");
    } catch (err) {
        return {};
    }
}

function getCustomerId() {
    const user = getLoggedInUser();
    return user.customerId || user.id || null;
}

const STEPS = [
    "details",
    "ocr",
    "facematch",
    "liveness",
    "risk",
    "compliance",
    "final",
];

function CustomerKyc() {

    const customerId = getCustomerId();

    const [loading, setLoading] = useState(true);
    const [existingKyc, setExistingKyc] = useState(null);

    const [step, setStep] = useState("details");
    const [error, setError] = useState("");
    const [working, setWorking] = useState(false);

    const [kycId, setKycId] = useState(null);

    const [detailsForm, setDetailsForm] = useState({
        fullName: "",
        aadhaarNumber: "",
        panNumber: "",
        dateOfBirth: "",
        address: "",
    });

    const [ocrForm, setOcrForm] = useState({
        documentType: "Aadhaar",
        documentNumber: "",
    });
    const [ocrResult, setOcrResult] = useState(null);

    const [faceForm, setFaceForm] = useState({
        customerImage: "",
        documentImage: "",
    });
    const [faceResult, setFaceResult] = useState(null);

    const [livenessInput, setLivenessInput] = useState("");
    const [livenessResult, setLivenessResult] = useState(null);

    const [riskScoreInput, setRiskScoreInput] = useState(20);
    const [riskResult, setRiskResult] = useState(null);

    const [complianceResult, setComplianceResult] = useState(null);
    const [finalResult, setFinalResult] = useState(null);

    // =====================================================
    // CHECK EXISTING KYC ON LOAD
    // =====================================================

    useEffect(() => {
        loadExistingKyc();
        // eslint-disable-next-line
    }, []);

    const loadExistingKyc = async () => {
        try {
            setLoading(true);

            if (!customerId) {
                setLoading(false);
                return;
            }

            const response = await axios.get(
                `${KYC_API}/customer/${customerId}`
            );

            const records = Array.isArray(response.data)
                ? response.data
                : [];

            if (records.length > 0) {
                // Show the most recent record
                setExistingKyc(records[records.length - 1]);
            }

        } catch (err) {
            console.warn("No existing KYC found", err);
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // STEP 1: SUBMIT PERSONAL DETAILS
    // =====================================================

    const submitDetails = async (e) => {
        e.preventDefault();
        setError("");
        setWorking(true);

        try {

            const payload = {
                customerId: customerId,
                fullName: detailsForm.fullName,
                aadhaarNumber: detailsForm.aadhaarNumber,
                panNumber: detailsForm.panNumber,
                dateOfBirth: detailsForm.dateOfBirth,
                address: detailsForm.address,
                status: "PENDING",
            };

            const response = await axios.post(KYC_API, payload);

            setKycId(response.data.kycId);
            setStep("ocr");

        } catch (err) {
            console.error(err);
            setError(
                "Unable to submit your details. Please check all fields and try again."
            );
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 2: OCR DOCUMENT VERIFICATION
    // =====================================================

    const runOcr = async (e) => {
        e.preventDefault();
        setError("");
        setWorking(true);

        try {

            const response = await axios.post(
                `${OCR_API}/verify`,
                {
                    documentType: ocrForm.documentType,
                    documentNumber: ocrForm.documentNumber,
                }
            );

            setOcrResult(response.data);
            setStep("facematch");

        } catch (err) {
            console.error(err);
            setError("Document verification failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 3: FACE MATCH
    // =====================================================

    const runFaceMatch = async (e) => {
        e.preventDefault();
        setError("");
        setWorking(true);

        try {

            const params = new URLSearchParams();
            params.append("customerImage", faceForm.customerImage);
            params.append("documentImage", faceForm.documentImage);

            const response = await axios.post(
                `${FACEMATCH_API}/verify?${params.toString()}`
            );

            setFaceResult(response.data);
            setStep("liveness");

        } catch (err) {
            console.error(err);
            setError("Face match failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 4: LIVENESS CHECK
    // =====================================================

    const runLiveness = async (e) => {
        e.preventDefault();
        setError("");
        setWorking(true);

        try {

            const params = new URLSearchParams();
            params.append("input", livenessInput);

            const response = await axios.post(
                `${LIVENESS_API}/check?${params.toString()}`
            );

            setLivenessResult(response.data);
            setStep("risk");

        } catch (err) {
            console.error(err);
            setError("Liveness check failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 5: RISK ASSESSMENT
    // =====================================================

    const runRisk = async (e) => {
        e.preventDefault();
        setError("");
        setWorking(true);

        try {

            const params = new URLSearchParams();
            params.append("riskScore", riskScoreInput);

            const response = await axios.post(
                `${RISK_API}/assess?${params.toString()}`
            );

            setRiskResult(response.data);
            setStep("compliance");

        } catch (err) {
            console.error(err);
            setError("Risk assessment failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 6: COMPLIANCE CHECK
    // =====================================================

    const runCompliance = async () => {
        setError("");
        setWorking(true);

        try {

            const params = new URLSearchParams();
            params.append("faceMatched", faceResult?.matched ?? false);
            params.append("livenessPassed", livenessResult?.live ?? false);
            params.append("riskLevel", riskResult?.riskLevel ?? "HIGH");

            const response = await axios.post(
                `${COMPLIANCE_API}/check?${params.toString()}`
            );

            setComplianceResult(response.data);
            setStep("final");

        } catch (err) {
            console.error(err);
            setError("Compliance check failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // STEP 7: FINAL VERIFICATION
    // =====================================================

    const runFinal = async () => {
        setError("");
        setWorking(true);

        try {

            const params = new URLSearchParams();
            params.append("faceMatched", faceResult?.matched ?? false);
            params.append("livenessPassed", livenessResult?.live ?? false);
            params.append("riskLevel", riskResult?.riskLevel ?? "HIGH");
            params.append("compliant", complianceResult?.compliant ?? false);

            const response = await axios.post(
                `${COMPLIANCE_API}/final?${params.toString()}`
            );

            setFinalResult(response.data);

            // Save the remarks back onto the KYC record for the admin to see
            if (kycId) {
                try {
                    await axios.put(`${KYC_API}/${kycId}`, {
                        customerId: customerId,
                        fullName: detailsForm.fullName,
                        aadhaarNumber: detailsForm.aadhaarNumber,
                        panNumber: detailsForm.panNumber,
                        dateOfBirth: detailsForm.dateOfBirth,
                        address: detailsForm.address,
                        status: "PENDING",
                        remarks:
                            response.data.verificationStatus === "VERIFIED"
                                ? "All automated checks passed. Awaiting officer approval."
                                : "Automated checks failed. " +
                                  response.data.remarks,
                    });
                } catch (updateErr) {
                    console.warn("Unable to save remarks", updateErr);
                }
            }

        } catch (err) {
            console.error(err);
            setError("Final verification failed. Please try again.");
        } finally {
            setWorking(false);
        }
    };

    // =====================================================
    // AUTO-RUN COMPLIANCE + FINAL ONCE RISK IS DONE
    // =====================================================

    useEffect(() => {
        if (step === "compliance" && riskResult && !complianceResult) {
            runCompliance();
        }
        // eslint-disable-next-line
    }, [step, riskResult]);

    useEffect(() => {
        if (step === "final" && complianceResult && !finalResult) {
            runFinal();
        }
        // eslint-disable-next-line
    }, [step, complianceResult]);

    // =====================================================
    // RENDER: LOADING
    // =====================================================

    if (loading) {
        return (
            <CustomerLayout>
                <div className="kyc-loading">
                    <Loader2 className="kyc-spinner" size={32} />
                    <p>Checking your KYC status...</p>
                </div>
            </CustomerLayout>
        );
    }

    // =====================================================
    // RENDER: ALREADY HAS A KYC RECORD
    // =====================================================

    if (existingKyc) {
        const status = (existingKyc.status || "PENDING").toUpperCase();

        return (
            <CustomerLayout>
                <div className="kyc-page">
                    <div className="kyc-header">
                        <ShieldCheck size={22} />
                        <h1>KYC Verification</h1>
                    </div>

                    <div className={`kyc-status-card kyc-status-${status.toLowerCase()}`}>
                        {status === "APPROVED" ? (
                            <CheckCircle2 size={40} />
                        ) : status === "REJECTED" ? (
                            <XCircle size={40} />
                        ) : (
                            <Loader2 size={40} />
                        )}

                        <div>
                            <h2>
                                {status === "APPROVED"
                                    ? "KYC Approved"
                                    : status === "REJECTED"
                                    ? "KYC Rejected"
                                    : "KYC Pending Review"}
                            </h2>

                            <p>
                                {status === "APPROVED"
                                    ? "You're fully verified. You can now open accounts and transact freely."
                                    : status === "REJECTED"
                                    ? existingKyc.remarks ||
                                      "Your KYC was rejected. Please contact support."
                                    : existingKyc.remarks ||
                                      "Your KYC has been submitted and is awaiting officer approval."}
                            </p>
                        </div>
                    </div>

                    <div className="kyc-detail-grid">
                        <div>
                            <span>Full Name</span>
                            <strong>{existingKyc.fullName}</strong>
                        </div>
                        <div>
                            <span>Aadhaar Number</span>
                            <strong>{existingKyc.aadhaarNumber}</strong>
                        </div>
                        <div>
                            <span>PAN Number</span>
                            <strong>{existingKyc.panNumber}</strong>
                        </div>
                        <div>
                            <span>Date of Birth</span>
                            <strong>{existingKyc.dateOfBirth}</strong>
                        </div>
                        <div className="kyc-detail-wide">
                            <span>Address</span>
                            <strong>{existingKyc.address}</strong>
                        </div>
                    </div>
                </div>
            </CustomerLayout>
        );
    }

    // =====================================================
    // RENDER: WIZARD
    // =====================================================

    const stepIndex = STEPS.indexOf(step);

    return (
        <CustomerLayout>
            <div className="kyc-page">

                <div className="kyc-header">
                    <ShieldCheck size={22} />
                    <h1>KYC Verification</h1>
                </div>

                <p className="kyc-subtitle">
                    Complete these steps to verify your identity before opening an account.
                </p>

                {/* PROGRESS BAR */}
                <div className="kyc-progress">
                    {STEPS.map((s, i) => (
                        <div
                            key={s}
                            className={`kyc-progress-dot ${
                                i <= stepIndex ? "done" : ""
                            } ${i === stepIndex ? "active" : ""}`}
                        />
                    ))}
                </div>

                {error && <div className="kyc-error">{error}</div>}

                {/* STEP 1: DETAILS */}
                {step === "details" && (
                    <form className="kyc-card" onSubmit={submitDetails}>
                        <div className="kyc-card-title">
                            <FileText size={20} />
                            <h3>Step 1: Personal Details</h3>
                        </div>

                        <input
                            required
                            placeholder="Full Name"
                            value={detailsForm.fullName}
                            onChange={(e) =>
                                setDetailsForm({
                                    ...detailsForm,
                                    fullName: e.target.value,
                                })
                            }
                        />

                        <input
                            required
                            placeholder="Aadhaar Number"
                            value={detailsForm.aadhaarNumber}
                            onChange={(e) =>
                                setDetailsForm({
                                    ...detailsForm,
                                    aadhaarNumber: e.target.value,
                                })
                            }
                        />

                        <input
                            required
                            placeholder="PAN Number"
                            value={detailsForm.panNumber}
                            onChange={(e) =>
                                setDetailsForm({
                                    ...detailsForm,
                                    panNumber: e.target.value,
                                })
                            }
                        />

                        <input
                            required
                            type="date"
                            value={detailsForm.dateOfBirth}
                            onChange={(e) =>
                                setDetailsForm({
                                    ...detailsForm,
                                    dateOfBirth: e.target.value,
                                })
                            }
                        />

                        <input
                            required
                            placeholder="Address"
                            value={detailsForm.address}
                            onChange={(e) =>
                                setDetailsForm({
                                    ...detailsForm,
                                    address: e.target.value,
                                })
                            }
                        />

                        <button disabled={working} type="submit">
                            {working ? "Submitting..." : "Next: Document Check"}
                        </button>
                    </form>
                )}

                {/* STEP 2: OCR */}
                {step === "ocr" && (
                    <form className="kyc-card" onSubmit={runOcr}>
                        <div className="kyc-card-title">
                            <FileText size={20} />
                            <h3>Step 2: Document Verification (OCR)</h3>
                        </div>

                        <select
                            value={ocrForm.documentType}
                            onChange={(e) =>
                                setOcrForm({
                                    ...ocrForm,
                                    documentType: e.target.value,
                                })
                            }
                        >
                            <option value="Aadhaar">Aadhaar Card</option>
                            <option value="PAN">PAN Card</option>
                            <option value="Passport">Passport</option>
                        </select>

                        <input
                            required
                            placeholder="Document Number"
                            value={ocrForm.documentNumber}
                            onChange={(e) =>
                                setOcrForm({
                                    ...ocrForm,
                                    documentNumber: e.target.value,
                                })
                            }
                        />

                        <button disabled={working} type="submit">
                            {working ? "Scanning..." : "Verify Document"}
                        </button>
                    </form>
                )}

                {/* STEP 3: FACE MATCH */}
                {step === "facematch" && (
                    <form className="kyc-card" onSubmit={runFaceMatch}>
                        <div className="kyc-card-title">
                            <ScanFace size={20} />
                            <h3>Step 3: Face Match</h3>
                        </div>

                        {ocrResult && (
                            <div className="kyc-mini-result">
                                Document check: {ocrResult.status} —
                                extracted name "{ocrResult.extractedName}"
                            </div>
                        )}

                        <p className="kyc-hint">
                            In a real app, this step would use your camera to
                            take a selfie and compare it with your ID photo.
                            For this demo, type anything to represent each image.
                        </p>

                        <input
                            required
                            placeholder="Customer Selfie (demo text)"
                            value={faceForm.customerImage}
                            onChange={(e) =>
                                setFaceForm({
                                    ...faceForm,
                                    customerImage: e.target.value,
                                })
                            }
                        />

                        <input
                            required
                            placeholder="ID Document Photo (demo text)"
                            value={faceForm.documentImage}
                            onChange={(e) =>
                                setFaceForm({
                                    ...faceForm,
                                    documentImage: e.target.value,
                                })
                            }
                        />

                        <button disabled={working} type="submit">
                            {working ? "Matching..." : "Verify Face Match"}
                        </button>
                    </form>
                )}

                {/* STEP 4: LIVENESS */}
                {step === "liveness" && (
                    <form className="kyc-card" onSubmit={runLiveness}>
                        <div className="kyc-card-title">
                            <Activity size={20} />
                            <h3>Step 4: Liveness Check</h3>
                        </div>

                        {faceResult && (
                            <div className="kyc-mini-result">
                                Face match: {faceResult.status} —
                                confidence {faceResult.confidence}%
                            </div>
                        )}

                        <p className="kyc-hint">
                            Normally this checks a short live video to confirm
                            you're a real person, not a photo. For this demo,
                            type anything below.
                        </p>

                        <input
                            required
                            placeholder="Liveness capture (demo text)"
                            value={livenessInput}
                            onChange={(e) => setLivenessInput(e.target.value)}
                        />

                        <button disabled={working} type="submit">
                            {working ? "Checking..." : "Run Liveness Check"}
                        </button>
                    </form>
                )}

                {/* STEP 5: RISK */}
                {step === "risk" && (
                    <form className="kyc-card" onSubmit={runRisk}>
                        <div className="kyc-card-title">
                            <Gauge size={20} />
                            <h3>Step 5: Risk Assessment</h3>
                        </div>

                        {livenessResult && (
                            <div className="kyc-mini-result">
                                Liveness: {livenessResult.status} —
                                confidence {livenessResult.confidence}%
                            </div>
                        )}

                        <label className="kyc-slider-label">
                            Risk score: {riskScoreInput}
                            {" "}
                            (0 = safest, 100 = riskiest)
                        </label>

                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={riskScoreInput}
                            onChange={(e) =>
                                setRiskScoreInput(Number(e.target.value))
                            }
                        />

                        <button disabled={working} type="submit">
                            {working ? "Assessing..." : "Assess Risk"}
                        </button>
                    </form>
                )}

                {/* STEP 6+7: COMPLIANCE + FINAL (auto-run) */}
                {step === "compliance" && (
                    <div className="kyc-card">
                        <div className="kyc-card-title">
                            <ClipboardCheck size={20} />
                            <h3>Step 6: Compliance Check</h3>
                        </div>

                        {riskResult && (
                            <div className="kyc-mini-result">
                                Risk level: {riskResult.riskLevel} —
                                status {riskResult.status}
                            </div>
                        )}

                        <div className="kyc-working-row">
                            <Loader2 className="kyc-spinner" size={20} />
                            Running compliance check...
                        </div>
                    </div>
                )}

                {step === "final" && (
                    <div className="kyc-card">
                        <div className="kyc-card-title">
                            <ShieldCheck size={20} />
                            <h3>Step 7: Final Verification</h3>
                        </div>

                        {complianceResult && (
                            <div className="kyc-mini-result">
                                Compliance: {complianceResult.status}
                            </div>
                        )}

                        {!finalResult && (
                            <div className="kyc-working-row">
                                <Loader2 className="kyc-spinner" size={20} />
                                Finalizing your verification...
                            </div>
                        )}

                        {finalResult && (
                            <div
                                className={`kyc-final-result ${
                                    finalResult.verificationStatus ===
                                    "VERIFIED"
                                        ? "verified"
                                        : "rejected"
                                }`}
                            >
                                {finalResult.verificationStatus ===
                                "VERIFIED" ? (
                                    <CheckCircle2 size={40} />
                                ) : (
                                    <XCircle size={40} />
                                )}

                                <div>
                                    <h2>
                                        {finalResult.verificationStatus ===
                                        "VERIFIED"
                                            ? "All Checks Passed!"
                                            : "Verification Failed"}
                                    </h2>
                                    <p>{finalResult.remarks}</p>

                                    {finalResult.verificationStatus ===
                                        "VERIFIED" && (
                                        <p className="kyc-next-step">
                                            Your details have been sent to a
                                            bank officer for final approval.
                                            You'll be able to open accounts
                                            once approved.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

            </div>
        </CustomerLayout>
    );
}

export default CustomerKyc;