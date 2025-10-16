import type * as THREE from "three";
import type { ExpressionAtlas } from "../config/petModels";

export interface UVOffset {
  offsetX: number;
  offsetY: number;
  repeatX: number;
  repeatY: number;
}

export function calculateUVOffset(atlas: ExpressionAtlas, expressionName: string): UVOffset | null {
  const expression = atlas.expressions[expressionName];
  if (!expression) return null;

  const { rows, cols } = atlas.grid;
  const { row, col } = expression;

  return {
    offsetX: col / cols,
    offsetY: 1 - (row + 1) / rows,
    repeatX: 1 / cols,
    repeatY: 1 / rows,
  };
}

export function applyUVOffset(texture: THREE.Texture, offset: UVOffset): void {
  texture.offset.set(offset.offsetX, offset.offsetY);
  texture.repeat.set(offset.repeatX, offset.repeatY);
  texture.needsUpdate = true;
}
