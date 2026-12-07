// Delikatne ziarno (jak "Noise" z reactbits.dev) na filmie w Hero, ale tylko na pomarańczowym domu
// i cieniach: piksele w kolorze tła filmu (#f0f0f0 po zdekodowaniu) zostają gładkie.
// WebGL rysuje każdą klatkę filmu na płótnie i dodaje szum tam, gdzie kolor odbiega od tła.
// Płótno ma te same style co film (object-fit, skala), więc leży dokładnie na nim.

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;
uniform float seed;
uniform float amount;
varying vec2 uv;

// szum z pozycji piksela; seed zmienia wzór co klatkę ziarna
float hash(vec2 q) {
  vec3 p3 = fract(vec3(q.xyx) * 0.1031 + seed);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 c = texture2D(tex, uv).rgb;
  // jak daleko od tła: 0 na tle, 1 na domu; cienie (jasnoszare) dostają ziarno stopniowo
  float d = distance(c, vec3(240.0 / 255.0));
  float m = smoothstep(0.012, 0.07, d);
  float n = hash(floor(gl_FragCoord.xy)) - 0.5;
  gl_FragColor = vec4(c + n * amount * m, 1.0);
}`

const AMOUNT = 0.05 // siła ziarna (0.05 = bardzo delikatne; wcześniej 0.09)
const GRAIN_FPS = 18 // jak często zmienia się wzór ziarna
const VIDEO_W = 1920
const VIDEO_H = 1080

export type HeroGrain = { dispose: () => void }

/**
 * Rysuje film z ziarnem na płótnie. `onFirstFrame` dostaje sygnał, gdy film ruszył i płótno ma już
 * jego obraz (wtedy można je pokazać nad filmem). Zwraca null bez WebGL: zostaje zwykły film.
 */
export function createHeroGrain(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  onFirstFrame: () => void,
): HeroGrain | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false })
  if (!gl) return null

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  // jeden prostokąt na całe płótno
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  const uSeed = gl.getUniformLocation(prog, 'seed')
  gl.uniform1f(gl.getUniformLocation(prog, 'amount'), AMOUNT)

  // rozdzielczość płótna = ile pikseli ekranu zajmuje film (jedno ziarno na piksel ekranu)
  const portrait = window.matchMedia('(max-aspect-ratio: 1/1)')
  const resize = () => {
    const box = canvas.parentElement?.getBoundingClientRect()
    if (!box) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const shownW = portrait.matches ? box.width * 1.52 : Math.max(box.width, (box.height * VIDEO_W) / VIDEO_H) * 0.8
    const w = Math.round(Math.min(VIDEO_W, shownW * dpr))
    canvas.width = w
    canvas.height = Math.round((w * VIDEO_H) / VIDEO_W)
    gl.viewport(0, 0, canvas.width, canvas.height)
    drawn = false
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf = 0
  let lastGrain = 0
  let seed = 0
  let hasFrame = false
  let shown = false // czy płótno już zasłania film (patrz niżej)
  let drawn = false
  let visible = true
  let lastVideoTime = -1

  const frame = (now: number) => {
    raf = 0
    if (!visible) return
    const videoMoved = video.currentTime !== lastVideoTime
    const grainTick = !still && now - lastGrain > 1000 / GRAIN_FPS
    if (video.readyState >= 2 && (videoMoved || grainTick || !drawn)) {
      if (videoMoved || !hasFrame) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
        lastVideoTime = video.currentTime
      }
      if (grainTick) {
        lastGrain = now
        seed = (seed + 0.37) % 97
      }
      gl.uniform1f(uSeed, seed)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      drawn = true
      hasFrame = true
      // pierwsza klatka filmu to samo puste tło (dom dopiero się drukuje), a pod płótnem jest plakat
      // z gotowym domem: płótno pokazujemy dopiero, gdy film naprawdę ruszył. Gdy odtwarzanie się
      // nie uda (blokada, ograniczony ruch), zostaje plakat zamiast pustego ekranu.
      if (!shown && video.currentTime > 0) {
        shown = true
        onFirstFrame()
      }
    }
    raf = requestAnimationFrame(frame)
  }

  // poza ekranem nie rysujemy
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !raf) raf = requestAnimationFrame(frame)
  })
  io.observe(canvas.parentElement ?? canvas)

  resize()
  window.addEventListener('resize', resize)
  portrait.addEventListener('change', resize)
  raf = requestAnimationFrame(frame)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      portrait.removeEventListener('change', resize)
      // kontekstu nie gasimy: to samo płótno dostaje go z powrotem przy ponownym montowaniu (StrictMode)
    },
  }
}
