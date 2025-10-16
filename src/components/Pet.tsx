import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { BufferGeometry, Group, Mesh, MeshBasicMaterial } from 'three'
import { usePetStore } from '../stores/petStore'

export default function Pet() {
  const bodyRef = useRef<Mesh>(null)
  const auraRef = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null)
  const groupRef = useRef<Group>(null)

  const { hunger, happiness, health, baseColor } = usePetStore((state) => ({
    hunger: state.hunger,
    happiness: state.happiness,
    health: state.health,
    baseColor: state.traits.color,
  }))

  const bodyColor = useMemo(() => {
    if (health < 30) return '#ff6b6b'
    if (happiness > 75 && hunger > 65) return '#7ef9c0'
    if (hunger < 25) return '#ffd166'
    return baseColor
  }, [health, happiness, hunger, baseColor])

  const bodyScale = useMemo(() => 0.9 + (health / 100) * 0.3, [health])

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()
    const mood = happiness / 100

    if (groupRef.current) {
      groupRef.current.position.y = 0.4 + Math.sin(time * 2) * (0.1 + mood * 0.1)
      groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.3
    }

    if (bodyRef.current) {
      bodyRef.current.rotation.z = happiness > 80 ? Math.sin(time * 3) * 0.1 : 0
    }

    if (auraRef.current && auraRef.current.material) {
      const hungerPulse = 1 + (Math.max(0, 60 - hunger) / 60) * 0.3
      auraRef.current.scale.setScalar(hungerPulse)
      const material = auraRef.current.material as MeshBasicMaterial
      material.transparent = true
      material.opacity = 0.2 + (Math.max(0, 80 - hunger) / 100) * 0.3
    }
  })

  return (
    <group ref={groupRef} castShadow position={[0, -0.8, 0]}>
      <mesh ref={bodyRef} castShadow receiveShadow scale={bodyScale} position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color={bodyColor} roughness={0.45} metalness={0.1} />
      </mesh>

      <mesh position={[0.3, 1.1, 0.6]} scale={0.12}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#222" emissive="#111" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[-0.3, 1.1, 0.6]} scale={0.12}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#222" emissive="#111" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 0.6, 0.7]} scale={[0.4, 0.08, 0.1]} rotation={[0, 0, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#333" roughness={1} />
      </mesh>

      <mesh ref={auraRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.9, 32]} />
        <meshBasicMaterial color="#ff8fab" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}
