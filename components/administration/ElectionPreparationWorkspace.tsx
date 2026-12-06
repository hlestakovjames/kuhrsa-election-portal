"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";

type Preparation = {
  title: string;
  code: string;
  description: string;
  nominationsOpenAt: string;
  nominationsCloseAt: string;
  campaignStartsAt: string;
  campaignEndsAt: string;
  votingStartsAt: string;
  votingEndsAt: string;
  organisationalApprovalReference: string;
  organisationalDecisionAt: string;
  universityApprovalReference: string;
  universityApprovalAt: string;
};

const initial: Preparation = {
  title: "", code: "", description: "",
  nominationsOpenAt: "", nominationsCloseAt: "",
  campaignStartsAt: "", campaignEndsAt: "",
  votingStartsAt: "", votingEndsAt: "",
  organisationalApprovalReference: "", organisationalDecisionAt: "",
  universityApprovalReference: "", universityApprovalAt: "",
};

function dateInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function Field({
  label, value, onChange, type = "text", placeholder, disabled = false,
}: {
  label: string; value: string; onChange: (value: string) => void;
  type?: string; placeholder?: string; disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-black/60">{label}</span>
      <input
        type={type} value={value} disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] outline-none transition focus:border-[#168DB8] disabled:bg-black/[0.04] disabled:text-black/40"
      />
    </label>
  );
}

export default function ElectionPreparationWorkspace({ cycleId }: { cycleId?: string }) {
  const [form, setForm] = useState<Preparation>(initial);
  const [loading, setLoading] = useState(Boolean(cycleId));
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cycle, setCycle] = useState<ElectionCycle | null>(null);

  useEffect(() => {
    if (!cycleId) return;
    let active = true;
    electionsApi.listCycles()
      .then((items) => {
        if (!active) return;
        const found = items.find((item) => item.id === cycleId);
        if (!found) {
          setError("The requested election cycle could not be found.");
          return;
        }
        setCycle(found);
        setForm({
          title: found.title,
          code: found.code,
          description: found.description ?? "",
          nominationsOpenAt: dateInput(found.nominationsOpenAt),
          nominationsCloseAt: dateInput(found.nominationsCloseAt),
          campaignStartsAt: dateInput(found.campaignStartsAt),
          campaignEndsAt: dateInput(found.campaignEndsAt),
          votingStartsAt: dateInput(found.votingStartsAt),
          votingEndsAt: dateInput(found.votingEndsAt),
          organisationalApprovalReference: found.organisationalApprovalReference ?? "",
          organisationalDecisionAt: dateInput(found.organisationalDecisionAt),
          universityApprovalReference: found.universityApprovalReference ?? "",
          universityApprovalAt: dateInput(found.universityApprovalAt),
        });
        if (found.status !== "DRAFT") {
          setError("Only draft election cycles can be edited. This cycle has already moved beyond draft status.");
        }
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Election cycle could not be loaded."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [cycleId]);

  const update = (key: keyof Preparation, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSuccess("");
  };

  const datesValid = useMemo(() => {
    const values = [
      form.nominationsOpenAt, form.nominationsCloseAt,
      form.campaignStartsAt, form.campaignEndsAt,
      form.votingStartsAt, form.votingEndsAt,
    ];
    if (!values.every(Boolean)) return false;
    return form.nominationsOpenAt <= form.nominationsCloseAt
      && form.campaignStartsAt <= form.campaignEndsAt
      && form.votingStartsAt < form.votingEndsAt;
  }, [form]);

  const checks = [
    { label: "Election title and unique cycle code supplied", done: Boolean(form.title.trim() && form.code.trim()) },
    { label: "All six timetable dates supplied and individually valid", done: datesValid },
    { label: "Organisational decision reference and date recorded", done: Boolean(form.organisationalApprovalReference.trim() && form.organisationalDecisionAt) },
    { label: "University timetable approval reference and date recorded", done: Boolean(form.universityApprovalReference.trim() && form.universityApprovalAt) },
  ];
  const ready = checks.every((check) => check.done);
  const readOnly = Boolean(cycleId && cycle && cycle.status !== "DRAFT");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setError("");
    setSuccess("");
    if (!ready || saving || readOnly) return;
    setSaving(true);
    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      organisationalApprovalReference: form.organisationalApprovalReference.trim(),
      universityApprovalReference: form.universityApprovalReference.trim(),
    };
    try {
      const saved = cycleId
        ? await electionsApi.updateCycle(cycleId, payload)
        : await electionsApi.createCycle(payload);
      setCycle(saved);
      setSuccess(cycleId
        ? "The draft election cycle has been updated and saved."
        : "The election cycle has been created and saved as a draft.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The election cycle could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 text-sm text-black/55">Loading election cycle…</div>;
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <section className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Administration</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">{cycleId ? "Edit election cycle" : "Election cycle management"}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/65">
          Create or update the official draft election-cycle record, including its proposed timetable and approval evidence. Saving does not authorise the election, open nominations, publish a notice or activate voting.
        </p>
        <span className="mt-5 inline-flex rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white/80">
          {cycle ? `Record status · ${cycle.status.replaceAll("_", " ")}` : "New record · draft on creation"}
        </span>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 1</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Election identity</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Election title" value={form.title} onChange={(value) => update("title", value)} placeholder="e.g. KUHRSA Executive Election 2027" disabled={readOnly} />
          <Field label="Cycle code" value={form.code} onChange={(value) => update("code", value.toUpperCase())} placeholder="e.g. KUHRSA-2027" disabled={readOnly} />
          <label className="block md:col-span-2">
            <span className="text-xs font-bold text-black/60">Description (optional)</span>
            <textarea value={form.description} onChange={(event) => update("description", event.target.value)} rows={3} maxLength={2000} disabled={readOnly} className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B2633] disabled:bg-black/[0.04]" placeholder="Purpose or scope of this election cycle" />
          </label>
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 2</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Proposed election timetable</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">Record the dates from the University-approved timetable. The system validates each phase but does not invent additional sequencing or quorum rules.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Nominations open" type="date" value={form.nominationsOpenAt} onChange={(value) => update("nominationsOpenAt", value)} disabled={readOnly} />
          <Field label="Nominations close" type="date" value={form.nominationsCloseAt} onChange={(value) => update("nominationsCloseAt", value)} disabled={readOnly} />
          <Field label="Campaign period starts" type="date" value={form.campaignStartsAt} onChange={(value) => update("campaignStartsAt", value)} disabled={readOnly} />
          <Field label="Campaign period ends" type="date" value={form.campaignEndsAt} onChange={(value) => update("campaignEndsAt", value)} disabled={readOnly} />
          <Field label="Voting opens" type="date" value={form.votingStartsAt} onChange={(value) => update("votingStartsAt", value)} disabled={readOnly} />
          <Field label="Voting closes" type="date" value={form.votingEndsAt} onChange={(value) => update("votingEndsAt", value)} disabled={readOnly} />
        </div>
        {attempted && !datesValid && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Complete all six dates. Nominations and campaign dates may share a day, while voting must have a distinct opening and closing date.</p>}
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Stage 3</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Approval evidence</h2>
        <p className="mt-2 text-sm leading-6 text-black/50">Record the decision reference from the competent KUHRSA authority and the University's timetable approval. These references are evidence fields; entering them does not itself grant authority or publish the election.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Organisational decision / resolution reference" value={form.organisationalApprovalReference} onChange={(value) => update("organisationalApprovalReference", value)} placeholder="Decision or resolution reference" disabled={readOnly} />
          <Field label="Organisational decision date" type="date" value={form.organisationalDecisionAt} onChange={(value) => update("organisationalDecisionAt", value)} disabled={readOnly} />
          <Field label="University timetable approval reference" value={form.universityApprovalReference} onChange={(value) => update("universityApprovalReference", value)} placeholder="University approval reference" disabled={readOnly} />
          <Field label="University approval date" type="date" value={form.universityApprovalAt} onChange={(value) => update("universityApprovalAt", value)} disabled={readOnly} />
        </div>
      </section>

      <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] sm:p-8">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#CE26A4]">Readiness review</p>
        <h2 className="mt-2 text-xl font-black text-[#0B2633]">Before saving</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-3 text-sm text-black/65">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${check.done ? "bg-emerald-50 text-emerald-700" : "bg-black/[0.05] text-black/35"}`}>{check.done ? "✓" : "·"}</span>
              {check.label}
            </li>
          ))}
        </ul>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={!ready || saving || readOnly} className="rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B] disabled:cursor-not-allowed disabled:opacity-40">
            {saving ? "Saving election cycle…" : cycleId ? "Save draft changes" : "Create election cycle"}
          </button>
          <Link href="/administration/elections" className="rounded-xl border border-[#168DB8]/30 px-5 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#F8FBFC]">Back to election dashboard</Link>
        </div>
        {readOnly && <p className="mt-4 text-xs leading-5 text-amber-800">This record is read-only because it is no longer a draft. Later election lifecycle stages must use their dedicated authorised workflows.</p>}
      </section>
    </form>
  );
}
