import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { BufferGeometry, Group, MeshBasicMaterial, Mesh as ThreeMesh } from "three";
import { useShallow } from "zustand/react/shallow";
import { usePetModel } from "../hooks/usePetModel";
import { usePetStore } from "../stores/petStore";

export default function Pet() {
  const auraRef = useRef<ThreeMesh<BufferGeometry, MeshBasicMaterial>>(null);
  const groupRef = useRef<Group>(null);

  const { hunger, happiness, health } = usePetStore(
    useShallow((state) => ({
      hunger: state.hunger,
      happiness: state.happiness,
      health: state.health,
    })),
  );

  const { model } = usePetModel({
    petId: "mametchi",
    hunger,
    happiness,
    health,
  });

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const mood = happiness / 100;

    if (groupRef.current) {
      groupRef.current.position.y = 0.4 + Math.sin(time * 2) * (0.1 + mood * 0.1);
      groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.3;
    }

    if (model && happiness > 80) {
      model.rotation.z = Math.sin(time * 3) * 0.1;
    }

    if (auraRef.current?.material) {
      const hungerPulse = 1 + (Math.max(0, 60 - hunger) / 60) * 0.3;
      auraRef.current.scale.setScalar(hungerPulse);
      const material = auraRef.current.material as MeshBasicMaterial;
      material.transparent = true;
      material.opacity = 0.2 + (Math.max(0, 80 - hunger) / 100) * 0.3;
    }
  });

  return (
    <group ref={groupRef} castShadow position={[0, -0.8, 0]}>
      {model ? (
        <primitive object={model} castShadow receiveShadow />
      ) : (
        <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial color="#ff6bd6" roughness={0.45} metalness={0.1} />
        </mesh>
      )}

      <mesh ref={auraRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.9, 32]} />
        <meshBasicMaterial color="#ff8fab" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}
