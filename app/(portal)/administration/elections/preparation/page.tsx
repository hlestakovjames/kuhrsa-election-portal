import ProtectedPortal from "@/components/auth/ProtectedPortal";
import ElectionPreparationWorkspace from "@/components/administration/ElectionPreparationWorkspace";

export default function ElectionPreparationPage() {
  return (
    <ProtectedPortal portal="administration">
      <ElectionPreparationWorkspace />
    </ProtectedPortal>
  );
}
