"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { electionsApi, type ElectionCycle, type ElectionPublication } from "@/lib/elections-api";

type PublicationDraft = {
  headline: string;
  summary: string;
  details: string;
  timetable: string;
  nominationGuidance: string;
  candidateInformation: string;
  helpContact: string;
  visibleFrom: string;
};

const emptyDraft: PublicationDraft = {
  headline: "", summary: "", details: "", timetable: "",
  nominationGuidance: "", candidateInformation: "", helpContact: "", visibleFrom: "",
};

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
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium", timeZone: "Africa/Nairobi",
  }).format(date);
}

function Field({
  label, value, onChange, multiline = false, placeholder, disabled = false, type = "text",
}: {
  label: string; value: string; onChange: (value: string) => void;
  multiline?: boolean; placeholder?: string; disabled?: boolean; type?: string;
}) {
  const classes = "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] outline-none transition focus:border-[#168DB8] focus:ring-2 focus:ring-[#168DB8]/10 disabled:bg-black/[0.04] disabled:text-black/45";
  return (
    <label className="block text-sm font-bold text-[#0B2633]">
      {label}
      {multiline ? (
        <textarea rows={4} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={classes + " resize-y"} />
      ) : (
        <input type={type} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={classes} />
      )}
    </label>
  );
}

export default function ElectionPublicationWorkspace() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [cycleId, setCycleId] = useState("");
  const [publication, setPublication] = useState<ElectionPublication | null>(null);
  const [draft, setDraft] = useState<PublicationDraft>(emptyDraft);
  const [approvalReference, setApprovalReference] = useState("");
  const [approvalDate, setApprovalDate] = useState("");
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [loadingCycles, setLoadingCycles] = useState(true);
  const [loadingPublication, setLoadingPublication] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listCycles()
      .then((items) => {
        if (!active) return;
        setCycles(items);
        if (items.length > 0) setCycleId(items[0].id);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Election cycles could not be loaded."))
      .finally(() => { if (active) setLoadingCycles(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!cycleId) {
      setPublication(null);
      setDraft(emptyDraft);
      return;
    }
    let active = true;
    setLoadingPublication(true);
    setPublication(null);
    setDraft(emptyDraft);
    setDirty(false);
    setApprovalReference("");
    setApprovalDate("");
    setError("");
    setSuccess("");
    electionsApi.getCyclePublication(cycleId)
      .then((record) => {
        if (!active) return;
        setPublication(record);
        setDirty(false);
        if (record) {
          setDraft({
            headline: record.headline,
            summary: record.summary,
            details: record.details,
            timetable: record.timetable,
            nominationGuidance: record.nominationGuidance,
            candidateInformation: record.candidateInformation,
            helpContact: record.helpContact,
            visibleFrom: dateInput(record.visibleFrom),
          });
          setApprovalReference(record.publicationApprovalReference ?? "");
          setApprovalDate(dateInput(record.publicationApprovedAt));
        } else {
          setDraft(emptyDraft);
          setApprovalReference("");
          setApprovalDate("");
        }
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Publication record could not be loaded.");
      })
      .finally(() => { if (active) setLoadingPublication(false); });
    return () => { active = false; };
  }, [cycleId]);

  const cycle = useMemo(() => cycles.find((item) => item.id === cycleId) ?? null, [cycles, cycleId]);
  const editable = !publication || publication.status === "DRAFT";
  const requiredComplete = Boolean(
    draft.headline.trim() && draft.summary.trim() && draft.details.trim()
    && draft.timetable.trim() && draft.nominationGuidance.trim()
    && draft.candidateInformation.trim() && draft.helpContact.trim() && draft.visibleFrom,
  );
  const update = (key: keyof PublicationDraft, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setSuccess("");
  };
  const payload = () => ({
    headline: draft.headline.trim(),
    summary: draft.summary.trim(),
    details: draft.details.trim(),
    timetable: draft.timetable.trim(),
    nominationGuidance: draft.nominationGuidance.trim(),
    candidateInformation: draft.candidateInformation.trim(),
    helpContact: draft.helpContact.trim(),
    visibleFrom: draft.visibleFrom,
  });

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!cycleId || !requiredComplete || saving || !editable) return;
    setSaving(true);
    try {
      const saved = publication
        ? await electionsApi.updateCyclePublication(publication.id, payload())
        : await electionsApi.createCyclePublication(cycleId, payload());
      setPublication(saved);
      setDirty(false);
      setSuccess("The election notice has been saved as a draft. It is not visible to members.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The election notice could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function publish() {
    setError("");
    setSuccess("");
    if (!publication || publication.status !== "DRAFT" || dirty || !approvalReference.trim() || !approvalDate || publishing) return;
    setPublishing(true);
    try {
      const saved = await electionsApi.publishCyclePublication(publication.id, {
        publicationApprovalReference: approvalReference.trim(),
        publicationApprovedAt: approvalDate,
      });
      setPublication(saved);
      setSuccess("The notice has been formally published. It will appear to members on its visibility date.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The notice could not be published.");
    } finally {
      setPublishing(false);
    }
  }

  async function withdraw() {
    setError("");
    setSuccess("");
    if (!publication || publication.status !== "PUBLISHED" || !withdrawalReason.trim() || withdrawing) return;
    setWithdrawing(true);
    try {
      const saved = await electionsApi.withdrawCyclePublication(publication.id, withdrawalReason.trim());
      setPublication(saved);
      setSuccess("The notice has been withdrawn from the member publication feed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The notice could not be withdrawn.");
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Administration</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Election information publication</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/65">
          Prepare and publish an official member-facing notice for an existing election cycle. Publication is a separate communications action: it does not authorise the election, open nominations, establish the IEC or activate voting.
        </p>
        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white/80">
          {publication ? "Publication record · " + publication.status.replaceAll("_", " ") : "Draft workspace · connected to Elections service"}
        </span>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-[#0B2633]">Select election cycle</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">A publication record belongs to one election cycle. Only one notice record is currently supported per cycle.</p>
        <select value={cycleId} disabled={loadingCycles || cycles.length === 0} onChange={(event) => setCycleId(event.target.value)} className="mt-4 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] md:max-w-xl">
          <option value="">Select an election cycle</option>
          {cycles.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.title} ({item.status.replaceAll("_", " ")})</option>)}
        </select>
        {loadingCycles && <p className="mt-3 text-xs text-black/45">Loading election cycles…</p>}
        {!loadingCycles && cycles.length === 0 && <p className="mt-3 text-sm text-black/55">Create an election cycle before preparing its publication.</p>}
      </section>

      {cycle && (
        <>
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-[#0B2633]">Authoritative election timetable</h2>
            <p className="mt-2 text-sm leading-6 text-black/50">These dates are read directly from the saved election-cycle record. The publication does not modify them.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ["Nominations open", cycle.nominationsOpenAt],
                ["Nominations close", cycle.nominationsCloseAt],
                ["Campaign starts", cycle.campaignStartsAt],
                ["Campaign ends", cycle.campaignEndsAt],
                ["Voting opens", cycle.votingStartsAt],
                ["Voting closes", cycle.votingEndsAt],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#F8FBFC] p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-black/35">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B2633]">{formatDate(value)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <p className="rounded-xl border border-black/[0.06] p-4 text-xs leading-5 text-black/55">Organisational decision reference: {cycle.organisationalApprovalReference || "Not recorded"}</p>
              <p className="rounded-xl border border-black/[0.06] p-4 text-xs leading-5 text-black/55">University timetable approval: {cycle.universityApprovalReference || "Not recorded"}</p>
            </div>
          </section>

          {loadingPublication ? (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5 text-sm text-black/55">Loading publication record…</div>
          ) : (
            <form onSubmit={saveDraft} className="space-y-6">
              <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
                <h2 className="text-xl font-black text-[#0B2633]">Member-facing notice</h2>
                <p className="mt-2 text-sm leading-6 text-black/50">Use approved, verified information only. The timetable above is drawn from the election-cycle record; use the additional timetable notes field for clarifications, not replacement dates.</p>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <Field label="Notice headline" value={draft.headline} onChange={(value) => update("headline", value)} placeholder="Official KUHRSA election notice" disabled={!editable} />
                  <Field label="Member visibility date" value={draft.visibleFrom} onChange={(value) => update("visibleFrom", value)} type="date" disabled={!editable} />
                  <div className="md:col-span-2"><Field label="Short summary" value={draft.summary} onChange={(value) => update("summary", value)} multiline placeholder="A concise summary for the member portal" disabled={!editable} /></div>
                  <div className="md:col-span-2"><Field label="Full election notice and member instructions" value={draft.details} onChange={(value) => update("details", value)} multiline placeholder="Enter the approved notice text and member instructions" disabled={!editable} /></div>
                  <div className="md:col-span-2"><Field label="Additional timetable notes" value={draft.timetable} onChange={(value) => update("timetable", value)} multiline placeholder="Additional approved notes, venue details or clarifications" disabled={!editable} /></div>
                  <Field label="Nomination/application guidance" value={draft.nominationGuidance} onChange={(value) => update("nominationGuidance", value)} multiline placeholder="Eligibility, application process and official references" disabled={!editable} />
                  <Field label="Candidate information" value={draft.candidateInformation} onChange={(value) => update("candidateInformation", value)} multiline placeholder="How verified candidate information will be made available" disabled={!editable} />
                  <div className="md:col-span-2"><Field label="Official help/contact details" value={draft.helpContact} onChange={(value) => update("helpContact", value)} multiline placeholder="Approved contact channel for election enquiries" disabled={!editable} /></div>
                </div>
                {editable && (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={!requiredComplete || saving || loadingPublication} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B] disabled:cursor-not-allowed disabled:opacity-40">
                      {saving ? "Saving notice…" : publication ? "Save draft changes" : "Create publication draft"}
                    </button>
                    <span className="text-xs text-black/40">Saving does not publish or notify members.</span>
                  </div>
                )}
              </section>

              {publication?.status === "DRAFT" && (
                <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
                  <h2 className="text-xl font-black text-[#0B2633]">Publication approval and release</h2>
                  <p className="mt-2 text-sm leading-6 text-black/50">The publishing officer must record the approval reference and date before releasing the notice. This is approval to publish the notice, not a substitute for the competent authority's election authorisation.</p>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <Field label="Notice publication approval reference" value={approvalReference} onChange={setApprovalReference} placeholder="Approved resolution / authority reference" />
                    <Field label="Approval date" value={approvalDate} onChange={setApprovalDate} type="date" />
                  </div>
                  <button type="button" onClick={publish} disabled={!approvalReference.trim() || !approvalDate || dirty || publishing} className="mt-5 rounded-xl bg-[#168DB8] px-5 py-3 text-sm font-bold text-white hover:bg-[#11799D] disabled:cursor-not-allowed disabled:opacity-40">
                    {publishing ? "Publishing notice…" : "Publish official notice"}
                  </button>
                  <p className="mt-3 text-xs leading-5 text-black/45">If the visibility date is in the future, the notice is scheduled and will only appear in the member feed on that date.</p>
                  {dirty && <p className="mt-2 text-xs font-semibold text-amber-800">You have unsaved changes. Save the draft before publishing.</p>}
                </section>
              )}

              {publication?.status === "PUBLISHED" && (
                <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
                  <h2 className="text-xl font-black text-emerald-950">Notice published</h2>
                  <p className="mt-2 text-sm leading-6 text-emerald-900/75">Published by the authorised portal action on {formatDate(publication.publishedAt)}. Member visibility begins {formatDate(publication.visibleFrom)}.</p>
                  <p className="mt-2 text-xs text-emerald-900/65">Approval reference: {publication.publicationApprovalReference || "Not recorded"}</p>
                  <div className="mt-5 max-w-2xl">
                    <Field label="Reason for withdrawal (if required)" value={withdrawalReason} onChange={setWithdrawalReason} multiline placeholder="Record why this published notice must be withdrawn." />
                    <button type="button" onClick={withdraw} disabled={!withdrawalReason.trim() || withdrawing} className="mt-3 rounded-xl border border-red-300 bg-white px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40">
                      {withdrawing ? "Withdrawing notice…" : "Withdraw published notice"}
                    </button>
                  </div>
                </section>
              )}

              {publication?.status === "WITHDRAWN" && (
                <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
                  <h2 className="text-lg font-black text-amber-950">Notice withdrawn</h2>
                  <p className="mt-2 text-sm leading-6 text-amber-900">Withdrawn on {formatDate(publication.withdrawnAt)}. Reason: {publication.withdrawalReason || "Not recorded"}</p>
                </section>
              )}
            </form>
          )}
        </>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p>}
      <div><Link href="/administration/elections" className="inline-flex rounded-xl border border-[#168DB8]/25 px-4 py-3 text-sm font-bold text-[#168DB8] hover:bg-[#168DB8]/5">Back to election dashboard</Link></div>
    </div>
  );
}
