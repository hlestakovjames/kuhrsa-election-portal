"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedPortal from "@/components/auth/ProtectedPortal";
import { electionsApi } from "@/lib/elections-api";

type PetitionCycle = { id: string; code: string; title: string; declaredAt: string; petitionDeadline: string };

function PetitionWorkspace() {
  const [cycles, setCycles] = useState<PetitionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [grounds, setGrounds] = useState("");
  const [evidenceReference, setEvidenceReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.memberPetitionCycles().then((items) => { if (active) { setCycles(items); if (items.length === 1) setCycleId(items[0].id); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Petition windows could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cycleId || !grounds.trim() || !evidenceReference.trim() || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await electionsApi.filePetition(cycleId, { grounds: grounds.trim(), evidenceReference: evidenceReference.trim() });
      setMessage("Your petition has been submitted to the election service.");
      setGrounds(""); setEvidenceReference("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The petition could not be submitted.");
    } finally { setSaving(false); }
  }

  return <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F9B6F2]">Member workspace / Electoral accountability</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Election petitions</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">Submit an election petition within the applicable constitutional petition window. The system uses the official election declaration and deadline recorded by the Electoral Commission.</p>
    </header>
    {loading && <p className="rounded-2xl bg-white p-5 text-sm text-black/55">Checking current petition windows…</p>}
    {!loading && cycles.length === 0 && <p className="rounded-2xl border border-[#DCEAF0] bg-white p-5 text-sm leading-6 text-black/60">There is no petition window currently available to your account.</p>}
    {!loading && cycles.length > 0 && <form onSubmit={submit} className="space-y-5 rounded-3xl border border-[#DCEAF0] bg-white p-6 shadow-sm sm:p-8">
      <label className="block text-sm font-bold text-[#0B2633]">Election cycle
        <select value={cycleId} onChange={(event) => setCycleId(event.target.value)} required className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm"><option value="">Select an election</option>{cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.title} · {cycle.code}</option>)}</select>
      </label>
      {cycles.filter((cycle) => cycle.id === cycleId).map((cycle) => <div key={cycle.id} className="rounded-xl bg-[#F3F8FC] p-4 text-xs leading-5 text-black/55"><p>Declared: {new Date(cycle.declaredAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}</p><p>Petition deadline: {new Date(cycle.petitionDeadline).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}</p></div>)}
      <label className="block text-sm font-bold text-[#0B2633]">Grounds of petition<textarea required value={grounds} onChange={(event) => setGrounds(event.target.value)} rows={6} maxLength={5000} placeholder="Explain the grounds and relevant circumstances…" className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm font-normal" /></label>
      <label className="block text-sm font-bold text-[#0B2633]">Evidence / supporting document reference<input required value={evidenceReference} onChange={(event) => setEvidenceReference(event.target.value)} placeholder="Document, file or evidence reference" className="mt-2 w-full rounded-xl border border-[#DCEAF0] bg-[#FAFCFD] px-4 py-3 text-sm font-normal" /></label>
      <p className="rounded-xl bg-[#FDF5FB] p-4 text-xs leading-5 text-[#6F3563]">Submitting a petition does not determine its merits. The IEC handles conflicts, recusals and determination under the applicable rules.</p>
      <button disabled={saving || !cycleId || !grounds.trim() || !evidenceReference.trim()} className="rounded-xl bg-[#168DB8] px-5 py-3.5 text-sm font-black text-white disabled:opacity-40">{saving ? "Submitting petition…" : "Submit election petition"}</button>
    </form>}
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
    <Link href="/dashboard/elections" className="inline-flex text-sm font-bold text-[#168DB8]">← Back to election overview</Link>
  </div>;
}

export default function MemberElectionPetitionPage() {
  return <ProtectedPortal portal="member"><PetitionWorkspace /></ProtectedPortal>;
}
