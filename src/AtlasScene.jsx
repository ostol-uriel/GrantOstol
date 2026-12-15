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
  </group>
}

function CameraRig({ selected, onSettled }) {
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

  useEffect(() => { settledKey.current = null; invalidate() }, [key, destination, invalidate])
  useFrame((_, delta) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const ease = reduced ? 1 : 1 - Math.exp(-4.8 * delta)
    camera.position.lerp(goalPosition, ease)
    lookAt.current.lerp(goalTarget, ease)
    camera.lookAt(lookAt.current)
    const done = camera.position.distanceTo(goalPosition) < 0.035 && lookAt.current.distanceTo(goalTarget) < 0.025
    if (done) {
      camera.position.copy(goalPosition)
      lookAt.current.copy(goalTarget)
      if (settledKey.current !== key) { settledKey.current = key; onSettled(key) }
    } else invalidate()
  })
  return null
}

function AtlasWorld({ sections, selected, onSelect, onSettled }) {
  return <>
    <color attach="background" args={['#29242c']} />
    <fog attach="fog" args={['#29242c', 28, 62]} />
    <ambientLight intensity={0.78} color="#eadcc1" />
    <hemisphereLight args={['#f0dfc0', '#322733', 1.0]} />
    <directionalLight castShadow position={[-7, 14, 8]} intensity={2.4} color="#ffe4b6" shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <pointLight position={[8, 6, -3]} intensity={1.2} color="#7da39b" distance={24} />
    <CameraRig selected={selected} onSettled={onSettled} />
    <group>
      <RoundedBox args={[23.2, 0.58, 13.7]} radius={0.28} smoothness={2} position={[0, -0.12, 0]} castShadow receiveShadow><meshStandardMaterial color="#3c3038" metalness={0.48} roughness={0.4} /></RoundedBox>
      <mesh position={[0, 0.185, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow><planeGeometry args={[22.65, 13.15]} /><meshStandardMaterial color="#5d4b49" metalness={0.13} roughness={0.82} /></mesh>
      <MapGrid />
      {LAND.map((region) => <Landmass key={region.name} region={region} />)}
      <Routes />
      <Compass />
      {sections.map((section) => <BrassPin key={section.id} section={section} selected={selected?.id === section.id} onSelect={onSelect} />)}
      <Dust />
      <ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={26} blur={2.4} far={11} resolution={256} />
    </group>
  </>
}

export default function AtlasScene({ sections, selected, onSelect, onSettled }) {
  return <Canvas className="atlas-canvas" frameloop="demand" dpr={[1, 1.5]} shadows camera={{ position: [0, 15, 21], fov: 38, near: 0.1, far: 90 }} gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }} fallback={<div className="canvas-fallback">The atlas needs WebGL. Use the section menu to explore the portfolio.</div>}>
    <AtlasWorld sections={sections} selected={selected} onSelect={onSelect} onSettled={onSettled} />
  </Canvas>
}
