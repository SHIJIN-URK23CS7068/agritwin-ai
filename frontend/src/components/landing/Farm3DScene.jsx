import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

// A stylized "holographic digital-twin network" globe -- glowing wireframe
// sphere + sensor nodes connected by arcs -- rather than a photorealistic
// Earth (no texture asset available, and this fits the IoT/digital-twin
// theme better than a literal globe would).
function Globe() {
  const wireRef = useRef()
  const nodes = useMemo(() => {
    const pts = []
    for (let i = 0; i < 10; i++) {
      const phi = Math.acos(-1 + (2 * i) / 10)
      const theta = Math.sqrt(10 * Math.PI) * phi
      pts.push(new THREE.Vector3().setFromSphericalCoords(1.62, phi, theta))
    }
    return pts
  }, [])

  useFrame((_, delta) => {
    if (wireRef.current) wireRef.current.rotation.y += delta * 0.12
  })

  return (
    <group position={[0.6, 1.7, -4.5]} scale={1.4}>
      <mesh>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshStandardMaterial color="#07111f" emissive="#0b3b2e" emissiveIntensity={0.6} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1.62, 2]} />
        <meshBasicMaterial color="#22c55e" wireframe transparent opacity={0.35} />
      </mesh>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#38bdf8' : '#84cc16'} />
        </mesh>
      ))}
    </group>
  )
}

function Cloud({ position, scale = 1, speed = 0.15 }) {
  const ref = useRef()
  const start = position[0]
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.x = start + Math.sin(clock.elapsedTime * speed) * 0.6
  })
  return (
    <group ref={ref} position={position} scale={scale}>
      {[[0, 0, 0], [0.35, 0.08, 0.1], [-0.35, 0.05, -0.1], [0.15, -0.05, 0.2]].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.3, 12, 12]} />
          <meshStandardMaterial color="#e5e7eb" transparent opacity={0.55} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.5, 6]} />
        <meshStandardMaterial color="#5b3a29" />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.32, 0.7, 8]} />
        <meshStandardMaterial color="#16a34a" />
      </mesh>
    </group>
  )
}

function SensorTower({ position }) {
  const glowRef = useRef()
  useFrame(({ clock }) => {
    if (glowRef.current) glowRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.15)
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={glowRef} position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} />
      </mesh>
      <pointLight position={[0, 0.72, 0]} color="#38bdf8" intensity={0.6} distance={1.2} />
    </group>
  )
}

function Windmill({ position }) {
  const bladesRef = useRef()
  useFrame((_, delta) => {
    if (bladesRef.current) bladesRef.current.rotation.z += delta * 1.5
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 1, 6]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <group ref={bladesRef} position={[0, 1, 0.06]}>
        {[0, 120, 240].map((deg) => (
          <mesh key={deg} rotation={[0, 0, THREE.MathUtils.degToRad(deg)]} position={[0, 0.22, 0]}>
            <boxGeometry args={[0.06, 0.44, 0.02]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Greenhouse({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.9, 0.4, 0.6]} />
        <meshPhysicalMaterial color="#a5f3fc" transparent opacity={0.35} roughness={0.1} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.55, 0.3, 4]} />
        <meshPhysicalMaterial color="#a5f3fc" transparent opacity={0.35} roughness={0.1} />
      </mesh>
    </group>
  )
}

function WaterTank({ position }) {
  return (
    <group position={position}>
      {[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.25, z]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.35, 12]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  )
}

function FarmHouse({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.55, 0.4, 0.5]} />
        <meshStandardMaterial color="#f5f5f4" />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.42, 0.3, 4]} />
        <meshStandardMaterial color="#166534" />
      </mesh>
    </group>
  )
}

function Tractor({ position }) {
  return (
    <group position={position} rotation={[0, 0.4, 0]} scale={0.85}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.4, 0.18, 0.2]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <mesh position={[0.12, 0.28, 0]}>
        <boxGeometry args={[0.16, 0.14, 0.18]} />
        <meshStandardMaterial color="#166534" />
      </mesh>
      {[[-0.14, 0.02, 0.11], [-0.14, 0.02, -0.11], [0.14, 0.02, 0.11], [0.14, 0.02, -0.11]].map((p, i) => (
        <mesh key={i} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 12]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      ))}
    </group>
  )
}

function CropRows() {
  const rows = useMemo(() => {
    const arr = []
    for (let x = -0.9; x <= 0.9; x += 0.18) {
      for (let z = -0.35; z <= 0.35; z += 0.18) {
        arr.push([x, 0.04, z])
      }
    }
    return arr
  }, [])
  return (
    <group position={[-0.9, 0.05, 0.9]}>
      {rows.map((p, i) => (
        <mesh key={i} position={p}>
          <coneGeometry args={[0.05, 0.1, 5]} />
          <meshStandardMaterial color="#4ade80" />
        </mesh>
      ))}
    </group>
  )
}

function FloatingIsland() {
  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.5}>
      <group position={[-0.4, -0.3, 0]}>
        {/* island base */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[1.9, 1.1, 0.9, 8]} />
          <meshStandardMaterial color="#5b3a29" roughness={1} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[1.95, 1.95, 0.14, 8]} />
          <meshStandardMaterial color="#22c55e" roughness={0.9} />
        </mesh>

        <Greenhouse position={[0.5, 0.02, -0.3]} />
        <WaterTank position={[-0.7, 0.02, -0.5]} />
        <FarmHouse position={[-0.4, 0.02, 0.6]} />
        <Windmill position={[1.1, 0.02, 0.6]} />
        <Tractor position={[0.2, 0.02, 0.9]} />
        <CropRows />
        <SensorTower position={[1.4, 0.02, -0.9]} />
        <SensorTower position={[-1.5, 0.02, 0.2]} />
        <Tree position={[-1.1, 0.02, -0.9]} scale={0.9} />
        <Tree position={[1.3, 0.02, 0.1]} scale={0.75} />
        <Tree position={[-0.2, 0.02, -1.1]} scale={0.85} />
      </group>
    </Float>
  )
}

function ParallaxRig({ children }) {
  const group = useRef()
  useFrame(({ pointer }) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.25, 0.04)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.12, 0.04)
  })
  return <group ref={group}>{children}</group>
}

export default function Farm3DScene() {
  return (
    <Canvas camera={{ position: [0, 1.2, 6.5], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 2]} intensity={1.1} color="#ffffff" />
      <pointLight position={[-3, 2, -2]} intensity={0.8} color="#38bdf8" />
      <pointLight position={[2, -1, 3]} intensity={0.6} color="#22c55e" />

      <Suspense fallback={null}>
        <ParallaxRig>
          <Globe />
          <FloatingIsland />
          <Float speed={0.6} floatIntensity={0.8}>
            <Cloud position={[-1.8, 1.6, -1]} scale={0.9} speed={0.12} />
          </Float>
          <Float speed={0.5} floatIntensity={0.6}>
            <Cloud position={[1.6, 1.9, 0.5]} scale={0.7} speed={0.18} />
          </Float>
        </ParallaxRig>
        <Sparkles count={60} scale={[8, 5, 6]} size={1.5} speed={0.3} color="#22c55e" opacity={0.4} />
      </Suspense>
    </Canvas>
  )
}
