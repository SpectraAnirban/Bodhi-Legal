import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { animate, useMotionValue } from 'motion/react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { EASE } from './Columns'
import { SECTIONS } from '../data/sections'
import { Statue } from './Statue'

/** The optimised model (see README: "Statue model"). */
const MODEL = `${import.meta.env.BASE_URL}models/lady-justice.glb`
/** Extra turn so she faces the viewer. Change if the model's front points elsewhere. */
const FACING = 0
/** Camera field of view. Low = little perspective distortion, like a long lens. */
const FOV = 25
const TURN = Math.PI * 2
/** Slow, soft ease for the full turn when a section opens or closes. */
const SPIN_EASE = [0.65, 0, 0.35, 1]
/** Long ease-out for the entrance: fast at first, then settling. */
const INTRO_EASE = [0.16, 1, 0.3, 1]

const withMeshopt = (loader) => loader.setMeshoptDecoder(MeshoptDecoder)
useLoader.preload(GLTFLoader, MODEL, withMeshopt)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Where the figure sits, in px: horizontal centre, top, and height. The same
 * composition as the 2D statue: on home she fills the page, cropped at the
 * hips; on section pages she fills the 30vw sidebar.
 */
function placement(open, mobile, vw, vh) {
  if (mobile) {
    return open ? { cx: vw * 0.74, top: vh * 0.04, h: vh * 0.31 } : { cx: vw * 0.5, top: vh * 0.09, h: vh * 0.44 }
  }
  if (open) {
    const side = vw * 0.3
    const h = Math.min(vh * 1.36, side * 1.53)
    return { cx: side / 2, top: h * 0.07, h }
  }
  return { cx: vw * 0.5, top: vh * 0.066, h: vh * 1.79 }
}

/**
 * Measures the model once: its bounds, the axis she turns around (the centre
 * of her mass, so the outstretched scales don't make her wobble when she
 * spins), and a coarse front-view silhouette grid used to tell whether the
 * cursor is on her, without raycasting a few hundred thousand triangles.
 */
function measure(root) {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  const GW = 48
  const GH = 96
  const grid = new Uint8Array(GW * GH)
  const size = box.getSize(new THREE.Vector3())
  const v = new THREE.Vector3()
  let sx = 0
  let sz = 0
  let n = 0
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
  root.traverse((o) => {
    if (!o.isMesh) return
    const pos = o.geometry.attributes.position
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)
    const step = Math.max(1, Math.floor(pos.count / 80000))
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m)
      sx += v.x
      sz += v.z
      n++
      const gx = Math.min(GW - 1, Math.floor(((v.x - box.min.x) / size.x) * GW))
      const gy = Math.min(GH - 1, Math.floor(((v.y - box.min.y) / size.y) * GH))
      grid[gy * GW + gx] = 1
    }
  })
  // Grow the silhouette by one cell so the hover edge is forgiving.
  const solid = grid.slice()
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      if (!grid[y * GW + x]) continue
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy
          const xx = x + dx
          if (yy >= 0 && yy < GH && xx >= 0 && xx < GW) solid[yy * GW + xx] = 1
        }
      }
    }
  }
  const pivot = new THREE.Vector3(sx / n, box.max.y, sz / n)
  const hit = (x, y) => {
    if (x < box.min.x || x > box.max.x || y < box.min.y || y > box.max.y) return false
    const gx = Math.min(GW - 1, Math.floor(((x - box.min.x) / size.x) * GW))
    const gy = Math.min(GH - 1, Math.floor(((y - box.min.y) / size.y) * GH))
    return solid[gy * GW + gx] === 1
  }
  return { box, size, pivot, hit }
}

/** A camera whose units are CSS pixels at the z = 0 plane, origin at the screen centre. */
function PixelCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    camera.fov = FOV
    camera.position.set(0, 0, size.height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    camera.near = 1
    camera.far = camera.position.z * 4
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/** Soft studio reflections, so the gold reads as metal rather than black. */
function Reflections() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

function Figure({ open, sub, mobile, canHover, hovered, onHover }) {
  const gltf = useLoader(GLTFLoader, MODEL, withMeshopt)
  const model = useMemo(() => measure(gltf.scene), [gltf])
  const { size, scene } = useThree()

  const outer = useRef(null)
  const key = useRef(null)
  const cursor = useRef(null)
  const pointer = useRef(null) // { x, y } in CSS px, or null
  const over = useRef(false)
  const smooth = useRef({ turn: 0, rx: 0, ry: 0, lift: 0, light: 0, radius: 0 })

  // Animated with the same easing as the columns, so everything moves as one.
  const start = placement(open, mobile, size.width, size.height)
  const cx = useMotionValue(start.cx)
  const top = useMotionValue(start.top)
  const h = useMotionValue(start.h)
  const spin = useMotionValue(-TURN * 0.75)
  const nudge = useMotionValue(0)
  const rise = useMotionValue(-90)
  const glow = useMotionValue(0)

  // Entrance: she rises out of the dark, turning a three-quarter pirouette to face you.
  useEffect(() => {
    if (reducedMotion()) {
      spin.set(0)
      rise.set(0)
      const a = animate(glow, 1, { duration: 1.2 })
      return () => a.stop()
    }
    const anims = [
      animate(glow, 1, { duration: 2.2, ease: 'easeOut' }),
      animate(spin, 0, { duration: 2.6, ease: INTRO_EASE }),
      animate(rise, 0, { duration: 2.2, ease: INTRO_EASE }),
    ]
    return () => anims.forEach((a) => a.stop())
  }, [spin, rise, glow])

  // Glide to the sidebar / back home. A resize jumps straight there.
  const last = useRef({ open, mobile, w: size.width, h: size.height })
  useEffect(() => {
    const to = placement(open, mobile, size.width, size.height)
    const prev = last.current
    last.current = { open, mobile, w: size.width, h: size.height }
    const instant = prev.open === open || reducedMotion()
    if (instant) {
      cx.set(to.cx)
      top.set(to.top)
      h.set(to.h)
      return
    }
    const opts = { duration: 1, ease: EASE }
    const anims = [animate(cx, to.cx, opts), animate(top, to.top, opts), animate(h, to.h, opts)]
    return () => anims.forEach((a) => a.stop())
  }, [open, mobile, size.width, size.height, cx, top, h])

  // Opening a section: one full turn as she glides away; closing turns her back.
  const prevOpen = useRef(open)
  useEffect(() => {
    if (prevOpen.current === open) return
    prevOpen.current = open
    if (reducedMotion()) return
    const target = Math.round(spin.get() / TURN) * TURN + (open ? TURN : -TURN)
    const a = animate(spin, target, {
      duration: 1.6,
      ease: SPIN_EASE,
      onComplete: () => spin.set(0), // a whole number of turns: same pose
    })
    return () => a.stop()
  }, [open, spin])

  // Changing page inside a section: a small graceful turn and back.
  const prevSub = useRef(sub)
  useEffect(() => {
    if (prevSub.current === sub) return
    prevSub.current = sub
    if (reducedMotion()) return
    const a = animate(nudge, [nudge.get(), sub ? 0.55 : -0.55, 0], { duration: 1.3, ease: 'easeInOut' })
    return () => a.stop()
  }, [sub, nudge])

  useEffect(() => {
    if (!canHover) {
      pointer.current = null
      return
    }
    const move = (e) => {
      pointer.current = { x: e.clientX, y: e.clientY }
    }
    const leave = () => {
      pointer.current = null
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [canHover])

  // Let go of the hover state when hovering is turned off.
  useEffect(() => {
    if (!canHover && over.current) {
      over.current = false
      onHover(false)
    }
  }, [canHover, onHover])

  const tmp = useMemo(
    () => ({
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      inv: new THREE.Matrix4(),
      local: new THREE.Ray(),
      p: new THREE.Vector3(),
    }),
    [],
  )
  const still = useMemo(reducedMotion, [])
  const hoverIndex = SECTIONS.findIndex((s) => s.id === hovered)

  useFrame((state, dt) => {
    const g = outer.current
    if (!g) return
    const vw = size.width
    const vh = size.height
    const t = state.clock.elapsedTime
    const k = smooth.current
    const d = Math.min(dt, 0.1)
    const s = h.get() / model.size.y
    const ptr = pointer.current
    const home = !open && !mobile && canHover

    // Hovering a column on home: she turns her head towards it and lifts a touch.
    const turnTo = home && hoverIndex >= 0 ? (hoverIndex - (SECTIONS.length - 1) / 2) * 0.42 : 0
    k.turn = THREE.MathUtils.damp(k.turn, turnTo, 2.6, d)
    k.lift = THREE.MathUtils.damp(k.lift, home && hoverIndex >= 0 ? 1 : 0, 3, d)
    // The cursor tilts her very slightly, for depth.
    const nx = ptr ? (ptr.x / vw) * 2 - 1 : 0
    const ny = ptr ? (ptr.y / vh) * 2 - 1 : 0
    k.ry = THREE.MathUtils.damp(k.ry, still ? 0 : nx * 0.1, 2, d)
    k.rx = THREE.MathUtils.damp(k.rx, still ? 0 : ny * 0.03, 2, d)

    // Idle: a slow float and a gentle sway, like the old 7s bob.
    const bob = still ? 0 : Math.sin((t * TURN) / 7) * Math.min(8, h.get() * 0.006)
    const sway = still ? 0 : Math.sin((t * TURN) / 14) * 0.07

    // She turns around her own axis (the pivot); shift so that, facing front,
    // her bounding box (scales included) is centred where the layout wants it.
    const offset = ((model.box.min.x + model.box.max.x) / 2 - model.pivot.x) * s
    g.position.set(cx.get() - vw / 2 + offset, vh / 2 - top.get() - rise.get() + bob + k.lift * 6, 0)
    g.scale.setScalar(s * (0.94 + 0.06 * glow.get()))
    g.rotation.set(k.rx, FACING + spin.get() + nudge.get() + k.turn + k.ry + sway, 0)
    g.updateMatrixWorld()

    // Is the cursor on her? Cast into her own space and check the silhouette.
    let hit = false
    if (ptr) {
      tmp.ndc.set(nx, -ny)
      tmp.ray.setFromCamera(tmp.ndc, state.camera)
      tmp.inv.copy(gltf.scene.matrixWorld).invert()
      tmp.local.copy(tmp.ray.ray).applyMatrix4(tmp.inv)
      const dz = tmp.local.direction.z
      if (Math.abs(dz) > 1e-6) {
        const along = (model.pivot.z - tmp.local.origin.z) / dz
        tmp.local.at(along, tmp.p)
        hit = model.hit(tmp.p.x, tmp.p.y)
      }
    }
    if (hit !== over.current) {
      over.current = hit
      onHover(hit)
    }

    // Lighting: dim marble in the dark; the cursor carries a warm lamp that
    // brightens and widens when it is on her. Touch screens light her fully.
    const glowNow = glow.get()
    const rest = canHover ? 0.55 : 1
    if (key.current) key.current.intensity = 2.4 * rest * glowNow
    scene.environmentIntensity = (canHover ? 0.22 : 0.4) * glowNow
    k.light = THREE.MathUtils.damp(k.light, ptr ? (hit ? 1 : 0.6) : 0, 4, d)
    k.radius = THREE.MathUtils.damp(k.radius, hit ? 520 : 340, 3, d)
    const lamp = cursor.current
    if (lamp) {
      lamp.intensity = 3.2 * k.light * glowNow
      lamp.distance = k.radius
      if (ptr) {
        // Hang the lamp in front of her, under the cursor.
        const z = model.size.z * s * 0.6 + 140
        const dir = tmp.ray.ray.direction
        const o = tmp.ray.ray.origin
        const along = (z - o.z) / dir.z
        lamp.position.set(o.x + dir.x * along, o.y + dir.y * along, z)
      }
    }
  })

  return (
    <>
      <hemisphereLight args={['#fff6e6', '#1a140c', 0.35]} />
      {/* Key light from above and in front, picking out head, shoulders and drapery. */}
      <directionalLight ref={key} color="#fff1dc" position={[0.35, 1, 0.8]} intensity={0} />
      {/* Gold rim lights from behind, separating her from the black. */}
      <directionalLight color="#d4b46a" position={[-1, 0.4, -0.8]} intensity={2.2} />
      <directionalLight color="#e8d29e" position={[1, 0.6, -0.9]} intensity={1.6} />
      <pointLight ref={cursor} color="#ffe9c7" intensity={0} decay={0} distance={340} />
      <group ref={outer}>
        {/* Puts her pivot (turning axis, at the top of the figure) at the group's origin. */}
        <group position={[-model.pivot.x, -model.pivot.y, -model.pivot.z]}>
          <primitive object={gltf.scene} />
        </group>
      </group>
    </>
  )
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Falls back to the 2D statue if the model fails to load. */
class Fallback extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error('3D statue failed, showing the 2D image instead:', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Lady Justice as a 3D model in a dark gallery. She rises out of the dark on
 * load, turns towards the hovered section, spins a full turn as she glides
 * into the sidebar when a section opens (and back when it closes), and a warm
 * lamp follows the cursor across her.
 *
 * Props: as Statue, plus
 * - sub: the open inner page slug, or null (she turns gently when it changes)
 */
export function Statue3D(props) {
  const supported = useMemo(webglAvailable, [])
  const flat = <Statue {...props} />
  if (!supported) return flat

  return (
    <Fallback fallback={flat}>
      <div className="pointer-events-none fixed inset-0 z-[2]" aria-hidden>
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          camera={{ fov: FOV, near: 1, far: 10000, position: [0, 0, 2000] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.1
          }}
        >
          <PixelCamera />
          <Reflections />
          <Suspense fallback={null}>
            <Figure {...props} />
          </Suspense>
        </Canvas>
      </div>
    </Fallback>
  )
}
