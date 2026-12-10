import { useEffect, useState } from "react";
import { X } from "lucide-react";
import kycService from "../../features/kyc/kycService";

const LABELS = {
    ID_PROOF: "Aadhaar / ID proof",
    PAN_CARD: "PAN card",
    SELFIE: "Selfie",
};

function KycDocumentsModal({ user, onClose }) {
    const [docs, setDocs] = useState([]);
    const [urls, setUrls] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user) return;
        let cancelled = false;
        const created = [];

        (async () => {
            try {
                const list = await kycService.documents(user.id);
                const map = {};
                for (const d of list) {
                    const blob = await kycService.documentBlob(user.id, d.id);
                    const url = URL.createObjectURL(blob);
                    created.push(url);
                    map[d.id] = url;
                }
                if (!cancelled) {
                    setDocs(list);
                    setUrls(map);
                }
            } catch {
                if (!cancelled) setError("Could not load documents");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
            created.forEach((u) => URL.revokeObjectURL(u));
        };
    }, [user]);

    if (!user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-white">
                    <h2 className="font-semibold">
                        KYC documents: {user.name} ({user.email})
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
                        <X size={18} />
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    <p className="text-sm text-slate-600">
                        Aadhaar: <span className="font-mono">{user.aadhaarMasked || "—"}</span> · PAN:{" "}
                        <span className="font-mono">{user.panMasked || "—"}</span>
                    </p>

                    {loading && <p className="text-sm">Loading documents…</p>}
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {!loading && !error && docs.length === 0 && (
                        <p className="text-sm text-amber-700">
                            No documents were uploaded. Reject this submission so the customer can resubmit.
                        </p>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        {docs.map((d) => (
                            <div key={d.id} className="border rounded p-3">
                                <p className="text-sm font-medium mb-2">{LABELS[d.type] || d.type}</p>
                                {d.contentType === "application/pdf" ? (
                                    <a
                                        href={urls[d.id]}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 underline text-sm"
                                    >
                                        Open PDF ({d.fileName})
                                    </a>
                                ) : (
                                    <a href={urls[d.id]} target="_blank" rel="noreferrer">
                                        <img
                                            src={urls[d.id]}
                                            alt={LABELS[d.type]}
                                            className="max-h-64 w-full object-contain bg-slate-50 rounded"
                                        />
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default KycDocumentsModal;