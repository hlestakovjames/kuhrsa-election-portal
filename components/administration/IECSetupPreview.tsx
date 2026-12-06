"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { electionsApi, type ElectionCycle, type ElectoralCommission } from "@/lib/elections-api";

function dateInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return part("year") + "-" + part("month") + "-" + part("day");
}

function formatDate(value?: string | null) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" }).format(date);
}

export default function IECSetupPreview() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [commission, setCommission] = useState<ElectoralCommission | null>(null);
  const [invitationReference, setInvitationReference] = useState("");
  const [invitationDate, setInvitationDate] = useState("");
  const [memberNumbers, setMemberNumbers] = useState(Array.from({ length: 7 }, () => ""));
  const [replacementNumbers, setReplacementNumbers] = useState<Record<string, string>>({});
  const [replacementNumbers, setReplacementNumbers] = useState<Record<string, string>>({});
  const [replacingId, setReplacingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listIecCycles()
      .then((items) => {
        if (!active) return;
        setCycles(items);
        if (items.length > 0) {
          setCycleId(items[0].id);
          loadCycleCommission(items[0]);
        }
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Election cycles could not be loaded."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const loadCycleCommission = useCallback((cycle: ElectionCycle) => {
    const existing = cycle.commission ?? null;
    setCommission(existing);
    setInvitationReference(existing?.invitationReference ?? "");
    setInvitationDate(dateInput(existing?.invitationDate));
    setMemberNumbers(Array.from({ length: 7 }, (_, index) => existing?.commissioners[index]?.memberNumber ?? ""));
  }, []);

  const selectedCycle = useMemo(() => cycles.find((item) => item.id === cycleId) ?? null, [cycles, cycleId]);
  const editable = !commission || commission.status === "SETUP";
  const uniqueCount = new Set(memberNumbers.map((value) => value.trim().toUpperCase()).filter(Boolean)).size;
  const completeRoster = memberNumbers.every((value) => value.trim()) && uniqueCount === 7;
  const canCreate = Boolean(selectedCycle && !commission && invitationReference.trim() && invitationDate);
  const canSubmit = Boolean(
    commission && commission.status === "SETUP" && commission.commissioners.length === 7
    && commission.commissioners.every((item) => item.status === "PROPOSED"),
  );

  function updateMemberNumber(index: number, value: string) {
    setMemberNumbers((current) => current.map((item, position) => position === index ? value.toUpperCase() : item));
    setMessage("");
  }

  async function createCommission() {
    if (!selectedCycle || !canCreate || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const created = await electionsApi.createCommission(selectedCycle.id, {
        invitationReference: invitationReference.trim(),
        invitationDate,
      });
      setCommission({ ...created, commissioners: [] });
      setCycles((current) => current.map((item) => item.id === selectedCycle.id ? { ...item, commission: { ...created, commissioners: [] } } : item));
      setMessage("IEC technical workspace created. It is not operational and has no Commissioner decision authority yet.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "IEC workspace could not be created.");
    } finally { setSaving(false); }
  }

  async function saveNominees() {
    if (!commission || !completeRoster || saving || commission.status !== "SETUP") return;
    setSaving(true); setError(""); setMessage("");
    try {
      const updated = await electionsApi.replaceCommissioners(commission.id, memberNumbers);
      setCommission(updated);
      setCycles((current) => current.map((item) => item.id === cycleId ? { ...item, commission: updated } : item));
      setMessage("Seven verified member accounts have been saved as proposed Commissioners. They are not approved or operational.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Commissioner nominations could not be saved.");
    } finally { setSaving(false); }
  }

  async function replaceUnapproved(commissionerId: string) {
    const memberNumber = replacementNumbers[commissionerId]?.trim();
    if (!commission || !memberNumber || replacingId) return;
    setReplacingId(commissionerId); setError(""); setMessage("");
    try {
      const updated = await electionsApi.replaceUnapprovedCommissioner(commission.id, commissionerId, memberNumber);
      setCommission(updated);
      setCycles((current) => current.map((item) => item.id === cycleId ? { ...item, commission: updated } : item));
      setReplacementNumbers((current) => ({ ...current, [commissionerId]: "" }));
      setMessage("The rejected nominee has been replaced with a verified active member account. The IEC remains pending GA consideration for the replacement nominee.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The rejected nominee could not be replaced.");
    } finally { setReplacingId(""); }
  }

  async function replaceNominee(commissionerId: string) {
    if (!commission || saving) return;
    const memberNumber = replacementNumbers[commissionerId]?.trim();
    if (!memberNumber) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const updated = await electionsApi.replaceUnapprovedCommissioner(commission.id, commissionerId, memberNumber);
      setCommission(updated);
      setCycles((current) => current.map((item) => item.id === cycleId ? { ...item, commission: updated } : item));
      setReplacementNumbers((current) => { const next = { ...current }; delete next[commissionerId]; return next; });
      setMessage("The nominee record has been replaced. Previous individual GA decisions for the other six Commissioners remain unchanged. The replacement nominee is awaiting an individual GA decision.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The nominee could not be replaced.");
    } finally { setSaving(false); }
  }

  async function submitForGa() {
    if (!commission || !canSubmit || submitting) return;
    setSubmitting(true); setError(""); setMessage("");
    try {
      const updated = await electionsApi.submitForGaApproval(commission.id);
      setCommission(updated);
      setCycles((current) => current.map((item) => item.id === cycleId ? { ...item, commission: updated } : item));
      setMessage("The seven proposed Commissioners have been submitted for individual General Assembly decisions. The IEC remains non-operational until all seven are approved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "IEC submission could not be sent to the General Assembly.");
    } finally { setSubmitting(false); }
  }

  return (
    <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-[#CE26A4]">IEC technical setup</p>
          <h2 className="mt-2 text-xl font-black text-[#0B2633]">Establish an Electoral Commission</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-black/50">Administrators prepare the technical workspace and submit exactly seven verified member nominees. The General Assembly makes the individual approval decisions. Setup itself does not create an operational IEC.</p>
        </div>
        <span className="w-fit rounded-full bg-[#168DB8]/10 px-3 py-1.5 text-[10px] font-black uppercase text-[#168DB8]">Backend connected</span>
      </div>

      <div className="mt-6">
        <label className="block text-xs font-bold text-black/55">Election cycle
          <select value={cycleId} disabled={loading || cycles.length === 0} onChange={(event) => {
            const nextId = event.target.value;
            setCycleId(nextId);
            const nextCycle = cycles.find((item) => item.id === nextId);
            if (nextCycle) loadCycleCommission(nextCycle);
            setError(""); setMessage("");
          }} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] md:max-w-xl">
            <option value="">Select an election cycle</option>
            {cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.code} · {cycle.title}</option>)}
          </select>
        </label>
        {loading && <p className="mt-2 text-xs text-black/45">Loading election cycles…</p>}
        {!loading && cycles.length === 0 && <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Create an election cycle before establishing its IEC.</p>}
      </div>

      {selectedCycle && (
        <>
          <div className="mt-6 rounded-2xl bg-[#F8FBFC] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-black uppercase tracking-wider text-black/40">Commission status</p><p className="mt-1 text-lg font-black text-[#0B2633]">{commission?.status.replaceAll("_", " ") ?? "Not established"}</p></div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-black/55">{commission?.commissioners.length ?? 0} / 7 nominees recorded</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-black/50">Election cycle: {selectedCycle.title} · {selectedCycle.code}. Cycle status: {selectedCycle.status.replaceAll("_", " ")}.</p>
          </div>

          {!commission && (
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-sm font-black text-[#0B2633]">Executive Board invitation record</h3>
                <p className="mt-1 text-xs leading-5 text-black/45">Record the Executive Board's invitation or recruitment notice. This records the initiating reference; it does not grant constitutional authority to the portal user creating the technical workspace.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-xs font-bold text-black/55">Invitation / notice reference
                  <input value={invitationReference} onChange={(event) => setInvitationReference(event.target.value)} placeholder="Executive Board notice reference" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                </label>
                <label className="block text-xs font-bold text-black/55">Invitation date
                  <input type="date" value={invitationDate} onChange={(event) => setInvitationDate(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                </label>
              </div>
              <button type="button" disabled={!canCreate || saving} onClick={createCommission} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Creating IEC workspace…" : "Create technical IEC workspace"}</button>
            </div>
          )}

          {commission && (
            <>
              <div className="mt-6 rounded-2xl border border-black/[0.06] p-5">
                <h3 className="text-sm font-black text-[#0B2633]">Executive Board invitation</h3>
                <p className="mt-2 text-sm text-black/60">Reference: {commission.invitationReference}</p>
                <p className="mt-1 text-sm text-black/60">Date: {formatDate(commission.invitationDate)}</p>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div><h3 className="text-sm font-black text-[#0B2633]">Seven proposed Commissioners</h3><p className="mt-1 text-xs leading-5 text-black/45">Enter KUHRSA member numbers. The backend verifies active membership, completed account activation and an active linked user account. Names are retrieved from verified member records.</p></div>
                  <span className="text-xs font-bold text-black/45">{uniqueCount} unique member numbers entered</span>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {memberNumbers.map((memberNumber, index) => {
                    const record = commission.commissioners[index];
                    return (
                      <div key={index} className="rounded-xl border border-black/10 p-4">
                        <div className="flex items-center justify-between gap-2"><span className="text-xs font-black text-black/55">Nominee {index + 1}</span>{record && <span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (record.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : record.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800")}>{record.status}</span>}</div>
                        {editable ? (
                          <input value={memberNumber} onChange={(event) => updateMemberNumber(index, event.target.value)} placeholder="KUHRSA member number" className="mt-3 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                        ) : (
                          <p className="mt-3 text-sm font-semibold text-[#0B2633]">{record?.fullName ?? "Nominee"} · {record?.memberNumber ?? memberNumber}</p>
                        )}
                        {record && <p className="mt-1 text-xs text-black/45">{record.fullName} · {record.memberNumber}</p>}
                        {record && (record.status === "REJECTED" || record.status === "PROPOSED") && commission?.status === "AWAITING_GA_APPROVAL" && (
                          <div className="mt-3 rounded-xl bg-red-50 p-3">
                            <p className="text-xs leading-5 text-red-800">{record.status === "REJECTED" ? "GA rejection: " + (record.gaDecisionReason || "Reason recorded in the GA decision log") + "." : "This nominee has not yet received an individual GA decision."} Replace this nominee individually if they withdraw or become ineligible; the other six decisions remain intact.</p>
                            <input value={replacementNumbers[record.id] ?? ""} onChange={(event) => setReplacementNumbers((current) => ({ ...current, [record.id]: event.target.value }))} placeholder="Replacement KUHRSA member number" className="mt-3 w-full rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm" />
                            <button type="button" onClick={() => replaceUnapproved(record.id)} disabled={!replacementNumbers[record.id]?.trim() || replacingId === record.id || commission.status !== "AWAITING_GA_APPROVAL"} className="mt-2 rounded-lg bg-[#0B2633] px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{replacingId === record.id ? "Verifying replacement…" : "Replace unapproved nominee"}</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {editable && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" disabled={!completeRoster || saving} onClick={saveNominees} className="rounded-xl border border-[#168DB8]/30 px-5 py-3 text-sm font-bold text-[#168DB8] disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Verifying and saving…" : "Verify and save seven nominees"}</button>
                    {commission.commissioners.length === 7 && <button type="button" disabled={!canSubmit || submitting} onClick={submitForGa} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{submitting ? "Submitting to GA…" : "Submit seven nominees for GA approval"}</button>}
                  </div>
                )}
                {commission.status === "AWAITING_GA_APPROVAL" && (
                  <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                    <p className="font-bold">Submitted for individual GA decisions. This Commission is not operational.</p>
                    <p className="mt-1">If the GA rejects a nominee, replace only that nominee below. The other six individual decisions remain intact and the replacement returns to the GA queue.</p>
                  </div>
                )}
                {commission.status === "AWAITING_GA_APPROVAL" && commission.commissioners.filter((person) => person.status === "REJECTED" || person.status === "PROPOSED").map((person) => (
                  <div key={person.id} className="mt-3 flex flex-col gap-3 rounded-xl border border-black/10 p-4 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black text-black/55">{person.status === "REJECTED" ? "Replace GA-rejected nominee" : "Replace undecided nominee (if required)"}</p>
                      <p className="mt-1 text-sm font-semibold text-[#0B2633]">{person.fullName} · {person.memberNumber}</p>
                      {person.gaDecisionReason && <p className="mt-1 text-xs text-red-700">GA reason: {person.gaDecisionReason}</p>}
                      <input value={replacementNumbers[person.id] ?? ""} onChange={(event) => setReplacementNumbers((current) => ({ ...current, [person.id]: event.target.value.toUpperCase() }))} placeholder="Replacement KUHRSA member number" className="mt-3 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" />
                    </div>
                    <button type="button" disabled={!replacementNumbers[person.id]?.trim() || saving} onClick={() => replaceNominee(person.id)} className="rounded-xl border border-[#168DB8]/30 px-4 py-3 text-sm font-bold text-[#168DB8] disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Replacing…" : "Replace this nominee"}</button>
                  </div>
                ))}
                {commission.status === "ACTIVE" && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">All seven nominees have received individual GA approval. The IEC is now operational. Commissioner access has been assigned only to these seven verified member accounts.</p>}
              </div>
            </>
          )}
        </>
      )}

      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
    </section>
  );
}
