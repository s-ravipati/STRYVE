import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { contactTexture, mapleTexture, markTexture } from './textures'

/* World units are decimetres: the band stands 4 units (40cm) tall on a floor
   whose boards and painted lines are drawn at their real size beside it. */
const MODEL_URL = '/models/powerthru-sleeve.glb'
const DRACO_PATH = '/draco/'
const SCALE = 10
const BAND_HEIGHT = 4
const LINE_X = -1.9
/* Paint is unlit so it stays exactly PowerThru blue, matching the page. */
const PAINT = '#086cfc'
/** Portrait screens turn the court so the paint sits behind the headline. */
const TALL_YAW = -1.32

/* How far each part travels off the band, in metres, when the module opens. */
const MODULE = ['PTS_Module', 'PTS_LightBar', 'PTS_Logo_Mark', 'PTS_Logo_Bar', 'PTS_USBC_Cavity', 'PTS_USBC_Tongue']
const ELECTRODES = ['PTS_sEMG_A', 'PTS_sEMG_B', 'PTS_Ref', 'PTS_GSR_A', 'PTS_GSR_B']
const LIFT: Record<string, number> = {
  ...Object.fromEntries(MODULE.map((n) => [n, 0.085])),
  PTS_Cradle: 0.05,
  ...Object.fromEntries(ELECTRODES.map((n) => [n, 0.016])),
}
const FABRIC = /Knit|Mesh_Carbon|Obsidian/

type Shot = {
  t: number
  /** azimuth and elevation of the camera around its target, radians */
  az: number
  el: number
  dist: number
  target: [number, number, number]
  /** slides the subject sideways in frame, as a fraction of frame width */
  side: number
  /** and up the frame, as a fraction of frame height */
  up: number
  open: number
}

const WIDE: Shot[] = [
  { t: 0, az: -0.3, el: 0.62, dist: 13.5, target: [0, 1.7, 0], side: 0.265, up: 0, open: 0 },
  { t: 0.09, az: -0.3, el: 0.62, dist: 13.5, target: [0, 1.7, 0], side: 0.265, up: 0, open: 0 },
  { t: 0.24, az: 0.42, el: 0.42, dist: 10.4, target: [0, 1.8, 0], side: 0.17, up: 0, open: 0 },
  { t: 0.42, az: 0.62, el: 0.42, dist: 5, target: [0.05, 1.2, 0.9], side: 0.16, up: 0, open: 1 },
  { t: 0.5, az: 0.72, el: 0.44, dist: 5, target: [0.05, 1.2, 0.9], side: 0.16, up: 0, open: 1 },
  { t: 0.63, az: -0.75, el: 0.5, dist: 6.4, target: [0, 1.3, 0.3], side: 0.18, up: 0, open: 0 },
  { t: 0.8, az: -0.35, el: 0.95, dist: 10, target: [0, 1.4, 0], side: 0.2, up: 0, open: 0 },
  { t: 0.94, az: 0, el: 1.3, dist: 17, target: [-14, 0, 0], side: 0, up: 0, open: 0 },
  { t: 1, az: 0, el: 1.45, dist: 9, target: [-14, 0, 0], side: 0, up: 0, open: 0 },
]

/* Portrait screens put the copy above or below, so the band stays centred. */
const TALL: Shot[] = [
  { t: 0, az: -0.3, el: 0.66, dist: 17, target: [0, 1.7, 0], side: 0.23, up: -0.23, open: 0 },
  { t: 0.09, az: -0.3, el: 0.66, dist: 17, target: [0, 1.7, 0], side: 0.23, up: -0.23, open: 0 },
  { t: 0.24, az: 0.42, el: 0.4, dist: 11.5, target: [0, 1.8, 0], side: 0, up: 0.14, open: 0 },
  { t: 0.42, az: 0.62, el: 0.42, dist: 7.4, target: [0.05, 1.2, 0.8], side: 0, up: 0.16, open: 1 },
  { t: 0.5, az: 0.72, el: 0.44, dist: 7.4, target: [0.05, 1.2, 0.8], side: 0, up: 0.16, open: 1 },
  { t: 0.63, az: -0.75, el: 0.5, dist: 8.6, target: [0, 1.4, 0.2], side: 0, up: 0.15, open: 0 },
  { t: 0.8, az: -0.35, el: 0.95, dist: 12.5, target: [0, 1.4, 0], side: 0, up: 0.14, open: 0 },
  { t: 0.94, az: TALL_YAW, el: 1.3, dist: 46, target: [-14 * Math.cos(TALL_YAW), 0, 14 * Math.sin(TALL_YAW)], side: 0, up: 0, open: 0 },
  { t: 1, az: TALL_YAW, el: 1.45, dist: 24, target: [-14 * Math.cos(TALL_YAW), 0, 14 * Math.sin(TALL_YAW)], side: 0, up: 0, open: 0 },
]

const ease = (x: number) => x * x * (3 - 2 * x)

function sample(shots: Shot[], p: number, out: Shot) {
  let i = 0
  while (i < shots.length - 2 && p > shots[i + 1].t) i++
  const a = shots[i]
  const b = shots[i + 1]
  const k = ease(THREE.MathUtils.clamp((p - a.t) / (b.t - a.t), 0, 1))
  for (const key of ['az', 'el', 'dist', 'side', 'up', 'open'] as const) out[key] = a[key] + (b[key] - a[key]) * k
  for (let n = 0; n < 3; n++) out.target[n] = a.target[n] + (b.target[n] - a.target[n]) * k
}

function Band({ openRef }: { openRef: React.RefObject<{ open: number; mark: number }> }) {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH)
  const { model, moving } = useMemo(() => {
    const model = scene.clone(true)
    const moving: { mesh: THREE.Object3D; home: number; lift: number }[] = []
    model.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      m.castShadow = true
      m.receiveShadow = true
      const src = m.material as THREE.MeshStandardMaterial
      if (FABRIC.test(src.name)) {
        // Knit reads as cloth, not plastic: lift the near-black and add sheen.
        const fab = new THREE.MeshPhysicalMaterial()
        THREE.MeshStandardMaterial.prototype.copy.call(fab, src)
        fab.defines = { STANDARD: '', PHYSICAL: '' }
        fab.color.multiplyScalar(4)
        fab.sheen = 1
        fab.sheenRoughness = 0.45
        fab.sheenColor = new THREE.Color('#8b9ab8')
        fab.side = THREE.DoubleSide
        m.material = fab
      } else {
        m.material = src.clone()
      }
      const lift = LIFT[m.name]
      if (lift) moving.push({ mesh: m, home: m.position.y, lift })
    })
    return { model, moving }
  }, [scene])

  useFrame(() => {
    for (const part of moving) part.mesh.position.y = part.home + part.lift * openRef.current!.open
  })

  // Stand it up: the narrow end goes to the floor and the module faces +Z.
  return (
    <group position={[0, BAND_HEIGHT / 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={SCALE}>
      <primitive object={model} />
    </group>
  )
}

function Court({ low, openRef }: { low: boolean; openRef: React.RefObject<{ open: number; mark: number }> }) {
  const markPaint = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    markPaint.current!.opacity = openRef.current!.mark
  })
  const tall = useThree((s) => s.size.width <= s.size.height)
  const maple = useMemo(() => {
    const t = mapleTexture(low ? 1024 : 2048)
    t.repeat.set(9, 9)
    return t
  }, [low])
  const mark = useMemo(markTexture, [])
  const contact = useMemo(contactTexture, [])
  const paint = { transparent: true, depthWrite: false, toneMapped: false } as const
  return (
    <group rotation={[0, tall ? TALL_YAW : 0, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh receiveShadow>
        <planeGeometry args={[84, 84]} />
        <meshStandardMaterial map={maple} roughness={0.42} />
      </mesh>
      {/* the painted area, thin enough that the boards show through */}
      <mesh renderOrder={1} position={[LINE_X - 21, 0, 0.004]}>
        <planeGeometry args={[42, 84]} />
        <meshBasicMaterial {...paint} color={PAINT} opacity={0.955} />
      </mesh>
      {/* boundary line, a regulation 5cm wide, and the arc that meets it */}
      <mesh renderOrder={2} position={[LINE_X, 0, 0.008]}>
        <planeGeometry args={[0.5, 84]} />
        <meshBasicMaterial {...paint} color="#ffffff" opacity={0.97} />
      </mesh>
      <mesh renderOrder={2} position={[LINE_X, 11, 0.007]}>
        <ringGeometry args={[8.5, 9, 128, 1, -Math.PI / 2, Math.PI]} />
        <meshBasicMaterial {...paint} color="#ffffff" opacity={0.97} />
      </mesh>
      <mesh renderOrder={2} position={[-14, 0, 0.01]}>
        <planeGeometry args={[8.4, 4.49]} />
        <meshBasicMaterial ref={markPaint} {...paint} map={mark} />
      </mesh>
      <mesh renderOrder={3} position={[0, 0, 0.012]}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial map={contact} transparent depthWrite={false} />
      </mesh>
    </group>
    </group>
  )
}

function Rig({ progress, openRef, still }: { progress: React.RefObject<number>; openRef: React.RefObject<{ open: number; mark: number }>; still: boolean }) {
  const shot = useRef<Shot>({ ...WIDE[0], target: [...WIDE[0].target] })
  const eased = useRef<number | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const on = () => invalidate()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [invalidate])

  useFrame(({ camera, size, clock }, delta) => {
    const cam = camera as THREE.PerspectiveCamera
    const goal = progress.current ?? 0
    // Scroll is smoothed once, here, so every channel of the shot stays in step.
    eased.current =
      eased.current === null || still ? goal : THREE.MathUtils.damp(eased.current, goal, 5, Math.min(delta, 0.1))
    const s = shot.current
    sample(size.width / size.height > 1 ? WIDE : TALL, eased.current, s)
    openRef.current!.open = s.open
    // The floor logo belongs to the last shot; earlier it would sit under the copy.
    openRef.current!.mark = THREE.MathUtils.smoothstep(eased.current, 0.82, 0.9)

    const az = s.az + (still ? 0 : Math.sin(clock.elapsedTime * 0.3) * 0.05)
    const [x, y, z] = s.target
    const flat = Math.cos(s.el) * s.dist
    cam.position.set(x + Math.sin(az) * flat, y + Math.sin(s.el) * s.dist, z + Math.cos(az) * flat)
    cam.lookAt(x, y, z)
    // Off-centre framing by shifting the lens, which keeps verticals honest.
    cam.setViewOffset(size.width, size.height, -s.side * size.width, s.up * size.height, size.width, size.height)
  })
  return null
}

function useMedia(q: string) {
  const [on, set] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const f = () => set(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [q])
  return on
}

/** If WebGL is unavailable the painted CSS court behind the canvas remains. */
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function CourtScene({ progress }: { progress: React.RefObject<number> }) {
  const host = useRef<HTMLDivElement>(null)
  const openRef = useRef({ open: 0, mark: 0 })
  const [visible, setVisible] = useState(true)
  const low = useMedia('(max-width: 768px)')
  const still = useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(host.current!)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={host} className="court-canvas" aria-hidden>
      <Fallback>
        <Canvas
          shadows
          frameloop={!visible ? 'never' : still ? 'demand' : 'always'}
          dpr={[1, 2]}
          gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: 'high-performance' }}
          camera={{ fov: 28, near: 0.5, far: 120 }}
        >
          <Suspense fallback={null}>
            {/* first: Court and Band read values the camera rig sets */}
            <Rig progress={progress} openRef={openRef} still={still} />
            <Court low={low} openRef={openRef} />
            <Band openRef={openRef} />
            <Environment resolution={256}>
              <color attach="background" args={['#8f8a84']} />
              {[-6, 0, 6].map((x) => (
                <Lightformer key={x} form="rect" intensity={5} position={[x, 9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.4, 16, 1]} />
              ))}
              <Lightformer form="rect" intensity={2.4} position={[9, 3, 6]} rotation={[0, -Math.PI / 1.4, 0]} scale={[7, 6, 1]} />
            </Environment>
            <directionalLight position={[5, 4, 9]} intensity={1.1} />
            <directionalLight
              castShadow
              position={[-7, 11, 6]}
              intensity={2.1}
              color="#fff4e2"
              shadow-mapSize={low ? [1024, 1024] : [2048, 2048]}
              shadow-bias={-0.0004}
              shadow-normalBias={0.02}
              shadow-radius={5}
            >
              <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 1, 30]} />
            </directionalLight>
          </Suspense>
        </Canvas>
      </Fallback>
    </div>
  )
}

useGLTF.preload(MODEL_URL, DRACO_PATH)
