const VERTEX = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = vec2((a_position.x + 1.0) * 0.5, 1.0 - (a_position.y + 1.0) * 0.5);
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 out_color;
uniform sampler2D u_source;
uniform sampler2D u_mouth;
uniform sampler2D u_manual;
uniform sampler2D u_erase;
uniform float u_strength;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void main() {
  vec3 source = texture(u_source, v_uv).rgb;
  float mouth = texture(u_mouth, v_uv).r;
  float manual = texture(u_manual, v_uv).g;
  float erase = texture(u_erase, v_uv).b;
  float high = max(source.r, max(source.g, source.b));
  float low = min(source.r, min(source.g, source.b));
  float chroma = high - low;
  float lum = luma(source);
  // Bright, comparatively neutral pixels inside the inset mouth contour are
  // the only pixels changed. Dark cavity, lips, tongue, and gums are suppressed.
  float auto_enamel = smoothstep(0.59, 0.75, lum)
    * (1.0 - smoothstep(0.065, 0.18, chroma));
  float assisted_enamel = manual * mouth
    * smoothstep(0.36, 0.55, lum)
    * (1.0 - smoothstep(0.24, 0.42, chroma));
  float tooth_candidate = max(auto_enamel * mouth, assisted_enamel) * (1.0 - erase);
  float amount = clamp(tooth_candidate * u_strength * 0.72, 0.0, 0.42);
  float lift = min(0.22, (1.0 - lum) * 0.38 * u_strength);
  vec3 lifted = min(vec3(1.0), source + vec3(lift * 1.02, lift, lift * 0.92));
  float neutralize = amount * 0.36;
  float lifted_luma = luma(lifted);
  vec3 softened = mix(lifted, vec3(lifted_luma), neutralize);
  out_color = vec4(mix(source, softened, amount), 1.0);
}`;

export class TeethRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!this.gl) throw new Error('This browser needs WebGL 2 for local smile previews.');
    const gl = this.gl;
    this.program = linkProgram(gl, VERTEX, FRAGMENT);
    this.locations = {
      source: gl.getUniformLocation(this.program, 'u_source'),
      mouth: gl.getUniformLocation(this.program, 'u_mouth'),
      manual: gl.getUniformLocation(this.program, 'u_manual'),
      erase: gl.getUniformLocation(this.program, 'u_erase'),
      strength: gl.getUniformLocation(this.program, 'u_strength'),
    };
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    this.sourceTexture = createTexture(gl);
    this.mouthTexture = createTexture(gl);
    this.manualTexture = createTexture(gl);
    this.eraseTexture = createTexture(gl);
  }

  resize(width, height) {
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.gl.viewport(0, 0, width, height);
  }

  render(source, mouth, manual, erase, strength) {
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    const position = gl.getAttribLocation(this.program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    // HTML canvas/video sources are uploaded in top-left row order here. The
    // vertex UV mapping already maps the top of the frame to source row zero.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sourceTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1i(this.locations.source, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mouthTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mouth);
    gl.uniform1i(this.locations.mouth, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.manualTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, manual);
    gl.uniform1i(this.locations.manual, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.eraseTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, erase);
    gl.uniform1i(this.locations.erase, 3);
    gl.uniform1f(this.locations.strength, strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    const gl = this.gl;
    gl.deleteTexture(this.sourceTexture);
    gl.deleteTexture(this.mouthTexture);
    gl.deleteTexture(this.manualTexture);
    gl.deleteTexture(this.eraseTexture);
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
  }
}

function createTexture(gl) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function linkProgram(gl, vertexSource, fragmentSource) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'Could not link the preview shader.';
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Could not compile the preview shader.';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}
