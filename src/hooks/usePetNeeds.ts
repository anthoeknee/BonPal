import { useEffect } from "react";
import { useGameStore } from "../stores/gameStore";
import { usePetStore } from "../stores/petStore";

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max);

export function usePetNeeds() {
  const tickCount = useGameStore((state) => state.tickCount);

  useEffect(() => {
    if (tickCount === 0) return;

    const snapshot = usePetStore.getState();
    const now = Date.now();
    const secondsSinceInteraction = Math.floor((now - snapshot.lastInteraction) / 1000);

    let happiness = snapshot.happiness;
    let health = snapshot.health;

    if (secondsSinceInteraction > 90) {
      const lonelinessPenalty = Math.min((secondsSinceInteraction - 90) * 0.05, 3);
      happiness = clamp(happiness - lonelinessPenalty);
    }

    if (snapshot.hunger < 20) {
      health = clamp(health - 0.4);
    } else if (snapshot.hunger > 70 && happiness > 70) {
      health = clamp(health + 0.2);
    }

    const updates: Partial<typeof snapshot> = {};

    if (happiness !== snapshot.happiness) updates.happiness = happiness;
    if (health !== snapshot.health) updates.health = health;

    if (Object.keys(updates).length > 0) {
      usePetStore.setState(updates);
    }
  }, [tickCount]);
}
