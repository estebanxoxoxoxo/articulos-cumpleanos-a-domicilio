/**
 * Los números de la portada: globos metalizados dibujados con WebGL, sin librerías.
 * Cada dígito es una línea; el shader la convierte en un tubo inflado y le pone
 * reflejos de estudio. Expone window.Globos.montar(canvas) → { poner(edad, color) }.
 */
(() => {
  // Líneas centrales en una caja de 100 × 150
  const D = {
    0: ['M50 19C72 19 81 42 81 75C81 108 72 131 50 131C28 131 19 108 19 75C19 42 28 19 50 19'],
    1: ['M30 41L56 20L56 131'],
    2: ['M21 47C21 28 34 19 50 19C68 19 79 31 79 48C79 74 48 92 23 130L81 130'],
    3: ['M23 35C28 24 38 19 49 19C67 19 77 30 77 45C77 61 65 71 46 71C68 71 81 83 81 101C81 120 67 131 49 131C34 131 24 124 20 112'],
    4: ['M57 18L15 98L87 98', 'M69 56L69 131'],
    5: ['M76 20L31 20L26 71C33 63 42 59 51 59C70 59 81 74 81 94C81 116 68 131 48 131C34 131 24 124 20 113'],
    6: ['M71 21C41 33 20 61 20 95C20 117 32 131 50 131C69 131 80 117 80 98C80 78 68 66 51 66C36 66 24 76 21 90'],
    7: ['M20 20L80 20C62 50 47 85 43 131'],
    8: ['M50 71C34 70 25 60 25 45C25 29 35 19 50 19C65 19 75 29 75 45C75 60 66 70 50 71C31 73 20 84 20 101C20 120 32 131 50 131C68 131 80 120 80 101C80 84 69 73 50 71'],
    9: ['M29 129C59 117 80 89 80 55C80 33 68 19 50 19C31 19 20 33 20 52C20 72 32 84 49 84C64 84 76 74 79 60'],
  };
  const N = 30;
  const cache = {};
  function segmentos(d) {
    if (cache[d]) return cache[d];
    const paths = D[d].map((s) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', s);
      return p;
    });
    const largos = paths.map((p) => p.getTotalLength());
    const total = largos.reduce((a, b) => a + b, 0);
    const seg = new Float32Array(N * 4);
    const arco = new Float32Array(N);
    let k = 0;
    let base = 0;
    paths.forEach((p, i) => {
      const n = i === paths.length - 1 ? N - k : Math.max(4, Math.round((N * largos[i]) / total));
      for (let j = 0; j < n; j++, k++) {
        const a = p.getPointAtLength((largos[i] * j) / n);
        const b = p.getPointAtLength((largos[i] * (j + 1)) / n);
        seg.set([a.x, a.y, b.x, b.y], k * 4);
        arco[k] = base + (largos[i] * j) / n;
      }
      base += largos[i] + 40;
    });
    return (cache[d] = { seg, arco });
  }

  const VS = 'attribute vec2 a;varying vec2 v;uniform vec4 uC;uniform vec2 uE;uniform vec2 uR;void main(){v=vec2(a.x*70.+50.,a.y*96.+75.);vec2 q=vec2(a.x*70.,a.y*96.);q=vec2(q.x*uR.x-q.y*uR.y,q.x*uR.y+q.y*uR.x)*uC.z+uC.xy;gl_Position=vec4(q.x/uE.x*2.-1.,1.-q.y/uE.y*2.,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;
uniform vec4 S[${N}];uniform float A[${N}];
uniform vec3 uB,uB2,uB3;uniform float uRad,uPx,uRough,uGrad,uT;uniform vec2 uL,uR;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float caja(vec2 p,vec2 c,vec2 m,float s){vec2 d=abs(p-c)-m;return smoothstep(s,-s,max(d.x,d.y));}
// Estudio: suelo oscuro, pared clara, una ventana grande a la izquierda y una tira de luz a la derecha
vec2 luz(vec3 r,float s){
  vec2 p=r.xy/(1.05+r.z);p/=max(1.,length(p)/1.05);p+=uL;
  float b=mix(.24,.84,smoothstep(-.95-s,.75+s,-p.y));
  b+=.22*smoothstep(.34+s,.0,abs(p.y-.12))*(1.-s*.5);
  b-=.24*smoothstep(.30+s,.0,abs(p.y-.46));
  b+=.30*smoothstep(.34+s,.0,abs(p.y-.82));
  b+=(.17*sin(p.x*4.6+p.y*2.2+.9)+.09*sin(p.x*9.-p.y*5.))*(1.-s*.6);
  float w=caja(p,vec2(-.40,-.44),vec2(.21,.25),.035+s*.5);
  w*=1.-(1.-s)*.75*max(caja(p,vec2(-.40,-.44),vec2(.012,.4),.012),caja(p,vec2(-.40,-.46),vec2(.4,.012),.012));
  float t=caja(p,vec2(.62,-.05),vec2(.035,.46),.04+s*.4)*.6;
  return vec2(b,w+t);
}
void main(){
  float dm=1e9,sw=0.,ar=0.;vec2 c=vec2(0.),tg=vec2(0.);
  for(int i=0;i<${N};i++){
    vec2 a=S[i].xy,e=S[i].zw-a,q=v-a;float l=max(dot(e,e),1e-4);
    float t=clamp(dot(q,e)/l,0.,1.);vec2 o=q-e*t;float d=dot(o,o);
    float w=exp(-d*.045)+1e-12;
    c+=o*w;tg+=normalize(e)*w;sw+=w;
    if(d<dm){dm=d;ar=A[i]+sqrt(l)*t;}
  }
  dm=sqrt(dm);c/=sw;tg/=sw;
  float R=uRad;
  float al=smoothstep(uPx,-uPx,dm-R);
  if(al<.004)discard;
  vec2 u=c/R;float r=clamp(dm/R,0.,1.);
  float ru=length(u);u*=ru>1.?1./ru:1.;
  // Arrugas del metalizado: pliegues que nacen en la costura y mueren hacia el centro
  float cz=(tg.x*c.y-tg.y*c.x)/max(length(tg)*length(c),1e-3);
  float lado=sign(cz);
  float f=ar*.42+lado*37.;
  float pl=(ns(f)-.5)*1.5+(ns(f*2.3+9.)-.5)*.7;
  pl*=smoothstep(.0,.6,abs(cz));
  float fz=smoothstep(.30,.95,r)*(1.-uRough*.45);
  vec2 td=length(tg)>.001?normalize(tg):vec2(0.);
  vec2 xy=u*.97+td*pl*fz*.36;
  xy+=(vec2(ns(v.x*.09+v.y*.05),ns(v.y*.08-v.x*.04+50.))-.5)*.62*(1.-r*.75);
  // La costura: un reborde fino y plano
  float cost=smoothstep(.925,.95,r);
  xy=mix(xy,vec2(-.18,-.30)+u*.12+td*pl*.35,cost);
  float m=dot(xy,xy);
  vec3 n=normalize(vec3(xy,sqrt(max(.03,1.-min(m,.985)))));
  n.xy=vec2(n.x*uR.x-n.y*uR.y,n.x*uR.y+n.y*uR.x);
  vec3 rf=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  vec2 e=luz(rf,uRough);
  vec3 b=uB;
  if(uGrad>.5){float g=clamp((v.y+v.x*.35)/170.,0.,1.);b=g<.5?mix(uB,uB2,g*2.):mix(uB2,uB3,g*2.-1.);}
  float fr=pow(1.-n.z,3.);
  float k=e.x*(1.-fr*.35);
  vec3 col=b*k*1.30+b*b*.10;
  col=mix(col,mix(b,vec3(1.),.55),smoothstep(.78,1.25,k)*.75*(1.-uRough*.5));
  col=mix(col,vec3(1.),clamp(e.y*(.80-uRough*.38),0.,1.)*(1.-cost));
  col+=vec3(1.)*pow(max(k-.72,0.),2.)*1.1*(1.-uRough*.6);
  col*=1.-.30*smoothstep(.80,.925,r)*(1.-cost);
  col*=mix(1.,.80,cost);
  col=pow(clamp(col,0.,1.),vec3(.92));
  gl_FragColor=vec4(col*al,al);
}`;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((c) => Math.pow(c, 1.12));
  }

  function montar(canvas, hilos) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(pr));
      return null;
    }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const U = {};
    for (const n of ['S', 'A', 'uB', 'uB2', 'uB3', 'uRad', 'uPx', 'uRough', 'uGrad', 'uL', 'uR', 'uC', 'uE']) U[n] = gl.getUniformLocation(pr, n);

    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const est = { d: ['4', '0'], aire: [quieto ? 1 : 0.5, quieto ? 1 : 0.4], vel: [0, 0], col: null, meta: null, lx: 0, ly: 0, mx: 0, my: 0 };
    let W = 1;
    let H = 1;
    let visible = true;
    let raf = 0;

    function medir() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function pintar(ms) {
      raf = 0;
      const t = quieto ? 0 : ms / 1000;
      const pasos = quieto ? 1 : Math.min(60, Math.max(1, Math.round((ms - (est.ms || ms)) / 16.7)));
      est.ms = ms;
      for (let k = 0; k < pasos; k++) for (let i = 0; i < 2; i++) {
        est.vel[i] = (est.vel[i] + (1 - est.aire[i]) * 0.045) * 0.84;
        est.aire[i] = quieto ? 1 : est.aire[i] + est.vel[i];
      }
      est.lx += (est.mx - est.lx) * 0.06;
      est.ly += (est.my - est.ly) * 0.06;
      if (est.col) for (let i = 0; i < 9; i++) est.col[i] += (est.meta.v[i] - est.col[i]) * (quieto ? 1 : 1 - Math.pow(0.86, pasos));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const c = est.col;
      gl.uniform3f(U.uB, c[0], c[1], c[2]);
      gl.uniform3f(U.uB2, c[3], c[4], c[5]);
      gl.uniform3f(U.uB3, c[6], c[7], c[8]);
      gl.uniform1f(U.uRough, est.meta.mate);
      gl.uniform1f(U.uGrad, est.meta.grad);
      gl.uniform2f(U.uE, W, H);
      const esc = Math.min(W / 212, H / 206);
      const pos = [];
      for (const i of [1, 0]) {
        const fase = t * 0.8 + i * 1.9;
        const x = W / 2 + (i ? 47 : -45) * esc;
        const y = (i ? 86 : 79) * esc + Math.sin(fase) * 3 * esc;
        const g = (i ? 0.085 : -0.07) + Math.sin(fase * 0.7 + 1) * 0.022;
        const { seg, arco } = segmentos(est.d[i]);
        gl.uniform4fv(U.S, seg);
        gl.uniform1fv(U.A, arco);
        gl.uniform4f(U.uC, x, y, esc, 0);
        gl.uniform2f(U.uR, Math.cos(g), Math.sin(g));
        gl.uniform1f(U.uRad, 5 + (est.d[i] === '4' ? 11 : 13.4) * est.aire[i]);
        gl.uniform1f(U.uPx, 0.75 / (esc * (canvas.width / W)));
        gl.uniform2f(U.uL, est.lx * 0.16 + Math.sin(t * 0.35) * 0.03, est.ly * 0.12);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        pos[i] = [x + 74 * esc * -Math.sin(g), y + 74 * esc * Math.cos(g), esc];
      }
      if (hilos) hilos(pos, W, H, t);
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

    return {
      poner(edad, color) {
        String(edad).padStart(2, '1').split('').forEach((n, i) => {
          if (est.d[i] !== n) { est.d[i] = n; if (!quieto) { est.aire[i] = 0.05; est.vel[i] = 0; } }
        });
        const l = color.foil;
        const v = [].concat(hex(l[0]), hex(l[1] || l[0]), hex(l[2] || l[0]));
        est.meta = { v, mate: color.mate || 0, grad: l.length > 1 ? 1 : 0 };
        if (!est.col) est.col = v.slice();
        pedir();
      },
    };
  }
  window.Globos = { montar };
})();
