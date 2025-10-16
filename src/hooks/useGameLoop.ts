import { useEffect } from "react";
import { useGameStore } from "../stores/gameStore";

export function useGameLoop() {
  useEffect(() => {
    const interval = setInterval(() => {
      const { actions } = useGameStore.getState();
      actions.tick();
    }, 1000);

    return () => clearInterval(interval);
  }, []);
}
