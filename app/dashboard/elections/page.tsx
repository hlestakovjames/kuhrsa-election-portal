import Link from "next/link";
import ProtectedPortal from "@/components/auth/ProtectedPortal";
import MemberElectionsWorkspace from "@/components/member/MemberElectionsWorkspace";

export default function ElectionsOverviewPage() {
  return (
    <ProtectedPortal portal="member">
      <div className="space-y-4">
        <MemberElectionsWorkspace view="overview" />
        <div className="mx-auto max-w-[1500px] px-4 pb-6 sm:px-6 lg:px-8">
          <Link href="/dashboard/elections/apply" className="inline-flex rounded-xl bg-[#0B2633] px-5 py-3 text-sm font-bold text-white hover:bg-[#163C4B]">Apply for an elective position →</Link>
          <div className="mt-3 flex flex-wrap gap-3"><Link href="/dashboard/elections/petition" className="inline-flex rounded-xl border border-[#CE26A4]/20 bg-[#CE26A4]/5 px-5 py-3 text-sm font-bold text-[#0B2633] hover:bg-[#CE26A4]/10">File an election petition →</Link></div><p className="mt-2 text-xs text-black/45">Petition filing is available only during the constitutional 48-hour window and is checked against the official voter roll or approved candidate register.</p>
        </div>
      </div>
    </ProtectedPortal>
  );
}
