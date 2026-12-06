import ProtectedPortal from "@/components/auth/ProtectedPortal";
import MemberElectionsWorkspace from "@/components/member/MemberElectionsWorkspace";

export default function ElectionVotingPage() {
  return (
    <ProtectedPortal portal="member">
      <MemberElectionsWorkspace view="voting" />
    </ProtectedPortal>
  );
}
