export interface ExpressionAtlas {
  texture: string;
  grid: { rows: number; cols: number };
  expressions: Record<string, { row: number; col: number }>;
}

export interface TextureLayer {
  name: string;
  path: string;
  type: "base" | "expression" | "overlay" | "mask";
  atlas?: ExpressionAtlas;
}

export interface PetModelConfig {
  id: string;
  name: string;
  modelPath: string;
  textures: {
    base: TextureLayer;
    expressions?: TextureLayer[];
    overlays?: TextureLayer[];
  };
  scale?: number;
  defaultExpression?: {
    mouth?: string;
    eyes?: string;
  };
  expressionMappings?: {
    happy?: { mouth?: string; eyes?: string };
    sad?: { mouth?: string; eyes?: string };
    hungry?: { mouth?: string; eyes?: string };
    sick?: { mouth?: string; eyes?: string };
    excited?: { mouth?: string; eyes?: string };
  };
}

export const petModels: Record<string, PetModelConfig> = {
  mametchi: {
    id: "mametchi",
    name: "Mametchi",
    modelPath: "/src/assets/models/pets/mametchi/MametchiTamagotchi.fbx",
    scale: 0.01,
    textures: {
      base: {
        name: "skin",
        path: "/src/assets/models/pets/mametchi/Skin.png",
        type: "base",
      },
      expressions: [
        {
          name: "mouth",
          path: "/src/assets/models/pets/mametchi/Mouth.png",
          type: "expression",
          atlas: {
            texture: "/src/assets/models/pets/mametchi/Mouth.png",
            grid: { rows: 4, cols: 4 },
            expressions: {
              neutral: { row: 0, col: 0 },
              smile: { row: 0, col: 1 },
              happy: { row: 0, col: 2 },
              laugh: { row: 0, col: 3 },
              sad: { row: 1, col: 0 },
              frown: { row: 1, col: 1 },
              worried: { row: 1, col: 2 },
              crying: { row: 1, col: 3 },
              surprise: { row: 2, col: 0 },
              open: { row: 2, col: 1 },
              eating: { row: 2, col: 2 },
              tongue: { row: 2, col: 3 },
              sleepy: { row: 3, col: 0 },
              tired: { row: 3, col: 1 },
              sick: { row: 3, col: 2 },
              dead: { row: 3, col: 3 },
            },
          },
        },
        {
          name: "eyes",
          path: "/src/assets/models/pets/mametchi/Eyes.png",
          type: "expression",
          atlas: {
            texture: "/src/assets/models/pets/mametchi/Eyes.png",
            grid: { rows: 4, cols: 4 },
            expressions: {
              neutral: { row: 0, col: 0 },
              happy: { row: 0, col: 1 },
              excited: { row: 0, col: 2 },
              sparkle: { row: 0, col: 3 },
              sad: { row: 1, col: 0 },
              worried: { row: 1, col: 1 },
              crying: { row: 1, col: 2 },
              closed: { row: 1, col: 3 },
              surprise: { row: 2, col: 0 },
              angry: { row: 2, col: 1 },
              dizzy: { row: 2, col: 2 },
              hearts: { row: 2, col: 3 },
              sleepy: { row: 3, col: 0 },
              sleeping: { row: 3, col: 1 },
              sick: { row: 3, col: 2 },
              dead: { row: 3, col: 3 },
            },
          },
        },
      ],
      overlays: [
        {
          name: "blush",
          path: "/src/assets/models/pets/mametchi/Mask-Blush.png",
          type: "overlay",
        },
        {
          name: "cheek",
          path: "/src/assets/models/pets/mametchi/Mask-Cheek.png",
          type: "overlay",
        },
        {
          name: "dirt",
          path: "/src/assets/models/pets/mametchi/Mask-Dirt.png",
          type: "overlay",
        },
      ],
    },
    defaultExpression: {
      mouth: "neutral",
      eyes: "neutral",
    },
    expressionMappings: {
      happy: {
        mouth: "smile",
        eyes: "happy",
      },
      excited: {
        mouth: "laugh",
        eyes: "excited",
      },
      sad: {
        mouth: "sad",
        eyes: "sad",
      },
      hungry: {
        mouth: "worried",
        eyes: "worried",
      },
      sick: {
        mouth: "sick",
        eyes: "sick",
      },
    },
  },
};

export const getExpressionFromStats = (
  hunger: number,
  happiness: number,
  health: number,
): keyof NonNullable<PetModelConfig["expressionMappings"]> => {
  if (health < 30) return "sick";
  if (hunger < 25) return "hungry";
  if (happiness > 85) return "excited";
  if (happiness > 60) return "happy";
  if (happiness < 30) return "sad";
  return "happy";
};
