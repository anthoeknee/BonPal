import { useFBX, useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getExpressionFromStats, type PetModelConfig, petModels } from "../config/petModels";
import { applyUVOffset, calculateUVOffset } from "../utils/expressionAtlas";

interface UsePetModelOptions {
  petId: string;
  hunger: number;
  happiness: number;
  health: number;
}

interface PetModelResult {
  model: THREE.Group | null;
  config: PetModelConfig;
  setExpression: (part: "mouth" | "eyes", expressionName: string) => void;
}

export function usePetModel({
  petId,
  hunger,
  happiness,
  health,
}: UsePetModelOptions): PetModelResult {
  const config = useMemo(() => petModels[petId], [petId]);

  if (!config) {
    throw new Error(`Pet model config not found for petId: ${petId}`);
  }

  const fbx = useFBX(config.modelPath);
  const model = useMemo(() => {
    const cloned = fbx.clone();
    console.log("FBX Model loaded:", cloned);
    console.log("Model children:", cloned.children);
    
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        if (mesh.material) {
          const oldMaterial = mesh.material;
          const newMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.7,
            metalness: 0.1,
          });
          
          if (Array.isArray(oldMaterial)) {
            oldMaterial.forEach((mat) => mat.dispose());
          } else {
            oldMaterial.dispose();
          }
          
          mesh.material = newMaterial;
        }
      }
    });
    
    return cloned;
  }, [fbx]);

  const baseTexture = useTexture(config.textures.base.path);

  const texturePaths = useMemo(() => {
    const paths: string[] = [];
    if (config.textures.expressions) {
      for (const expr of config.textures.expressions) {
        paths.push(expr.path);
      }
    }
    return paths;
  }, [config.textures.expressions]);

  const loadedTextures = useTexture(texturePaths);

  const expressionTextures = useMemo(() => {
    const textures: Record<string, THREE.Texture> = {};
    if (config.textures.expressions) {
      config.textures.expressions.forEach((expr, index) => {
        const texture = Array.isArray(loadedTextures) ? loadedTextures[index] : loadedTextures;
        if (texture) {
          textures[expr.name] = texture;
        }
      });
    }
    return textures;
  }, [config.textures.expressions, loadedTextures]);

  const expressionTexturesRef = useRef<Record<string, THREE.Texture>>(expressionTextures);

  useEffect(() => {
    expressionTexturesRef.current = expressionTextures;
  }, [expressionTextures]);

  const setExpression = useMemo(
    () => (part: "mouth" | "eyes", expressionName: string) => {
      const expressionLayer = config.textures.expressions?.find((e) => e.name === part);
      if (!expressionLayer?.atlas) return;

      const texture = expressionTexturesRef.current[part];
      if (!texture) return;

      const uvOffset = calculateUVOffset(expressionLayer.atlas, expressionName);
      if (uvOffset) {
        applyUVOffset(texture, uvOffset);
      }
    },
    [config],
  );

  useEffect(() => {
    if (model && baseTexture) {
      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.material && mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.map = baseTexture;
            mesh.material.needsUpdate = true;
          }
        }
      });
    }
  }, [model, baseTexture]);

  useEffect(() => {
    const moodExpression = getExpressionFromStats(hunger, happiness, health);
    const mapping = config.expressionMappings?.[moodExpression];

    if (mapping) {
      if (mapping.mouth) setExpression("mouth", mapping.mouth);
      if (mapping.eyes) setExpression("eyes", mapping.eyes);
    }
  }, [hunger, happiness, health, config, setExpression]);

  useEffect(() => {
    if (config.scale && model) {
      model.scale.setScalar(config.scale);
    }
  }, [model, config.scale]);

  return {
    model,
    config,
    setExpression,
  };
}
