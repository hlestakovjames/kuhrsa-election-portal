"use client";

import { useEffect, useState } from "react";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";
import { formatInstitutionalDate } from "@/lib/institutional-time";

type RollSummary = {
  id: string; cutoffAt: string; eligibleCount: number; ineligibleCount: number;
  approvalReference: string; snapshotHash: string;
};

export default function IECVotingControlWorkspace() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [roll, setRoll] = useState<RollSummary | null>(null);
  const [method, setMethod] = useState<"PHYSICAL" | "ELECTRONIC">("PHYSICAL");
  const [iecReference, setIecReference] = useState("");
  const [universityReference, setUniversityReference] = useState("");
  const [universityApprovedAt, setUniversityApprovedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const cycle = cycles.find((item) => item.id === cycleId) ?? null;

  async function refresh(id = cycleId) {
    const items = await electionsApi.listCycles();
    setCycles(items);
    const chosen = items.find((item) => item.id === id) ?? items.find((item) => item.commission?.status === "ACTIVE") ?? null;
    if (chosen) {
      setCycleId(chosen.id);
      const snapshot = await electionsApi.getVoterRollSummary(chosen.id);
      setRoll(snapshot ? {
        id: snapshot.id, cutoffAt: snapshot.cutoffAt, eligibleCount: snapshot.eligibleCount,
        ineligibleCount: snapshot.ineligibleCount, approvalReference: snapshot.approvalReference,
        snapshotHash: snapshot.snapshotHash,
      } : null);
      setMethod(chosen.ballotMethod === "ELECTRONIC" ? "ELECTRONIC" : "PHYSICAL");
      setIecReference(chosen.ballotMethodIecResolutionReference ?? "");
      setUniversityReference(chosen.ballotMethodUniversityApprovalReference ?? "");
    } else {
      setCycleId("");
      setRoll(null);
    }
  }

  useEffect(() => {
    let active = true;
    electionsApi.listCycles().then(async (items) => {
      if (!active) return;
      setCycles(items);
      const chosen = items.find((item) => item.commission?.status === "ACTIVE");
      if (chosen) {
        setCycleId(chosen.id);
        const snapshot = await electionsApi.getVoterRollSummary(chosen.id);
        if (active) setRoll(snapshot ? {
          id: snapshot.id, cutoffAt: snapshot.cutoffAt, eligibleCount: snapshot.eligibleCount,
          ineligibleCount: snapshot.ineligibleCount, approvalReference: snapshot.approvalReference,
          snapshotHash: snapshot.snapshotHash,
        } : null);
        if (active) {
          setMethod(chosen.ballotMethod === "ELECTRONIC" ? "ELECTRONIC" : "PHYSICAL");
          setIecReference(chosen.ballotMethodIecResolutionReference ?? "");
          setUniversityReference(chosen.ballotMethodUniversityApprovalReference ?? "");
        }
      }
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load election controls."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!cycleId) return;
    electionsApi.getVoterRollSummary(cycleId).then((snapshot) => {
      if (active) setRoll(snapshot ? {
        id: snapshot.id, cutoffAt: snapshot.cutoffAt, eligibleCount: snapshot.eligibleCount,
        ineligibleCount: snapshot.ineligibleCount, approvalReference: snapshot.approvalReference,
        snapshotHash: snapshot.snapshotHash,
      } : null);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : "Unable to load voter-roll summary.");
    });
    return () => { active = false; };
  }, [cycleId]);

  async function act(action: "configure" | "campaign" | "open" | "close") {
    if (!cycleId) return;
    setSaving(true); setError(""); setNotice("");
    try {
      if (action === "configure") {
        await electionsApi.configureBallotMethod(cycleId, {
          method, iecResolutionReference: iecReference.trim(),
          universityApprovalReference: universityReference.trim(),
          universityApprovedAt,
        });
        setNotice(`${method} ballot method approval recorded. Electronic ballot casting remains disabled until its anonymous voting engine is implemented and reviewed.`);
      } else if (action === "campaign") {
        await electionsApi.startCampaign(cycleId);
        setNotice("Campaign stage started.");
      } else if (action === "open") {
        await electionsApi.openVoting(cycleId);
        setNotice("The approved physical voting period is now marked open. This portal does not cast or store votes.");
      } else {
        await electionsApi.closeVoting(cycleId);
        setNotice("Voting period closed. The cycle is awaiting tally evidence.");
      }
      await refresh(cycleId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The election stage action could not be completed.");
    } finally { setSaving(false); }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#CE26A4]">Independent Electoral Commission</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0B2633]">Campaign and voting control</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-black/50">Record the approved ballot method and advance the election only within its University-approved timetable. All actions are revalidated and audited by the backend.</p>
        {loading ? <p className="mt-5 text-sm text-black/50">Loading election cycles…</p> : cycles.filter((item) => item.commission?.status === "ACTIVE").length === 0 ? <p className="mt-5 rounded-xl bg-[#F8FBFC] p-4 text-sm text-black/55">No active IEC cycle is available to this account.</p> : (
          <label className="mt-5 block max-w-xl"><span className="text-xs font-bold text-black/55">Election cycle</span><select value={cycleId} onChange={(event) => { const selected = cycles.find((item) => item.id === event.target.value); setCycleId(event.target.value); setRoll(null); setMethod(selected?.ballotMethod === "ELECTRONIC" ? "ELECTRONIC" : "PHYSICAL"); setIecReference(selected?.ballotMethodIecResolutionReference ?? ""); setUniversityReference(selected?.ballotMethodUniversityApprovalReference ?? ""); }} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">{cycles.filter((item) => item.commission?.status === "ACTIVE").map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        )}
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

      {cycle && (
        <>
          <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-black/40">Current election stage</p><h2 className="mt-1 text-2xl font-black text-[#0B2633]">{cycle.title}</h2></div><span className="rounded-full bg-[#168DB8]/10 px-3 py-1.5 text-xs font-black uppercase text-[#168DB8]">{cycle.status.replace(/_/g, " ")}</span></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase text-black/40">Campaign</p><p className="mt-2 text-xs font-semibold text-[#0B2633]">{cycle.campaignStartsAt ? formatInstitutionalDate(cycle.campaignStartsAt) : "Not configured"} – {cycle.campaignEndsAt ? formatInstitutionalDate(cycle.campaignEndsAt) : "Not configured"}</p></div>
              <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase text-black/40">Voting</p><p className="mt-2 text-xs font-semibold text-[#0B2633]">{cycle.votingStartsAt ? formatInstitutionalDate(cycle.votingStartsAt) : "Not configured"} – {cycle.votingEndsAt ? formatInstitutionalDate(cycle.votingEndsAt) : "Not configured"}</p></div>
              <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase text-black/40">Ballot method</p><p className="mt-2 text-sm font-black text-[#0B2633]">{(cycle.ballotMethod ?? "NOT_CONFIGURED").replace(/_/g, " ")}</p></div>
              <div className="rounded-2xl bg-[#F8FBFC] p-4"><p className="text-[10px] font-black uppercase text-black/40">Voter roll</p><p className="mt-2 text-sm font-black text-[#0B2633]">{roll ? `${roll.eligibleCount.toLocaleString()} eligible` : "Not frozen"}</p></div>
            </div>
          </section>

          {cycle.status === "NOMINATIONS_OPEN" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
              <h2 className="text-lg font-black text-[#0B2633]">Record approved ballot method</h2>
              {!roll ? <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Freeze the approved voter roll first. This step is available in Elections → Voter Register.</p> : (
                <>
                  <p className="mt-2 text-sm leading-6 text-black/50">Both IEC resolution and University approval evidence are required. The system does not choose a method on the IEC's behalf.</p>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <label className="block"><span className="text-xs font-bold text-black/55">Approved ballot method</span><select value={method} onChange={(event) => setMethod(event.target.value as "PHYSICAL" | "ELECTRONIC")} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm"><option value="PHYSICAL">Physical secret ballot</option><option value="ELECTRONIC">Electronic secret ballot (engine not yet enabled)</option></select></label>
                    <label className="block"><span className="text-xs font-bold text-black/55">University approval date</span><input type="date" value={universityApprovedAt} onChange={(event) => setUniversityApprovedAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
                    <label className="block"><span className="text-xs font-bold text-black/55">IEC resolution reference</span><input value={iecReference} onChange={(event) => setIecReference(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
                    <label className="block"><span className="text-xs font-bold text-black/55">University approval reference</span><input value={universityReference} onChange={(event) => setUniversityReference(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm" /></label>
                  </div>
                  <button type="button" disabled={saving || !universityApprovedAt || !iecReference.trim() || !universityReference.trim()} onClick={() => act("configure")} className="mt-5 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Saving…" : "Record ballot-method approval"}</button>
                </>
              )}
            </section>
          )}

          {cycle.status === "NOMINATIONS_OPEN" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
              <h2 className="text-lg font-black text-[#0B2633]">Start campaign</h2>
              <p className="mt-2 text-sm leading-6 text-black/50">The backend checks the campaign window, approved voter roll, ballot-method evidence and completion of candidate vetting before moving the cycle into CAMPAIGN.</p>
              <button type="button" disabled={saving || !roll || cycle.ballotMethod === "NOT_CONFIGURED"} onClick={() => act("campaign")} className="mt-4 rounded-xl border border-black/10 px-5 py-3 text-sm font-bold text-[#0B2633] disabled:opacity-40">Start campaign stage</button>
            </section>
          )}

          {cycle.status === "CAMPAIGN" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
              <h2 className="text-lg font-black text-[#0B2633]">Open voting period</h2>
              {cycle.ballotMethod === "ELECTRONIC" ? <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Electronic voting is not enabled. The anonymous ballot, separation of voter identity from vote choice and exactly-once vote controls must be implemented and independently reviewed first.</p> : <p className="mt-2 text-sm leading-6 text-black/50">For a PHYSICAL method, this marks the approved voting period as open for the externally administered secret-ballot process. No votes are cast or stored in this portal.</p>}
              <button type="button" disabled={saving || cycle.ballotMethod !== "PHYSICAL" || !roll} onClick={() => act("open")} className="mt-4 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Open physical voting period</button>
            </section>
          )}

          {cycle.status === "VOTING" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
              <h2 className="text-lg font-black text-[#0B2633]">Close voting period</h2>
              <p className="mt-2 text-sm leading-6 text-black/50">Closing is accepted only after the approved voting end time. The cycle then moves to TALLY_PENDING for the IEC's documented tally process.</p>
              <button type="button" disabled={saving} onClick={() => act("close")} className="mt-4 rounded-xl border border-black/10 px-5 py-3 text-sm font-bold text-[#0B2633] disabled:opacity-40">Close voting period</button>
            </section>
          )}
        </>
      )}
    </div>
  );
}
