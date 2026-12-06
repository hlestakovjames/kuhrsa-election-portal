"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { electionsApi } from "@/lib/elections-api";

type Cycle = { id: string; code: string; title: string; nominationsOpenAt: string; nominationsCloseAt: string };
type Position = { id: string; code: string; name: string };

export default function MemberElectionApplicationWorkspace() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [positionId, setPositionId] = useState("");
  const [runningMateNumber, setRunningMateNumber] = useState("");
  const [runningMate, setRunningMate] = useState<{ id: string; memberNumber: string; displayName: string } | null>(null);
  const [statement, setStatement] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([electionsApi.openCycles(), electionsApi.electivePositions()])
      .then(([cycleItems, positionItems]) => {
        if (!active) return;
        setCycles(cycleItems);
        setPositions(positionItems);
        if (cycleItems.length === 1) setCycleId(cycleItems[0].id);
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Application information could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function verifyRunningMate() {
    setError(""); setMessage(""); setRunningMate(null);
    if (!runningMateNumber.trim()) return;
    try {
      const result = await electionsApi.lookupRunningMate(runningMateNumber.trim());
      setRunningMate(result);
      setMessage("Joint-ticket member account verified. Final eligibility is checked by KUHRSA election services.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The proposed joint-ticket member could not be verified.");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cycleId || !positionId || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const selectedPosition = positions.find((item) => item.id === positionId);
      const isJointTicket = selectedPosition?.code.toUpperCase().includes("CHAIRPERSON") || selectedPosition?.name.toLowerCase().includes("chairperson");
      if (isJointTicket && !runningMate) throw new Error("Verify the Vice Chairperson joint-ticket member before submitting.");
      await electionsApi.submitApplication(cycleId, {
        positionId,
        ...(isJointTicket && runningMate ? { runningMateMemberId: runningMate.id } : {}),
        ...(statement.trim() ? { statement: statement.trim() } : {}),
      });
      setMessage("Your application has been submitted to KUHRSA election services.");
      setPositionId(""); setRunningMateNumber(""); setRunningMate(null); setStatement("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your application could not be submitted.");
    } finally { setSaving(false); }
  }

  const selectedPosition = positions.find((item) => item.id === positionId);
  const isJointTicket = Boolean(selectedPosition && (selectedPosition.code.toUpperCase().includes("CHAIRPERSON") || selectedPosition.name.toLowerCase().includes("chairperson")));

  return <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[#BFF2F8]">Member workspace / Candidacy</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Candidate application</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">Submit an application for an elective Executive Board position during an officially open nomination period. Chairperson and Vice Chairperson are submitted as one joint ticket.</p>
    </header>

    {loading && <p className="rounded-2xl bg-white p-5 text-sm text-black/55">Loading open nomination cycles and elective positions…</p>}
    {!loading && cycles.length === 0 && <div className="rounded-2xl border border-[#DCEAF0] bg-white p-5 text-sm leading-6 text-black/60">There is no open nomination cycle at the moment. Applications become available only after the authorised election process opens nominations.</div>}
    {!loading && cycles.length > 0 && <form onSubmit={submit} className="space-y-5 rounded-3xl border border-[#DCEAF0] bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold text-[#0B2633]">Election cycle
          <select required value={cycleId} onChange={(event) => setCycleId(event.target.value)} className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm">
            <option value="">Select an open election</option>
            {cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.title} · {cycle.code}</option>)}
          </select>
        </label>
        <label className="block text-sm font-bold text-[#0B2633]">Elective position
          <select required value={positionId} onChange={(event) => { setPositionId(event.target.value); setRunningMate(null); }} className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm">
            <option value="">Select a position</option>
            {positions.filter((position) => !position.name.toLowerCase().includes("vice chairperson") && !position.code.toLowerCase().includes("vice_chairperson")).map((position) => <option key={position.id} value={position.id}>{position.name}</option>)}
          </select>
        </label>
      </div>
      <p className="text-xs leading-5 text-black/50">The Chairperson and Vice Chairperson are a joint elective ticket; the Vice Chairperson is nominated as the running mate, not as a separate application.</p>\n      {isJointTicket && <section className="rounded-2xl border border-[#CE26A4]/20 bg-[#FDF5FB] p-5">
        <h2 className="text-sm font-black text-[#0B2633]">Joint Chairperson / Vice Chairperson ticket</h2>
        <p className="mt-1 text-xs leading-5 text-black/55">Enter the KUHRSA membership number of the proposed running mate. The account must be verified by the central system.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={runningMateNumber} onChange={(event) => { setRunningMateNumber(event.target.value); setRunningMate(null); }} placeholder="Vice Chairperson member number" className="min-w-0 flex-1 rounded-xl border border-[#DCEAF0] bg-white px-4 py-3 text-sm" />
          <button type="button" onClick={verifyRunningMate} className="rounded-xl bg-[#0B2633] px-4 py-3 text-sm font-bold text-white">Verify member</button>
        </div>
        {runningMate && <p className="mt-3 text-sm font-bold text-emerald-700">Verified account: {runningMate.displayName} · {runningMate.memberNumber}</p>}
      </section>}
      <label className="block text-sm font-bold text-[#0B2633]">Candidate statement <span className="font-normal text-black/40">(optional)</span>
        <textarea value={statement} onChange={(event) => setStatement(event.target.value)} rows={5} maxLength={3000} placeholder="Briefly outline your motivation and priorities…" className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm font-normal" />
        <span className="mt-1 block text-right text-[11px] font-medium text-black/35">{statement.length}/3000</span>
      </label>
      <div className="rounded-xl bg-[#F3F8FC] p-4 text-xs leading-5 text-black/55">Submission does not guarantee approval. KUHRSA election services determine student status, membership eligibility, position requirements and any further nomination requirements.</div>
      <button type="submit" disabled={saving || !cycleId || !positionId || (isJointTicket && !runningMate)} className="rounded-xl bg-[#168DB8] px-5 py-3.5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Submitting application…" : "Submit candidate application"}</button>
    </form>}
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
    <Link href="/dashboard/elections" className="inline-flex text-sm font-bold text-[#168DB8]">← Back to election overview</Link>
  </div>;
}
