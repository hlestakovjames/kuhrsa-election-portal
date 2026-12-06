"use client";

import { useState } from "react";

type PublicationDraft = {
  headline: string;
  summary: string;
  details: string;
  timetable: string;
  nominations: string;
  candidateInformation: string;
  helpContact: string;
  visibilityDate: string;
};

const initialDraft: PublicationDraft = {
  headline: "",
  summary: "",
  details: "",
  timetable: "",
  nominations: "",
  candidateInformation: "",
  helpContact: "",
  visibilityDate: "",
};

function Field({ label, value, onChange, multiline = false, placeholder }: {
  label: string; value: string; onChange: (value: string) => void;
  multiline?: boolean; placeholder?: string;
}) {
  const classes = "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] outline-none transition focus:border-[#168DB8] focus:ring-2 focus:ring-[#168DB8]/10";
  return (
    <label className="block text-sm font-bold text-[#0B2633]">
      {label}
      {multiline ? (
        <textarea rows={4} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={classes + " resize-y"} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={classes} />
      )}
    </label>
  );
}

export default function ElectionPublicationWorkspace() {
  const [draft, setDraft] = useState(initialDraft);
  const [preview, setPreview] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const update = (key: keyof PublicationDraft, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setPreview(false);
  };
  const requiredComplete = Boolean(
    draft.headline.trim() && draft.summary.trim() && draft.details.trim()
    && draft.timetable.trim() && draft.visibilityDate
    && draft.candidateInformation.trim() && draft.helpContact.trim()
  );
  const required = [
    ["Member-facing headline", Boolean(draft.headline.trim())],
    ["Short summary", Boolean(draft.summary.trim())],
    ["Full election notice", Boolean(draft.details.trim())],
    ["Official timetable details", Boolean(draft.timetable.trim())],
    ["Proposed visibility date", Boolean(draft.visibilityDate)],
    ["Candidate/application guidance", Boolean(draft.candidateInformation.trim())],
    ["Member help contact", Boolean(draft.helpContact.trim())],
  ] as const;

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Administration</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Election information publication</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/65">
          Prepare the official information members will read in the Election Portal. Publishing election information is a separate lifecycle action from authorising an election or opening voting.
        </p>
        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white/80">Draft workspace · local preview only · not connected to publication API</span>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-[#0B2633]">Member-facing notice</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">Use approved, verified information only. Do not enter unapproved dates, candidate names or election decisions.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Notice headline" value={draft.headline} onChange={(value) => update("headline", value)} placeholder="Official KUHRSA election notice" />
          <Field label="Proposed visibility date" value={draft.visibilityDate} onChange={(value) => update("visibilityDate", value)} placeholder="YYYY-MM-DD" />
          <div className="md:col-span-2"><Field label="Short summary" value={draft.summary} onChange={(value) => update("summary", value)} multiline placeholder="A concise summary for the member portal" /></div>
          <div className="md:col-span-2"><Field label="Full election notice and instructions" value={draft.details} onChange={(value) => update("details", value)} multiline placeholder="Enter the approved notice text and member instructions" /></div>
          <div className="md:col-span-2"><Field label="Official timetable" value={draft.timetable} onChange={(value) => update("timetable", value)} multiline placeholder="Enter the University-approved timetable exactly as authorised" /></div>
          <Field label="Nomination/application guidance" value={draft.nominations} onChange={(value) => update("nominations", value)} multiline placeholder="Eligibility, application process and official reference" />
          <Field label="Candidate information" value={draft.candidateInformation} onChange={(value) => update("candidateInformation", value)} multiline placeholder="How and when verified candidate information will be made available" />
          <div className="md:col-span-2"><Field label="Official help/contact details" value={draft.helpContact} onChange={(value) => update("helpContact", value)} multiline placeholder="Approved contact channel for election enquiries" /></div>
        </div>
        {attempted && !requiredComplete && (
          <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Complete the headline, summary, full notice, official timetable and visibility date before generating a preview.</p>
        )}
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-[#0B2633]">Publication readiness review</h2>
        <p className="mt-2 text-sm text-black/50">These checks are a drafting aid only. They do not verify approvals, grant publication authority or change election status.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {required.map(([label, done]) => (
            <li key={label} className="flex items-center gap-3 rounded-xl bg-[#F8FBFC] p-3 text-sm text-black/65">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${done ? "bg-emerald-50 text-emerald-700" : "bg-black/[0.05] text-black/35"}`}>{done ? "✓" : "·"}</span>
              {label}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => { setAttempted(true); setPreview(requiredComplete); }} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B]">Generate member-view preview</button>
          <button type="button" onClick={() => { setDraft(initialDraft); setPreview(false); setAttempted(false); }} className="rounded-xl border border-black/10 px-5 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#F8FBFC]">Clear draft</button>
        </div>
      </section>

      {preview && (
        <section className="rounded-3xl border border-[#168DB8]/20 bg-[#F8FBFC] p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#168DB8]">Member portal preview · not published</p>
          <h2 className="mt-3 text-2xl font-black text-[#0B2633]">{draft.headline}</h2>
          <p className="mt-3 text-sm leading-6 text-black/65">{draft.summary}</p>
          <div className="mt-5 rounded-2xl bg-white p-5">
            <h3 className="font-black text-[#0B2633]">Official notice</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/65">{draft.details}</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-5"><h3 className="font-black text-[#0B2633]">Timetable</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/65">{draft.timetable}</p></div>
            <div className="rounded-2xl bg-white p-5"><h3 className="font-black text-[#0B2633]">Applications and candidates</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/65">{draft.nominations || "No nomination guidance entered."}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-black/65">{draft.candidateInformation}</p></div>
          </div>
          <div className="mt-4 rounded-2xl bg-white p-5"><h3 className="font-black text-[#0B2633]">Election enquiries</h3><p className="mt-2 whitespace-pre-wrap text-sm text-black/65">{draft.helpContact || "No contact details entered."}</p><p className="mt-3 text-xs text-black/40">Proposed visibility date: {draft.visibilityDate}</p></div>
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">This is a local preview only. It has not been submitted, approved, published or saved. It does not open nominations or voting. Official publication requires the authorised backend workflow.</p>
        </section>
      )}
    </div>
  );
}
