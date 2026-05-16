"use client";

import { useState } from "react";
import { ImportExport } from "@/components/ImportExport";
import { AssistantDialog } from "@/components/AssistantDialog";
import { Button } from "@/components/ui/button";
import { PackageOpen, Sun, Moon } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";

export function Header() {
  const { theme, setTheme } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true);
    }
    return () => { isMounted = false; };
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <header className="h-16 sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md shrink-0">
      <div className="container mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-lg text-white shadow-inner shadow-white/20">V</div>
          <h1 className="text-lg font-semibold tracking-tight">Voyage<span className="text-blue-500">Sync</span></h1>
          <span className="ml-4 px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-400 uppercase tracking-widest hidden sm:inline-block">Local-First</span>
        </div>
        
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
           <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-md text-xs text-zinc-400 hidden sm:flex">
             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
             Database: IndexedDB Ready
           </div>
           <ImportExport />
           <Button onClick={() => {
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
           }} className="bg-blue-600 hover:bg-blue-500 text-white rounded-md text-xs font-medium h-9 px-4 hidden sm:flex">
             New Trip
           </Button>
           <AssistantDialog />
           <div className="h-4 w-px bg-zinc-800 mx-1"></div>
           <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg" onClick={toggleTheme}>
              {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
           </Button>
        </div>
      </div>
    </header>
  );
}
