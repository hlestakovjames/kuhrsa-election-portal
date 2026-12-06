import ProtectedPortal from "@/components/auth/ProtectedPortal";
import IECCandidateReviewWorkspace from "@/components/administration/IECCandidateReviewWorkspace";

export default function AdministrationElectionCandidatesPage() {
  return (
    <ProtectedPortal portal="administration">
      <IECCandidateReviewWorkspace />
    </ProtectedPortal>
  );
}
