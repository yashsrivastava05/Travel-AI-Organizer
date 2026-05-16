"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { ensureDefaultBoard } from "@/lib/db";

export function useInitializeApp() {
  const activeBoardId = useAppStore((state) => state.activeBoardId);
  const setActiveBoardId = useAppStore((state) => state.setActiveBoardId);

  useEffect(() => {
    async function init() {
      if (!activeBoardId) {
        const id = await ensureDefaultBoard();
        if (id) {
          setActiveBoardId(id);
        }
      }
    }
    init();
  }, [activeBoardId, setActiveBoardId]);
}
