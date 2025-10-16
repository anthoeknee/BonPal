import { create } from "zustand";
import type { PetSnapshot, PetState } from "../types";

export const PET_STORAGE_KEY = "podpal:pet-state";

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max);

const defaultPetState: PetSnapshot = {
  petName: "PodPal",
  hunger: 80,
  happiness: 80,
  health: 100,
  lastInteraction: Date.now(),
  traits: {
    species: "Pod Creature",
    color: "#ff6bd6",
    personality: "playful",
    favoriteFood: "Energy Pods",
  },
};

const toSnapshot = (state: PetState): PetSnapshot => ({
  petName: state.petName,
  hunger: state.hunger,
  happiness: state.happiness,
  health: state.health,
  lastInteraction: state.lastInteraction,
  traits: state.traits,
});

const buildInitialState = (): PetSnapshot => {
  if (typeof window === "undefined") {
    return { ...defaultPetState };
  }

  const stored = loadPetState();
  if (!stored) {
    return { ...defaultPetState, lastInteraction: Date.now() };
  }

  return {
    ...defaultPetState,
    ...stored,
    traits: {
      ...defaultPetState.traits,
      ...stored.traits,
    },
    lastInteraction: stored.lastInteraction ?? Date.now(),
  };
};

export const usePetStore = create<PetState>((set, get) => ({
  ...buildInitialState(),
  actions: {
    feed: () => {
      set((state) => ({
        hunger: clamp(state.hunger + 20),
        happiness: clamp(state.happiness + 5),
        lastInteraction: Date.now(),
      }));
      savePetState(toSnapshot(get()));
    },

    play: () => {
      set((state) => ({
        happiness: clamp(state.happiness + 15),
        hunger: clamp(state.hunger - 5),
        lastInteraction: Date.now(),
      }));
      savePetState(toSnapshot(get()));
    },

    clean: () => {
      set((state) => ({
        health: clamp(state.health + 15),
        happiness: clamp(state.happiness + 5),
        lastInteraction: Date.now(),
      }));
      savePetState(toSnapshot(get()));
    },

    decayStats: (elapsedSeconds = 1) => {
      set((state) => {
        let healthDecay = 0.3 * elapsedSeconds;

        if (state.hunger < 30) healthDecay += 0.5 * elapsedSeconds;
        if (state.happiness < 30) healthDecay += 0.3 * elapsedSeconds;

        return {
          hunger: clamp(state.hunger - 1 * elapsedSeconds, 0, 100),
          happiness: clamp(state.happiness - 0.5 * elapsedSeconds, 0, 100),
          health: clamp(state.health - healthDecay, 0, 100),
        };
      });
    },

    reset: () => {
      const next = { ...defaultPetState, lastInteraction: Date.now() };
      set(next);
      savePetState(next);
    },
  },
}));

export function loadPetState(): PetSnapshot | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(PET_STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as PetSnapshot;
  } catch (error) {
    console.warn("Failed to load pet state from storage:", error);
    return null;
  }
}

export function savePetState(state: PetSnapshot): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Failed to persist pet state:", error);
  }
}
