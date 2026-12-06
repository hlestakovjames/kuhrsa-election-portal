"use client";

import { useEffect, useMemo, useState } from "react";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";
import { formatInstitutionalDate } from "@/lib/institutional-time";

type Petition = {
  id: string;
  grounds: string;
  evidenceReference: string;
  status: string;
  createdAt: string;
  decisionText?: string | null;
  decisionResolutionReference?: string | null;
  conflicts?: Array<{ commissionerId: string; declaration: string; reason?: string | null }>;
};

export default function IECTallyPetitionsWorkspace() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [tally, setTally] = useState<any>(null);
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [evidenceReference, setEvidenceReference] = useState("");
  const [iecResolutionReference, setIecResolutionReference] = useState("");
  const [resultsJson, setResultsJson] = useState('[\n  {\n    "positionId": "POSITION_ID",\n    "candidates": [\n      { "applicationId": "APPROVED_APPLICATION_ID", "votes": 0 }\n    ],\n    "validVotes": 0,\n    "invalidVotes": 0\n  }\n]');
  const [decisionText, setDecisionText] = useState("");
  const [decisionReference, setDecisionReference] = useState("");
  const [finalReference, setFinalReference] = useState("");
  const [oathReference, setOathReference] = useState("");
  const [assumptionReference, setAssumptionReference] = useState("");
  const [iecReportReference, setIecReportReference] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = useMemo(() => cycles.find((cycle) => cycle.id === cycleId), [cycles, cycleId]);

  async function refresh(nextCycleId = cycleId) {
    const currentCycles = await electionsApi.listCycles();
    setCycles(currentCycles);
    const activeId = nextCycleId || currentCycles[0]?.id || "";
    if (!activeId) return;
    setCycleId(activeId);
    const [nextTally, nextPetitions] = await Promise.all([
      electionsApi.getTally(activeId).catch(() => null),
      electionsApi.listPetitions(activeId).catch(() => []),
    ]);
    setTally(nextTally);
    setPetitions(nextPetitions);
  }

  useEffect(() => {
    refresh().catch((error) => setNotice(error instanceof Error ? error.message : "Could not load election records."));
  }, []);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setNotice("");
    try {
      await action();
      await refresh(cycleId);
      setNotice(message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The request could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
        <p className="text-xs font-black uppercase tracking-[0.15em] text-[#CE26A4]">IEC-controlled results</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Tally, petitions and final results</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-black/50">
          Record an externally conducted tally with its evidence and Commission resolution. This workspace does not cast ballots or calculate votes from member identities.
        </p>
        <label className="mt-5 block text-xs font-bold text-black/55">Election cycle</label>
        <select value={cycleId} onChange={(event) => refresh(event.target.value).catch((error) => setNotice(error.message))} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-3 py-3 text-sm">
          {cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.title} · {cycle.status}</option>)}
        </select>
        {selected && <p className="mt-3 text-xs text-black/45">Current stage: <strong>{selected.status}</strong></p>}
        {notice && <p role="status" className="mt-4 rounded-xl bg-[#F8FBFC] p-3 text-sm text-[#0B2633]">{notice}</p>}
      </section>

      {selected?.status === "TALLY_PENDING" && !tally && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Declare external tally</h3>
          <label className="mt-4 block text-xs font-bold text-black/55">Tally evidence reference</label>
          <input value={evidenceReference} onChange={(event) => setEvidenceReference(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Minutes, signed tally sheet or secure record reference" />
          <label className="mt-4 block text-xs font-bold text-black/55">IEC resolution reference</label>
          <input value={iecResolutionReference} onChange={(event) => setIecResolutionReference(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Commission resolution reference" />
          <label className="mt-4 block text-xs font-bold text-black/55">Per-position tally JSON</label>
          <textarea value={resultsJson} onChange={(event) => setResultsJson(event.target.value)} rows={12} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-3 font-mono text-xs" />
          <p className="mt-2 text-xs text-black/40">Include every approved candidate for each elective position. Use the approved application IDs and position IDs returned by the candidate review API.</p>
          <button disabled={busy || !evidenceReference.trim() || !iecResolutionReference.trim()} onClick={() => run(() => electionsApi.recordTally(cycleId, { evidenceReference, iecResolutionReference, results: JSON.parse(resultsJson) }), "Tally declared; the 48-hour petition window is now open.")} className="mt-4 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{busy ? "Saving…" : "Declare tally"}</button>
        </section>
      )}

      {tally && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Declared tally</h3>
          <p className="mt-2 text-sm text-black/55">Declared {formatInstitutionalDate(tally.declaredAt)} · Eligible voter count {tally.eligibleVoterCount}</p>
          <p className="mt-1 text-xs text-black/45">Evidence: {tally.evidenceReference} · IEC resolution: {tally.iecResolutionReference}</p>
          <div className="mt-4 space-y-3">
            {(Array.isArray(tally.results) ? tally.results : []).map((result: any) => (
              <div key={result.positionId} className="rounded-2xl bg-[#F8FBFC] p-4">
                <p className="text-xs font-black text-[#0B2633]">Position {result.positionId}</p>
                <div className="mt-2 space-y-1">{result.candidates.map((candidate: any) => <p key={candidate.applicationId} className="text-xs text-black/60">{candidate.applicationId}: <strong>{candidate.votes}</strong> votes</p>)}</div>
                <p className="mt-2 text-[11px] text-black/40">Valid {result.validVotes} · Invalid {result.invalidVotes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
        <h3 className="text-lg font-black text-[#0B2633]">Election petitions</h3>
        <p className="mt-1 text-sm text-black/45">Candidates and voters may file within 48 hours after declaration. Each of the seven Commissioners must record conflict status for each petition before determination.</p>
        {petitions.length === 0 ? <p className="mt-4 text-sm text-black/40">No petitions recorded for this cycle.</p> : (
          <div className="mt-4 space-y-4">
            {petitions.map((petition) => (
              <article key={petition.id} className="rounded-2xl border border-black/[0.06] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-black text-[#0B2633]">Petition {petition.id}</p><span className="rounded-full bg-[#CE26A4]/10 px-3 py-1 text-[10px] font-black uppercase text-[#CE26A4]">{petition.status}</span></div>
                <p className="mt-2 text-sm text-black/60">{petition.grounds}</p>
                <p className="mt-1 text-xs text-black/40">Evidence: {petition.evidenceReference} · Filed {formatInstitutionalDate(petition.createdAt)}</p>
                <p className="mt-2 text-xs text-black/45">Commissioner declarations: {petition.conflicts?.length ?? 0} / 7</p>
                {petition.status !== "DETERMINED" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button disabled={busy} onClick={() => run(() => electionsApi.declarePetitionConflict(petition.id, { declaration: "NO_CONFLICT" }), "Conflict status recorded.")} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold text-[#0B2633] disabled:opacity-40">Declare no conflict</button>
                    <button disabled={busy} onClick={() => { const reason = window.prompt("State the conflict requiring recusal"); if (reason?.trim()) run(() => electionsApi.declarePetitionConflict(petition.id, { declaration: "RECUSED", reason }), "Recusal recorded."); }} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800 disabled:opacity-40">Declare conflict / recuse</button>
                  </div>
                )}
                {petition.status !== "DETERMINED" && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <input value={decisionReference} onChange={(event) => setDecisionReference(event.target.value)} className="rounded-xl border border-black/10 px-3 py-2 text-xs" placeholder="Commission decision resolution reference" />
                    <input value={decisionText} onChange={(event) => setDecisionText(event.target.value)} className="rounded-xl border border-black/10 px-3 py-2 text-xs" placeholder="Decision summary" />
                    <button disabled={busy || !decisionReference.trim() || !decisionText.trim()} onClick={() => run(() => electionsApi.determinePetition(petition.id, { decisionText, resolutionReference: decisionReference }), "Petition determination recorded.")} className="rounded-xl bg-[#0B2633] px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Record determination</button>
                  </div>
                )}
                {petition.decisionText && <p className="mt-3 text-sm text-black/60">Decision: {petition.decisionText}</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      {selected?.status === "PETITIONS" && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Declare final results</h3>
          <p className="mt-1 text-sm text-black/45">Available only after the full 48-hour petition window and determination of every filed petition.</p>
          <input value={finalReference} onChange={(event) => setFinalReference(event.target.value)} className="mt-4 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Final results Commission resolution reference" />
          <button disabled={busy || !finalReference.trim()} onClick={() => run(() => electionsApi.finalizeResults(cycleId, finalReference), "Final results declared.")} className="mt-3 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Finalize results</button>
        </section>
      )}

      {selected?.status === "FINAL_RESULTS" && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Oath of office</h3>
          <input value={oathReference} onChange={(event) => setOathReference(event.target.value)} className="mt-3 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Signed oath record reference" />
          <button disabled={busy || !oathReference.trim()} onClick={() => run(() => electionsApi.recordOathCompletion(cycleId, oathReference), "Oath completion recorded.")} className="mt-3 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Record oath completion</button>
        </section>
      )}

      {selected?.status === "ASSUMED" && selected.commission?.status === "ACTIVE" && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Submit final IEC report</h3>
          <p className="mt-1 text-sm text-black/45">The Commission submits its final report to the General Assembly before closure.</p>
          <input value={iecReportReference} onChange={(event) => setIecReportReference(event.target.value)} className="mt-3 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Final report to General Assembly reference" />
          <button disabled={busy || !iecReportReference.trim() || !selected.commission?.id} onClick={() => run(() => electionsApi.closeCommission(selected.commission!.id, iecReportReference), "Final report recorded; IEC closure is pending.")} className="mt-3 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Submit final report</button>
        </section>
      )}

      {selected?.status === "ASSUMED" && selected.commission?.status === "CLOSURE_PENDING" && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Complete IEC closure</h3>
          <p className="mt-1 text-sm text-black/45">The final report reference is recorded. An approved Commissioner can now complete the closure record.</p>
          <button disabled={busy || !selected.commission?.id} onClick={() => run(() => electionsApi.closeCommission(selected.commission!.id), "IEC closure recorded.")} className="mt-3 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Close Electoral Commission</button>
        </section>
      )}

      {selected?.status === "OATH_PENDING" && (
        <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
          <h3 className="text-lg font-black text-[#0B2633]">Record assumption of office</h3>
          <input value={assumptionReference} onChange={(event) => setAssumptionReference(event.target.value)} className="mt-3 w-full rounded-xl border border-black/10 px-3 py-3 text-sm" placeholder="Assumption / handover record reference" />
          <button disabled={busy || !assumptionReference.trim()} onClick={() => run(() => electionsApi.recordAssumption(cycleId, assumptionReference), "Assumption of office recorded.")} className="mt-3 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Record assumption</button>
        </section>
      )}
    </div>
  );
}
