import { create } from "zustand";
import type { GameSnapshot, GameState } from "../types";
import { loadPetState, PET_STORAGE_KEY, savePetState, usePetStore } from "./petStore";

export const GAME_STORAGE_KEY = "podpal:game-state";

const clampToNumber = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const defaultGameState: GameSnapshot = {
  isPaused: false,
  lastTick: Date.now(),
  tickCount: 0,
};

const buildInitialState = (): GameSnapshot => {
  if (typeof window === "undefined") {
    return { ...defaultGameState };
  }

  const stored = loadGameState();
  if (!stored) {
    return { ...defaultGameState, lastTick: Date.now() };
  }

  return {
    isPaused: Boolean(stored.isPaused),
    lastTick: Date.now(),
    tickCount: clampToNumber(stored.tickCount, 0),
  };
};

export const useGameStore = create<GameState>((set, get) => ({
  ...buildInitialState(),
  actions: {
    tick: () => {
      const { isPaused, lastTick, tickCount, actions } = get();
      if (isPaused) return;

      const now = Date.now();
      const elapsedSeconds = Math.max(1, Math.round((now - lastTick) / 1000));
      const nextTickCount = tickCount + elapsedSeconds;

      set({ tickCount: nextTickCount, lastTick: now });
      usePetStore.getState().actions.decayStats(elapsedSeconds);
      actions.saveGame();
    },

    updateTick: (timestamp: number) => {
      set({ lastTick: timestamp });
    },

    togglePause: () => {
      set((state) => {
        const next = !state.isPaused;
        return {
          isPaused: next,
          lastTick: next ? state.lastTick : Date.now(),
        };
      });
      get().actions.saveGame();
    },

    setPaused: (isPaused: boolean) => {
      set((state) => ({
        isPaused,
        lastTick: isPaused ? state.lastTick : Date.now(),
      }));
      get().actions.saveGame();
    },

    saveGame: () => {
      if (typeof window === "undefined") return;

      const { isPaused, lastTick, tickCount } = get();
      const petState = usePetStore.getState();

      saveGameState({
        isPaused,
        lastTick,
        tickCount,
      });

      savePetState({
        petName: petState.petName,
        hunger: petState.hunger,
        happiness: petState.happiness,
        health: petState.health,
        lastInteraction: petState.lastInteraction,
        traits: petState.traits,
      });
    },

    loadGame: () => {
      if (typeof window === "undefined") return;

      const storedGame = loadGameState();
      const storedPet = loadPetState();

      set((state) => ({
        isPaused: storedGame?.isPaused ?? state.isPaused,
        lastTick: Date.now(),
        tickCount: clampToNumber(storedGame?.tickCount, state.tickCount),
      }));

      if (storedPet) {
        usePetStore.setState({
          petName: storedPet.petName,
          hunger: storedPet.hunger,
          happiness: storedPet.happiness,
          health: storedPet.health,
          lastInteraction: storedPet.lastInteraction ?? Date.now(),
          traits: {
            ...usePetStore.getState().traits,
            ...storedPet.traits,
          },
        });
      }
    },

    reset: () => {
      set({ ...defaultGameState, lastTick: Date.now(), tickCount: 0 });
      usePetStore.getState().actions.reset();

      if (typeof window !== "undefined") {
        localStorage.removeItem(GAME_STORAGE_KEY);
        localStorage.removeItem(PET_STORAGE_KEY);
      }
    },
  },
}));

export function loadGameState(): GameSnapshot | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(GAME_STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as GameSnapshot;
  } catch (error) {
    console.warn("Failed to load game state from storage:", error);
    return null;
  }
}

export function saveGameState(state: GameSnapshot): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Failed to persist game state:", error);
  }
}
