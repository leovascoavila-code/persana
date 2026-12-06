import { AppShell } from "@/components/app/app-shell";
import { LiteraturaView } from "@/components/app/literatura-view";

export default function LiteraturaPage() {
  return (
    <AppShell active="literatura">
      <LiteraturaView />
    </AppShell>
  );
}
