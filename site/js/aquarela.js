// O fundo da página é uma folha de papel, e o ponteiro é um pincel molhado.
// Simulação em WebGL2: a água corre pelo relevo do papel, leva o pigmento
// até a borda da poça e o solta enquanto evapora. Sem WebGL2 a página segue completa.
(() => {
  const tela = document.querySelector(".folha");
  const dados = window.AQUARELA;
  const gl = tela && dados && tela.getContext("webgl2", {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true,
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;

  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- shaders ----------
  const VERT = `#version 300 es
  void main(){ gl_Position = vec4(vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1., 0., 1.); }`;

  const CAB = `#version 300 es
  precision highp float; precision highp int;
  uniform sampler2D uRelevo; uniform float uLado;
  float relevo(vec2 doc){ return texture(uRelevo, doc/uLado).r; }
  float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(azar(i),azar(i+vec2(1,0)),f.x), mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x), f.y)*2.-1.; }`;

  // uma pincelada: segmento de a até b, com beirada irregular
  const PINCEL = CAB + `
  uniform vec2 uA, uB; uniform float uRaio, uEscala, uAgua, uSeco, uSemente; uniform vec3 uTinta;
  layout(location=0) out vec4 oMolhado;
  void main(){
    vec2 p = gl_FragCoord.xy/uEscala, ab = uB-uA, ap = p-uA;
    float t = clamp(dot(ap,ab)/max(dot(ab,ab),1e-4), 0., 1.);
    float r = uRaio;
    float d = length(ap-ab*t) - r*(1. + .30*ruido(p/(r*1.1)+uSemente) + .12*ruido(p/(r*.36)+uSemente*3.));
    float s = 1.-smoothstep(-1.8, 1.8, d);
    s *= mix(1., smoothstep(.36,.62, relevo(p) + .25*ruido(p/9.)), uSeco);
    float miolo = smoothstep(0., r*.7, -d);
    float var = 1. + .28*ruido(p/(r*1.6)+uSemente*7.);
    oMolhado = vec4(uTinta*s*var, s*uAgua*(.72+.28*miolo));
  }`;

  const PASSO = CAB + `
  uniform sampler2D uMolhado, uSecoT; uniform float uEscala, uResta; uniform ivec2 uTam;
  layout(location=0) out vec4 oMolhado; layout(location=1) out vec4 oSeco;
  const ivec2 V[4] = ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
  void main(){
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 m = texelFetch(uMolhado,p,0); vec3 seco = texelFetch(uSecoT,p,0).rgb;
    float a = m.a, h = relevo(gl_FragCoord.xy/uEscala);
    float na = a; vec3 pg = m.rgb;
    // manchas largas de papel mais ou menos encolado: a poça cresce desigual, mas lisa
    float cola = .65 + .5*ruido(gl_FragCoord.xy/uEscala/26.);
    for(int i=0;i<4;i++){
      ivec2 q = p+V[i];
      if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,uTam))) continue;
      vec4 n = texelFetch(uMolhado,q,0);
      if(a+n.a < .001) continue;
      float d = a-n.a, de = max(a,n.a);
      // meio poroso: quanto mais água, mais fácil ela anda. A frente sai nítida e sem dentes
      float f = d*.2*cola*smoothstep(.05,.95,de);
      na -= f;
      pg -= (d>0.?m.rgb:n.rgb)/max(de,.05)*f;
      float ambos = smoothstep(.02,.2,min(a,n.a));
      pg += .045*ambos*(n.rgb-m.rgb);
      // na poça que seca, o pigmento migra para a beirada
      float g = clamp(d*.42, -.08, .08)*smoothstep(.004,.06,min(a,n.a));
      pg -= (g>0.?m.rgb:n.rgb)*g;
    }
    na = max(0., min(na,1.5) - .0016 - .0013*na);
    pg = max(pg, 0.);
    float larga = .0045 + .12*(1.-smoothstep(.0,.12,na));
    vec3 dep = pg*min(1., larga*(1.+.5*(.5-h)));
    vec3 solta = seco*.0035*smoothstep(.15,.6,na);
    if(na<.002){ dep = pg; solta = vec3(0); }
    oMolhado = vec4((pg-dep+solta)*uResta, na);
    oSeco = vec4((seco+dep-solta)*uResta, 1.);
  }`;

  const VER = CAB + `
  uniform sampler2D uM0,uS0,uM1,uS1; uniform vec2 uTela; uniform float uR, uTeto;
  out vec4 cor;
  void main(){
    vec2 px = vec2(gl_FragCoord.x, uTela.y-gl_FragCoord.y), uv = px/uTela;
    vec4 m0=texture(uM0,uv), m1=texture(uM1,uv);
    float agua = smoothstep(0.,.5,m0.a+m1.a), h = relevo(px/uR);
    vec3 k = m0.rgb+m1.rgb+texture(uS0,uv).rgb+texture(uS1,uv).rgb;
    k *= 1.+ (.5-h)*mix(.62,.25,agua);
    // teto de densidade: a tinta nunca escurece a ponto de apagar o texto
    float l = dot(k, vec3(.21,.72,.07));
    k *= uTeto*(1.-exp(-l/uTeto))/max(l,1e-4);
    k += .03*agua;
    vec3 T = exp(-k);
    float mn = min(T.r,min(T.g,T.b));
    cor = vec4(vec3(.975,.968,.955)*(T-mn), 1.-mn);
  }`;

  const prog = (frag) => {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const nome = gl.getActiveUniform(p, i).name;
      u[nome] = gl.getUniformLocation(p, nome);
    }
    return { p, u };
  };

  let pPincel, pPasso, pVer, texRelevo;
  gl.bindVertexArray(gl.createVertexArray());

  // ---------- folhas: a tinta que some (passar) e a que fica (clicar) ----------
  // L, A: página em px; R: escala da tela; E: escala da simulação
  let L = 0, A = 0, R = 1, E = 0.5, sw = 0, sh = 0;
  const MARGEM = 70;

  const textura = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, sw, sh);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };

  const novaFolha = (resta, vidaMax) => {
    const alvo = (...ts) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
      gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return f;
    };
    const lados = [0, 1].map(() => {
      const m = textura(), s = textura();
      return { m, s, dois: alvo(m, s), so: alvo(m) };
    });
    return { lados, i: 0, resta, vidaMax, vida: 0, caixa: null, tudo: null };
  };
  const soltaFolha = (f) => f && f.lados.forEach((l) => {
    gl.deleteTexture(l.m); gl.deleteTexture(l.s);
    gl.deleteFramebuffer(l.dois); gl.deleteFramebuffer(l.so);
  });

  let passa, fica;

  const une = (a, b) => (a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b);
  const emPx = (c, esc, w, h) => {
    const x = Math.max(0, Math.floor(c[0] * esc)), y = Math.max(0, Math.floor(c[1] * esc));
    return [x, y, Math.max(0, Math.min(w, Math.ceil(c[2] * esc)) - x), Math.max(0, Math.min(h, Math.ceil(c[3] * esc)) - y)];
  };
  const recorta = (x, y, w, h) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, w, h); };
  const liga = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const usa = ({ p, u }) => {
    gl.useProgram(p);
    liga(u.uRelevo, 0, texRelevo);
    gl.uniform1f(u.uLado, dados.lado);
    return u;
  };

  let semente = 1;

  function pincelada(f, a, b, raio, tinta, { agua = 1, seco = 0 } = {}) {
    const m = raio * 1.6;
    const c = [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m];
    const u = usa(pPincel);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.lados[f.i].so);
    gl.viewport(0, 0, sw, sh);
    recorta(...emPx(c, E, sw, sh));
    gl.uniform2f(u.uA, ...a); gl.uniform2f(u.uB, ...b);
    gl.uniform1f(u.uRaio, raio); gl.uniform1f(u.uEscala, E); gl.uniform1f(u.uAgua, agua);
    gl.uniform1f(u.uSeco, seco); gl.uniform1f(u.uSemente, semente); gl.uniform3f(u.uTinta, ...tinta);
    // MAX: repassar o pincel no mesmo gesto não empilha tinta
    gl.enable(gl.BLEND); gl.blendEquation(gl.MAX);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    const folga = [c[0] - MARGEM, c[1] - MARGEM, c[2] + MARGEM, c[3] + MARGEM];
    f.caixa = une(f.caixa, folga);
    f.tudo = une(f.tudo, folga);
    f.vida = f.vidaMax;
    acorda();
  }

  function passo(f, resta) {
    const de = f.lados[f.i], para = f.lados[1 - f.i], u = usa(pPasso);
    gl.bindFramebuffer(gl.FRAMEBUFFER, para.dois);
    gl.viewport(0, 0, sw, sh);
    recorta(...emPx(f.caixa, E, sw, sh));
    liga(u.uMolhado, 1, de.m); liga(u.uSecoT, 2, de.s);
    gl.uniform1f(u.uEscala, E); gl.uniform1f(u.uResta, resta); gl.uniform2i(u.uTam, sw, sh);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    f.i = 1 - f.i;
  }

  function limpa(f) {
    for (const l of f.lados) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, l.dois);
      recorta(...emPx(f.tudo, E, sw, sh));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    f.caixa = f.tudo = null;
    f.vida = 0;
  }

  // terminou de secar: iguala os dois lados para a próxima pincelada poder crescer a área
  function assenta(f) {
    const de = f.lados[f.i], para = f.lados[1 - f.i];
    const [x, y, w, h] = emPx(f.caixa, E, sw, sh);
    if (w && h) {
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, de.dois);
      [para.m, para.s].forEach((t, k) => {
        gl.readBuffer(gl.COLOR_ATTACHMENT0 + k);
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x, y, x, y, w, h);
      });
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    f.caixa = null;
    f.vida = 0;
  }

  function mostra(caixa) {
    const u = usa(pVer), a = passa.lados[passa.i], b = fica.lados[fica.i];
    const [x, y, w, h] = emPx(caixa, R, tela.width, tela.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    recorta(x, tela.height - y - h, w, h);
    liga(u.uM0, 1, a.m); liga(u.uS0, 2, a.s); liga(u.uM1, 3, b.m); liga(u.uS1, 4, b.s);
    gl.uniform2f(u.uTela, tela.width, tela.height);
    gl.uniform1f(u.uR, R);
    gl.uniform1f(u.uTeto, 0.46);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- relógio ----------
  let rodando = false, antes = 0, lavando = 0;
  const gestos = []; // pinceladas agendadas
  function acorda() {
    if (rodando) return;
    rodando = true;
    antes = 0;
    requestAnimationFrame(quadro);
  }

  function avanca(n) {
    let suja = null;
    for (const f of [passa, fica]) {
      if (!f.caixa) continue;
      suja = une(suja, f.caixa);
      for (let k = 0; k < n; k++) passo(f, lavando ? 0.93 : f.resta);
      f.vida -= n;
      if (lavando ? lavando <= n : f.vida <= 0) (lavando || f.resta < 1 ? limpa : assenta)(f);
    }
    lavando = Math.max(0, lavando - n);
    if (suja) mostra(suja);
  }

  function quadro(agora) {
    const dt = antes ? agora - antes : 16;
    antes = agora;
    for (let i = 0; i < gestos.length;) {
      if (gestos[i].em <= agora) gestos.splice(i, 1)[0].faz();
      else i++;
    }
    avanca(Math.max(1, Math.min(6, Math.round(dt * 0.18))));
    if (passa.caixa || fica.caixa || gestos.length) requestAnimationFrame(quadro);
    else rodando = false;
  }

  // ---------- tintas ----------
  // cor de tela -> densidade de pigmento (quanto cada canal absorve), sem o cinza comum
  const tinta = (hex) => {
    const k = [0, 2, 4].map((i) => -Math.log(Math.max(0.03, parseInt(hex.slice(i, i + 2), 16) / 255)));
    const mn = Math.min(...k) * 0.6, lim = k.map((v) => v - mn), mx = Math.max(...lim, 0.15);
    return lim.map((v) => (v / mx) * 1.5);
  };
  const vezes = (t, n) => t.map((v) => v * n);

  const potes = [...document.querySelectorAll(".pote")];
  const gota = document.querySelector(".gota");
  let corAtual, escolhida = false;

  const molha = (hex) => {
    corAtual = hex;
    gota.style.setProperty("--tinta", `#${hex}`);
  };
  const marca = (pote) => potes.forEach((p) => p.setAttribute("aria-pressed", String(p === pote)));
  molha(potes[0].dataset.cor);

  potes.forEach((pote) => pote.addEventListener("click", (ev) => {
    if (!fica) return;
    escolhida = true;
    marca(pote);
    molha(pote.dataset.cor);
    if (ev.detail === 0) { // pelo teclado: pinta uma gota ao lado do pote
      const c = pote.getBoundingClientRect();
      pingo([c.right + scrollX + 46, c.top + scrollY + c.height / 2]);
    }
  }));

  document.querySelector(".lavar").addEventListener("click", () => {
    if (!fica) return;
    gestos.length = 0;
    for (const f of [passa, fica]) if (f.tudo) { f.caixa = f.tudo; f.vida = f.vidaMax; }
    if (!passa.caixa && !fica.caixa) return;
    lavando = calmo ? 1 : 130;
    if (calmo) avanca(1); else acorda();
  });

  // a obra sob o ponteiro empresta a cor daquele ponto
  const corDaObra = (img, x, y) => {
    const grade = dados.cores[img.dataset.obra];
    if (!grade) return 0;
    const c = img.getBoundingClientRect(), g = 14;
    const i = Math.floor(((x - c.left) / c.width) * g), j = Math.floor(((y - c.top) / c.height) * g);
    return (i >= 0 && j >= 0 && i < g && j < g && grade[j * g + i]) || 0;
  };

  // ---------- gestos ----------
  const secaJa = () => { let n = 0; while (fica.caixa && n++ < 200) avanca(20); };

  function pingo(p) {
    semente = Math.random() * 50;
    const t = vezes(tinta(corAtual), 0.36), r = 24 + Math.random() * 24;
    pincelada(fica, p, [p[0] + 3, p[1] + 2], r, t, { agua: 1.25 });
    for (let n = 2 + Math.floor(Math.random() * 4); n--;) {
      const ang = Math.random() * 6.28, d = r * (1.7 + Math.random() * 1.7);
      const q = [p[0] + Math.cos(ang) * d, p[1] + Math.sin(ang) * d];
      pincelada(fica, q, q, 1.8 + Math.random() * 4, t, { agua: 0.6 });
    }
    if (calmo) secaJa();
  }

  let ultimo = null, pintando = false, raio = 14, toque = false;
  const CONTROLE = "a, button, input, label";
  const TEXTO = "p, h1, h2, h3, figcaption";
  const alvoDe = (ev) => (ev.target instanceof Element ? ev.target : document.body);

  function move(ev) {
    if (ev.pointerType === "touch" || !fica) return;
    const alvo = alvoDe(ev);
    gota.style.translate = `${ev.clientX}px ${ev.clientY}px`;
    gota.classList.toggle("gota--some", !!alvo.closest(CONTROLE));

    const img = alvo.closest("img[data-obra]");
    if (img && !escolhida && !pintando) {
      const c = corDaObra(img, ev.clientX, ev.clientY);
      if (c) molha(c);
    }

    const p = [ev.pageX, ev.pageY];
    if (!ultimo || ev.timeStamp - ultimo.t > 180) {
      ultimo = { p, t: ev.timeStamp };
      semente = Math.random() * 50;
      return;
    }
    const dist = Math.hypot(p[0] - ultimo.p[0], p[1] - ultimo.p[1]);
    if (dist < 3) return;
    const vel = dist / Math.max(1, ev.timeStamp - ultimo.t);
    raio += ((pintando ? 19 : 15) * (1.25 - Math.min(0.75, vel * 0.22)) - raio) * 0.3;
    const t = tinta(corAtual);
    if (pintando) pincelada(fica, ultimo.p, p, raio, vezes(t, 0.33), { agua: 0.95, seco: Math.min(0.8, Math.max(0, vel - 1.6) * 0.4) });
    else if (!calmo) pincelada(passa, ultimo.p, p, raio, vezes(t, 0.13), { agua: 0.85, seco: Math.min(0.7, Math.max(0, vel - 1.4) * 0.35) });
    ultimo = { p, t: ev.timeStamp };
  }

  // devolve true quando o gesto pode virar pincelada contínua
  function clique(ev) {
    const alvo = alvoDe(ev);
    if (!fica || alvo.closest(CONTROLE)) return false;
    const img = alvo.closest("img[data-obra]");
    const c = img && corDaObra(img, ev.clientX, ev.clientY);
    if (c) { // clicar numa obra molha o pincel nela
      escolhida = false;
      marca(null);
      molha(c);
      return false;
    }
    pingo([ev.pageX, ev.pageY]);
    return !alvo.closest(TEXTO);
  }

  addEventListener("pointerdown", (ev) => {
    toque = ev.pointerType === "touch";
    if (toque || ev.button !== 0) return;
    if (clique(ev)) {
      pintando = true;
      ultimo = { p: [ev.pageX, ev.pageY], t: ev.timeStamp };
    }
  });
  // no toque só o tap pinta: arrastar continua rolando a página
  addEventListener("click", (ev) => { if (toque) clique(ev); });
  addEventListener("selectstart", (ev) => { if (pintando) ev.preventDefault(); });
  addEventListener("dragstart", (ev) => { if (ev.target instanceof HTMLImageElement) ev.preventDefault(); });
  addEventListener("pointermove", move, { passive: true });
  for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, () => { pintando = false; if (calmo && fica) secaJa(); });
  addEventListener("scroll", () => { ultimo = null; }, { passive: true });

  // ---------- primeira aguada: a folha recebe a água uma vez, ao abrir ----------
  function abertura() {
    const c = document.querySelector("[data-obra=asa]").getBoundingClientRect();
    const x = (n) => c.left + scrollX + c.width * n, y = (n) => c.top + scrollY + c.height * n;
    const g = Math.max(0.5, c.width / 900), t0 = performance.now() + 250;
    const arco = (x0, y0, x1, y1, curva, raioBase, hex, forca, ini, dur, n = 14) => {
      const pts = Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        return [x(x0 + (x1 - x0) * t), y(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * curva)];
      });
      pts.slice(1).forEach((b, i) => gestos.push({
        em: t0 + ini + (dur * i) / n,
        faz() {
          semente = 4 + ini / 90;
          const r = raioBase * g * (0.8 + 0.35 * Math.sin(i * 1.3 + ini));
          pincelada(fica, pts[i], b, r, vezes(tinta(hex), forca), { agua: 1.1 });
        },
      }));
    };
    arco(0.3, 0.985, 0.74, 0.9, 0.05, 46, "1c7080", 0.085, 0, 620);
    arco(0.42, 1.06, 0.66, 1.03, 0.03, 26, "1c7080", 0.12, 420, 420);
    arco(0.8, 0.93, 0.95, 0.72, 0.06, 34, "aa2c54", 0.085, 700, 420);
    arco(0.9, 0.98, 0.93, 0.96, 0, 15, "c98a1e", 0.14, 1050, 80, 3);
    if (calmo) { gestos.splice(0).forEach((q) => q.faz()); secaJa(); } else acorda();
  }

  // ---------- medidas ----------
  function mede() {
    const w = document.documentElement.clientWidth, h = Math.ceil(document.body.offsetHeight);
    if (w === L && Math.abs(h - A) < 2) return;
    L = w; A = h;
    const mx = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    R = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (L * A)), mx / A, mx / L);
    E = Math.min(0.5, Math.sqrt(2.4e6 / (L * A)), mx / A);
    tela.style.width = `${L}px`; tela.style.height = `${A}px`;
    tela.width = Math.round(L * R); tela.height = Math.round(A * R);
    sw = Math.round(L * E); sh = Math.round(A * E);
    soltaFolha(passa); soltaFolha(fica);
    passa = novaFolha(0.9962, 1500);
    fica = novaFolha(1, 820);
    gestos.length = 0;
    lavando = 0;
    abertura();
  }

  const img = new Image();
  img.src = dados.relevo;
  Promise.all([img.decode(), document.fonts.ready]).then(() => {
    pPincel = prog(PINCEL); pPasso = prog(PASSO); pVer = prog(VER);
    texRelevo = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texRelevo);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    document.documentElement.classList.add("pinta"); // só agora a bandeja de tintas aparece
    mede();
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(mede, 200); }).observe(document.body);
  }).catch((e) => console.warn("Aquarela desligada:", e));

  tela.addEventListener("webglcontextlost", () => document.documentElement.classList.remove("pinta"));
})();
