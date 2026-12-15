import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Line, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const LAND = [
  { name: 'Northreach', points: [[-10,-2.2],[-9.3,-3.8],[-7.7,-4.5],[-6.2,-4.1],[-5.4,-3.4],[-4.1,-3.5],[-3.2,-2.3],[-3.8,-1.2],[-2.6,-.2],[-3.4,.8],[-4.7,.9],[-5.2,1.8],[-6.2,2],[-6.8,.7],[-8.2,.1],[-9,-1.1]] },
  { name: 'Southreach', points: [[-4.4,-.1],[-3.2,.2],[-2.7,1.3],[-3.1,2.3],[-2.5,3.1],[-3.2,4.2],[-3.8,5.1],[-4.6,4.3],[-4.4,3.2],[-5.2,2.4],[-4.8,1.5],[-5.3,.8]] },
  { name: 'West Isles', points: [[-1.8,-2.2],[-1.2,-2.9],[-.3,-2.7],[.2,-2.1],[-.4,-1.6],[-1.3,-1.7]] },
  { name: 'The Old World', points: [[-.8,-1.1],[.5,-2],[1.6,-1.7],[2.3,-.8],[2, .1],[2.7,1.3],[2.2,2.8],[1.4,3.5],[.8,2.9],[.4,1.7],[-.6,1.3],[-1, .2],[-1.7,-.3]] },
  { name: 'Eastreach', points: [[1,-3.1],[2.4,-4.4],[4.1,-4.7],[5.8,-4.3],[7,-4.6],[8.7,-3.7],[9.8,-3.1],[9.1,-2.2],[8,-2.4],[7.1,-1.5],[6.2,-1.9],[5.2,-1.1],[4.4,-1.8],[3.2,-1.3],[2.4,-2],[1.4,-1.8]] },
  { name: 'The Archipelago', points: [[6.2,-.2],[7.1,-.5],[7.6,.4],[7.1,1],[6.5,.8]] },
  { name: 'South Isles', points: [[7.4,3],[8.8,2.7],[9.7,3.2],[9.3,4.1],[8,4.3],[7.2,3.8]] },
]

function makeLandGeometry(points) {
  const shape = new THREE.Shape()

  points.forEach(([x, z], index) => {
    if (index) shape.lineTo(x, -z)
    else shape.moveTo(x, -z)
  })

  shape.closePath()

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.19,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.08,
    curveSegments: 1,
  })
}

function Landmass({ region }) {
  const geometry = useMemo(
    () => makeLandGeometry(region.points),
    [region],
  )

  const contours = useMemo(() => {
    const cx =
      region.points.reduce((sum, point) => sum + point[0], 0) /
      region.points.length

    const cz =
      region.points.reduce((sum, point) => sum + point[1], 0) /
      region.points.length

    return [0.78, 0.56].map((scale) =>
      region.points.map(([x, z]) => [
        cx + (x - cx) * scale,
        0.285,
        cz + (z - cz) * scale,
      ]),
    )
  }, [region])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group>
      <mesh
        geometry={geometry}
        position={[0, 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#ded0aa"
          roughness={0.88}
          metalness={0.03}
        />
      </mesh>

      {contours.map((points, index) => (
        <Line
          key={index}
          points={points}
          color="#ad9870"
          lineWidth={0.7}
          transparent
          opacity={0.68}
        />
      ))}
    </group>
  )
}

function MapGrid() {
  const lines = useMemo(() => {
    const paths = []

    for (let z = -5; z <= 5; z += 2) {
      paths.push([[-10.8, 0.035, z], [10.8, 0.035, z]])
    }

    for (let x = -10; x <= 10; x += 3) {
      paths.push([[x, 0.035, -5.7], [x, 0.035, 5.7]])
    }

    return paths
  }, [])

  return (
    <>
      {lines.map((points, index) => (
        <Line
          key={index}
          points={points}
          color="#8a7862"
          lineWidth={0.45}
          transparent
          opacity={0.2}
        />
      ))}
    </>
  )
}

function Routes() {
  const routes = [
    [[-7.1, -.1], [-4.2, -1.5], [0, -1.1], [4.7, -.3], [7.1, .4]],
    [[-4.2, -1.5], [-2.8, 1], [.2, 2.6], [4.1, 2.3], [7.8, 3.4]],
    [[0, -1.1], [1.4, 1.4], [4.7, -.3], [7.1, .4]],
  ]

  return (
    <>
      {routes.map((route, index) => (
        <Line
          key={index}
          points={route.map(([x, z]) => [x, 0.31, z])}
          color="#9b7657"
          lineWidth={1}
          dashed
          dashSize={0.12}
          gapSize={0.11}
          transparent
          opacity={0.76}
        />
      ))}
    </>
  )
}

function Compass() {
  return (
    <group position={[-9.6, 0.42, 4.8]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 12]} />
        <meshStandardMaterial
          color="#443641"
          metalness={0.35}
          roughness={0.56}
        />
      </mesh>

      <mesh position={[0, 0.06, 0]}>
        <coneGeometry args={[0.19, 0.65, 4]} />
        <meshStandardMaterial
          color="#c7a66c"
          metalness={0.68}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0.065, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.14, 0.52, 4]} />
        <meshStandardMaterial
          color="#74908a"
          metalness={0.45}
          roughness={0.4}
        />
      </mesh>

      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.12, 10, 8]} />
        <meshStandardMaterial
          color="#ead9ad"
          metalness={0.7}
          roughness={0.24}
        />
      </mesh>
    </group>
  )
}

function Dust() {
  const geometry = useMemo(() => {
    const points = new Float32Array(72 * 3)

    for (let i = 0; i < 72; i++) {
      points[i * 3] = Math.sin(i * 17.13) * 12
      points[i * 3 + 1] = 1.1 + (i % 7) * 0.31
      points[i * 3 + 2] = Math.cos(i * 11.71) * 7
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(points, 3))
    return geo
  }, [])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#f1dfb9"
        size={0.035}
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

function BrassPin({ section, selected, onSelect }) {
  const [x, z] = section.position
  const orb = useRef()
  const glow = useRef()
  const { invalidate } = useThree()

  useEffect(() => invalidate(), [selected, invalidate])

  useFrame((_, delta) => {
    if (!orb.current) return

    const targetScale = selected ? 1.28 : 1
    const scale = THREE.MathUtils.damp(
      orb.current.scale.x,
      targetScale,
      10,
      delta,
    )

    orb.current.scale.setScalar(scale)

    if (glow.current) {
      glow.current.emissiveIntensity = THREE.MathUtils.damp(
        glow.current.emissiveIntensity,
        selected ? 0.75 : 0.13,
        8,
        delta,
      )
    }

    if (Math.abs(scale - targetScale) > 0.003) invalidate()
  })

  return (
    <group
      position={[x, 0.42, z]}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(section.id)
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh position={[0, -0.21, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.13, 0.48, 8]} />
        <meshStandardMaterial
          color="#a97842"
          metalness={0.8}
          roughness={0.28}
        />
      </mesh>

      <group ref={orb} position={[0, 0.12, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 12, 10]} />
          <meshStandardMaterial
            ref={glow}
            color={selected ? '#f0d390' : '#c59b5d'}
            metalness={0.85}
            roughness={0.23}
            emissive="#664224"
            emissiveIntensity={0.13}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.026, 6, 16]} />
          <meshStandardMaterial
            color="#e0c58c"
            metalness={0.8}
            roughness={0.27}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial
            color="#f4e6c7"
            emissive="#b99052"
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
    </group>
  )
}

function CameraRig({ selected, onSettled }) {
  const { camera, invalidate, size } = useThree()
  const lookAt = useRef(new THREE.Vector3(0, 0, 0))
  const settledKey = useRef(null)
  const key = selected?.id ?? 'overview'
  const mobile = size.width < 680

  const destination = useMemo(() => {
    if (!selected) {
      return {
        position: mobile ? [0, 31, 36] : [0, 15, 21],
        target: [0, 0, 0],
      }
    }

    const [x, z] = selected.position

    return {
      position: mobile
        ? [x + 0.4, 8.3, z + 10.8]
        : [x + 0.15, 6.3, z + 8.2],
      target: [x, 0.15, z],
    }
  }, [selected, mobile])

  const goalPosition = useMemo(
    () => new THREE.Vector3(...destination.position),
    [destination],
  )

  const goalTarget = useMemo(
    () => new THREE.Vector3(...destination.target),
    [destination],
  )

  useEffect(() => {
    settledKey.current = null
    invalidate()
  }, [key, destination, invalidate])

  useFrame((_, delta) => {
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const ease = reduced ? 1 : 1 - Math.exp(-4.8 * delta)

    camera.position.lerp(goalPosition, ease)
    lookAt.current.lerp(goalTarget, ease)
    camera.lookAt(lookAt.current)

    const done =
      camera.position.distanceTo(goalPosition) < 0.035 &&
      lookAt.current.distanceTo(goalTarget) < 0.025

    if (done) {
      camera.position.copy(goalPosition)
      lookAt.current.copy(goalTarget)

      if (settledKey.current !== key) {
        settledKey.current = key
        onSettled(key)
      }
    } else {
      invalidate()
    }
  })

  return null
}

function AtlasWorld({ sections, selected, onSelect, onSettled }) {
  return (
    <>
      <color attach="background" args={['#29242c']} />
      <fog attach="fog" args={['#29242c', 28, 62]} />

      <ambientLight intensity={0.78} color="#eadcc1" />
      <hemisphereLight args={['#f0dfc0', '#322733', 1.0]} />
      <directionalLight
        castShadow
        position={[-7, 14, 8]}
        intensity={2.4}
        color="#ffe4b6"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <pointLight
        position={[8, 6, -3]}
        intensity={1.2}
        color="#7da39b"
        distance={24}
      />

      <CameraRig selected={selected} onSettled={onSettled} />

      <group>
        <RoundedBox
          args={[23.2, 0.58, 13.7]}
          radius={0.28}
          smoothness={2}
          position={[0, -0.12, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#3c3038"
            metalness={0.48}
            roughness={0.4}
          />
        </RoundedBox>

        <mesh
          position={[0, 0.185, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[22.65, 13.15]} />
          <meshStandardMaterial
            color="#5d4b49"
            metalness={0.13}
            roughness={0.82}
          />
        </mesh>

        <MapGrid />
        {LAND.map((region) => (
          <Landmass key={region.name} region={region} />
        ))}
        <Routes />
        <Compass />

        {sections.map((section) => (
          <BrassPin
            key={section.id}
            section={section}
            selected={selected?.id === section.id}
            onSelect={onSelect}
          />
        ))}

        <Dust />
        <ContactShadows
          position={[0, -0.02, 0]}
          opacity={0.3}
          scale={26}
          blur={2.4}
          far={11}
          resolution={256}
        />
      </group>
    </>
  )
}

export default function AtlasScene({
  sections,
  selected,
  onSelect,
  onSettled,
}) {
  return (
    <Canvas
      className="atlas-canvas"
      frameloop="demand"
      dpr={[1, 1.5]}
      shadows
      camera={{
        position: [0, 15, 21],
        fov: 38,
        near: 0.1,
        far: 90,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      fallback={
        <div className="canvas-fallback">
          The atlas needs WebGL. Use the section menu to explore the portfolio.
        </div>
      }
    >
      <AtlasWorld
        sections={sections}
        selected={selected}
        onSelect={onSelect}
        onSettled={onSettled}
      />
    </Canvas>
  )
}