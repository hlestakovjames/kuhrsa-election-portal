import Link from "next/link";
import ProtectedPortal from "@/components/auth/ProtectedPortal";
import IECSetupPreview from "@/components/administration/IECSetupPreview";
import ElectionLifecycleOverview from "@/components/administration/ElectionLifecycleOverview";

const responsibilities = [
  "Publish election timetable and nomination requirements",
  "Receive and vet candidate applications",
  "Maintain the approved voter register",
  "Supervise campaign conduct and election rules",
  "Administer secret-ballot voting and tallying",
  "Declare results subject to the constitutional petition process",
  "Receive and determine election petitions within the constitutional timelines",
  "Submit the final electoral report to the General Assembly",
];

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(11,38,51,0.04)]"><h2 className="text-lg font-black text-[#0B2633]">{title}</h2><div className="mt-4">{children}</div></section>;
}

function IECWorkspace() {
  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="rounded-3xl bg-[#0B2633] p-7 text-white sm:p-9">
        <p className="text-xs font-black uppercase tracking-[0.17em] text-[#F3A5DC]">Elections / Independent Electoral Commission</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div><h1 className="text-3xl font-black tracking-tight">IEC Administration</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-white/65">A cycle-scoped workspace for the constitutionally independent seven-member Independent Electoral Commission.</p></div>
          <span className="w-fit rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white/80">Frontend workspace · integration pending</span>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-black/40">Commission size</p><p className="mt-2 text-3xl font-black text-[#0B2633]">7</p><p className="mt-1 text-xs text-black/45">Commissioners per electoral cycle</p></div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-black/40">Current workspace state</p><p className="mt-2 text-xl font-black text-[#CE26A4]">Cycle-specific</p><p className="mt-1 text-xs text-black/45">Each election and IEC has its own recorded status</p></div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-black/40">Approval authority</p><p className="mt-2 text-xl font-black text-[#0B2633]">General Assembly</p><p className="mt-1 text-xs text-black/45">Commissioners assume office only after approval</p></div>
      </div>

      <div className="flex flex-wrap gap-3"><Link href="/administration/elections/iec-approval" className="rounded-xl border border-[#168DB8]/30 bg-white px-4 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#F8FBFC]">Open separate GA approval workspace</Link></div>

      <IECSetupPreview />

      <ElectionLifecycleOverview />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Commissioner nominations and approval">
          <div className="space-y-3 text-sm leading-6 text-black/60">
            <p><strong className="text-[#0B2633]">1. Executive Board invitation:</strong> record the invitation/application process initiated by the Executive Board. Creating this workspace does not grant invitation authority to its creator.</p>
            <p><strong className="text-[#0B2633]">2. Seven nominations:</strong> capture exactly seven proposed Commissioner records for the cycle, with nomination source and supporting reference.</p>
            <p><strong className="text-[#0B2633]">3. General Assembly approval:</strong> record the approval decision, date, meeting reference and evidence before the Commission becomes operational.</p>
            <p><strong className="text-[#0B2633]">4. Internal leadership:</strong> after constitution, Commissioners elect their own Chairperson, Vice Chairperson and Secretary.</p>
          </div>
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">The portal contains the setup and GA approval interfaces, but the Elections implementation is not yet registered in the current backend main baseline. Do not rely on these controls for official records until backend integration is completed. Backend authorization must enforce the System Owner exception, administrator restrictions, creator separation and Commissioner authority; this screen does not itself grant constitutional office.</div>
        </Panel>
        <Panel title="IEC responsibilities">
          <ul className="space-y-3">{responsibilities.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-black/60"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CE26A4]" />{item}</li>)}</ul>
        </Panel>
      </div>

      <Panel title="Constitutional election safeguards">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Joint ticket", "Chairperson and Vice Chairperson contest as one joint ticket."],
            ["Secret ballot", "Voting is by secret ballot; physical/electronic method remains subject to IEC and University approval."],
            ["Student voters", "Ordinary Members means Students. Alumni and Lecturers are not eligible to vote or contest elective Executive Board positions."],
            ["Petitions", "Petitions are filed within 48 hours and determined within seven days, as provided by the Constitution."],
            ["Final assumption", "Assumption follows final results, expiry/resolution of petitions and the required oath."],
            ["Independence", "Ordinary Super Administrators and Administrators have no IEC decision authority by virtue of platform roles. The System Owner is a distinct protected authority and retains the owner-level exception; this does not automatically make the System Owner a Commissioner."],
          ].map(([title, detail]) => <div key={title} className="rounded-2xl bg-[#F8FBFC] p-4"><h3 className="text-sm font-black text-[#0B2633]">{title}</h3><p className="mt-2 text-sm leading-6 text-black/55">{detail}</p></div>)}
        </div>
      </Panel>

      <div className="flex flex-wrap gap-3"><Link href="/administration/elections" className="rounded-xl border border-black/10 px-4 py-3 text-sm font-bold text-[#0B2633] hover:bg-black/[0.03]">Back to Elections</Link><Link href="/administration/elections/candidates" className="rounded-xl bg-[#0B2633] px-4 py-3 text-sm font-bold text-white hover:bg-[#163C4B]">Candidate administration</Link></div>
    </div>
  );
}

export default function IECAdministrationPage() {
  return <ProtectedPortal portal="administration"><IECWorkspace /></ProtectedPortal>;
}
