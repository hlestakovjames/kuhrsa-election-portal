import ProtectedPortal from "@/components/auth/ProtectedPortal";
import MemberElectionsWorkspace from "@/components/member/MemberElectionsWorkspace";

export default function MemberElectionInformationPage() {
  return (
    <ProtectedPortal portal="member">
      <MemberElectionsWorkspace view="information" />
    </ProtectedPortal>
  );
}
