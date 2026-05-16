"use client";

import { useAppStore } from "@/lib/store";
import { useInitializeApp } from "@/hooks/use-initialize-app";
import { Header } from "@/components/Header";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { CommandPalette } from "@/components/CommandPalette";
import { QuickAddDialog } from "@/components/QuickAddDialog";
import { Sidebar } from "@/components/Sidebar";

import { InlineParser } from "@/components/InlineParser";

export default function Page() {
  useInitializeApp();
  const activeBoardId = useAppStore((state) => state.activeBoardId);

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-600/30 selection:text-blue-200 overflow-hidden">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0">
          {activeBoardId ? (
            <>
              <KanbanBoard boardId={activeBoardId} />
              <InlineParser />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 gap-6">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl">
                  <div className="w-6 h-6 rounded-md bg-blue-600/20 text-blue-500 flex items-center justify-center font-bold font-mono">V</div>
              </div>
              <div className="text-center">
                <h2 className="text-zinc-200 font-semibold mb-2">Welcome to VoyageSync</h2>
                <p className="text-sm text-zinc-500 max-w-sm">Create a new trip to start organizing your gear and planning your journey.</p>
              </div>
              <button 
                onClick={() => {
                  const name = prompt("Enter new trip name (e.g. Kyoto Spring Solo):");
                  if (name?.trim()) {
                    import("ulid").then(({ ulid }) => {
                      const newId = ulid();
                      import("@/lib/db").then(({ db }) => {
                        db.boards.add({ id: newId, name: name.trim(), createdAt: Date.now(), updatedAt: Date.now() }).then(() => {
                          useAppStore.getState().setActiveBoardId(newId);
                        });
                      });
                    });
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-sm font-medium shadow-lg shadow-blue-900/20 transition-all"
              >
                Create New Trip
              </button>
            </div>
          )}
        </main>
      </div>
      
      <CommandPalette />
      <QuickAddDialog />
    </div>
  );
}
