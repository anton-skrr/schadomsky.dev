const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 uSize;
uniform vec2 uCenter;
uniform float uF;
uniform float uD;
uniform vec2 uView;
uniform vec3 uSun;
uniform float uHit;
uniform float uTime;
uniform float uClouds;
uniform float uLines;
uniform sampler2D uDay;
uniform sampler2D uData;
uniform sampler2D uIds;
uniform sampler2D uSky;
uniform sampler2D uTint;
const float PI = 3.14159265359;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec4 glow(float id) {
  if (id < 0.5) return vec4(0.0);
  vec4 g = texture2D(uTint, vec2((id + 0.5) / 256.0, 0.5));
  float hit = (1.0 - step(0.5, abs(id - uHit)));
  return mix(g, vec4(1.0, 0.86, 0.42, 1.0), hit * 0.85);
}

float idAt(vec2 uv) {
  return floor(texture2D(uIds, uv).g * 255.0 + 0.5);
}

vec3 ground(vec3 r, float b, float miss2, vec3 sun, vec3 airCol, float fwd) {
  float t = -b - sqrt(max(1.0 - miss2, 0.0));
  vec3 n = normalize(vec3(0.0, 0.0, uD) + t * r);
  float cl = cos(uView.x);
  float sl = sin(uView.x);
  vec3 w = vec3(n.x, n.y * cl + n.z * sl, n.z * cl - n.y * sl);
  float lat = asin(clamp(w.y, -1.0, 1.0));
  vec2 uv = vec2(fract((atan(w.x, w.z) + uView.y) / (2.0 * PI) + 0.5), 0.5 - lat / PI);

  vec3 day = texture2D(uDay, uv).rgb;
  vec3 aux = texture2D(uData, uv).rgb;
  float id = idAt(uv);
  float land = step(0.5, id);
  float deg = aux.r * 0.8;

  float g = dot(day, vec3(0.3, 0.6, 0.1));
  day = max(mix(vec3(g), day, 1.35), 0.0);
  day = mix(day * vec3(0.55, 0.85, 1.1), pow(day, vec3(0.92)) * 1.18, land);

  float mu = dot(n, sun);
  float sunlit = smoothstep(-0.10, 0.22, mu);
  float diff = max(mu, 0.0);

  vec2 cuv = vec2(fract(uv.x + uTime * 0.0004), uv.y);
  float cloud = texture2D(uSky, cuv).r * uClouds;
  float shade = texture2D(uSky, vec2(fract(cuv.x + sun.x * 0.004), clamp(cuv.y + sun.y * 0.004, 0.0, 1.0))).r * uClouds;

  vec3 hv = normalize(sun - r);
  float spec = pow(max(dot(n, hv), 0.0), 140.0) * (1.0 - land) * (1.0 - cloud);
  vec3 c = day * (diff * 1.25 + 0.05) * (1.0 - 0.5 * shade * land);
  c += vec3(1.0, 0.95, 0.85) * spec * 0.22 * sunlit * smoothstep(0.1, 0.4, mu);
  c *= mix(vec3(1.25, 0.72, 0.45), vec3(1.0), smoothstep(0.02, 0.35, mu));
  c = mix(c, vec3(0.93, 0.96, 1.0) * (diff * 1.1 + 0.03), cloud * 0.9);

  vec3 night = day * vec3(0.045, 0.07, 0.13) + cloud * vec3(0.015, 0.022, 0.04);
  float city = pow(aux.b, 0.75);
  night += (vec3(1.0, 0.66, 0.28) * city * 1.7 + vec3(1.0, 0.9, 0.7) * city * city) * (1.0 - cloud * 0.8);
  c = mix(night + c * 0.4, c, sunlit);

  float w1 = max(0.028, (uD - 1.0) / uF * 57.3 * 0.75);
  float line = 1.0 - smoothstep(w1 * 0.5, w1 * 1.6, deg);
  c = mix(c, vec3(0.92, 0.97, 1.0), line * uLines);

  vec4 g4 = glow(id);
  float rim = exp(-deg * 5.0);
  c = mix(c, c * 0.5, g4.a * 0.87) + g4.rgb * (0.37 + rim * 0.5 + line * 0.9);

  float graze = pow(1.0 - clamp(dot(n, -r), 0.0, 1.0), 3.2);
  c += airCol * graze * (sunlit * 0.85 + fwd * 0.8 + 0.03);
  return 1.0 - exp(-c * 1.55);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 p = (frag - uCenter) / uF;
  vec3 r = normalize(vec3(p.x, -p.y, -1.0));
  float b = uD * r.z;
  float miss2 = uD * uD - b * b;
  float px = uD / uF;
  vec3 sun = normalize(uSun);

  float h = max(sqrt(max(miss2, 0.0)) - 1.0, 0.0);
  vec3 limb = normalize(vec3(0.0, 0.0, uD) - b * r);
  float lit = smoothstep(-0.45, 0.55, dot(limb, sun));
  float fwd = pow(max(dot(r, sun), 0.0), 6.0);
  float air = exp(-h * 26.0) * 0.75 + exp(-h * 7.0) * 0.20;
  vec3 airCol = mix(vec3(1.0, 0.42, 0.18), vec3(0.32, 0.62, 1.0), smoothstep(0.05, 0.6, lit));
  vec3 halo = airCol * air * (lit * 1.0 + fwd * 1.4 + 0.05);

  float edge = 1.0 - smoothstep(1.0 - px * 1.5, 1.0, sqrt(max(miss2, 0.0)));
  halo = 1.0 - exp(-halo * 1.4);

  vec3 space = vec3(0.008, 0.012, 0.028);
  float stars = step(0.9965, hash(floor(frag * 0.85)));
  space += vec3(0.78, 0.84, 0.95) * stars * (0.35 + 0.65 * hash(floor(frag * 0.85) + 19.2));
  float nebula = hash(floor(frag * 0.035));
  space += vec3(0.04, 0.07, 0.12) * nebula * 0.35;

  vec3 col = mix(space, halo, clamp(max(halo.r, max(halo.g, halo.b)) * 1.8, 0.0, 1.0));
  if (edge > 0.0) {
    col = mix(col, ground(r, b, miss2, sun, airCol, fwd), edge);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

export interface EarthView {
  lat: number;
  lon: number;
  zoom: number;
  time: number;
  hitIndex: number;
}

export interface EarthHit {
  lat: number;
  lon: number;
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('shader');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'compile failed';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

function nearestPowerOfTwo(n: number): number {
  return 1 << Math.round(Math.log2(Math.max(1, n)));
}

async function loadBitmap(src: string): Promise<HTMLCanvasElement> {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Bild ${src} fehlt`);
  const blob = await res.blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  // WebGL1 treats NPOT textures with REPEAT as incomplete and samples black.
  // base.jpg is 2560×1280, so resample it to 2048×1024 like GEOVERSE quality scaling.
  const pot = !isPowerOfTwo(bitmap.width) || !isPowerOfTwo(bitmap.height);
  canvas.width = pot ? nearestPowerOfTwo(bitmap.width) : bitmap.width;
  canvas.height = pot ? nearestPowerOfTwo(bitmap.height) : bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D-Kontext fehlt');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

function uploadTexture(
  gl: WebGLRenderingContext,
  source: TexImageSource,
  filter: number,
  wrapS: number
): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error('texture');
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return tex;
}

export class GeoVerseEarth {
  private static owners = new WeakMap<HTMLCanvasElement, GeoVerseEarth>();
  readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private buf: WebGLBuffer;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private tintTex: WebGLTexture;
  private dayTex: WebGLTexture | null = null;
  private dataTex: WebGLTexture | null = null;
  private idsTex: WebGLTexture | null = null;
  private skyTex: WebGLTexture | null = null;
  private tintPixels = new Uint8Array(256 * 4);
  private ids: string[] = [];
  private iso3ByIso2 = new Map<string, string>();
  private ready = false;
  private destroyed = false;

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, program: WebGLProgram, buf: WebGLBuffer) {
    this.canvas = canvas;
    this.gl = gl;
    this.program = program;
    this.buf = buf;
    const tint = gl.createTexture();
    if (!tint) throw new Error('tint');
    this.tintTex = tint;
  }

  static async create(canvas: HTMLCanvasElement): Promise<GeoVerseEarth> {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) throw new Error('WebGL fehlt');

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!program) throw new Error('program');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, 'aPos');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'link failed');
    }

    const buf = gl.createBuffer();
    if (!buf) throw new Error('buffer');
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const earth = new GeoVerseEarth(canvas, gl, program, buf);
    GeoVerseEarth.owners.set(canvas, earth);
    await earth.loadAssets();
    return earth;
  }

  setCountryIndex(iso3ByIso2: Map<string, string>) {
    this.iso3ByIso2 = iso3ByIso2;
  }

  indexOfIso2(iso2: string): number {
    const iso3 = this.iso3ByIso2.get(iso2);
    if (!iso3) return 0;
    return this.ids.indexOf(iso3);
  }

  setLitCountries(counts: Record<string, number>, hoverIso2: string | null) {
    const px = this.tintPixels;
    px.fill(0);
    let max = 1;
    for (const v of Object.values(counts)) if (v > max) max = v;
    for (const [iso2, count] of Object.entries(counts)) {
      if (count <= 0) continue;
      const idx = this.indexOfIso2(iso2);
      if (idx <= 0) continue;
      const t = Math.log1p(count) / Math.log1p(max);
      const o = idx * 4;
      px[o] = Math.round(255 * (0.92 + t * 0.08));
      px[o + 1] = Math.round(255 * (0.62 + t * 0.18));
      px[o + 2] = Math.round(255 * (0.18 + t * 0.12));
      px[o + 3] = Math.round(255 * (0.78 + t * 0.18));
    }
    this.uploadTint();
    return hoverIso2 ? this.indexOfIso2(hoverIso2) : 0;
  }

  camera(width: number, height: number, zoom: number) {
    const d = 2.72 / Math.max(0.85, zoom);
    const radius = Math.min(width, height) * 0.43 * Math.min(zoom, 1.35);
    const f = radius * Math.sqrt(Math.max(d * d - 1, 0.2));
    return { d, f, cx: width / 2, cy: height / 2 };
  }

  pick(px: number, py: number, width: number, height: number, view: EarthView): EarthHit | null {
    const { d, f, cx, cy } = this.camera(width, height, view.zoom);
    const x = (px - cx) / f;
    const y = (cy - py) / f;
    const inv = 1 / Math.hypot(x, y, 1);
    const rx = x * inv;
    const ry = y * inv;
    const rz = -inv;
    const b = d * rz;
    const miss2 = d * d - b * b;
    if (miss2 > 1) return null;
    const t = -b - Math.sqrt(Math.max(1 - miss2, 0));
    let nx = t * rx;
    let ny = t * ry;
    let nz = d + t * rz;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    const lat0 = view.lat * (Math.PI / 180);
    const lon0 = view.lon * (Math.PI / 180);
    const cl = Math.cos(lat0);
    const sl = Math.sin(lat0);
    const wx = nx;
    const wy = ny * cl + nz * sl;
    const wz = nz * cl - ny * sl;
    const lat = Math.asin(Math.max(-1, Math.min(1, wy))) * (180 / Math.PI);
    let lon = (Math.atan2(wx, wz) + lon0) * (180 / Math.PI);
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    return { lat, lon };
  }

  draw(width: number, height: number, dpr: number, view: EarthView) {
    if (!this.ready || this.destroyed) return;
    const gl = this.gl;
    const canvas = this.canvas;
    const w = Math.max(1, Math.round(width * dpr));
    const h = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const { d, f, cx, cy } = this.camera(width, height, view.zoom);
    gl.uniform2f(this.uniforms.uSize, w, h);
    gl.uniform2f(this.uniforms.uCenter, cx * dpr, cy * dpr);
    gl.uniform1f(this.uniforms.uF, f * dpr);
    gl.uniform1f(this.uniforms.uD, d);
    gl.uniform2f(this.uniforms.uView, view.lat * (Math.PI / 180), view.lon * (Math.PI / 180));
    gl.uniform3f(this.uniforms.uSun, -0.35, 0.45, 0.9);
    gl.uniform1f(this.uniforms.uHit, view.hitIndex);
    gl.uniform1f(this.uniforms.uTime, view.time);
    gl.uniform1f(this.uniforms.uClouds, 0.62);
    gl.uniform1f(this.uniforms.uLines, 0.16);
    this.bindTextures();

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private bindTextures() {
    const gl = this.gl;
    if (!this.dayTex || !this.dataTex || !this.idsTex || !this.skyTex) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.dayTex);
    gl.uniform1i(this.uniforms.uDay, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.dataTex);
    gl.uniform1i(this.uniforms.uData, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.idsTex);
    gl.uniform1i(this.uniforms.uIds, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.skyTex);
    gl.uniform1i(this.uniforms.uSky, 3);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.tintTex);
    gl.uniform1i(this.uniforms.uTint, 4);
  }

  destroy() {
    this.destroyed = true;
    if (GeoVerseEarth.owners.get(this.canvas) !== this) return;
    GeoVerseEarth.owners.delete(this.canvas);
    const gl = this.gl;
    gl.deleteTexture(this.tintTex);
    gl.deleteBuffer(this.buf);
    gl.deleteProgram(this.program);
  }

  private async loadAssets() {
    const [day, data, clouds, ids] = await Promise.all([
      loadBitmap('/geoverse/base.jpg'),
      loadBitmap('/geoverse/data.webp'),
      loadBitmap('/geoverse/clouds.webp'),
      fetch('/geoverse/ids.json').then((res) => {
        if (!res.ok) throw new Error('ids.json');
        return res.json() as Promise<string[]>;
      }),
    ]);
    if (this.destroyed) return;
    this.ids = ids;

    const gl = this.gl;
    gl.useProgram(this.program);
    const names = ['uSize', 'uCenter', 'uF', 'uD', 'uView', 'uSun', 'uHit', 'uTime', 'uClouds', 'uLines', 'uDay', 'uData', 'uIds', 'uSky', 'uTint'];
    for (const name of names) this.uniforms[name] = gl.getUniformLocation(this.program, name);

    this.dayTex = uploadTexture(gl, day, gl.LINEAR, gl.REPEAT);
    this.dataTex = uploadTexture(gl, data, gl.LINEAR, gl.REPEAT);
    this.idsTex = uploadTexture(gl, data, gl.NEAREST, gl.REPEAT);
    this.skyTex = uploadTexture(gl, clouds, gl.LINEAR, gl.REPEAT);

    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.tintTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.bindTextures();
    this.uploadTint();
    this.ready = true;
  }

  private uploadTint() {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.tintTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.tintPixels);
    this.bindTextures();
  }
}
