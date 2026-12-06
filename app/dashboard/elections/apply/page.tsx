import ProtectedPortal from "@/components/auth/ProtectedPortal";
import MemberElectionApplicationWorkspace from "@/components/member/MemberElectionApplicationWorkspace";

export default function MemberElectionApplicationPage() {
  return <ProtectedPortal portal="member"><MemberElectionApplicationWorkspace /></ProtectedPortal>;
}
