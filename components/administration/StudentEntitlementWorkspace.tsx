"use client";

import { useState, type FormEvent } from "react";
import { electionsApi } from "@/lib/elections-api";

type Entitlement = {
  id: string;
  memberNumber: string;
  studentEntitlementStatus: "UNVERIFIED" | "VERIFIED" | "LIMIT_REACHED" | string;
  studentEntitlementEvidenceReference?: string | null;
  studentEntitlementVerifiedAt?: string | null;
};

const statusLabel: Record<string, string> = {
  UNVERIFIED: "Not verified",
  VERIFIED: "Verified",
  LIMIT_REACHED: "Four-year limit reached",
};

export default function StudentEntitlementWorkspace() {
  const [memberNumber, setMemberNumber] = useState("");
  const [record, setRecord] = useState<Entitlement | null>(null);
  const [evidenceReference, setEvidenceReference] = useState("");
  const [decision, setDecision] = useState<"VERIFIED" | "LIMIT_REACHED">("VERIFIED");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberNumber.trim()) return;
    setLoading(true);
    setError("");
    setNotice("");
    setRecord(null);
    try {
      const result = await electionsApi.lookupStudentEntitlement(memberNumber.trim());
      setRecord(result);
      setEvidenceReference(result.studentEntitlementEvidenceReference ?? "");
      setDecision(result.studentEntitlementStatus === "LIMIT_REACHED" ? "LIMIT_REACHED" : "VERIFIED");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The student entitlement record could not be found.");
    } finally {
      setLoading(false);
    }
  }

  async function saveDecision() {
    if (!record || !evidenceReference.trim() || saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await electionsApi.updateStudentEntitlement(record.id, {
        status: decision,
        evidenceReference: evidenceReference.trim(),
      });
      const refreshed = await electionsApi.lookupStudentEntitlement(record.memberNumber);
      setRecord(refreshed);
      setEvidenceReference(refreshed.studentEntitlementEvidenceReference ?? evidenceReference.trim());
      setNotice("Student entitlement decision saved. The backend remains authoritative for eligibility checks.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The student entitlement decision could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Election administration / Eligibility</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Student electoral entitlement</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/70">Review and record the verified four-year student electoral entitlement used by election eligibility checks. This is a membership-governance record, not a manual voter-roll edit or a guarantee that a member is otherwise eligible.</p>
      </header>

      <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
        <h2 className="text-lg font-black text-[#0B2633]">Find a student member</h2>
        <form onSubmit={lookup} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1">
            <span className="text-xs font-bold text-black/55">KUHRSA member number</span>
            <input value={memberNumber} onChange={(event) => setMemberNumber(event.target.value)} placeholder="Enter member number" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[#168DB8]" />
          </label>
          <button type="submit" disabled={!memberNumber.trim() || loading} className="self-end rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{loading ? "Searching…" : "Look up member"}</button>
        </form>
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-[#168DB8]/10 p-4 text-sm text-[#0B2633]">{notice}</p>}

      {record && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-black uppercase tracking-wider text-[#CE26A4]">Student member record</p><h2 className="mt-1 text-xl font-black text-[#0B2633]">{record.memberNumber}</h2></div>
            <span className="rounded-full bg-[#F8FBFC] px-3 py-1.5 text-xs font-black text-[#0B2633]">{statusLabel[record.studentEntitlementStatus] ?? record.studentEntitlementStatus.replace(/_/g, " ")}</span>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><dt className="text-xs text-black/40">Current evidence reference</dt><dd className="mt-1 break-words text-sm font-semibold text-[#0B2633]">{record.studentEntitlementEvidenceReference || "No evidence reference recorded"}</dd></div>
            <div><dt className="text-xs text-black/40">Last verified</dt><dd className="mt-1 text-sm font-semibold text-[#0B2633]">{record.studentEntitlementVerifiedAt ? new Date(record.studentEntitlementVerifiedAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }) : "Not recorded"}</dd></div>
          </dl>
          <div className="mt-6 border-t border-black/[0.06] pt-6">
            <h3 className="text-sm font-black text-[#0B2633]">Record an entitlement decision</h3>
            <p className="mt-1 text-xs leading-5 text-black/45">Use the supporting university/member record reference. The backend validates the acting administrator's permission and the entitlement transition.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-xs font-bold text-black/55">Decision</span><select value={decision} onChange={(event) => setDecision(event.target.value as "VERIFIED" | "LIMIT_REACHED")} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm"><option value="VERIFIED">Verify student entitlement</option><option value="LIMIT_REACHED">Confirm four-year limit reached</option></select></label>
              <label className="block"><span className="text-xs font-bold text-black/55">Evidence reference</span><input value={evidenceReference} onChange={(event) => setEvidenceReference(event.target.value)} placeholder="University record / verification reference" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
            </div>
            <button type="button" onClick={saveDecision} disabled={saving || !evidenceReference.trim()} className="mt-5 rounded-xl bg-[#168DB8] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Saving decision…" : "Save entitlement decision"}</button>
          </div>
        </section>
      )}

      <p className="text-xs leading-5 text-black/40">Eligibility is evaluated from the authoritative student membership and entitlement records. This workspace does not add members to a voter register, bypass active-membership requirements, alter a frozen voter-roll snapshot, or enable voting.</p>
    </div>
  );
}
