import ProtectedPortal from "@/components/auth/ProtectedPortal";
import ElectionPreparationWorkspace from "@/components/administration/ElectionPreparationWorkspace";

export default async function EditElectionCyclePage({
  params,
}: {
  params: Promise<{ cycleId: string }>;
}) {
  const { cycleId } = await params;
  return (
    <ProtectedPortal portal="administration">
      <ElectionPreparationWorkspace cycleId={cycleId} />
    </ProtectedPortal>
  );
}
