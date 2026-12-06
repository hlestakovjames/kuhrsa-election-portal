"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { electionsApi, type ElectionPublication } from "@/lib/elections-api";
import MemberVotingAccessPanel from "@/components/member/MemberVotingAccessPanel";

type ElectionsView =
  | "overview" | "active" | "information" | "candidates"
  | "eligibility" | "voting" | "record" | "results";
type Props = { view: ElectionsView };
type OpenCycle = {
  id: string; code: string; title: string; status: string;
  nominationsOpenAt: string; nominationsCloseAt: string;
};
type Eligibility = {
  eligible: boolean; reasonCodes: string[]; policyVersion: string; evaluatedAt: string;
};
type Application = {
  id: string; status: string; submittedAt: string;
  electionCycle?: { title: string; status: string };
  position?: { name: string; code: string };
  runningMate?: { memberNumber: string } | null;
};

function formatInstitutionalDate(value?: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi",
  }).format(date);
}

function Header({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06] sm:p-8">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[#168DB8]">Elections</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0B2633]">{title}</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-black/50">{description}</p>
    </section>
  );
}

function Notice({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "warning" }) {
  const classes = tone === "warning"
    ? "border-amber-200 bg-amber-50 text-amber-900"
    : "border-black/[0.06] bg-white text-black/60";
  return <div className={"rounded-2xl border p-4 text-sm leading-6 " + classes}>{children}</div>;
}

function CycleList({ cycles, loading }: { cycles: OpenCycle[]; loading: boolean }) {
  if (loading) return <Notice>Loading current election information…</Notice>;
  if (cycles.length === 0) {
    return <Notice>There are currently no election cycles accepting nominations. The portal will show a cycle here when the Electoral Commission opens its nomination period.</Notice>;
  }
  return (
    <div className="space-y-4">
      {cycles.map((cycle) => (
        <article key={cycle.id} className="rounded-2xl border border-black/[0.06] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#168DB8]">{cycle.code}</p>
              <h2 className="mt-2 text-lg font-black text-[#0B2633]">{cycle.title}</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Nominations open</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F8FBFC] p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.12em] text-black/35">Opens</p>
              <p className="mt-1 text-sm font-semibold text-[#0B2633]">{formatInstitutionalDate(cycle.nominationsOpenAt)}</p>
            </div>
            <div className="rounded-xl bg-[#F8FBFC] p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.12em] text-black/35">Closes</p>
              <p className="mt-1 text-sm font-semibold text-[#0B2633]">{formatInstitutionalDate(cycle.nominationsCloseAt)}</p>
            </div>
          </div>
          <Link href={"/dashboard/elections/apply?cycleId=" + encodeURIComponent(cycle.id)} className="mt-5 inline-flex rounded-xl bg-[#0B2633] px-4 py-3 text-sm font-bold text-white hover:bg-[#163C4B]">
            Apply for an elective position
          </Link>
        </article>
      ))}
    </div>
  );
}


function PublishedNoticeList({ publications, loading }: { publications: ElectionPublication[]; loading: boolean }) {
  if (loading) return <Notice>Loading official election notices…</Notice>;
  if (publications.length === 0) return <Notice>There are no currently published election notices.</Notice>;
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-[#0B2633]">Official election notices</h2>
        <p className="mt-1 text-sm text-black/50">Notices published by KUHRSA administration for member information.</p>
      </div>
      {publications.map((notice) => (
        <article key={notice.id} className="rounded-2xl border border-black/[0.06] bg-white p-6">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-[#168DB8]">
            {notice.electionCycle?.code ?? "KUHRSA Election"}
          </p>
          <h2 className="mt-2 text-xl font-black text-[#0B2633]">{notice.headline}</h2>
          <p className="mt-2 text-sm leading-6 text-black/60">{notice.summary}</p>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-black/65">{notice.details}</p>
          {notice.electionCycle && (
            <div className="mt-5 rounded-xl bg-[#F8FBFC] p-4">
              <h3 className="text-sm font-black text-[#0B2633]">Official election timetable</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  ["Nominations open", notice.electionCycle.nominationsOpenAt],
                  ["Nominations close", notice.electionCycle.nominationsCloseAt],
                  ["Campaign starts", notice.electionCycle.campaignStartsAt],
                  ["Campaign ends", notice.electionCycle.campaignEndsAt],
                  ["Voting opens", notice.electionCycle.votingStartsAt],
                  ["Voting closes", notice.electionCycle.votingEndsAt],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-black uppercase tracking-[0.1em] text-black/35">{label}</p>
                    <p className="mt-1 text-sm font-semibold text-[#0B2633]">{formatInstitutionalDate(value)}</p>
                  </div>
                ))}
              </div>
              {notice.timetable && <p className="mt-4 whitespace-pre-wrap border-t border-black/[0.06] pt-3 text-sm leading-6 text-black/60">{notice.timetable}</p>}
            </div>
          )}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-black/[0.06] p-4">
              <h3 className="text-sm font-black text-[#0B2633]">Nomination and application guidance</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/60">{notice.nominationGuidance}</p>
            </div>
            <div className="rounded-xl border border-black/[0.06] p-4">
              <h3 className="text-sm font-black text-[#0B2633]">Candidate information</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/60">{notice.candidateInformation}</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-black/[0.06] p-4">
            <h3 className="text-sm font-black text-[#0B2633]">Election enquiries</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-black/60">{notice.helpContact}</p>
          </div>
          <p className="mt-4 text-xs text-black/40">Published: {formatInstitutionalDate(notice.publishedAt)}</p>
        </article>
      ))}
    </section>
  );
}

export default function MemberElectionsWorkspace({ view }: Props) {
  const [cycles, setCycles] = useState<OpenCycle[]>([]);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [publications, setPublications] = useState<ElectionPublication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const needsCycles = view === "overview" || view === "active" || view === "information";
    const needsEligibility = view === "overview" || view === "eligibility" || view === "voting";
    const needsApplications = view === "overview" || view === "candidates";
    const needsPublications = view === "overview" || view === "information";

    Promise.allSettled([
      needsCycles ? electionsApi.openCycles() : Promise.resolve([]),
      needsEligibility ? electionsApi.memberEligibility() : Promise.resolve(null),
      needsApplications ? electionsApi.myApplications() : Promise.resolve([]),
      needsPublications ? electionsApi.memberPublications() : Promise.resolve([]),
    ]).then(([cycleResult, eligibilityResult, applicationResult, publicationResult]) => {
      if (!active) return;
      if (cycleResult.status === "fulfilled") setCycles(cycleResult.value);
      else setError(cycleResult.reason instanceof Error ? cycleResult.reason.message : "Election cycles could not be loaded.");
      if (eligibilityResult.status === "fulfilled") setEligibility(eligibilityResult.value);
      else setError((current) => current || (eligibilityResult.reason instanceof Error ? eligibilityResult.reason.message : "Eligibility could not be loaded."));
      if (applicationResult.status === "fulfilled") setApplications(applicationResult.value as Application[]);
      else setError((current) => current || (applicationResult.reason instanceof Error ? applicationResult.reason.message : "Your applications could not be loaded."));
      if (publicationResult.status === "fulfilled") setPublications(publicationResult.value);
      else setError((current) => current || (publicationResult.reason instanceof Error ? publicationResult.reason.message : "Official election notices could not be loaded."));
      setLoading(false);
    });
    return () => { active = false; };
  }, [view]);

  const eligibilityLabel = loading ? "Checking…" : eligibility?.eligible ? "Eligible" : "Not confirmed";
  const titleByView: Record<ElectionsView, string> = {
    overview: "Elections Overview", active: "Open Nominations", information: "Election Information",
    candidates: "My Applications", eligibility: "My Eligibility", voting: "Voting Information",
    record: "Voting Record", results: "Election Results",
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Header title={titleByView[view]} description="Member election information is presented from KUHRSA election services where the backend integration is available. No sample election records or ballot actions are presented as live." />
      <Link href="/dashboard/elections/iec-leadership" className="inline-flex rounded-xl border border-[#168DB8]/20 bg-white px-4 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#F8FBFC]">IEC Commissioner leadership workspace</Link>
      {error && <Notice tone="warning">{error}</Notice>}

      {(view === "overview" || view === "active" || view === "information") && (
        <>
          {view === "overview" && (
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/35">Open nomination cycles</p>
                <p className="mt-2 text-2xl font-black text-[#0B2633]">{loading ? "—" : cycles.length}</p>
              </div>
              <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/35">My eligibility</p>
                <p className="mt-2 text-2xl font-black text-[#0B2633]">{eligibilityLabel}</p>
              </div>
              <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/35">My applications</p>
                <p className="mt-2 text-2xl font-black text-[#0B2633]">{loading ? "—" : applications.length}</p>
              </div>
            </section>
          )}
          {(view === "overview" || view === "information") && <PublishedNoticeList publications={publications} loading={loading} />}
          <CycleList cycles={cycles} loading={loading} />
          {view === "overview" && (
            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard/elections/apply" className="rounded-xl bg-[#0B2633] px-4 py-3 text-sm font-bold text-white">My candidate applications</Link>
              <Link href="/dashboard/elections/petition" className="rounded-xl border border-[#CE26A4]/20 bg-[#CE26A4]/5 px-4 py-3 text-sm font-bold text-[#0B2633]">Election petitions</Link>
            </div>
          )}
        </>
      )}

      {view === "eligibility" && (
        loading ? <Notice>Checking your current membership and election eligibility…</Notice> :
        eligibility ? (
          <section className="rounded-2xl border border-black/[0.06] bg-white p-6">
            <p className={"inline-flex rounded-full px-3 py-1 text-xs font-bold " + (eligibility.eligible ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800")}>
              {eligibility.eligible ? "Eligible under the current policy" : "Eligibility not confirmed"}
            </p>
            <p className="mt-4 text-sm text-black/55">Policy version: {eligibility.policyVersion}</p>
            <p className="mt-1 text-sm text-black/55">Evaluated: {formatInstitutionalDate(eligibility.evaluatedAt)}</p>
            {eligibility.reasonCodes.length > 0 && (
              <div className="mt-4">
                <h2 className="text-sm font-black text-[#0B2633]">Decision reasons</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-black/60">
                  {eligibility.reasonCodes.map((reason) => <li key={reason}>{reason.replaceAll("_", " ").toLowerCase()}</li>)}
                </ul>
              </div>
            )}
          </section>
        ) : <Notice>Eligibility information is not currently available.</Notice>
      )}

      {view === "candidates" && (
        loading ? <Notice>Loading your candidate applications…</Notice> :
        applications.length === 0 ? <Notice>You have not submitted an election application.</Notice> :
        <div className="space-y-3">
          {applications.map((application) => (
            <article key={application.id} className="rounded-2xl border border-black/[0.06] bg-white p-5">
              <h2 className="font-black text-[#0B2633]">{application.position?.name ?? "Election position"}</h2>
              <p className="mt-1 text-sm text-black/55">{application.electionCycle?.title ?? "Election cycle"}</p>
              <p className="mt-3 text-xs text-black/45">Status: {application.status.replaceAll("_", " ")}</p>
              {application.runningMate && <p className="mt-1 text-xs text-black/45">Joint-ticket member: {application.runningMate.memberNumber}</p>}
              <p className="mt-1 text-xs text-black/45">Submitted: {formatInstitutionalDate(application.submittedAt)}</p>
            </article>
          ))}
        </div>
      )}

      {view === "voting" && (
        <MemberVotingAccessPanel eligibility={eligibility} loading={loading} />
      )}
      {view === "record" && (
        <Notice>No electronic ballot record is available in this portal because electronic voting is not implemented. This does not imply that a member has or has not voted in a physical election.</Notice>
      )}
      {view === "results" && (
        <Notice>Election results will be shown here only after the Electoral Commission has completed its determination and the approved results-publication workflow is connected to the member portal. No sample or unverified results are displayed.</Notice>
      )}
    </div>
  );
}
