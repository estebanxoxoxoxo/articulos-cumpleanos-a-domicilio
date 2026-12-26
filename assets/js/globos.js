/**
 * Los números de la portada: globos de foil con su cinta y su contrapeso.
 * El relieve de cada número viene de una simulación de inflado (herramientas/foil) guardada
 * en assets/img/foil/N.jpg: normales, silueta y sombra. Aquí se iluminan y se tiñen en vivo.
 * window.Globos.montar(canvas, lienzoPesas?) → { poner(edad, color) }
 */
(() => {
  // Dónde está la boquilla de cada número, en una caja de 120 × 172
  const BOCA = { 0: [59.8, 160.5], 1: [66.1, 159], 2: [59.7, 156], 3: [57, 159], 4: [82.8, 158.2], 5: [56.8, 159.5], 6: [60.9, 159], 7: [56, 154.5], 8: [59.7, 159.5], 9: [44, 153.5] };
  // Hasta dónde llega cada número a izquierda y derecha: así quedan casi tocándose, como en las fotos
  const LADO = [[16, 104], [26, 82], [14, 103], [13, 105], [10, 105], [13, 107], [16, 104], [20, 100], [14, 106], [16, 103]];
  const VS = 'attribute vec2 a;varying vec2 v;uniform vec4 uC;uniform vec2 uE,uR;void main(){v=a;vec2 q=(a-vec2(.5))*vec2(120.,172.)*uC.z;q=vec2(q.x*uR.x-q.y*uR.y,q.x*uR.y+q.y*uR.x)+uC.xy;gl_Position=vec4(q.x/uE.x*2.-1.,1.-q.y/uE.y*2.,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;uniform sampler2D uT;uniform vec3 uB,uB2,uB3,uF;uniform float uMate,uGrad,uAire;uniform vec2 uL,uR;
float pl(vec2 t){return texture2D(uT,(clamp(v,.003,.997)+t)*.5).r;}
// Un rectángulo de luz visto desde el globo: n = hacia dónde está, c y h = centro y medio tamaño, s = borde
float caja(vec3 r,vec3 n,vec2 c,vec2 h,float s){
  float d=dot(r,n);if(d<.05)return 0.;
  vec3 u=normalize(cross(vec3(0.,1.,0.),n));
  vec2 q=abs(vec2(dot(r,u),dot(r,cross(n,u)))/d-c);
  return smoothstep(h.x+s,h.x-s,q.x)*smoothstep(h.y+s,h.y-s,q.y);
}
// La habitación que se refleja: techo, paredes, suelo de madera, un ventanal a la izquierda y otro al fondo
vec3 cuarto(vec3 r,float m){
  float u=-r.y;
  vec3 e=mix(vec3(.40),vec3(.74),smoothstep(.15,.85,u));
  e=mix(e,vec3(.30,.27,.24),smoothstep(-.12,-.5,u));
  e*=1.-.45*smoothstep(-.55,-1.,u);
  e=mix(e,uF*.62,smoothstep(.15,-.65,r.z)*.75);
  e-=.17*(1.-m)*smoothstep(.72,.96,dot(r,vec3(.30,.28,.91)));
  vec3 v=normalize(vec3(-.62,-.50,.60)),w=normalize(vec3(.84,-.12,.52)),k=normalize(vec3(-.30,.80,.52));
  float s=.06+m*.3;
  e+=vec3(1.,1.01,1.04)*(1.05*caja(r,v,vec2(0.),vec2(.42,.62),.40)+(1.-m)*(2.1*caja(r,v,vec2(-.20,.02),vec2(.15,.44),s)+1.7*caja(r,v,vec2(.20,.02),vec2(.15,.44),s)));
  e+=(.55-.25*m)*caja(r,w,vec2(0.),vec2(.20,.75),.22)+(1.-m)*.55*caja(r,w,vec2(.02,-.1),vec2(.05,.55),.05);
  e+=vec3(1.05,.95,.80)*(.55-.3*m)*caja(r,k,vec2(0.),vec2(.45,.22),.20);
  return max(e,vec3(.05));
}
void main(){
  float c=pl(vec2(0.,1.));
  float al=smoothstep(.30,.70,c);
  if(al<.004)discard;
  vec2 xy=(vec2(pl(vec2(0.)),pl(vec2(1.,0.)))*255.-127.5)/127.4*uAire;
  float ao=pl(vec2(1.));
  float z=sqrt(max(.002,1.-dot(xy,xy)));
  xy=vec2(xy.x*uR.x-xy.y*uR.y,xy.x*uR.y+xy.y*uR.x);
  vec3 r=vec3(2.*z*xy,2.*z*z-1.);
  r=normalize(r+vec3(uL,0.));
  vec3 am=cuarto(r,uMate);float e=dot(am,vec3(.3,.5,.2));
  vec3 b=uB;
  if(uGrad>.5){float g=clamp(v.y*.95+(v.x-.5)*.35,0.,1.);b=g<.5?mix(uB,uB2,g*2.):mix(uB2,uB3,g*2.-1.);}
  float fr=pow(1.-z,4.);
  // El foil tiñe lo que refleja: la sombra conserva el tono y solo el brillo fuerte se va a blanco
  float luz=e*1.75*mix(1.,ao,.85);
  float mb=max(b.r,max(b.g,b.b));
  b=mb*pow(b/mb,vec3(1.22-.2*smoothstep(.3,1.8,luz)));
  vec3 col=(b*luz+vec3(.004+fr*.06)*luz)*am/e;
  float m=max(col.r,max(col.g,col.b));
  col*=(1.-exp(-m*1.55))/max(m,1e-4);
  col=mix(col,vec3(1.),(1.-uMate*.6)*(.20*smoothstep(1.6,4.,luz)+.62*smoothstep(3.6,6.2,luz)));
  gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))*al,al);
}`;

  const lin = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.pow(c / 255, 2.2)); };
  // Mismo tono que el shader, para la cinta y la pesa
  const tono = (c, e) => {
    const l = e * 1.75, mb = Math.max(...c), v = c.map((b) => (mb * Math.pow(b / mb, 1.1) + 0.004) * l), m = Math.max(...v), k = (1 - Math.exp(-m * 1.55)) / m;
    const w = 0.62 * Math.min(1, Math.max(0, (l - 1.7) / 3));
    return `rgb(${v.map((x) => Math.round(255 * Math.pow(Math.min(1, x * k * (1 - w) + w), 1 / 2.2))).join()})`;
  };
  const azar = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  /* Contrapeso: una bolsita de foil fruncida con flecos. x,y = centro de la base; u = píxeles por unidad */
  function pesa(g, x, y, u, c, semilla) {
    const r = azar(semilla);
    g.save();
    g.translate(x, y);
    // sombra en el suelo
    g.save();
    g.scale(1, 0.2);
    const so = g.createRadialGradient(3 * u, 0, 2 * u, 5 * u, 0, 21 * u);
    so.addColorStop(0, 'rgba(30,8,24,.46)');
    so.addColorStop(0.45, 'rgba(30,8,24,.17)');
    so.addColorStop(1, 'rgba(30,8,24,0)');
    g.fillStyle = so;
    g.beginPath(); g.arc(4 * u, 0, 22 * u, 0, 7); g.fill();
    g.restore();
    // cuerpo: un cono de foil arrugado, hecho de facetas que reflejan cada una a su manera
    const alto = 17, F = 9, K = 13;
    const red = [];
    for (let j = 0; j <= F; j++) for (let i = 0; i <= K; i++) {
      const v = j / F, a = (i / K) * Math.PI + (i && i < K ? (r() - 0.5) * 0.2 : 0);
      const ra = (4.1 + 4.5 * Math.pow(v, 0.75)) * (1 + (r() - 0.5) * (j === F ? 0.03 : 0.13));
      red.push([-Math.cos(a) * ra, -alto * (1 - v) + (j && j < F ? (r() - 0.5) * 1.5 : 0) + (j === F ? Math.sin(a) * 1.3 : 0), Math.sin(a) * ra + (r() - 0.5) * 1.5]);
    }
    const cara = (A, B, C) => {
      const p = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], q = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const m = Math.hypot(...n) * (n[2] < 0 ? -1 : 1) || 1;
      n = n.map((x) => x / m);
      const R = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1];
      const d = Math.max(0, -0.6 * R[0] - 0.5 * R[1] + 0.62 * R[2]), h = Math.max(0, 0.84 * R[0] + 0.54 * R[2]);
      const e = 0.13 + 0.3 * Math.max(0, -R[1]) + 2.6 * Math.pow(d, 7) + 0.7 * Math.pow(h, 9) + r() * 0.16;
      g.fillStyle = g.strokeStyle = tono(c, e * (0.62 + 0.38 * Math.min(1, (A[1] + alto) / 9)));
      g.lineWidth = 0.18 * u;
      g.beginPath(); g.moveTo(A[0] * u, A[1] * u); g.lineTo(B[0] * u, B[1] * u); g.lineTo(C[0] * u, C[1] * u); g.closePath(); g.fill(); g.stroke();
    };
    for (let j = 0; j < F; j++) for (let i = 0; i < K; i++) {
      const o = j * (K + 1) + i, A = red[o], B = red[o + 1], C = red[o + K + 1], D = red[o + K + 2];
      if (r() < 0.5) { cara(A, B, C); cara(B, D, C); } else { cara(A, B, D); cara(A, D, C); }
    }
    // flecos: los de atrás suben, los de delante caen sobre la bolsa
    const N = 420;
    for (let i = 0; i < N; i++) {
      const f = i / N;
      const an = -Math.PI / 2 + (r() - 0.5) * Math.PI * (f < 0.5 ? 1.3 : 2);
      const largo = f < 0.5 ? 4 + r() * r() * 11 : 2.5 + r() * 5;
      const x0 = (r() - 0.5) * 6, y0 = -alto - 1 + (r() - 0.5) * 4 + (f > 0.5 ? 1.5 : 0);
      const cae = f < 0.5 ? r() * 2.5 : 1 + r() * 3;
      const x1 = x0 + Math.cos(an) * largo * 0.6, y1 = y0 + Math.sin(an) * largo * 0.6 - 1.5;
      const x2 = x0 + Math.cos(an) * largo, y2 = y0 + Math.sin(an) * largo + cae * 0.8;
      const w = 0.16 + r() * 0.34;
      const nx = -Math.sin(an) * w, ny = Math.cos(an) * w;
      const e = r() < 0.2 ? 2.4 + r() * 2.6 : r() < 0.4 ? 0.1 + r() * 0.12 : 0.25 + r() * 0.8;
      const gr = g.createLinearGradient(x0 * u, y0 * u, x2 * u, y2 * u);
      gr.addColorStop(0, tono(c, e * 0.35));
      gr.addColorStop(0.55, tono(c, e));
      gr.addColorStop(1, tono(c, e * (0.5 + r() * 0.8)));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo((x0 - nx * 0.6) * u, (y0 - ny * 0.6) * u);
      g.quadraticCurveTo((x1 - nx) * u, (y1 - ny) * u, (x2 - nx * 0.7) * u, (y2 - ny * 0.7) * u);
      g.lineTo((x2 + nx * 0.5) * u, (y2 + ny * 0.9) * u);
      g.quadraticCurveTo((x1 + nx) * u, (y1 + ny) * u, (x0 + nx * 0.6) * u, (y0 + ny * 0.6) * u);
      g.fill();
    }
    g.restore();
  }

  /* Cinta tensa y, arriba, los rizos que deja la tijera */
  function cinta(g, x0, y0, x1, y1, u, c, t, i) {
    const w = 1.55 * u;
    const bx = (x0 + x1) / 2 + Math.sin(t * 0.8 + i * 2) * 1.6 * u;
    const by = (y0 + y1) / 2;
    g.lineCap = 'butt';
    for (const [an, e, d] of [[w, 0.62, 0], [w * 0.5, 1.15, -w * 0.12], [w * 0.16, 2.1, -w * 0.2]]) {
      g.strokeStyle = tono(c, e);
      g.lineWidth = an;
      g.beginPath(); g.moveTo(x0 + d, y0); g.quadraticCurveTo(bx + d, by, x1 + d, y1); g.stroke();
    }
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1;
      const largo = (k ? 25 : 32) * u, vueltas = k ? 3.6 : 4.6, amp = (k ? 2.7 : 3.1) * u;
      const n = 84;
      let px, py;
      for (let j = 0; j <= n; j++) {
        const f = j / n;
        const th = f * vueltas * 6.283 + i * 1.3 + k * 2 + Math.sin(t * 0.7 + i + k) * 0.35;
        const abre = Math.min(1, f * 3.2);
        const x = x0 + s * (1.5 + 4.6 * Math.sin(Math.min(1, f * 1.6) * 1.57)) * u + Math.sin(th) * amp * abre + Math.sin(t * 0.9 + k) * f * 1.2 * u;
        const y = y0 + f * largo + Math.cos(th) * 1.5 * u * abre;
        if (j) {
          const z = Math.cos(th);
          g.strokeStyle = tono(c, z > 0 ? 0.75 + z * z * 1.5 : 0.42 + 0.2 * z);
          g.lineWidth = (0.5 + 1.15 * Math.abs(z)) * u;
          g.lineCap = 'round';
          g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
        }
        px = x; py = y;
      }
    }
    // el nudo
    g.fillStyle = tono(c, 0.9);
    g.beginPath(); g.ellipse(x0, y0 + 0.4 * u, 1.7 * u, 1.15 * u, 0, 0, 7); g.fill();
  }

  // La silueta del número, desenfocada: es la sombra que cae en la pared
  function silueta(im) {
    const c = document.createElement('canvas'), w = (c.width = 90), h = (c.height = 129), x = c.getContext('2d');
    x.drawImage(im, 0, im.height / 2, im.width / 2, im.height / 2, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h);
    let a = Float32Array.from({ length: w * h }, (_, i) => d.data[i * 4]);
    for (let k = 0; k < 6; k++) {
      const b = new Float32Array(w * h), st = k % 2 ? w : 1;
      for (let i = 0; i < w * h; i++) { let t = 0; for (let e = -3; e <= 3; e++) t += a[i + e * st] || 0; b[i] = t / 7; }
      a = b;
    }
    for (let i = 0; i < w * h; i++) { d.data[i * 4 + 3] = a[i]; }
    x.putImageData(d, 0, 0);
    x.globalCompositeOperation = 'source-in';
    return c;
  }

  function montar(canvas, lienzo) {
    const op = { alpha: true, antialias: false, premultipliedAlpha: true };
    const gl2 = canvas.getContext('webgl2', op);
    const gl = gl2 || canvas.getContext('webgl', op);
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const la = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(la);
    gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const U = {};
    for (const n of ['uB', 'uB2', 'uB3', 'uF', 'uMate', 'uGrad', 'uAire', 'uL', 'uR', 'uC', 'uE']) U[n] = gl.getUniformLocation(pr, n);

    const g = lienzo && lienzo.getContext('2d');
    const hoja = g && document.createElement('canvas'); // las dos pesas, ya dibujadas
    let hojaDe = '';
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const est = { quiere: ['4', '0'], d: [null, null], aire: [0.8, 0.8], vel: [0, 0], col: null, meta: null, lx: 0, ly: 0, mx: 0, my: 0, ms: 0 };
    let W = 1, H = 1, dpr = 1, visible = true, raf = 0;

    const tex = {};
    function cargar(d) {
      if (tex[d]) return tex[d];
      const o = (tex[d] = { ok: false });
      const im = new Image();
      im.onload = () => {
        if (g) o.sombra = silueta(im);
        o.t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, o.t);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        o.ok = true;
        pedir();
      };
      im.src = `/assets/img/foil/${d}.jpg`;
      return o;
    }

    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      for (const c of [canvas, lienzo, hoja]) if (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      hojaDe = '';
    }

    function pintar(ms) {
      raf = 0;
      const t = quieto ? 0 : ms / 1000;
      const pasos = Math.min(60, Math.max(1, Math.round((ms - (est.ms || ms)) / 16.7)));
      est.ms = ms;
      for (let i = 0; i < 2; i++) {
        if (est.d[i] !== est.quiere[i] && cargar(est.quiere[i]).ok) { est.d[i] = est.quiere[i]; if (!quieto) { est.aire[i] = 0.72; est.vel[i] = 0; } }
        if (quieto) est.aire[i] = 1;
        else for (let k = 0; k < pasos; k++) { est.vel[i] = (est.vel[i] + (1 - est.aire[i]) * 0.05) * 0.83; est.aire[i] += est.vel[i]; }
      }
      est.lx += (est.mx - est.lx) * 0.06;
      est.ly += (est.my - est.ly) * 0.06;
      const f = quieto ? 1 : 1 - Math.pow(0.86, pasos);
      for (let i = 0; i < 9; i++) est.col[i] += (est.meta.v[i] - est.col[i]) * f;
      const c = est.col;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(U.uB, c[0], c[1], c[2]);
      gl.uniform3f(U.uB2, c[3], c[4], c[5]);
      gl.uniform3f(U.uB3, c[6], c[7], c[8]);
      gl.uniform3fv(U.uF, est.meta.fondo);
      gl.uniform1f(U.uMate, est.meta.mate);
      gl.uniform1f(U.uGrad, est.meta.grad);
      gl.uniform2f(U.uE, W, H);
      gl.uniform2f(U.uL, est.lx * 0.13 + Math.sin(t * 0.35) * 0.03, est.ly * 0.1);

      const esc = Math.min(W / 208, H / (g ? 254 : 192));
      const suelo = Math.min(H - 9 * esc, H / 2 + 119 * esc);
      const tinte = [c.slice(0, 3), c.slice(est.meta.grad ? 3 : 0, est.meta.grad ? 6 : 3)];
      // Con el globo negro, la pesa va en plata
      const metal = tinte.map((x) => (Math.max(...x) < 0.09 ? [0.62, 0.65, 0.7] : x));
      const bocas = [0, 1].map((i) => BOCA[est.d[i] || est.quiere[i]]);
      const l = [0, 1].map((i) => LADO[est.d[i] || est.quiere[i]]);
      const izq = -(l[0][1] - l[0][0] + l[1][1] - l[1][0] + 5) / 2;
      const van = [izq + 60 - l[0][0], izq + l[0][1] - l[0][0] + 5 + 60 - l[1][0]];
      if (!est.cx) est.cx = van.slice();
      const cx = van.map((v, i) => W / 2 + (est.cx[i] += (v - est.cx[i]) * f) * esc);
      if (g) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, lienzo.width, lienzo.height);
        const firma = [c.map((v) => v.toFixed(2)), W, H, bocas, cx.map((v) => v.toFixed(1))].join();
        if (firma !== hojaDe) {
          const h = hoja.getContext('2d');
          h.setTransform(1, 0, 0, 1, 0, 0);
          h.clearRect(0, 0, hoja.width, hoja.height);
          h.setTransform(dpr, 0, 0, dpr, 0, 0);
          [0, 1].forEach((i) => pesa(h, cx[i] + (bocas[i][0] - 60) * esc, suelo, esc * 1.12, metal[i], 71 + i * 460));
          hojaDe = firma;
        }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const pose = [0, 1].map((i) => {
        const fase = t * 0.75 + i * 1.9;
        return {
          a: (i ? 0.015 : -0.015) + Math.sin(fase * 0.8 + 1) * 0.018,
          e: esc * (0.9 + 0.1 * est.aire[i]),
          x: cx[i] + Math.sin(fase) * 1.6 * esc,
          y: (g ? suelo - 154 * esc : H / 2 - 7 * esc) + (i ? 2 : -1) * esc + Math.sin(fase * 1.3) * 1.2 * esc,
        };
      });
      if (g) pose.forEach((p, i) => {
        const o = est.d[i] && tex[est.d[i]].sombra;
        if (!o) return;
        if (o.tinta !== est.meta.tinta) { const k = o.getContext('2d'); k.fillStyle = o.tinta = est.meta.tinta; k.fillRect(0, 0, o.width, o.height); }
        g.save();
        g.globalAlpha = 0.3;
        g.translate(p.x + 11 * esc, p.y + 13 * esc);
        g.rotate(p.a);
        g.drawImage(o, -61 * p.e, -87 * p.e, 122 * p.e, 174 * p.e);
        g.restore();
      });
      for (const i of [1, 0]) {
        if (!est.d[i]) continue;
        const { a, e, x, y } = pose[i];
        gl.bindTexture(gl.TEXTURE_2D, tex[est.d[i]].t);
        gl.uniform4f(U.uC, x, y, e, 0);
        gl.uniform2f(U.uR, Math.cos(a), Math.sin(a));
        gl.uniform1f(U.uAire, Math.min(1, 0.25 + 0.75 * est.aire[i]));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (g) {
          const bx = (bocas[i][0] - 60) * e, by = (bocas[i][1] - 86) * e;
          cinta(g, x + bx * Math.cos(a) - by * Math.sin(a), y + bx * Math.sin(a) + by * Math.cos(a), cx[i] + (bocas[i][0] - 60) * esc, suelo - 22 * esc, esc, tinte[i], t, i);
        }
      }
      if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hoja, 0, 0); }
      if (!quieto && visible) raf = requestAnimationFrame(pintar);
    }
    const pedir = () => { if (!raf && est.col) raf = requestAnimationFrame(pintar); };

    new ResizeObserver(() => { medir(); pedir(); }).observe(canvas);
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) pedir(); }).observe(canvas);
    addEventListener('pointermove', (e) => {
      est.mx = (e.clientX / innerWidth) * 2 - 1;
      est.my = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
    medir();
    // El resto de los números, cuando la página ya esté tranquila
    addEventListener('load', () => setTimeout(() => { if (!(navigator.connection && navigator.connection.saveData)) for (let d = 0; d < 10; d++) cargar(d); }, 1200));

    return {
      poner(edad, color) {
        est.quiere = String(edad).padStart(2, '1').split('');
        est.quiere.forEach(cargar);
        const l = color.foil;
        const v = [].concat(lin(l[0]), lin(l[1] || l[0]), lin(l[2] || l[0]));
        est.meta = { v, tinta: color.tinta || '#3a2030', fondo: lin(color.fondo || '#ded6d0'), mate: color.mate || 0, grad: l.length > 1 ? 1 : 0 };
        if (!est.col) est.col = v.slice();
        pedir();
      },
    };
  }
  window.Globos = { montar };
})();
