import Dexie, { type EntityTable } from "dexie";
import { ulid } from "ulid";

export type Status =
  | "already_have"
  | "need_to_buy"
  | "packed"
  | "optional"
  | "missing_essentials";

export type Priority = "low" | "medium" | "high";

export interface Board {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface TravelItem {
  id: string;
  boardId: string;
  name: string;
  quantity: number;
  category: string;
  notes?: string;
  tags?: string[];
  priority: Priority;
  weight?: number;
  status: Status;
  order: number;
  createdAt: number;
  updatedAt: number;
}

const db = new Dexie("TravelPackDB") as Dexie & {
  boards: EntityTable<Board, "id">;
  items: EntityTable<TravelItem, "id">;
};

db.version(1).stores({
  boards: "id, createdAt",
  items: "id, boardId, status, priority, order, createdAt, [boardId+status]",
});

export { db };

// Helper to seed a default board if none exists
export async function ensureDefaultBoard() {
  const count = await db.boards.count();
  if (count === 0) {
    const defaultBoardId = ulid();
    await db.boards.add({
      id: defaultBoardId,
      name: "Himachal Trekking (Template)",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    
    // Add template items
    const now = Date.now();
    await db.items.bulkAdd([
      { id: ulid(), boardId: defaultBoardId, name: "Passport & Visa", quantity: 1, category: "Docs", priority: "high", status: "already_have", order: now, createdAt: now, updatedAt: now },
      { id: ulid(), boardId: defaultBoardId, name: "Sony Alpha A7III", quantity: 1, category: "Electronics", priority: "medium", status: "already_have", order: now + 1, createdAt: now, updatedAt: now, notes: "Check battery levels" },
      { id: ulid(), boardId: defaultBoardId, name: "Universal Power Adapter", quantity: 1, category: "Electronics", priority: "high", status: "need_to_buy", order: now + 2, createdAt: now, updatedAt: now },
      { id: ulid(), boardId: defaultBoardId, name: "Hiking Boots (Salomon)", quantity: 1, category: "Clothing", priority: "high", status: "need_to_buy", order: now + 3, createdAt: now, updatedAt: now, notes: "Size 10.5" },
      { id: ulid(), boardId: defaultBoardId, name: "Toothbrush & Kit", quantity: 1, category: "Health", priority: "low", status: "packed", order: now + 4, createdAt: now, updatedAt: now },
      { id: ulid(), boardId: defaultBoardId, name: "Quick-dry Towel", quantity: 1, category: "Health", priority: "medium", status: "packed", order: now + 5, createdAt: now, updatedAt: now },
      { id: ulid(), boardId: defaultBoardId, name: "Thermal Base Layer", quantity: 2, category: "Clothing", priority: "high", status: "optional", order: now + 6, createdAt: now, updatedAt: now, notes: "Essential for Himachal trek at altitude." }
    ]);

    return defaultBoardId;
  } else {
    const firstBoard = await db.boards.orderBy("createdAt").first();
    return firstBoard?.id;
  }
}
