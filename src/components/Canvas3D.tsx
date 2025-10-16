import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import Pet from './Pet'

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#2a2a40" roughness={0.8} metalness={0.1} />
      </mesh>

      <mesh position={[0, -1.5, -5]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>

      <mesh position={[-5, 3.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>
    </group>
  )
}

export default function Canvas3D() {
  return (
    <Canvas shadows style={{ width: '100%', height: '100%' }}>
      <PerspectiveCamera makeDefault position={[4, 3, 4]} fov={50} />
      
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-3, 2, -2]} intensity={0.5} color="#ff69b4" />
      
      <Room />
      <Pet />
      
      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        minDistance={3}
        maxDistance={8}
        maxPolarAngle={Math.PI / 2}
      />
    </Canvas>
  )
}
