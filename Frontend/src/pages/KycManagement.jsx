import { useEffect, useState } from "react";
import axios from "axios";
import {
    ShieldCheck,
    RefreshCw,
    Search,
    CheckCircle,
    XCircle,
    History,
} from "lucide-react";

import BankingLayout from "../components/layout/BankingLayout";
import "./KycManagement.css";

const KYC_API = "http://localhost:8080/kyc";
const AUDIT_API = "http://localhost:8080/audit";

function KycManagement() {

    const [records, setRecords] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // =====================================================
    // FETCH ALL KYC RECORDS
    // =====================================================

    const fetchRecords = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(KYC_API);
            const data = Array.isArray(response.data)
                ? response.data
                : [];

            setRecords(data);
            setFiltered(data);

        } catch (err) {
            console.error(err);
            setError(
                "Unable to load KYC records. Make sure API Gateway and KYC Service are running."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    // =====================================================
    // SEARCH
    // =====================================================

    useEffect(() => {
        if (!search.trim()) {
            setFiltered(records);
            return;
        }

        const term = search.toLowerCase();

        setFiltered(
            records.filter(
                (r) =>
                    String(r.customerId).includes(term) ||
                    (r.fullName || "").toLowerCase().includes(term) ||
                    (r.status || "").toLowerCase().includes(term)
            )
        );
    }, [search, records]);

    // =====================================================
    // APPROVE
    // =====================================================

    const approveKyc = async (record) => {

        if (!window.confirm(
            `Approve KYC for ${record.fullName}?`
        )) {
            return;
        }

        try {
            await axios.put(`${KYC_API}/${record.kycId}`, {
                customerId: record.customerId,
                fullName: record.fullName,
                aadhaarNumber: record.aadhaarNumber,
                panNumber: record.panNumber,
                dateOfBirth: record.dateOfBirth,
                address: record.address,
                status: "APPROVED",
                remarks: "Approved by bank officer.",
            });

            alert("KYC approved successfully.");
            await fetchRecords();

        } catch (err) {
            console.error(err);
            alert("Unable to approve KYC.");
        }
    };

    // =====================================================
    // REJECT
    // =====================================================

    const rejectKyc = async (record) => {

        if (!window.confirm(
            `Reject KYC for ${record.fullName}?`
        )) {
            return;
        }

        try {
            await axios.put(`${KYC_API}/${record.kycId}`, {
                customerId: record.customerId,
                fullName: record.fullName,
                aadhaarNumber: record.aadhaarNumber,
                panNumber: record.panNumber,
                dateOfBirth: record.dateOfBirth,
                address: record.address,
                status: "REJECTED",
                remarks: "Rejected by bank officer.",
            });

            alert("KYC rejected.");
            await fetchRecords();

        } catch (err) {
            console.error(err);
            alert("Unable to reject KYC.");
        }
    };

    // =====================================================
    // VIEW AUDIT TRAIL
    // =====================================================

    const viewAuditTrail = async (record) => {

        try {
            const response = await axios.get(
                `${AUDIT_API}/kyc/${record.kycId}`
            );

            const entries = Array.isArray(response.data)
                ? response.data
                : [];

            if (entries.length === 0) {
                alert("No audit entries found for this KYC record.");
                return;
            }

            const text = entries
                .map(
                    (e) =>
                        `[${e.timestamp}] ${e.action} — ${e.status}\n${e.remarks || ""}`
                )
                .join("\n\n");

            alert(`Audit Trail for ${record.fullName}:\n\n${text}`);

        } catch (err) {
            console.error(err);
            alert("Unable to load audit trail.");
        }
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <BankingLayout>
            <div className="kyc-mgmt-page">

                <div className="kyc-mgmt-header">
                    <div>
                        <p className="kyc-mgmt-eyebrow">
                            FINCORE NEXUS / KYC
                        </p>
                        <h1>
                            <ShieldCheck size={22} /> KYC Management
                        </h1>
                        <p className="kyc-mgmt-subtitle">
                            Review and approve customer KYC submissions.
                        </p>
                    </div>

                    <button
                        className="kyc-mgmt-refresh"
                        onClick={fetchRecords}
                    >
                        <RefreshCw size={16} /> Refresh
                    </button>
                </div>

                <div className="kyc-mgmt-search">
                    <Search size={16} />
                    <input
                        placeholder="Search by customer ID, name, or status..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {error && <div className="kyc-mgmt-error">{error}</div>}

                {loading ? (
                    <p>Loading KYC records...</p>
                ) : (
                    <table className="kyc-mgmt-table">
                        <thead>
                            <tr>
                                <th>KYC ID</th>
                                <th>Customer ID</th>
                                <th>Full Name</th>
                                <th>Aadhaar</th>
                                <th>PAN</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((record) => (
                                <tr key={record.kycId}>
                                    <td>#{record.kycId}</td>
                                    <td>{record.customerId}</td>
                                    <td>{record.fullName}</td>
                                    <td>{record.aadhaarNumber}</td>
                                    <td>{record.panNumber}</td>
                                    <td>
                                        <span
                                            className={`kyc-mgmt-status kyc-mgmt-status-${(
                                                record.status || "pending"
                                            ).toLowerCase()}`}
                                        >
                                            {record.status}
                                        </span>
                                    </td>
                                    <td className="kyc-mgmt-actions">
                                        {record.status !== "APPROVED" && (
                                            <button
                                                className="kyc-mgmt-approve"
                                                onClick={() => approveKyc(record)}
                                                title="Approve"
                                            >
                                                <CheckCircle size={16} />
                                            </button>
                                        )}

                                        {record.status !== "REJECTED" && (
                                            <button
                                                className="kyc-mgmt-reject"
                                                onClick={() => rejectKyc(record)}
                                                title="Reject"
                                            >
                                                <XCircle size={16} />
                                            </button>
                                        )}

                                        <button
                                            className="kyc-mgmt-audit"
                                            onClick={() => viewAuditTrail(record)}
                                            title="View Audit Trail"
                                        >
                                            <History size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center" }}>
                                        No KYC records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

            </div>
        </BankingLayout>
    );
}

export default KycManagement;