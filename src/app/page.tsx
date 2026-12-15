import KanbanBoard from "@/components/KanbanBoard";

export default function Home() {
  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-6 py-12 font-sans dark:bg-black">
      <KanbanBoard />
    </main>
  );
}
