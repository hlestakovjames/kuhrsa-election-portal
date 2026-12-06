"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import IECVoterRollWorkspace from "@/components/administration/IECVoterRollWorkspace";
import IECVotingControlWorkspace from "@/components/administration/IECVotingControlWorkspace";
import IECTallyPetitionsWorkspace from "@/components/administration/IECTallyPetitionsWorkspace";
import IECCandidateReviewWorkspace from "@/components/administration/IECCandidateReviewWorkspace";
import IECGaApprovalWorkspace from "@/components/administration/IECGaApprovalWorkspace";
import StudentEntitlementWorkspace from "@/components/administration/StudentEntitlementWorkspace";
import { electionsApi, type ElectionCycle } from "@/lib/elections-api";

type ElectionsView =
  | "dashboard" | "elections" | "positions" | "iec-approval" | "candidates" | "eligibility"
  | "voters" | "voting" | "results" | "reports" | "audit";
type Props = { view: ElectionsView };

function useElectionCycles() {
  const [cycles, setCycles] = useState<ElectionCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    electionsApi.listCycles()
      .then((items) => { if (active) setCycles(items); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Election cycles could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { cycles, loading, error };
}

function Header({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)] ring-1 ring-black/[0.06] sm:p-8">
      <p className="text-xs font-black uppercase tracking-[0.17em] text-[#CE26A4]">Elections</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0B2633]">{title}</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-black/50">{description}</p>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_6px_20px_rgba(11,38,51,0.03)]">
      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/35">{label}</p>
      <p className="mt-2 text-2xl font-black tracking-tight text-[#0B2633]">{value}</p>
    </div>
  );
}

function CycleList({ cycles, loading, error }: { cycles: ElectionCycle[]; loading: boolean; error: string }) {
  if (loading) return <p className="rounded-2xl border border-black/[0.06] bg-white p-5 text-sm text-black/55">Loading election cycles…</p>;
  if (error) return <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{error}</p>;
  if (cycles.length === 0) return <p className="rounded-2xl border border-black/[0.06] bg-white p-5 text-sm text-black/55">No election cycles have been created.</p>;

  return (
    <div className="space-y-3">
      {cycles.map((cycle) => (
        <article key={cycle.id} className="rounded-2xl border border-black/[0.06] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#CE26A4]">{cycle.code}</p>
              <h2 className="mt-1 text-lg font-black text-[#0B2633]">{cycle.title}</h2>
              {cycle.description && <p className="mt-2 max-w-2xl text-sm leading-5 text-black/50">{cycle.description}</p>}
              <p className="mt-2 text-xs text-black/45">IEC status: {cycle.commission?.status ?? "Not established"}</p>
            </div>
            <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-bold text-black/60">{cycle.status.replaceAll("_", " ")}</span>
          </div>
          <div className="mt-4 grid gap-2 text-xs text-black/55 sm:grid-cols-2">
            <p>Nominations: {cycle.nominationsOpenAt ? new Date(cycle.nominationsOpenAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"} to {cycle.nominationsCloseAt ? new Date(cycle.nominationsCloseAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"}</p>
            <p>Campaign: {cycle.campaignStartsAt ? new Date(cycle.campaignStartsAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"} to {cycle.campaignEndsAt ? new Date(cycle.campaignEndsAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"}</p>
            <p>Voting: {cycle.votingStartsAt ? new Date(cycle.votingStartsAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"} to {cycle.votingEndsAt ? new Date(cycle.votingEndsAt).toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"}</p>
            <p>Organisational approval: {cycle.organisationalApprovalReference || "Not recorded"}</p>
            <p>University approval: {cycle.universityApprovalReference || "Not recorded"}</p>
          </div>
          {cycle.status === "DRAFT" && (
            <Link href={`/administration/elections/preparation/${cycle.id}`} className="mt-4 inline-flex rounded-xl border border-[#168DB8]/25 px-4 py-2.5 text-xs font-bold text-[#168DB8] hover:bg-[#168DB8]/5">
              Edit draft cycle
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

function DashboardView() {
  const { cycles, loading, error } = useElectionCycles();
  const activeCommissions = cycles.filter((cycle) => cycle.commission?.status === "ACTIVE").length;

  return (
    <div className="space-y-6">
      <Header title="Elections Dashboard" description="Manage official election-cycle records. Draft cycles are saved in the KUHRSA Elections service and remain separate from election authorisation, publication and voting activation." />
      <section className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Election Cycles" value={loading ? "—" : String(cycles.length)} />
        <StatCard label="Active Electoral Commissions" value={loading ? "—" : String(activeCommissions)} />
      </section>
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-black text-[#0B2633]">Election Cycles</h2>
          <p className="mt-1 text-sm text-black/40">Cycle records are retrieved from the authenticated Elections API.</p>
        </div>
        <CycleList cycles={cycles} loading={loading} error={error} />
      </section>
      <section className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.06]">
        <h2 className="text-lg font-black text-[#0B2633]">Election Operations</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Positions", "/administration/elections/positions"],
            ["Candidates", "/administration/elections/candidates"],
            ["Voter Register", "/administration/elections/voters"],
            ["Eligibility", "/administration/elections/eligibility"],
            ["Voting", "/administration/elections/voting"],
            ["Results", "/administration/elections/results"],
            ["Reports", "/administration/elections/reports"],
            ["Audit", "/administration/elections/audit"],
            ["Independent Electoral Commission (IEC)", "/administration/elections/iec"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-2xl bg-[#F8FBFC] p-4 text-sm font-bold text-[#0B2633] transition hover:bg-[#FFF7FC]">{label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function ElectionsView() {
  const { cycles, loading, error } = useElectionCycles();
  return (
    <div className="space-y-6">
      <Header title="Elections" description="View the election-cycle records available to your administration account." />
      <CycleList cycles={cycles} loading={loading} error={error} />
    </div>
  );
}

function NotIntegrated({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <Header title={title} description={description} />
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
        This workspace is not yet connected to an authoritative backend workflow. No sample records or synthetic counts are presented as live KUHRSA data.
      </div>
    </div>
  );
}

function PositionsView() {
  return <NotIntegrated title="Election Positions" description="Position definitions and elective/appointed classification are governed through the approved Governance contracts. This Elections view does not yet expose a live administration API for managing them." />;
}

function CandidatesView() {
  return <IECCandidateReviewWorkspace />;
}

function EligibilityView() {
  return <StudentEntitlementWorkspace />;
}

function ReportsView() {
  return <NotIntegrated title="Election Reports" description="Election reporting and export workflows are not yet connected to a member-safe, permission-scoped reporting API." />;
}

function AuditView() {
  return <NotIntegrated title="Election Audit" description="The backend records auditable election transitions. A read-only, permission-scoped audit viewer is not yet connected to this portal page." />;
}

export default function AdministrationElectionsWorkspace({ view }: Props) {
  switch (view) {
    case "elections": return <ElectionsView />;
    case "positions": return <PositionsView />;
    case "iec-approval": return <IECGaApprovalWorkspace />;
    case "candidates": return <CandidatesView />;
    case "eligibility": return <EligibilityView />;
    case "voters": return <IECVoterRollWorkspace />;
    case "voting": return <IECVotingControlWorkspace />;
    case "results": return <IECTallyPetitionsWorkspace />;
    case "reports": return <ReportsView />;
    case "audit": return <AuditView />;
    case "dashboard":
    default: return <DashboardView />;
  }
}
