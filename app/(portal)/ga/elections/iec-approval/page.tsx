import ProtectedPortal from "@/components/auth/ProtectedPortal";
import IECGaApprovalWorkspace from "@/components/administration/IECGaApprovalWorkspace";

export default function GeneralAssemblyIecApprovalPage() {
  return <ProtectedPortal portal="ga"><IECGaApprovalWorkspace /></ProtectedPortal>;
}
