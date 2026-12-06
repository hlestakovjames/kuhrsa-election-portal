import ProtectedPortal from "@/components/auth/ProtectedPortal";
import IECGaApprovalWorkspace from "@/components/administration/IECGaApprovalWorkspace";

export default function IECGaApprovalPage() {
  return <ProtectedPortal portal="administration"><IECGaApprovalWorkspace /></ProtectedPortal>;
}
