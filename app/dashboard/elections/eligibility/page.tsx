import ProtectedPortal from "@/components/auth/ProtectedPortal";
import MemberElectionsWorkspace from "@/components/member/MemberElectionsWorkspace";

export default function MemberElectionEligibilityPage() {
  return <ProtectedPortal portal="member"><MemberElectionsWorkspace view="eligibility" /></ProtectedPortal>;
}
