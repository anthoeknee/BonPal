export interface PetTraits {
  species: string;
  color: string;
  personality: "playful" | "gentle" | "curious";
  favoriteFood: string;
}

export interface PetActions {
  feed: () => void;
  play: () => void;
  clean: () => void;
  decayStats: (elapsedSeconds?: number) => void;
  reset: () => void;
}

export interface PetState {
  petName: string;
  hunger: number;
  happiness: number;
  health: number;
  lastInteraction: number;
  traits: PetTraits;
  actions: PetActions;
}

export interface GameActions {
  tick: () => void;
  updateTick: (timestamp: number) => void;
  togglePause: () => void;
  setPaused: (isPaused: boolean) => void;
  saveGame: () => void;
  loadGame: () => void;
  reset: () => void;
}

export interface GameState {
  isPaused: boolean;
  lastTick: number;
  tickCount: number;
  actions: GameActions;
}

export type PetSnapshot = Omit<PetState, "actions">;
export type GameSnapshot = Omit<GameState, "actions">;
