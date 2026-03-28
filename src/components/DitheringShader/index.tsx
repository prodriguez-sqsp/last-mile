import { useEffect, useRef } from 'react'

// GLSL
const simplexNoise = `
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`

const vertexShader = `#version 300 es
precision mediump float;
layout(location = 0) in vec4 a_position;
void main() { gl_Position = a_position; }
`

const fragmentShader = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_pxSize;
out vec4 fragColor;

${simplexNoise}

#define TWO_PI 6.28318530718

const int bayer4x4[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
float getBayer4(vec2 uv) {
  ivec2 pos = ivec2(mod(uv, 4.0));
  return float(bayer4x4[pos.y * 4 + pos.x]) / 16.0;
}

void main() {
  float t = 0.5 * u_time;
  vec2 uv = gl_FragCoord.xy / u_resolution.xy - 0.5;
  float pxSize = u_pxSize;
  vec2 pxUv = (gl_FragCoord.xy - 0.5 * u_resolution) / pxSize;
  vec2 pixUv = floor(pxUv) * pxSize / u_resolution.xy;

  // Ripple shape
  float dist = length(pixUv);
  float shape = sin(pow(dist, 1.7) * 7.0 - 3.0 * t) * 0.5 + 0.5;

  float dither = getBayer4(pxUv) - 0.5;
  float res = step(0.5, shape + dither);

  vec3 fg = u_colorFront.rgb * u_colorFront.a;
  float fgA = u_colorFront.a;
  vec3 bg = u_colorBack.rgb * u_colorBack.a;
  float bgA = u_colorBack.a;
  vec3 color = fg * res + bg * (1.0 - fgA * res);
  float alpha = fgA * res + bgA * (1.0 - fgA * res);
  fragColor = vec4(color, alpha);
}
`

function hexToRgba(hex: string): [number, number, number, number] {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!r) return [0, 0, 0, 1]
  return [parseInt(r[1], 16) / 255, parseInt(r[2], 16) / 255, parseInt(r[3], 16) / 255, 1]
}

interface Props {
  colorBack?: string
  colorFront?: string
  pxSize?: number
  speed?: number
  duration?: number // ms — stop after this long
  style?: React.CSSProperties
}

export default function DitheringShader({
  colorBack = '#E7E7E7',
  colorFront = '#D9D9D9',
  pxSize = 3,
  speed = 0.8,
  duration = 2000,
  style,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2')
    if (!gl) return

    // Compile shaders
    const vs = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vs, vertexShader)
    gl.compileShader(vs)
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fs, fragmentShader)
    gl.compileShader(fs)
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog))
      return
    }

    // Fullscreen quad
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = {
      time: gl.getUniformLocation(prog, 'u_time'),
      res: gl.getUniformLocation(prog, 'u_resolution'),
      back: gl.getUniformLocation(prog, 'u_colorBack'),
      front: gl.getUniformLocation(prog, 'u_colorFront'),
      px: gl.getUniformLocation(prog, 'u_pxSize'),
    }

    // Size to parent
    const resize = () => {
      const p = canvas.parentElement
      if (!p) return
      canvas.width = p.clientWidth
      canvas.height = p.clientHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement!)

    const start = Date.now()
    let raf = 0

    const render = () => {
      const elapsed = Date.now() - start
      if (duration > 0 && elapsed > duration) return

      const t = elapsed * 0.001 * speed
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(prog)
      if (u.time) gl.uniform1f(u.time, t)
      if (u.res) gl.uniform2f(u.res, canvas.width, canvas.height)
      if (u.back) gl.uniform4fv(u.back, hexToRgba(colorBack))
      if (u.front) gl.uniform4fv(u.front, hexToRgba(colorFront))
      if (u.px) gl.uniform1f(u.px, pxSize)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      raf = requestAnimationFrame(render)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      gl.deleteProgram(prog)
    }
  }, [colorBack, colorFront, pxSize, speed, duration])

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
      ...style,
    }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  )
}
