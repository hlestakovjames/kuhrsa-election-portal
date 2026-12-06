"use client";

import { useEffect, useState } from "react";
import { electionsApi } from "@/lib/elections-api";

type Office = "CHAIRPERSON" | "VICE_CHAIRPERSON" | "SECRETARY";
type Commissioner = { id: string; fullName: string; office: string | null; officeElectedAt: string | null; officeElectionReference: string | null };
type Commission = { id: string; status: string; electionCycle: { id: string; code: string; title: string; status: string }; commissioners: Commissioner[] };
const offices: { value: Office; label: string }[] = [
  { value: "CHAIRPERSON", label: "IEC Chairperson" },
  { value: "VICE_CHAIRPERSON", label: "IEC Vice Chairperson" },
  { value: "SECRETARY", label: "IEC Secretary" },
];

export default function IECInternalLeadershipWorkspace() {
  const [items, setItems] = useState<Commission[]>([]);
  const [commissionId, setCommissionId] = useState("");
  const [office, setOffice] = useState<Office>("CHAIRPERSON");
  const [commissionerId, setCommissionerId] = useState("");
  const [electionDate, setElectionDate] = useState("");
  const [resolutionReference, setResolutionReference] = useState("");
  const [votersPresent, setVotersPresent] = useState("");
  const [votesFor, setVotesFor] = useState("");
  const [votesAgainst, setVotesAgainst] = useState("");
  const [abstentions, setAbstentions] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const data = await electionsApi.memberIecCommissions();
      setItems(data);
      setCommissionId((current) => data.some((item) => item.id === current) ? current : data[0]?.id ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your IEC appointments.");
    } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const commission = items.find((item) => item.id === commissionId);
  const availableOffices = offices.filter((item) => !commission?.commissioners.some((person) => person.office === item.value));
  const eligibleWinners = commission?.commissioners.filter((person) => !person.office) ?? [];
  const present = Number(votersPresent), yes = Number(votesFor), no = Number(votesAgainst), abstain = Number(abstentions);
  const validCounts = [votersPresent, votesFor, votesAgainst, abstentions].every((value) => value.trim() !== "") &&
    [present, yes, no, abstain].every((value) => Number.isInteger(value) && value >= 0) &&
    present >= 1 && present <= 7 && yes >= 1 && yes + no + abstain === present;

  async function submit() {
    if (!commission || !commissionerId || !availableOffices.some((item) => item.value === office) ||
        !electionDate || !resolutionReference.trim() || !validCounts || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await electionsApi.electInternalOffice(commission.id, {
        commissionerId, office, electionDate, resolutionReference: resolutionReference.trim(),
        votersPresent: present, votesFor: yes, votesAgainst: no, abstentions: abstain,
      });
      setMessage("Collective IEC internal-election evidence recorded.");
      setCommissionerId(""); setResolutionReference(""); setVotersPresent(""); setVotesFor(""); setVotesAgainst(""); setAbstentions("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to record the collective decision.");
    } finally { setSaving(false); }
  }

  return <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / IEC Commissioner workspace</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Internal IEC leadership election</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-white/70">The seven approved Commissioners elect their own Chairperson, Vice Chairperson and Secretary. This workspace records the collective meeting decision and vote breakdown without imposing an unapproved quorum or voting threshold.</p>
    </header>
    {loading && <p className="rounded-2xl bg-white p-5 text-sm text-black/55">Loading approved IEC appointments…</p>}
    {error && <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
    {!loading && !error && items.length === 0 && <p className="rounded-2xl border border-black/[0.06] bg-white p-5 text-sm leading-6 text-black/60">No active IEC appointment is linked to your member account. Only approved Commissioners with linked KUHRSA accounts can access this workflow.</p>}
    {commission && <>
      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-black text-[#0B2633]">{commission.electionCycle.title}</h2>
        <p className="mt-1 text-xs text-black/45">{commission.electionCycle.code} · {commission.status}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">{offices.map((item) => {
          const winner = commission.commissioners.find((person) => person.office === item.value);
          return <div key={item.value} className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-xs font-bold text-black/45">{item.label}</p><p className="mt-2 text-sm font-black text-[#0B2633]">{winner?.fullName ?? "Not yet elected"}</p><p className="mt-1 text-[11px] text-black/40">{winner?.officeElectionReference ?? ""}</p></div>;
        })}</div>
      </section>
      {availableOffices.length > 0 && eligibleWinners.length > 0 && <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-black text-[#0B2633]">Record a completed collective election</h2>
        <p className="mt-1 text-sm text-black/50">Enter the result exactly as recorded in the Commission meeting minutes. This is evidence capture, not a ballot-casting system.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block text-xs font-bold text-black/55">Office elected<select value={office} onChange={(event) => setOffice(event.target.value as Office)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm">{availableOffices.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
          <label className="block text-xs font-bold text-black/55">Commissioner elected<select value={commissionerId} onChange={(event) => setCommissionerId(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm"><option value="">Select Commissioner</option>{eligibleWinners.map((person) => <option key={person.id} value={person.id}>{person.fullName}</option>)}</select></label>
          <label className="block text-xs font-bold text-black/55">Election date<input type="date" value={electionDate} onChange={(event) => setElectionDate(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          <label className="block text-xs font-bold text-black/55">Meeting / resolution reference<input value={resolutionReference} onChange={(event) => setResolutionReference(event.target.value)} placeholder="IEC minutes reference" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          <label className="block text-xs font-bold text-black/55">Commissioners present (1–7)<input type="number" min="1" max="7" step="1" value={votersPresent} onChange={(event) => setVotersPresent(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          <label className="block text-xs font-bold text-black/55">Votes for<input type="number" min="0" max="7" step="1" value={votesFor} onChange={(event) => setVotesFor(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          <label className="block text-xs font-bold text-black/55">Votes against<input type="number" min="0" max="7" step="1" value={votesAgainst} onChange={(event) => setVotesAgainst(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
          <label className="block text-xs font-bold text-black/55">Abstentions<input type="number" min="0" max="7" step="1" value={abstentions} onChange={(event) => setAbstentions(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
        </div>
        <p className="mt-4 text-xs leading-5 text-black/45">Votes for, against and abstentions must add up to Commissioners present. The platform does not decide the required quorum, election method or winning threshold; those remain governed by the Constitution and valid IEC rules.</p>
        <button type="button" disabled={saving || !commissionerId || !electionDate || !resolutionReference.trim() || !validCounts} onClick={submit} className="mt-5 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Recording…" : "Record collective decision"}</button>
      </section>}
      {availableOffices.length === 0 && <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">All three internal IEC offices have recorded election evidence.</p>}
    </>}
    {message && <p role="status" className="rounded-2xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{message}</p>}
  </div>;
}
