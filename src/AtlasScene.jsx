import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, Line, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const LAND = [
  { name: 'Archive', sectionId: 'archive', color: '#c9b28b', contourColor: '#8d795a', points: [[-12.2,.8],[-11.5,-.7],[-10,-1.2],[-8.6,-.5],[-8.2,.8],[-9,.2],[-10,2.2],[-11.6,2.1]] },
  { name: 'Workshop', sectionId: 'workshop', color: '#a8b39a', contourColor: '#68775f', points: [[-7.5,3.7],[-6.2,3.2],[-5,3.8],[-4.5,4.8],[-5.1,5.8],[-6.5,6.1],[-7.7,5.4]] },
  { name: 'Instrument Room', sectionId: 'instruments', color: '#b7a3a0', contourColor: '#806b69', points: [[-9,-4.8],[-7.8,-5.5],[-6.3,-5.2],[-5.5,-4.2],[-5.8,-3],[-7.2,-2.7],[-8.6,-3.3]] },
  { name: 'Expeditions', sectionId: 'expeditions', color: '#92aaa1', contourColor: '#5d756d', points: [[1.5,-2.7],[3,-3.2],[4.8,-2.9],[6,-1.8],[5.7,-.4],[4.2,.1],[2.8,-.3],[1.7,-1.2]] },
  { name: 'Manila', sectionId: 'manila', color: '#c6a083', contourColor: '#80644f', points: [[-3,-.2],[-2,.1],[-.8,-.2],[-.2,.8],[-.8,1.8],[-2.1,2],[-3,1.2]] },
  { name: 'The Signal Tower', sectionId: 'signal-tower', color: '#9a91b7', contourColor: '#655d7d', points: [[7,3.2],[8.2,2.8],[9.5,3.3],[10.4,4.4],[9.9,5.5],[8.5,5.8],[7.3,5]] },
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

function makeTerrainLayerGeometry(points) {
  const shape = new THREE.Shape()
  points.forEach(([x, z], index) => index ? shape.lineTo(x, -z) : shape.moveTo(x, -z))
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.025,
    curveSegments: 1,
  })
}

function Landmass({ region, selected, onMapSelect }) {
  const geometry = useMemo(() => makeLandGeometry(region.points), [region])
  const elevationLayers = useMemo(() => {
    const cx = region.points.reduce((sum, p) => sum + p[0], 0) / region.points.length
    const cz = region.points.reduce((sum, p) => sum + p[1], 0) / region.points.length
    return [0.88, 0.72, 0.54].map((scale, index) => ({
      height: 0.27 + index * 0.13,
      geometry: makeTerrainLayerGeometry(region.points.map(([x, z]) => [
        cx + (x - cx) * scale,
        cz + (z - cz) * scale,
      ])),
    }))
  }, [region])
  const contours = useMemo(() => {
    const cx = region.points.reduce((sum, p) => sum + p[0], 0) / region.points.length
    const cz = region.points.reduce((sum, p) => sum + p[1], 0) / region.points.length
    return [0.78, 0.56].map((scale) => region.points.map(([x,z]) => [cx + (x-cx)*scale, 0.285, cz + (z-cz)*scale]))
  }, [region])
  useEffect(() => () => {
    geometry.dispose()
    elevationLayers.forEach(({ geometry: layerGeometry }) => layerGeometry.dispose())
  }, [geometry, elevationLayers])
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
    {elevationLayers.map(({ height, geometry: layerGeometry }, index) => (
      <mesh key={index} position={[0, height, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <primitive object={layerGeometry} attach="geometry" />
        <meshStandardMaterial
          color={selected ? '#e3c47f' : index === 0 ? '#d1b98d' : index === 1 ? '#bda77f' : '#9c8a69'}
          emissive={selected ? '#6f4c28' : '#000000'}
          emissiveIntensity={selected ? 0.24 : 0}
          roughness={0.88}
          metalness={0.05}
        />
      </mesh>
    ))}
    {contours.map((points, i) => <Line key={i} points={points} color={selected ? '#f0d590' : region.contourColor} lineWidth={selected ? 1.1 : 0.7} transparent opacity={selected ? 0.92 : 0.68} />)}
  </group>
}

function MapGrid() {
  const lines = useMemo(() => {
    const paths = []
    for (let z = -8; z <= 8; z += 2) paths.push([[-14.2, 0.225, z], [14.2, 0.225, z]])
    for (let x = -14; x <= 14; x += 2) paths.push([[x, 0.225, -8.4], [x, 0.225, 8.4]])
    return paths
  }, [])
  return <>{lines.map((points, i) => <Line key={i} points={points} color="#c0a978" lineWidth={0.75} transparent opacity={0.48} depthWrite={false} raycast={() => null} />)}</>
}

function Routes() {
  const routes = [
    [[-10.2,1.6],[-8.2,2.8],[-6.7,3.6],[-5.8,4.8]],
    [[-5.8,4.8],[-3.8,3.2],[-1.2,.8]],
    [[-1.2,.8],[-3.6,-1.2],[-7.2,-3.8]],
    [[-1.2,.8],[1,0],[3.6,-1.2]],
    [[-1.2,.8],[3.2,1.4],[6,2.8],[8.8,4.2]],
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

function ProjectRoutes({ projects }) {
  const routes = useMemo(() => projects.map((project) => {
    const [x, z] = project.position
    const midX = 5.2 + (x - 5.2) * 0.48
    const midZ = -2.3 + (z + 2.3) * 0.48
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.6, 0.34, -1.2),
      new THREE.Vector3(midX - 0.45, 0.34, midZ + 0.35),
      new THREE.Vector3(midX + 0.35, 0.34, midZ - 0.25),
      new THREE.Vector3(x, 0.34, z),
    ], false, 'catmullrom', 0.35)
    return curve.getPoints(20)
  }), [projects])

  return <>{routes.map((points, index) => (
    <Line key={projects[index].id} points={points} color="#78968e" lineWidth={0.8} transparent opacity={0.52} raycast={() => null} />
  ))}</>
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

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = ({ matches }) => setReduced(matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return reduced
}

function CelestialBackdrop() {
  const { size } = useThree()
  const reducedMotion = usePrefersReducedMotion()
  const mobile = size.width < 680
  const { starFields, constellationGeometry } = useMemo(() => {
    let seed = 0x5a17c9
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    const palette = ['#eadcc1', '#c9a66a', '#78968e']
    const makeStarField = (count, radiusMin, radiusMax) => {
      const positions = []
      const colors = []

      for (let i = 0; i < count; i += 1) {
        const phi = Math.acos(1 - 2 * random())
        const theta = 2 * Math.PI * random()
        const radius = radiusMin + random() * (radiusMax - radiusMin)
        positions.push(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        )

        const color = new THREE.Color(palette[Math.floor(random() * palette.length)])
        const brightness = 0.66 + random() * 0.34
        colors.push(color.r * brightness, color.g * brightness, color.b * brightness)
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      return geometry
    }

    const constellations = [
      [[-27, 17, -38], [-22, 21, -42], [-17, 18, -39], [-13, 24, -43]],
      [[27, 14, -35], [31, 19, -39], [36, 16, -34]],
      [[-31, 10, 30], [-26, 15, 34], [-21, 12, 37]],
      [[24, 9, 34], [28, 14, 38], [34, 11, 33]],
    ]
    const linePositions = []
    constellations.forEach((points) => {
      for (let i = 0; i < points.length - 1; i += 1) {
        linePositions.push(...points[i], ...points[i + 1])
      }
    })

    const lines = new THREE.BufferGeometry()
    lines.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))

    const count = mobile ? 48 : 96
    return {
      starFields: [
        { geometry: makeStarField(Math.round(count * 0.55), 58, 78), size: 0.035, opacity: 0.25 },
        { geometry: makeStarField(Math.round(count * 0.3), 46, 58), size: 0.052, opacity: 0.34 },
        { geometry: makeStarField(Math.round(count * 0.15), 38, 46), size: 0.068, opacity: 0.28 },
      ],
      constellationGeometry: lines,
    }
  }, [mobile])

  useEffect(() => () => {
    starFields.forEach(({ geometry }) => geometry.dispose())
    constellationGeometry.dispose()
  }, [starFields, constellationGeometry])

  return <group>
    {starFields.map(({ geometry, size, opacity }, index) => (
      <points key={index} geometry={geometry} raycast={() => null}>
        <pointsMaterial
          vertexColors
          size={size}
          transparent
          opacity={reducedMotion ? opacity * 0.55 : opacity}
          sizeAttenuation
          depthWrite={false}
          fog={false}
        />
      </points>
    ))}
    <lineSegments geometry={constellationGeometry} raycast={() => null}>
      <lineBasicMaterial
        color="#78968e"
        transparent
        opacity={reducedMotion ? 0.08 : mobile ? 0.12 : 0.18}
        depthWrite={false}
        fog={false}
      />
    </lineSegments>
  </group>
}

function ChessBase() {
  return <>
    <mesh position={[0, 0.08, 0]} castShadow>
      <cylinderGeometry args={[0.38, 0.44, 0.16, 8]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.19, 0]} castShadow>
      <cylinderGeometry args={[0.28, 0.36, 0.12, 8]} />
      <meshStandardMaterial color="#c9b887" roughness={0.48} metalness={0.22} />
    </mesh>
    <mesh position={[0, 0.36, 0]} castShadow>
      <cylinderGeometry args={[0.17, 0.25, 0.28, 8]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
  </>
}

function ChessPiece({ type }) {
  if (type === 'workshop') return <>
    <ChessBase />
    <mesh position={[0, 0.78, 0]} castShadow>
      <boxGeometry args={[0.48, 0.68, 0.48]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    {[-0.19, 0.19].map((x) => (
      <group key={x}>
        <mesh position={[x, 1.17, -0.19]} castShadow><boxGeometry args={[0.18, 0.22, 0.18]} /><meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} /></mesh>
        <mesh position={[x, 1.17, 0.19]} castShadow><boxGeometry args={[0.18, 0.22, 0.18]} /><meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} /></mesh>
      </group>
    ))}
  </>

  if (type === 'expeditions') return <>
    <ChessBase />
    <mesh position={[0, 0.72, 0]} rotation={[0, 0, -0.12]} castShadow>
      <coneGeometry args={[0.31, 0.72, 6]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0.08, 1.02, 0.12]} rotation={[0.2, 0, -0.18]} castShadow>
      <boxGeometry args={[0.46, 0.23, 0.28]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0.24, 1.05, 0.3]} castShadow>
      <coneGeometry args={[0.12, 0.24, 5]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
  </>

  if (type === 'instruments') return <>
    <ChessBase />
    <mesh position={[0, 0.76, 0]} castShadow>
      <coneGeometry args={[0.28, 0.78, 6]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.92, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.19, 0.035, 4, 8]} />
      <meshStandardMaterial color="#78968e" roughness={0.42} metalness={0.32} />
    </mesh>
  </>

  if (type === 'archive') return <>
    <ChessBase />
    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.34, 0.68, 8]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0, 1.19, 0]} castShadow>
      <cylinderGeometry args={[0.35, 0.24, 0.16, 8]} />
      <meshStandardMaterial color="#c9a66a" roughness={0.42} metalness={0.52} />
    </mesh>
    <mesh position={[0, 1.42, 0]} castShadow>
      <boxGeometry args={[0.1, 0.34, 0.1]} />
      <meshStandardMaterial color="#c9a66a" roughness={0.42} metalness={0.52} />
    </mesh>
    <mesh position={[0, 1.48, 0]} castShadow>
      <boxGeometry args={[0.28, 0.1, 0.1]} />
      <meshStandardMaterial color="#c9a66a" roughness={0.42} metalness={0.52} />
    </mesh>
  </>

  if (type === 'signal-tower') return <>
    <ChessBase />
    <mesh position={[0, 0.82, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.34, 0.82, 8]} />
      <meshStandardMaterial color="#78968e" roughness={0.48} metalness={0.28} />
    </mesh>
    <mesh position={[0, 1.35, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.08, 0.48, 6]} />
      <meshStandardMaterial color="#c9a66a" roughness={0.42} metalness={0.52} />
    </mesh>
  </>

  return <>
    <ChessBase />
    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.31, 0.68, 8]} />
      <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
    </mesh>
    <mesh position={[0, 1.18, 0]} castShadow>
      <cylinderGeometry args={[0.34, 0.23, 0.16, 8]} />
      <meshStandardMaterial color="#c9a66a" roughness={0.42} metalness={0.52} />
    </mesh>
    {[-0.22, 0, 0.22].map((x, index) => (
      <mesh key={x} position={[x, 1.42 + (index === 1 ? 0.12 : 0), 0]} rotation={[0, 0, index === 0 ? -0.2 : index === 2 ? 0.2 : 0]} castShadow>
        <coneGeometry args={[0.09, 0.36, 5]} />
        <meshStandardMaterial color="#d9c99f" roughness={0.52} metalness={0.18} />
      </mesh>
    ))}
  </>
}

function ChessMarker({ section, selected, onSelect }) {
  const [x, z] = section.position
  const piece = useRef()
  const glow = useRef()
  const { invalidate } = useThree()

  useEffect(() => invalidate(), [selected, invalidate])

  useFrame((_, delta) => {
    if (!piece.current) return

    const targetY = selected ? 0.24 : 0
    piece.current.position.y = THREE.MathUtils.damp(piece.current.position.y, targetY, 8, delta)

    if (glow.current) {
      glow.current.emissiveIntensity = THREE.MathUtils.damp(
        glow.current.emissiveIntensity,
        selected ? 0.75 : 0.13,
        8,
        delta,
      )
    }

    if (Math.abs(piece.current.position.y - targetY) > 0.003) invalidate()
  })

  return <group position={[x, 0.42, z]} onClick={(event) => { event.stopPropagation(); onSelect(section.id) }} onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}>
    <mesh position={[0, 0.58, 0]} castShadow>
      <cylinderGeometry args={[0.52, 0.52, 1.16, 8]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <group ref={piece} position={[0, 0.22, 0]} scale={0.72}>
      <ChessPiece type={section.id} />
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.43, 0.035, 5, 12]} />
        <meshStandardMaterial ref={glow} color="#c9a66a" emissive="#c9a66a" emissiveIntensity={selected ? 0.72 : 0.08} metalness={0.72} roughness={0.32} />
      </mesh>
    </group>
    <Html position={[0, 1.72, 0]} center distanceFactor={12} zIndexRange={[40, 0]}>
      <button
        type="button"
        className={`map-pin-label ${section.id === 'manila' ? 'map-pin-label-home' : ''} ${selected ? 'map-pin-label-active' : ''}`}
        aria-label={`Open ${section.nav}`}
        onClick={(event) => { event.stopPropagation(); onSelect(section.id) }}
      >
        <span aria-hidden="true">{section.icon}</span>
        {section.nav}
      </button>
    </Html>
  </group>
}

function ProjectMarker({ project, selected, onSelect }) {
  const [x, z] = project.position
  const marker = useRef()
  const glow = useRef()
  const { invalidate } = useThree()

  useEffect(() => invalidate(), [selected, invalidate])

  useFrame((_, delta) => {
    if (!marker.current) return

    const targetY = selected ? 0.18 : 0
    marker.current.position.y = THREE.MathUtils.damp(marker.current.position.y, targetY, 8, delta)

    if (glow.current) {
      glow.current.emissiveIntensity = THREE.MathUtils.damp(
        glow.current.emissiveIntensity,
        selected ? 0.68 : 0.12,
        8,
        delta,
      )
    }

    if (Math.abs(marker.current.position.y - targetY) > 0.003) invalidate()
  })

  return <group position={[x, 0.42, z]} onClick={(event) => { event.stopPropagation(); onSelect(project.id) }} onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}>
    <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.62, 0.78, 0.14, 6]} />
      <meshStandardMaterial color="#9b8b70" roughness={0.82} metalness={0.08} />
    </mesh>
    <mesh position={[0, 0.5, 0]} castShadow>
      <cylinderGeometry args={[0.52, 0.52, 1.1, 8]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
    <group ref={marker}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.31, 0.18, 6]} />
        <meshStandardMaterial color="#d9c99f" roughness={0.48} metalness={0.24} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial ref={glow} color={selected ? '#e7ca87' : '#78968e'} emissive="#c9a66a" emissiveIntensity={0.12} roughness={0.38} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.028, 5, 12]} />
        <meshStandardMaterial color="#c9a66a" emissive="#c9a66a" emissiveIntensity={selected ? 0.58 : 0.08} metalness={0.72} roughness={0.3} />
      </mesh>
    </group>
    <Html position={[0, 0.88, 0]} center distanceFactor={12} zIndexRange={[40, 0]}>
      <button type="button" className={`project-marker-label ${selected ? 'project-marker-label-active' : ''}`} aria-label={`Open ${project.title}`} onClick={(event) => { event.stopPropagation(); onSelect(project.id) }}>
        <span aria-hidden="true">{project.symbol}</span>
        {project.title}
      </button>
    </Html>
  </group>
}

function CameraRig({ selected, activeProject, controlsRef }) {
  const { camera, invalidate, size } = useThree()
  const lookAt = useRef(new THREE.Vector3(0, 0, 0))
  const settledKey = useRef(null)
  const key = activeProject?.id ?? selected?.id ?? 'overview'
  const mobile = size.width < 680
  const destination = useMemo(() => {
    if (!selected) return { position: mobile ? [0, 31, 36] : [0, 15, 21], target: [0, 0, 0] }
    if (activeProject) {
      const [x, z] = activeProject.position
      return { position: mobile ? [x + 0.35, 6.1, z + 7.4] : [x + 0.15, 4.7, z + 5.8], target: [x, 0.24, z] }
    }
    const [x, z] = selected.position
    return { position: mobile ? [x + 0.4, 8.3, z + 10.8] : [x + 0.15, 6.3, z + 8.2], target: [x, 0.15, z] }
  }, [selected, activeProject, mobile])
  const goalPosition = useMemo(() => new THREE.Vector3(...destination.position), [destination])
  const goalTarget = useMemo(() => new THREE.Vector3(...destination.target), [destination])

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = false
      controlsRef.current.target.copy(goalTarget)
      lookAt.current.copy(controlsRef.current.target)
    }
    settledKey.current = null
    invalidate()
  }, [key, destination, goalTarget, invalidate, controlsRef])
  useFrame((_, delta) => {
    if (settledKey.current === key) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const elapsed = Math.min(delta, 0.05)
    const ease = reduced ? 1 : 1 - Math.exp(-4.8 * elapsed)
    camera.position.lerp(goalPosition, ease)
    lookAt.current.lerp(goalTarget, ease)
    camera.lookAt(lookAt.current)
    const done = camera.position.distanceTo(goalPosition) < 0.035 && lookAt.current.distanceTo(goalTarget) < 0.025
    if (done) {
      camera.position.copy(goalPosition)
      lookAt.current.copy(goalTarget)
      if (settledKey.current !== key) {
        settledKey.current = key
        if (controlsRef.current) {
          controlsRef.current.target.copy(goalTarget)
          controlsRef.current.enabled = !selected
          controlsRef.current.update()
        }
      }
    } else invalidate()
  })
  return null
}

function AtlasWorld({ sections, projects, selected, activeProject, onSelect, onSelectProject, controlsRef, cameraRef }) {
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
    <CelestialBackdrop />
    <ambientLight intensity={0.78} color="#eadcc1" />
    <hemisphereLight args={['#f0dfc0', '#322733', 1.0]} />
    <directionalLight castShadow position={[-7, 14, 8]} intensity={2.4} color="#ffe4b6" shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <pointLight position={[8, 6, -3]} intensity={1.2} color="#7da39b" distance={24} />
    <CameraRig selected={selected} activeProject={activeProject} controlsRef={controlsRef} />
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
      <RoundedBox args={[29.2, 0.58, 17.2]} radius={0.32} smoothness={2} position={[0, -0.12, 0]} castShadow receiveShadow><meshStandardMaterial color="#3c3038" metalness={0.48} roughness={0.4} /></RoundedBox>
      <mesh position={[0, 0.185, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow onClick={selectClosestRegion}><planeGeometry args={[28.65, 16.65]} /><meshStandardMaterial color="#5d4b49" metalness={0.13} roughness={0.82} /></mesh>
      <MapGrid />
      {LAND.map((region) => <Landmass key={region.name} region={region} selected={selected?.id === region.sectionId} onMapSelect={selectClosestRegion} />)}
      <Routes />
      <ProjectRoutes projects={projects} />
      <Compass />
      {sections.map((section) => <ChessMarker key={section.id} section={section} selected={selected?.id === section.id} onSelect={onSelect} />)}
      {projects.map((project) => (
        <ProjectMarker key={project.id} project={project} selected={activeProject?.id === project.id} onSelect={onSelectProject} />
      ))}
      <Dust />
      <ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={26} blur={2.4} far={11} resolution={256} />
    </group>
  </>
}

export default function AtlasScene({ sections, projects, selected, activeProject, onSelect, onSelectProject, onReset }) {
  const controlsRef = useRef()
  const cameraRef = useRef()
  const canvasRef = useRef()

  useEffect(() => {
    const handleWheel = (event) => {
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
      projects={projects}
      selected={selected}
      activeProject={activeProject}
      onSelect={onSelect}
      onSelectProject={onSelectProject}
      controlsRef={controlsRef}
      cameraRef={cameraRef}
    />
  </Canvas>
}
