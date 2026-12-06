"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Preparation = {
  title: string;
  code: string;
  nominationsOpenAt: string;
  nominationsCloseAt: string;
  campaignStartsAt: string;
  campaignEndsAt: string;
  votingStartsAt: string;
  votingEndsAt: string;
  organisationalReference: string;
  organisationalDate: string;
  universityReference: string;
  universityDate: string;
};

const initial: Preparation = {
  title: "",
  code: "",
  nominationsOpenAt: "",
  nominationsCloseAt: "",
  campaignStartsAt: "",
  campaignEndsAt: "",
  votingStartsAt: "",
  votingEndsAt: "",
  organisationalReference: "",
  organisationalDate: "",
  universityReference: "",
  universityDate: "",
};

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-black/60">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] outline-none transition focus:border-[#168DB8]"
      />
    </label>
  );
}

export default function ElectionPreparationWorkspace() {
  const [form, setForm] = useState<Preparation>(initial);
  const [preview, setPreview] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const update = (key: keyof Preparation, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setPreview(false);
  };

  const datesValid = useMemo(() => {
    const { nominationsOpenAt, nominationsCloseAt, campaignStartsAt, campaignEndsAt, votingStartsAt, votingEndsAt } = form;
    if (![nominationsOpenAt, nominationsCloseAt, campaignStartsAt, campaignEndsAt, votingStartsAt, votingEndsAt].every(Boolean)) return false;
    return nominationsOpenAt <= nominationsCloseAt
      && campaignStartsAt <= campaignEndsAt
      && votingStartsAt < votingEndsAt;
  }, [form]);

  const checks = [
    { label: "Election title and cycle code supplied", done: Boolean(form.title.trim() && form.code.trim()) },
    { label: "Nomination, campaign and voting dates supplied in sequence", done: datesValid },
    { label: "Competent organisational authorisation evidence recorded", done: Boolean(form.organisationalReference.trim() && form.organisationalDate) },
    { label: "University-approved election timetable evidence recorded", done: Boolean(form.universityReference.trim() && form.universityDate) },
  ];
  const ready = checks.every((check) => check.done);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Administration</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Election preparation</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/65">
          Start by preparing a proposed election cycle and collecting the required timetable and authorisation evidence. Preparation is separate from formal authorisation, IEC approval, publication and ballot activation.
        </p>
        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white/80">Frontend preparation workspace · not yet persisted</span>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 1</p>
          <h2 className="mt-2 text-xl font-black text-[#0B2633]">Create the proposed election cycle</h2>
          <p className="mt-2 text-sm leading-6 text-black/50">An authorised Administrator or Super Administrator may prepare the draft cycle. This form currently provides a frontend preview only; it does not create an official election record.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Election title" value={form.title} onChange={(value) => update("title", value)} placeholder="e.g. KUHRSA Executive Election 2027" />
          <Field label="Cycle code" value={form.code} onChange={(value) => update("code", value.toUpperCase())} placeholder="e.g. KUHRSA-2027" />
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 2</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Proposed election timetable</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">Enter proposed dates for review. The official timetable must match the University-approved schedule before the election is authorised.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Nominations open" type="date" value={form.nominationsOpenAt} onChange={(value) => update("nominationsOpenAt", value)} />
          <Field label="Nominations close" type="date" value={form.nominationsCloseAt} onChange={(value) => update("nominationsCloseAt", value)} />
          <Field label="Campaign period starts" type="date" value={form.campaignStartsAt} onChange={(value) => update("campaignStartsAt", value)} />
          <Field label="Campaign period ends" type="date" value={form.campaignEndsAt} onChange={(value) => update("campaignEndsAt", value)} />
          <Field label="Voting opens" type="date" value={form.votingStartsAt} onChange={(value) => update("votingStartsAt", value)} />
          <Field label="Voting closes" type="date" value={form.votingEndsAt} onChange={(value) => update("votingEndsAt", value)} />
        </div>
        {attempted && !datesValid && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Complete all six dates and ensure each phase has a valid opening and closing date. The official approved timetable determines whether phases overlap or follow one another.</p>}
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 3</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Formal authorisation evidence</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">Record references for the applicable organisational decision and University approval. This interface does not decide which body has authority; the applicable KUHRSA rules and University process determine that.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Competent organisational authority · resolution/reference" value={form.organisationalReference} onChange={(value) => update("organisationalReference", value)} placeholder="Decision or resolution reference" />
          <Field label="Organisational decision date" type="date" value={form.organisationalDate} onChange={(value) => update("organisationalDate", value)} />
          <Field label="University timetable approval · reference" value={form.universityReference} onChange={(value) => update("universityReference", value)} placeholder="University approval reference" />
          <Field label="University approval date" type="date" value={form.universityDate} onChange={(value) => update("universityDate", value)} />
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Readiness review</p>
            <h2 className="mt-2 text-xl font-black text-[#0B2633]">Preparation checklist</h2>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">No official status change</span>
        </div>
        <ul className="mt-5 space-y-3">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-3 text-sm text-black/65">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${check.done ? "bg-emerald-50 text-emerald-700" : "bg-black/[0.05] text-black/35"}`}>{check.done ? "✓" : "·"}</span>
              {check.label}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => { setAttempted(true); setPreview(ready); }} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B]">Preview preparation record</button>
          <Link href="/administration/elections/iec" className="rounded-xl border border-[#168DB8]/30 px-5 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#F8FBFC]">Continue to IEC technical setup</Link>
        </div>
        {preview && (
          <div className="mt-5 rounded-2xl border border-[#168DB8]/20 bg-[#F8FBFC] p-5">
            <p className="text-xs font-black uppercase tracking-[0.12em] text-[#168DB8]">Local preview only</p>
            <h3 className="mt-2 text-lg font-black text-[#0B2633]">{form.title}</h3>
            <p className="mt-1 text-xs text-black/45">{form.code}</p>
            <p className="mt-3 text-sm text-black/60">All preparation fields are complete in this preview. The record has not been saved to KUHRSA, formally authorised, published or activated.</p>
          </div>
        )}
        <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
          Important: completing this checklist is not an approval. IEC technical setup and General Assembly approval of the seven proposed Commissioners are separate workflows. Election authorisation, publication and voting activation are separate transitions. Electronic voting stays disabled until its security and independent-review gates are met.
        </p>
      </section>
    </div>
  );
}
