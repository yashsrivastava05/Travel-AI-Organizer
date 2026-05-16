"use client";

import * as React from "react";
import {
  Calculator,
  Calendar,
  CreditCard,
  Settings,
  Smile,
  User,
  Plane,
  ListTodo,
  FileText,
  Plus,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useAppStore } from "@/lib/store";
import { statusLabels } from "@/lib/constants";

export function CommandPalette() {
  const open = useAppStore((state) => state.isCommandPaletteOpen);
  const setOpen = useAppStore((state) => state.setCommandPaletteOpen);
  const setIsQuickAddOpen = useAppStore((state) => state.setQuickAddOpen);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // Exclude text inputs from triggering N shortcut
      const tag = document.activeElement?.tagName.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "n" && !isInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (!open) {
          setIsQuickAddOpen(true);
        }
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, setOpen, setIsQuickAddOpen]);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => {
            setOpen(false);
            setIsQuickAddOpen(true);
          }}>
            <Plus className="mr-2 h-4 w-4" />
            <span>Quick add item</span>
            <CommandShortcut>N</CommandShortcut>
          </CommandItem>
          {/* We would map other specific actions here */}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Filters">
          <CommandItem>
            <ListTodo className="mr-2 h-4 w-4" />
            <span>Show &quot;Need to Buy&quot;</span>
          </CommandItem>
          <CommandItem>
            <Plane className="mr-2 h-4 w-4" />
            <span>Show &quot;Packed&quot;</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
