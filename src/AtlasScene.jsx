import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, Line, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const LAND = [
  { name: 'Archive', sectionId: 'archive', color: '#c9b28b', contourColor: '#8d795a', points: [[-10,.4],[-9.3,-1],[-7.7,-1.5],[-6.2,-.9],[-5.6,.4],[-6.3,1.8],[-7.8,2.2],[-9.3,1.6]] },
  { name: 'Workshop', sectionId: 'workshop', color: '#a8b39a', contourColor: '#68775f', points: [[-4.6,3.2],[-3.3,2.8],[-2.1,3.5],[-1.7,4.6],[-2.6,5.4],[-4,5.2],[-4.8,4.3]] },
  { name: 'Instrument Room', sectionId: 'instruments', color: '#b7a3a0', contourColor: '#806b69', points: [[-6.2,-2.1],[-5,-2.9],[-3.6,-2.6],[-2.8,-1.6],[-3.1,-0.4],[-4.5,-0.1],[-5.8,-0.7]] },
  { name: 'Expeditions', sectionId: 'expeditions', color: '#92aaa1', contourColor: '#5d756d', points: [[2.5,-4.2],[4,-4.7],[5.8,-4.5],[7.5,-3.7],[9,-2.5],[8.7,-1.4],[7.2,-1],[5.7,-1.4],[4.3,-1.1],[3.1,-2.2]] },
  { name: 'Manila', sectionId: 'manila', color: '#c6a083', contourColor: '#80644f', points: [[-1.4,-1],[-.3,-1.5],[1.1,-1.1],[1.7,.1],[1,.9],[-.3,1.2],[-1.4,.6]] },
  { name: 'The Signal Tower', sectionId: 'signal-tower', color: '#9a91b7', contourColor: '#655d7d', points: [[6.2,2.2],[7.2,1.8],[8.4,2.2],[9.1,3.2],[8.7,4.2],[7.5,4.6],[6.4,4],[6.1,3]] },
]

function makeLandGeometry(points) {
  const shape = new THREE.Shape()
  const midpoint = (a, b) => [(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2]
  const start = midpoint(points[points.length - 1], points[0])
  shape.moveTo(start[0], start[1])
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length]
    const end = midpoint(point, next)
    shape.quadraticCurveTo(point[0], -point[1], end[0], end[1])
  })
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: 0.19, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: 0.055, bevelThickness: 0.08, curveSegments: 3 })
}

function Landmass({ region, selected, onMapSelect }) {
  const geometry = useMemo(() => makeLandGeometry(region.points), [region])
  const contours = useMemo(() => {
    const cx = region.points.reduce((sum, p) => sum + p[0], 0) / region.points.length
    const cz = region.points.reduce((sum, p) => sum + p[1], 0) / region.points.length
    return [0.78, 0.56].map((scale) => region.points.map(([x,z]) => [cx + (x-cx)*scale, 0.285, cz + (z-cz)*scale]))
  }, [region])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <group>
    <mesh geometry={geometry} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow onClick={onMapSelect}>
      <meshStandardMaterial
        color={selected ? '#e5c783' : region.color}
        emissive={selected ? '#8b6335' : '#000000'}
        emissiveIntensity={selected ? 0.48 : 0}
        roughness={0.88}
        metalness={0.03}
      />
    </mesh>
    {contours.map((points, i) => <Line key={i} points={points} color={selected ? '#f0d590' : region.contourColor} lineWidth={selected ? 1.1 : 0.7} transparent opacity={selected ? 0.92 : 0.68} />)}
  </group>
}

function MapGrid() {
  const lines = useMemo(() => {
    const paths = []
    for (let z = -5; z <= 5; z += 2) paths.push([[-10.8, 0.205, z], [10.8, 0.205, z]])
    for (let x = -10; x <= 10; x += 3) paths.push([[x, 0.205, -5.7], [x, 0.205, 5.7]])
    return paths
  }, [])
  return <>{lines.map((points, i) => <Line key={i} points={points} color="#8a7862" lineWidth={0.45} transparent opacity={0.2} />)}</>
}

function Routes() {
  const routes = [
    [[-7.4,2.3],[-5.8,3.1],[-2.8,4.2]],
    [[-2.8,4.2],[-1.5,2.5],[0,0]],
    [[0,0],[-1.5,-.8],[-3.2,-1.8]],
    [[0,0],[2.2,-1],[5.2,-2.3]],
    [[0,0],[2.8,1.2],[5.1,2.2],[7.4,3.2]],
  ]
  const trailPoints = routes.map((route) => {
    const curve = new THREE.CatmullRomCurve3(
      route.map(([x, z]) => new THREE.Vector3(x, 0.31, z)),
      false,
      'catmullrom',
      0.35,
    )
    return curve.getPoints(32)
  })

  return <>{trailPoints.map((points, i) => <Line key={i} points={points} color="#9b7657" lineWidth={1.1} transparent opacity={0.72} />)}</>
}

function Compass() {
  return <group position={[-9.6, 0.42, 4.8]}>
    <mesh rotation={[-Math.PI/2, 0, 0]}><circleGeometry args={[0.72, 12]} /><meshStandardMaterial color="#443641" metalness={0.35} roughness={0.56} /></mesh>
    <mesh position={[0, 0.06, 0]}><coneGeometry args={[0.19, 0.65, 4]} /><meshStandardMaterial color="#c7a66c" metalness={0.68} roughness={0.3} /></mesh>
    <mesh position={[0, 0.065, 0]} rotation={[0, Math.PI/4, 0]}><coneGeometry args={[0.14, 0.52, 4]} /><meshStandardMaterial color="#74908a" metalness={0.45} roughness={0.4} /></mesh>
    <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#ead9ad" metalness={0.7} roughness={0.24} /></mesh>
  </group>
}

function Dust() {
  const geometry = useMemo(() => {
    const points = new Float32Array(72 * 3)
    for (let i = 0; i < 72; i++) {
      points[i*3] = Math.sin(i * 17.13) * 12
      points[i*3+1] = 1.1 + (i % 7) * 0.31
      points[i*3+2] = Math.cos(i * 11.71) * 7
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(points, 3))
    return geo
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <points geometry={geometry}><pointsMaterial color="#f1dfb9" size={0.035} transparent opacity={0.35} sizeAttenuation depthWrite={false} /></points>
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
    const scale = THREE.MathUtils.damp(orb.current.scale.x, targetScale, 10, delta)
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

  return <group position={[x, 0.42, z]} onClick={(event) => { event.stopPropagation(); onSelect(section.id) }} onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}>
    <mesh position={[0, -0.21, 0]} castShadow><cylinderGeometry args={[0.045, 0.13, 0.48, 8]} /><meshStandardMaterial color="#a97842" metalness={0.8} roughness={0.28} /></mesh>
    <group ref={orb} position={[0, 0.12, 0]}>
      <mesh castShadow><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial ref={glow} color={selected ? '#f0d390' : '#c59b5d'} metalness={0.85} roughness={0.23} emissive="#664224" emissiveIntensity={0.13} /></mesh>
      <mesh rotation={[Math.PI/2, 0, 0]}><torusGeometry args={[0.25, 0.026, 6, 16]} /><meshStandardMaterial color="#e0c58c" metalness={0.8} roughness={0.27} /></mesh>
      <mesh><sphereGeometry args={[0.045, 8, 8]} /><meshStandardMaterial color="#f4e6c7" emissive="#b99052" emissiveIntensity={0.5} /></mesh>
    </group>
    {section.id === 'manila' && (
      <group position={[0, 0.58, 0]} scale={selected ? 1.12 : 1}>
        <mesh position={[0, -0.04, 0]} castShadow>
          <boxGeometry args={[0.44, 0.12, 0.16]} />
          <meshStandardMaterial color="#e2bd70" emissive="#8b6335" emissiveIntensity={0.45} metalness={0.82} roughness={0.24} />
        </mesh>
        {[-0.17, 0, 0.17].map((x, index) => (
          <mesh key={x} position={[x, index === 1 ? 0.16 : 0.1, 0]} rotation={[0, 0, index === 1 ? 0 : index === 0 ? -0.22 : 0.22]} castShadow>
            <coneGeometry args={[0.08, 0.28, 4]} />
            <meshStandardMaterial color="#efcf86" emissive="#8b6335" emissiveIntensity={0.5} metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
      </group>
    )}
    <Html position={[0, section.id === 'manila' ? 1.05 : 0.72, 0]} center distanceFactor={12} zIndexRange={[40, 0]}>
      <button
        type="button"
        className={`map-pin-label ${section.id === 'manila' ? 'map-pin-label-home' : ''} ${selected ? 'map-pin-label-active' : ''}`}
        aria-label={`Open ${section.nav}`}
        onClick={(event) => { event.stopPropagation(); onSelect(section.id) }}
      >
        <span aria-hidden="true">{section.id === 'manila' ? '01' : '✦'}</span>
        {section.nav}
      </button>
    </Html>
  </group>
}

function CameraRig({ selected, controlsRef }) {
  const { camera, invalidate, size } = useThree()
  const lookAt = useRef(new THREE.Vector3(0, 0, 0))
  const settledKey = useRef(null)
  const key = selected?.id ?? 'overview'
  const mobile = size.width < 680
  const destination = useMemo(() => {
    if (!selected) return { position: mobile ? [0, 31, 36] : [0, 15, 21], target: [0, 0, 0] }
    const [x, z] = selected.position
    return { position: mobile ? [x + 0.4, 8.3, z + 10.8] : [x + 0.15, 6.3, z + 8.2], target: [x, 0.15, z] }
  }, [selected, mobile])
  const goalPosition = useMemo(() => new THREE.Vector3(...destination.position), [destination])
  const goalTarget = useMemo(() => new THREE.Vector3(...destination.target), [destination])

  useEffect(() => {
    if (controlsRef.current) lookAt.current.copy(controlsRef.current.target)
    settledKey.current = null
    invalidate()
  }, [key, destination, invalidate, controlsRef])
  useFrame((_, delta) => {
    if (settledKey.current === key) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const elapsed = Math.min(delta, 0.05)
    const ease = reduced ? 1 : 1 - Math.exp(-4.8 * elapsed)
    camera.position.lerp(goalPosition, ease)
    lookAt.current.lerp(goalTarget, ease)
    camera.lookAt(lookAt.current)
    if (controlsRef.current) {
      controlsRef.current.target.copy(lookAt.current)
      controlsRef.current.update()
    }
    const done = camera.position.distanceTo(goalPosition) < 0.035 && lookAt.current.distanceTo(goalTarget) < 0.025
    if (done) {
      camera.position.copy(goalPosition)
      lookAt.current.copy(goalTarget)
      if (settledKey.current !== key) settledKey.current = key
    } else invalidate()
  })
  return null
}

function AtlasWorld({ sections, selected, onSelect, controlsRef, cameraRef }) {
  const { camera } = useThree()

  useEffect(() => {
    cameraRef.current = camera
    return () => {
      cameraRef.current = null
    }
  }, [camera, cameraRef])

  const selectClosestRegion = (event) => {
    event.stopPropagation()
    const clicked = event.point
    const closest = sections.reduce((best, section) => {
      const [x, z] = section.position
      const distance = Math.hypot(clicked.x - x, clicked.z - z)
      return !best || distance < best.distance ? { section, distance } : best
    }, null)

    if (closest) onSelect(closest.section.id)
  }

  return <>
    <fog attach="fog" args={['#29242c', 28, 62]} />
    <ambientLight intensity={0.78} color="#eadcc1" />
    <hemisphereLight args={['#f0dfc0', '#322733', 1.0]} />
    <directionalLight castShadow position={[-7, 14, 8]} intensity={2.4} color="#ffe4b6" shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <pointLight position={[8, 6, -3]} intensity={1.2} color="#7da39b" distance={24} />
    <CameraRig selected={selected} controlsRef={controlsRef} />
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!selected}
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom={false}
      minDistance={11}
      maxDistance={46}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2.08}
    />
    <group>
      <RoundedBox args={[23.2, 0.58, 13.7]} radius={0.28} smoothness={2} position={[0, -0.12, 0]} castShadow receiveShadow><meshStandardMaterial color="#3c3038" metalness={0.48} roughness={0.4} /></RoundedBox>
      <mesh position={[0, 0.185, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow onClick={selectClosestRegion}><planeGeometry args={[22.65, 13.15]} /><meshStandardMaterial color="#5d4b49" metalness={0.13} roughness={0.82} /></mesh>
      <MapGrid />
      {LAND.map((region) => <Landmass key={region.name} region={region} selected={selected?.id === region.sectionId} onMapSelect={selectClosestRegion} />)}
      <Routes />
      <Compass />
      {sections.map((section) => <BrassPin key={section.id} section={section} selected={selected?.id === section.id} onSelect={onSelect} />)}
      <Dust />
      <ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={26} blur={2.4} far={11} resolution={256} />
    </group>
  </>
}

export default function AtlasScene({ sections, selected, onSelect, onReset }) {
  const controlsRef = useRef()
  const cameraRef = useRef()
  const canvasRef = useRef()

  useEffect(() => {
    const handleWheel = (event) => {
      event.preventDefault()

      const controls = controlsRef.current
      const camera = cameraRef.current
      if (!camera) return

      if (selected && event.deltaY > 0) {
        onReset()
        return
      }

      if (!controls?.enabled) return

      const offset = camera.position.clone().sub(controls.target)
      const delta = THREE.MathUtils.clamp(event.deltaY, -80, 80)
      const distance = THREE.MathUtils.clamp(
        offset.length() * Math.exp(delta * 0.0025),
        controls.minDistance,
        controls.maxDistance,
      )

      camera.position.copy(controls.target).add(offset.setLength(distance))
      controls.update()
    }

    const canvas = canvasRef.current
    canvas?.addEventListener('wheel', handleWheel, { passive: false })
    return () => canvas?.removeEventListener('wheel', handleWheel)
  }, [onReset, selected])

  return <Canvas
    ref={canvasRef}
    className="atlas-canvas"
    dpr={[1, 1.5]}
    shadows
    camera={{ position: [0, 15, 21], fov: 38, near: 0.1, far: 90 }}
    gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
    fallback={<div className="canvas-fallback">The atlas needs WebGL. Use the section menu to explore the portfolio.</div>}
  >
    <AtlasWorld
      sections={sections}
      selected={selected}
      onSelect={onSelect}
      controlsRef={controlsRef}
      cameraRef={cameraRef}
    />
  </Canvas>
}
