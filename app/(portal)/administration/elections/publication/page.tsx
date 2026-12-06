import ProtectedPortal from "@/components/auth/ProtectedPortal";
import ElectionPublicationWorkspace from "@/components/administration/ElectionPublicationWorkspace";

export default function ElectionPublicationPage() {
  return (
    <ProtectedPortal portal="administration">
      <ElectionPublicationWorkspace />
    </ProtectedPortal>
  );
}
