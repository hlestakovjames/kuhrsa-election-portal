"use client";

import { useEffect, useState } from "react";
import { electionsApi } from "@/lib/elections-api";

export default function IECSetupPreview() {
  const [cycle, setCycle] = useState("2026/27");
  const [invitationReference, setInvitationReference] = useState("");
  const [invitationDate, setInvitationDate] = useState("");
  const [commissioners, setCommissioners] = useState(Array.from({ length: 7 }, () => ""));
  const [commissionerMemberNumbers, setCommissionerMemberNumbers] = useState(Array.from({ length: 7 }, () => ""));
  const [nominationsOpenAt, setNominationsOpenAt] = useState("");
  const [nominationsCloseAt, setNominationsCloseAt] = useState("");
  const [campaignStartsAt, setCampaignStartsAt] = useState("");
  const [campaignEndsAt, setCampaignEndsAt] = useState("");
  const [votingStartsAt, setVotingStartsAt] = useState("");
  const [votingEndsAt, setVotingEndsAt] = useState("");
  const [universityApprovalReference, setUniversityApprovalReference] = useState("");
  const [universityApprovalAt, setUniversityApprovalAt] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cycleId, setCycleId] = useState<string | null>(null);
  const [commissionId, setCommissionId] = useState<string | null>(null);
  const [commissionStatus, setCommissionStatus] = useState<string | null>(null);
  const [commissionerRecords, setCommissionerRecords] = useState<Array<{ id: string; fullName: string; memberId?: string | null; office?: string | null }>>([]);
  const [apiMessage, setApiMessage] = useState("");
  const [apiError, setApiError] = useState("");
  const filledCount = commissioners.filter((name) => name.trim().length > 0).length;
  const canPreview = Boolean(cycle.trim() && invitationReference.trim() && invitationDate && filledCount === 7);
  const canSave = Boolean(cycle.trim() && invitationReference.trim() && invitationDate && filledCount === 7 && !saving && (!commissionStatus || commissionStatus === "SETUP"));

  useEffect(() => {
    let active = true;
    electionsApi.listCycles().then((items) => {
      const code = `KUHRSA-${cycle.trim().replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toUpperCase()}`;
      const existing = items.find((item) => item.code === code);
      if (active && existing) {
        setCycleId(existing.id);
        if (existing.commission) {
          setCommissionId(existing.commission.id);
          setCommissionStatus(existing.commission.status);
          setCommissionerRecords(existing.commission.commissioners);
          setInvitationReference(existing.commission.invitationReference ?? "");
          setInvitationDate(existing.commission.invitationDate?.slice(0, 10) ?? "");
          setCommissioners(Array.from({ length: 7 }, (_, index) => existing.commission?.commissioners[index]?.fullName ?? ""));
          setCommissionerMemberNumbers(Array.from({ length: 7 }, (_, index) => existing.commission?.commissioners[index]?.member?.memberNumber ?? ""));
        }
      }
    }).catch(() => { /* setup access may be limited for member-only users */ });
    return () => { active = false; };
  }, []);

  async function openNominations() {
    if (!cycleId || !nominationsOpenAt || !nominationsCloseAt || !campaignStartsAt || !campaignEndsAt || !votingStartsAt || !votingEndsAt || !universityApprovalReference.trim() || !universityApprovalAt) return;
    setSaving(true); setApiError(""); setApiMessage("");
    try {
      const updated = await electionsApi.openNominations(cycleId, {
        nominationsOpenAt, nominationsCloseAt, campaignStartsAt, campaignEndsAt, votingStartsAt, votingEndsAt,
        universityApprovalReference: universityApprovalReference.trim(),
        universityApprovalAt,
      });
      setApiMessage(`Nominations opened in the system. Current cycle status: ${updated.status}. Member applications are accepted only within the configured time window.`);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Unable to open nominations.");
    } finally { setSaving(false); }
  }


  async function saveSetup() {
    if (!canSave) return;
    setSaving(true); setApiError(""); setApiMessage("");
    try {
      let activeCycleId = cycleId;
      if (!activeCycleId) {
        const code = `KUHRSA-${cycle.trim().replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toUpperCase()}`;
        const created = await electionsApi.createCycle({ code, title: `KUHRSA Executive Election ${cycle.trim()}` });
        activeCycleId = created.id; setCycleId(created.id);
      }
      let activeCommissionId = commissionId;
      if (!activeCommissionId) {
        const created = await electionsApi.createCommission(activeCycleId, { invitationReference: invitationReference.trim(), invitationDate });
        activeCommissionId = created.id; setCommissionId(created.id);
      }
      const savedCommission = await electionsApi.replaceCommissioners(activeCommissionId, commissioners.map((fullName, index) => ({ fullName: fullName.trim(), memberNumber: commissionerMemberNumbers[index].trim() || undefined })));
      setCommissionerRecords(savedCommission.commissioners);
      const submitted = await electionsApi.submitForGaApproval(activeCommissionId);
      setCommissionStatus(submitted.status);
      setCommissionerRecords(submitted.commissioners);
      setApiMessage(`IEC setup saved. Status: ${submitted.status}. It is awaiting separate General Assembly approval.`);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Unable to save IEC setup.");
    } finally { setSaving(false); }
  }

  return (
    <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div><p className="text-xs font-black uppercase tracking-[0.15em] text-[#CE26A4]">IEC technical setup interface</p><h2 className="mt-2 text-xl font-black text-[#0B2633]">IEC technical setup</h2><p className="mt-2 text-sm leading-6 text-black/50">The intended setup workflow allows Super Administrators and authorised Administrators to prepare the technical IEC workspace and submit seven proposed Commissioners for General Assembly consideration. The System Owner is a distinct protected platform authority, not an ordinary Administrator or Super Administrator, and retains the owner-level exception enforced by the backend. Setup does not constitute the IEC or appoint Commissioners; operational IEC decisions remain reserved for duly approved Commissioners.</p></div>
        <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-black uppercase text-amber-700">Backend integration pending</span>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <label className="block"><span className="text-xs font-bold text-black/55">Electoral cycle</span><input value={cycle} onChange={(event) => { setCycle(event.target.value); setPreview(false); }} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[#168DB8]" /></label>
        <div className="rounded-xl bg-[#F8FBFC] p-4"><p className="text-xs font-bold text-black/50">Commissioner nominations</p><p className="mt-1 text-2xl font-black text-[#0B2633]">{filledCount} / 7</p><p className="text-xs text-black/45">Exactly seven proposed nominees are required for the preview.</p></div>
      </div>

      <div className="mt-6 rounded-2xl bg-[#F8FBFC] p-5">
        <h3 className="text-sm font-black text-[#0B2633]">Executive Board invitation record</h3>
        <p className="mt-1 text-xs leading-5 text-black/45">The Executive Board initiates the invitation/application process. Creating this workspace does not make its creator the inviting authority.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block"><span className="text-xs font-bold text-black/55">Invitation / notice reference</span><input value={invitationReference} onChange={(event) => { setInvitationReference(event.target.value); setPreview(false); }} placeholder="Executive Board notice reference" className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[#168DB8]" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Invitation date</span><input type="date" value={invitationDate} onChange={(event) => { setInvitationDate(event.target.value); setPreview(false); }} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[#168DB8]" /></label>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {commissioners.map((name, index) => <div key={index} className="rounded-xl border border-black/10 bg-white p-3"><label className="block"><span className="text-xs font-bold text-black/55">Proposed Commissioner {index + 1} · Full name</span><input value={name} onChange={(event) => { setCommissioners((current) => current.map((value, i) => i === index ? event.target.value : value)); setPreview(false); }} placeholder="Full name" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[#168DB8]" /></label><label className="mt-3 block"><span className="text-xs font-bold text-black/55">Optional KUHRSA member number</span><input value={commissionerMemberNumbers[index]} onChange={(event) => setCommissionerMemberNumbers((current) => current.map((value, i) => i === index ? event.target.value : value))} placeholder="Link member account if applicable" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[#168DB8]" /></label></div>)}
      </div>

      <section className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h3 className="text-sm font-black text-[#0B2633]">Commissioners' internal leadership</h3>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          The Constitution requires the seven approved Commissioners to elect their own Chairperson, Vice Chairperson and Secretary. The member Commissioner workspace now records each collective election result with the meeting date, resolution reference, attendance and vote breakdown. The platform preserves this as submitted evidence; it does not independently verify the underlying meeting or invent a quorum, voting method or winning threshold. Only approved Commissioners can submit these records.
        </p>
      </section>

      <button type="button" disabled={!canPreview} onClick={() => setPreview(true)} className="mt-6 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B] disabled:cursor-not-allowed disabled:opacity-40">Preview setup record</button>
      <button type="button" disabled={!canSave} onClick={saveSetup} className="ml-3 mt-6 rounded-xl bg-[#168DB8] px-5 py-3 text-sm font-bold text-white hover:bg-[#11799D] disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Saving IEC setup..." : commissionId ? "IEC setup saved" : "Save setup and submit to GA"}</button>
      {apiError && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{apiError}</p>}
      {apiMessage && <div className="mt-4 rounded-xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-4 text-sm text-[#0B2633]">{apiMessage}<p className="mt-1 text-xs text-black/50">Commission ID: {commissionId}</p></div>}
      {commissionId && <p className="mt-3 text-xs text-black/45">Current IEC status: {commissionStatus ?? "Unknown"}. GA approval is a separate constitutional decision. The setup creator cannot approve their own submission. Ordinary Administrator and Super Administrator roles cannot use platform access as GA authority; the distinct System Owner exception remains protected and is subject to the backend's creator-separation check.</p>}
      {commissionId && commissionStatus === "ACTIVE" && <div className="mt-7 rounded-2xl border border-[#168DB8]/20 bg-[#F8FBFC] p-5">
        <h3 className="text-sm font-black text-[#0B2633]">Open nominations</h3>
        <p className="mt-1 text-xs leading-5 text-black/45">This action is restricted to an approved Commissioner and requires University approval plus a complete ordered timetable: nominations, campaign and voting windows.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block"><span className="text-xs font-bold text-black/55">Nominations open</span><input type="datetime-local" value={nominationsOpenAt} onChange={(event) => setNominationsOpenAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Nominations close</span><input type="datetime-local" value={nominationsCloseAt} onChange={(event) => setNominationsCloseAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Campaign starts</span><input type="datetime-local" value={campaignStartsAt} onChange={(event) => setCampaignStartsAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Campaign ends</span><input type="datetime-local" value={campaignEndsAt} onChange={(event) => setCampaignEndsAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Voting starts</span><input type="datetime-local" value={votingStartsAt} onChange={(event) => setVotingStartsAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">Voting ends</span><input type="datetime-local" value={votingEndsAt} onChange={(event) => setVotingEndsAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">University approval reference</span><input value={universityApprovalReference} onChange={(event) => setUniversityApprovalReference(event.target.value)} placeholder="University approval / letter reference" className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
          <label className="block"><span className="text-xs font-bold text-black/55">University approval date</span><input type="date" value={universityApprovalAt} onChange={(event) => setUniversityApprovalAt(event.target.value)} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm" /></label>
        </div>
        <button type="button" disabled={saving || !nominationsOpenAt || !nominationsCloseAt || !campaignStartsAt || !campaignEndsAt || !votingStartsAt || !votingEndsAt || !universityApprovalReference.trim() || !universityApprovalAt} onClick={openNominations} className="mt-4 rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Opening nominations…" : "Open nominations"}</button>
      </div>}
      {preview && <div className="mt-5 rounded-2xl border border-[#168DB8]/20 bg-[#168DB8]/5 p-5"><p className="text-xs font-black uppercase tracking-wider text-[#168DB8]">Local preview · official status is shown above</p><p className="mt-2 text-sm font-black text-[#0B2633]">Cycle {cycle} · Seven proposed Commissioners</p><p className="mt-1 text-xs text-black/55">Executive Board invitation: {invitationReference} · {invitationDate}</p><ol className="mt-3 grid gap-2 sm:grid-cols-2">{commissioners.map((name,index)=><li key={index} className="text-sm text-black/65">{index+1}. {name}</li>)}</ol><p className="mt-3 text-xs text-black/55">Internal leadership: {["CHAIRPERSON", "VICE_CHAIRPERSON", "SECRETARY"].map((office) => commissionerRecords.find((item) => item.office === office)?.fullName ?? "Not yet elected").join(" · ")}</p><p className="mt-3 text-xs font-bold text-amber-700">This local preview is illustrative. Use the saved status and Commissioner actions above for official workflow records.</p></div>}
    </section>
  );
}
