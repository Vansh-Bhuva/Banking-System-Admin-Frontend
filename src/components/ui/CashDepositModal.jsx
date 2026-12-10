import { useState } from "react";
import { X } from "lucide-react";

function CashDepositModal({ account, onSubmit, onCancel }) {
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (!account) return null;

  const submit = async () => {
    const value = Number(amount);
    if (!(value > 0)) return setErr("Enter an amount greater than 0");
    if (!reference.trim()) return setErr("Receipt / voucher number is required");

    setBusy(true);
    setErr("");
    try {
      await onSubmit({
        accountNumber: account.accountNumber,
        amount: value,
        reference: reference.trim(),
        note: note.trim(),
      });
    } catch (e) {
      setErr(e.response?.data?.message || "Deposit failed");
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="font-semibold">Record cash deposit</h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-3 text-sm">
          <p className="text-slate-600">
            {account.accountHolderName} ·{" "}
            <span className="font-mono">{account.accountNumber}</span>
          </p>

          <div>
            <label className="font-medium">Amount received (₹)</label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border rounded px-3 py-2 mt-1"
              autoFocus
            />
          </div>

          <div>
            <label className="font-medium">Receipt / voucher number</label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full border rounded px-3 py-2 mt-1"
            />
          </div>

          <div>
            <label className="font-medium">Note (optional)</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full border rounded px-3 py-2 mt-1"
            />
          </div>

          {err && <p className="text-red-600 text-xs">{err}</p>}
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t bg-slate-50">
          <button onClick={onCancel} className="px-4 py-2 text-sm border rounded hover:bg-white">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="px-4 py-2 text-sm rounded text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
          >
            {busy ? "Depositing…" : "Confirm deposit"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CashDepositModal;