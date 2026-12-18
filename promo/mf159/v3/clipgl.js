/* MF159 v3 — ghép clip "packed alpha" (nửa trên màu, nửa dưới mặt nạ) lên canvas WebGL, có chỉnh màu nhẹ.
   Dùng: const g = ClipGL(canvas, video, { sat: .96, contrast: 1.03, lift: [0,0,0], rect: [x, y, w, h] }); g.draw();
   rect (tuỳ chọn, px trong khung màu của clip) = chỉ lấy một vùng — canvas nên có cùng tỉ lệ w:h.  (gọi sau khi video 'seeked')
   Clip tạo bằng: node promo/mf159/tools/key-clips.mjs <id> */
window.ClipGL = (canvas, video, grade = {}) => {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) { console.error('WebGL không khả dụng'); return { draw() {}, set() {} }; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
    attribute vec2 p; varying vec2 uv;
    void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
    precision highp float; varying vec2 uv; uniform sampler2D tex; uniform float sat, con, edge; uniform vec3 lift; uniform float texH; uniform vec4 rc;
    void main(){
      float half_ = .5, px = .5 / texH;
      vec2 q = rc.xy + uv * rc.zw;
      vec3 c = texture2D(tex, vec2(q.x, clamp(q.y * half_, px, half_ - px))).rgb;
      float a = texture2D(tex, vec2(q.x, clamp(half_ + q.y * half_, half_ + px, 1. - px))).r;
      a = smoothstep(edge, 1. - edge, a);                       // dọn nhiễu nén ở mép mặt nạ
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, sat);
      c = (c - .5) * con + .5 + lift;
      gl_FragColor = vec4(clamp(c, 0., 1.) * a, a);             // premultiplied
    }`));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const U = (n) => gl.getUniformLocation(prog, n);
  const g = { sat: 1, contrast: 1, lift: [0, 0, 0], edge: 0.04, ...grade };
  const set = (o) => Object.assign(g, o);
  const draw = () => {
    if (video.readyState < 2) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.uniform1f(U('sat'), g.sat); gl.uniform1f(U('con'), g.contrast); gl.uniform1f(U('edge'), g.edge);
    gl.uniform3fv(U('lift'), g.lift); gl.uniform1f(U('texH'), video.videoHeight || 2160);
    const W = video.videoWidth || 1, H = (video.videoHeight || 2) / 2, r = g.rect || [0, 0, W, H];
    gl.uniform4f(U('rc'), r[0] / W, r[1] / H, r[2] / W, r[3] / H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return { draw, set };
};
