import ProtectedPortal from "@/components/auth/ProtectedPortal";
import IECInternalLeadershipWorkspace from "@/components/member/IECInternalLeadershipWorkspace";

export default function IECInternalLeadershipPage() {
  return <ProtectedPortal portal="member"><IECInternalLeadershipWorkspace /></ProtectedPortal>;
}
