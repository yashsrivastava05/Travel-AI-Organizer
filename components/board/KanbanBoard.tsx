"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { useLiveQuery } from "dexie-react-hooks";
import { db, TravelItem, Status } from "@/lib/db";
import { ulid } from "ulid";
import { Column } from "./Column";
import { ItemCard, ItemCardDragOverlay } from "./ItemCard";

const COLUMNS: { id: Status; title: string; colorClass: string; textColorClass: string }[] = [
  { id: "need_to_buy", title: "NEED TO BUY", colorClass: "bg-orange-400", textColorClass: "text-orange-400" },
  { id: "missing_essentials", title: "MISSING ESSENTIALS", colorClass: "bg-red-400", textColorClass: "text-red-400" },
  { id: "already_have", title: "ALREADY HAVE", colorClass: "bg-zinc-400", textColorClass: "text-zinc-400" },
  { id: "packed", title: "PACKED", colorClass: "bg-emerald-400", textColorClass: "text-emerald-400" },
  { id: "optional", title: "OPTIONAL", colorClass: "bg-blue-400", textColorClass: "text-blue-400" },
];

export function KanbanBoard({ boardId }: { boardId: string }) {
  const items = useLiveQuery(
    () => db.items.where("boardId").equals(boardId).toArray(),
    [boardId]
  );

  // Local state for optimistic drag-and-drop updates
  const [localItems, setLocalItems] = useState<TravelItem[] | null>(null);
  const [activeItem, setActiveItem] = useState<TravelItem | null>(null);

  useEffect(() => {
    // Sync external DB changes to local state, but only if we are not actively dragging
    if (items && !activeItem) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalItems(items.sort((a, b) => a.order - b.order));
    }
  }, [items, activeItem]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const getItemsByStatus = useCallback(
    (status: Status) => {
      if (!localItems) return [];
      return localItems
        .filter((i) => i.status === status)
        .sort((a, b) => a.order - b.order);
    },
    [localItems]
  );

  if (!localItems) {
    return (
      <div className="flex flex-1 gap-6 p-6 overflow-x-auto h-full items-start">
        {COLUMNS.map((col) => (
          <div key={col.id} className="min-w-[320px] w-[320px] shrink-0 flex flex-col gap-4">
            <div className="flex justify-between items-center py-2">
              <div className="h-4 w-32 bg-zinc-800/50 rounded animate-pulse" />
              <div className="h-4 w-6 bg-zinc-800/50 rounded animate-pulse" />
            </div>
            <div className="space-y-3">
              <div className="h-24 bg-zinc-900/40 border border-zinc-800/50 rounded-lg animate-pulse" />
              <div className="h-20 bg-zinc-900/40 border border-zinc-800/50 rounded-lg animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const item = localItems.find((i) => i.id === active.id);
    if (item) {
      setActiveItem(item);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setLocalItems((prev) => {
      if (!prev) return prev;
      const activeItems = [...prev];
      const activeIdx = activeItems.findIndex((i) => i.id === active.id);
      const activeItem = activeItems[activeIdx];
      const overId = String(over.id);

      const isOverColumn = COLUMNS.some((col) => col.id === overId);
      
      let overIdx = activeItems.findIndex((i) => i.id === overId);
      let newStatus: Status = activeItem.status;

      if (isOverColumn) {
        newStatus = overId as Status;
        activeItems[activeIdx] = { ...activeItem, status: newStatus };
        return activeItems;
      } else if (overIdx !== -1) {
        const overItem = activeItems[overIdx];
        newStatus = overItem.status;
        
        if (activeItem.status !== overItem.status) {
             activeItems[activeIdx] = { ...activeItem, status: newStatus };
             // Moved to a new column, place it next to the over item
             return arrayMove(activeItems, activeIdx, overIdx);
        }
      }
      return prev;
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveItem(null);

    if (!over) return;
    
    // We already optimistically moved everything in DragOver/DragEnd localState
    // Now we need to recalculate sort arrays and persist to Dexie.
    // However, if we just arrayMove the localItems, we must re-calculate `order` for all items in the affected status(es)
    
    setLocalItems((prev) => {
      if (!prev) return prev;
      const activeItems = [...prev];
      const activeIdx = activeItems.findIndex((i) => i.id === active.id);
      const overId = String(over.id);
      const overIdx = activeItems.findIndex((i) => i.id === overId);
      
      let finalItems = activeItems;

      if (overIdx !== -1 && activeIdx !== overIdx) {
          finalItems = arrayMove(activeItems, activeIdx, overIdx);
      }

      // Re-assign order for the active item's new status column
      const itemToSave = finalItems.find(i => i.id === active.id);
      if (!itemToSave) return finalItems;

      const columnItems = finalItems.filter(i => i.status === itemToSave.status);
      const updates = columnItems.map((item, index) => ({
         ...item,
         order: index * 1000,
         updatedAt: Date.now()
      }));
      
      // Persist to Dexie
      db.transaction('rw', db.items, async () => {
         for (const update of updates) {
           await db.items.put(update);
         }
      });
      
      // local items will be synced via useLiveQuery soon anyway, but we return local state
      return finalItems.map(item => {
        const update = updates.find(u => u.id === item.id);
         return update ? update : item;
      });
    });
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: "0.4",
        },
      },
    }),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-1 gap-6 p-6 overflow-x-auto h-full items-start">
        {COLUMNS.map((col) => {
          const colItems = getItemsByStatus(col.id);
          return (
            <Column key={col.id} id={col.id} title={col.title} items={colItems} colorClass={col.colorClass} textColorClass={col.textColorClass} />
          );
        })}
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeItem ? <ItemCardDragOverlay item={activeItem} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
