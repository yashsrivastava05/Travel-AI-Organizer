"use client";

import { useAppStore } from "@/lib/store";
import { LogOut, Settings, Hash, MoreHorizontal } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";

export function Sidebar() {
  const isSidebarOpen = useAppStore((state) => state.isSidebarOpen);
  const activeBoardId = useAppStore((state) => state.activeBoardId);

  const boards = useLiveQuery(() => db.boards.toArray(), []);
  const items = useLiveQuery(() => activeBoardId ? db.items.where("boardId").equals(activeBoardId).toArray() : [], [activeBoardId]);

  // Aggregate stats
  const electronicsCount = items?.filter(i => i.category.toLowerCase() === "electronics").length || 0;
  const clothingCount = items?.filter(i => i.category.toLowerCase() === "clothing").length || 0;
  const docsCount = items?.filter(i => i.category.toLowerCase() === "documentation" || i.category.toLowerCase() === "docs").length || 0;

  if (!isSidebarOpen) return null;

  return (
    <nav className="w-64 border-r border-zinc-800 p-4 space-y-6 shrink-0 bg-zinc-950/20 hidden md:flex flex-col h-full overflow-y-auto">
      <div>
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Active Journeys</p>
        <div className="space-y-1">
          {boards?.map(board => (
            <div 
              key={board.id} 
              className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer rounded-r-md ${
                board.id === activeBoardId 
                  ? "bg-zinc-800/50 border-l-2 border-blue-500 text-zinc-100" 
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30 border-l-2 border-transparent"
              }`}
              onClick={() => useAppStore.getState().setActiveBoardId(board.id)}
            >
              {board.name}
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Filters</p>
        <ul className="space-y-2 text-sm text-zinc-400">
          <li className="flex items-center justify-between px-3 hover:text-zinc-200 cursor-pointer transition-colors">
            <span>Electronics</span>
            <span className="text-xs text-zinc-600">{electronicsCount}</span>
          </li>
          <li className="flex items-center justify-between px-3 hover:text-zinc-200 cursor-pointer transition-colors">
            <span>Clothing</span>
            <span className="text-xs text-zinc-600">{clothingCount}</span>
          </li>
          <li className="flex items-center justify-between px-3 hover:text-zinc-200 cursor-pointer transition-colors">
            <span>Documentation</span>
            <span className="text-xs text-zinc-600">{docsCount}</span>
          </li>
        </ul>
      </div>

      <div className="mt-auto">
        <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-zinc-800">
          <p className="text-xs font-medium text-blue-400 mb-1">AI Tip</p>
          <p className="text-[11px] text-zinc-500 leading-relaxed italic">&quot;It&apos;s monsoon season in your destination. Consider adding high-capacity dry bags to your &apos;Need to Buy&apos; list.&quot;</p>
        </div>
      </div>
    </nav>
  );
}
