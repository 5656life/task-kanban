import KanbanBoard from "@/components/KanbanBoard";

export default function Home() {
  return (
    <main className="flex flex-1 justify-center bg-gradient-to-b from-background to-muted/40 px-4 py-10 font-sans sm:px-6 sm:py-14">
      <KanbanBoard />
    </main>
  );
}
