// O cartão de provas de cor: uma tela em cartão onde o ponteiro é uma espátula.
// Simulação em WebGL2, na resolução do aparelho: cada passada deixa tinta opaca com altura
// (estrias, cristas nas bordas da lâmina, lábio onde ela levanta). A tinta nova cobre a
// anterior, que fica embaixo; raspar afina a de cima e mostra a de baixo.
// Clicar numa obra carrega a espátula com a cor dela. Sem WebGL2 a página segue completa.
(() => {
  const tela = document.querySelector(".prova__tela");
  const dados = window.ACRILICA;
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
  float trama(vec2 doc){ return texture(uRelevo, doc/uLado).r; }
  float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(azar(i),azar(i+vec2(1,0)),f.x), mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x), f.y)*2.-1.; }`;

  // uma passada da lâmina de A até B. Modo 0: pôr tinta; 1: raspar; 2: levantar (lábio no fim)
  const GOLPE = CAB + `
  uniform sampler2D uCima, uBaixo, uFita;
  uniform vec2 uA, uB, uDir; uniform float uLarg, uCarga, uCarga1, uEscala, uSemente, uModo, uMistura, uPrimeiro;
  uniform vec3 uTinta;
  layout(location=0) out vec4 oCima; layout(location=1) out vec4 oBaixo;
  void main(){
    ivec2 ip = ivec2(gl_FragCoord.xy);
    vec4 C = texelFetch(uCima, ip, 0), U = texelFetch(uBaixo, ip, 0);
    float fita = texelFetch(uFita, ip, 0).r;              // texto: a tinta não entra
    vec2 p = gl_FragCoord.xy/uEscala;
    vec2 d = uDir, n = vec2(-d.y, d.x);
    float len = max(dot(uB-uA, d), 0.);
    float al = dot(p-uA, d), at = dot(p-uA, n);
    float alAbs = dot(p, d);
    float meia = uLarg*.5*(1. + .1*ruido(vec2(alAbs/75., uSemente+2.))) + 1.4*ruido(vec2(alAbs/46., uSemente+at*.02)) + .6*ruido(vec2(alAbs/9., uSemente+5.)) - 2.*max(ruido(vec2(alAbs/7., uSemente+9.))-.55, 0.)*sign(at);
    float fora = abs(at) - meia;
    float noSeg = step(-1.2, al)*step(al, len+1.2);
    float m = (1.-smoothstep(-.8, .8, fora))*noSeg;
    // estrias paralelas ao movimento
    float estr = .65*ruido(vec2(at/1.5 + 2.5*ruido(vec2(alAbs/60., uSemente+7.)), alAbs/38.+uSemente)) + .45*ruido(vec2(at/6.5, uSemente*3.)) ;
    float tx = trama(p);
    float livre = 1.-fita;
    // a carga cai suave ao longo do segmento, sem degrau entre um e outro
    float carga = mix(uCarga, uCarga1, clamp(al/max(len, 1.), 0., 1.));
    // onde a lâmina pousa, a tinta começa rasgada
    if (uPrimeiro > .5) m *= smoothstep(-2., 12., al + 9.*ruido(vec2(at/9., uSemente)) + 3.*ruido(vec2(at/2.5, uSemente+3.)));
    // junto à fita a tinta se acumula numa borda
    float fitaPerto = max(max(texelFetch(uFita, ip+ivec2(3,0), 0).r, texelFetch(uFita, ip-ivec2(3,0), 0).r),
                          max(texelFetch(uFita, ip+ivec2(0,3), 0).r, texelFetch(uFita, ip-ivec2(0,3), 0).r));

    if (uModo < .5) {
      float pega = smoothstep(.15, .55, carga*1.15 + .35*(tx-.5) + .1*estr);
      float cob = m*pega*livre;
      float caroco = ruido(vec2(alAbs/38., at/15.+uSemente));
      float t = carga*(.62+.38*carga)*(1.+.16*estr+.22*caroco) + .5*carga*fitaPerto*livre;
      float listra = smoothstep(.3, 1.2, estr)*uMistura*smoothstep(.05, .4, C.a);
      vec3 cor = mix(uTinta*(1.+.045*estr+.05*caroco), C.rgb, listra);
      // a de cima vai para baixo quando a nova a cobre
      float cobre = cob*step(.05, C.a)*step(.04, distance(C.rgb, cor));
      U = mix(U, vec4(C.rgb, max(U.a, C.a)), cobre);
      C = mix(C, vec4(cor, t), cob);
      // cristas: a tinta espremida pelos lados da lâmina
      float crista = exp(-pow((fora-2.)/2.6, 2.))*step(-1., fora)*noSeg*livre;
      float mont = crista*.5*carga*smoothstep(.2, .6, pega)*(.55+.45*ruido(vec2(alAbs/18., uSemente+at*.01)));
      float ca = clamp(mont*2.5, 0., 1.)*(1.-step(.05, C.a));
      C.rgb = mix(C.rgb, uTinta, ca);
      C.a = min(C.a + mont, 2.4);
    } else if (uModo < 1.5) {
      // raspar: a lâmina afina a tinta de cima; sem ela, gasta a de baixo
      float raspa = m*livre;
      float antes = C.a + U.a;
      C.a = mix(C.a, min(C.a, .004), raspa*.95);
      U.a = mix(U.a, min(U.a, .02), raspa*.6*(1.-smoothstep(0., .1, C.a)));
      float crista = exp(-pow((fora-2.)/2.8, 2.))*step(-1., fora)*noSeg*livre;
      C.a = min(C.a + crista*.28*smoothstep(.06, .5, antes), 2.4);
    } else {
      // levantar: a lâmina sai e deixa um lábio de tinta
      float lab = exp(-pow((al-1.5)/3.2, 2.))*(1.-smoothstep(-1., 1., fora))*livre*step(.05, C.a);
      C.a = min(C.a + lab*.55*carga, 2.4);
    }
    oCima = C; oBaixo = U;
  }`;

  // mostra a tinta: cor opaca, com luz rasante vinda do alto à esquerda
  const VER = CAB + `
  uniform sampler2D uCima, uBaixo; uniform vec2 uTela, uSim; uniform float uR, uE;
  out vec4 cor;
  float alt(vec2 uv, vec2 doc){
    float h = texture(uCima, uv).a + texture(uBaixo, uv).a;
    return h*13. + trama(doc)*1.4*(1.-smoothstep(.08, .5, h));
  }
  void main(){
    vec2 px = vec2(gl_FragCoord.x, uTela.y-gl_FragCoord.y), uv = px/uTela, doc = px/uR;
    vec4 C = texture(uCima, uv), U = texture(uBaixo, uv);
    float tx = trama(doc);
    float cC = smoothstep(.012, .07, C.a + (tx-.5)*.05);
    float cU = smoothstep(.012, .07, U.a + (tx-.5)*.05);
    float a = max(cC, cU);
    if (a < .003) { cor = vec4(0); return; }
    vec3 k = mix(U.rgb, C.rgb, cC);
    if (cU < .01) k = C.rgb;
    vec2 t = 1./uSim, dp = t*uTela/uR;      // um texel da simulação, em px da página
    float hx = alt(uv+vec2(t.x,0.), doc+vec2(dp.x,0.)) - alt(uv-vec2(t.x,0.), doc-vec2(dp.x,0.));
    float hy = alt(uv+vec2(0.,t.y), doc+vec2(0.,dp.y)) - alt(uv-vec2(0.,t.y), doc-vec2(0.,dp.y));
    vec3 nrm = normalize(vec3(-hx/(2.*dp.x)*.55, -hy/(2.*dp.y)*.55, 1.));
    vec3 L = normalize(vec3(-.55, -.65, .52));
    float dl = dot(nrm, L);
    float sombra = clamp(1. + .7*(dl - L.z), .8, 1.25);
    vec3 R = 2.*dl*nrm - L;
    float brilho = pow(max(R.z, 0.), 24.)*.14*smoothstep(.05, .3, C.a + U.a);
    cor = vec4((k*sombra + brilho)*a, a);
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

  let pGolpe, pVer, texTrama;
  gl.bindVertexArray(gl.createVertexArray());

  // ---------- estado: tinta de cima, tinta de baixo e a fita que protege o texto ----------
  // L, A: página em px; R: escala da tela; E: escala da simulação
  let L = 0, A = 0, R = 1, E = 0.5, sw = 0, sh = 0;
  let est = null;

  const textura = (fmt) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, sw, sh);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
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
  function novoEstado() {
    if (est) {
      [est.c, est.u, est.c2, est.u2, est.fita].forEach((t) => gl.deleteTexture(t));
      [est.le, est.escreve, est.fFita].forEach((f) => gl.deleteFramebuffer(f));
    }
    const c = textura(gl.RGBA16F), u = textura(gl.RGBA16F), c2 = textura(gl.RGBA16F), u2 = textura(gl.RGBA16F);
    const fita = textura(gl.R8);
    est = { c, u, c2, u2, fita, le: alvo(c, u), escreve: alvo(c2, u2), fFita: alvo(fita), tudo: null };
  }

  const une = (a, b) => (a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b);
  const emPx = (c, esc, w, h) => {
    const x = Math.max(0, Math.floor(c[0] * esc)), y = Math.max(0, Math.floor(c[1] * esc));
    return [x, y, Math.max(0, Math.min(w, Math.ceil(c[2] * esc)) - x), Math.max(0, Math.min(h, Math.ceil(c[3] * esc)) - y)];
  };
  const recorta = (x, y, w, h) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, w, h); };
  const liga = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const usa = ({ p, u }) => {
    gl.useProgram(p);
    liga(u.uRelevo, 0, texTrama);
    gl.uniform1f(u.uLado, dados.lado);
    return u;
  };

  // ---------- fita: no cartão não há texto, então ela fica vazia ----------
  function passaFita() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, est.fFita);
    gl.viewport(0, 0, sw, sh);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  // ---------- passadas ----------
  let semente = 1, suja = null;

  function golpe(a, b, dir, larg, carga, tinta, modo, mistura = 0.4, carga1 = carga, primeiro = 0) {
    const m = larg * 0.7 + 14;
    const c = [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m];
    const [x, y, w, h] = emPx(c, E, sw, sh);
    if (!w || !h) return;
    const u = usa(pGolpe);
    gl.bindFramebuffer(gl.FRAMEBUFFER, est.escreve);
    gl.viewport(0, 0, sw, sh);
    recorta(x, y, w, h);
    liga(u.uCima, 1, est.c); liga(u.uBaixo, 2, est.u); liga(u.uFita, 3, est.fita);
    gl.uniform2f(u.uA, ...a); gl.uniform2f(u.uB, ...b); gl.uniform2f(u.uDir, ...dir);
    gl.uniform1f(u.uLarg, larg); gl.uniform1f(u.uCarga, carga); gl.uniform1f(u.uCarga1, carga1); gl.uniform1f(u.uPrimeiro, primeiro); gl.uniform1f(u.uEscala, E);
    gl.uniform1f(u.uSemente, semente); gl.uniform1f(u.uModo, modo); gl.uniform1f(u.uMistura, mistura);
    gl.uniform3f(u.uTinta, ...tinta);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // devolve o resultado para as texturas de leitura
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, est.escreve);
    [est.c, est.u].forEach((t, k) => {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + k);
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x, y, x, y, w, h);
    });
    gl.bindTexture(gl.TEXTURE_2D, null);
    est.tudo = une(est.tudo, c);
    suja = une(suja, c);
    pede();
  }

  function mostra(caixa) {
    const u = usa(pVer);
    const [x, y, w, h] = emPx(caixa, R, tela.width, tela.height);
    if (!w || !h) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    recorta(x, tela.height - y - h, w, h);
    liga(u.uCima, 1, est.c); liga(u.uBaixo, 2, est.u);
    gl.uniform2f(u.uTela, tela.width, tela.height);
    gl.uniform2f(u.uSim, sw, sh);
    gl.uniform1f(u.uR, R); gl.uniform1f(u.uE, E);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- relógio: só desenha quando algo mudou ----------
  let pedido = false;
  const gestos = [];
  function pede() {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(quadro);
  }
  function quadro(agora) {
    pedido = false;
    for (let i = 0; i < gestos.length;) {
      if (gestos[i].em <= agora) gestos.splice(i, 1)[0].faz();
      else i++;
    }
    if (suja) { mostra(suja); suja = null; }
    if (gestos.length) pede();
  }

  // ---------- tintas ----------
  const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const tubos = [...document.querySelectorAll(".tubo")];
  const faca = document.querySelector(".faca");
  const botaoRaspar = document.querySelector(".raspar");
  let corAtual, escolhida = false, raspando = false;

  const chip = document.querySelector(".prova__cor");
  const carrega = (hex) => {
    corAtual = hex;
    faca.style.setProperty("--tinta", `#${hex}`);
    chip.style.setProperty("--tinta", `#${hex}`);
  };
  const marca = (tubo) => tubos.forEach((t) => t.setAttribute("aria-pressed", String(t === tubo)));
  carrega(tubos[0].dataset.cor);

  const raspa = (sim) => {
    raspando = sim;
    botaoRaspar.setAttribute("aria-pressed", String(sim));
    faca.classList.toggle("faca--raspa", sim);
  };

  // um ponto do cartão, em px de CSS, a partir de um evento
  const noCartao = (ev) => { const c = tela.getBoundingClientRect(); return [ev.clientX - c.left, ev.clientY - c.top]; };

  tubos.forEach((tubo) => tubo.addEventListener("click", (ev) => {
    if (!est) return;
    escolhida = true;
    marca(tubo);
    carrega(tubo.dataset.cor);
    raspa(false);
    if (ev.detail === 0) toque([L * (0.25 + Math.random() * 0.5), A * (0.3 + Math.random() * 0.4)]); // pelo teclado
  }));
  botaoRaspar.addEventListener("click", () => raspa(!raspando));

  document.querySelector(".limpar").addEventListener("click", () => {
    if (!est || !est.tudo) return;
    gestos.length = 0;
    gesto = null;
    const faixas = calmo ? 1 : 12, t0 = performance.now();
    for (let i = 0; i < faixas; i++) {
      gestos.push({
        em: t0 + i * 30,
        faz() {
          const caixa = [(L * i) / faixas - 2, 0, (L * (i + 1)) / faixas + 2, A];
          for (const f of [est.le, est.escreve]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, f);
            recorta(...emPx(caixa, E, sw, sh));
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
          gl.disable(gl.SCISSOR_TEST);
          suja = une(suja, caixa);
          if (i === faixas - 1) est.tudo = null;
        },
      });
    }
    pede();
  });

  // a obra sob o ponteiro empresta a cor daquele ponto: ver e assimilar
  const corDaObra = (img, x, y) => {
    const grade = dados.cores[img.dataset.obra];
    if (!grade) return 0;
    const c = img.getBoundingClientRect(), g = 14;
    const i = Math.floor(((x - c.left) / c.width) * g), j = Math.floor(((y - c.top) / c.height) * g);
    return (i >= 0 && j >= 0 && i < g && j < g && grade[j * g + i]) || 0;
  };

  // ---------- gestos ----------
  const LARG = 34;
  let gesto = null;

  function inicia(p, carga = 1, hex = corAtual, modo = raspando ? 1 : 0, decai = 520) {
    semente = Math.random() * 50;
    gesto = { ult: p, dir: null, dist: 0, carga, tinta: rgb(hex), modo, primeiro: true, decai };
    faca.style.setProperty("--carga", 1);
  }

  function arrasta(p, larg = LARG) {
    const g = gesto;
    const dx = p[0] - g.ult[0], dy = p[1] - g.ult[1], dist = Math.hypot(dx, dy);
    if (dist < 1.5) return;
    const d = [dx / dist, dy / dist];
    if (g.dir) {
      const mx = g.dir[0] * 0.6 + d[0] * 0.4, my = g.dir[1] * 0.6 + d[1] * 0.4, n = Math.hypot(mx, my) || 1;
      g.dir = [mx / n, my / n];
    } else g.dir = d;
    const c0 = g.carga * Math.exp(-g.dist / g.decai);
    g.dist += dist;
    const c1 = g.carga * Math.exp(-g.dist / g.decai);
    if (g.modo === 1 || c0 > 0.08) golpe(g.ult, p, g.dir, larg, c0, g.tinta, g.modo, 0.4, c1, g.primeiro ? 1 : 0);
    g.primeiro = false;
    if (g.modo === 0) faca.style.setProperty("--carga", Math.max(0.15, c1).toFixed(2));
    g.ult = p;
  }

  function termina() {
    const g = gesto;
    gesto = null;
    if (!g || g.modo === 1 || !g.dir) return;
    const carga = g.carga * Math.exp(-g.dist / g.decai);
    if (carga > 0.08) golpe(g.ult, g.ult, g.dir, LARG, carga, g.tinta, 2);
  }

  // um toque: uma passada curta, com lábio
  function toque(p) {
    const ang = -0.35 + Math.random() * 0.5, comp = 22 + Math.random() * 12;
    inicia(p);
    if (gesto.modo === 1) { gesto = null; return; }
    for (let i = 1; i <= 4; i++) arrasta([p[0] + Math.cos(ang) * comp * i / 4, p[1] + Math.sin(ang) * comp * i / 4], 30);
    termina();
  }

  // a espátula aparece ao lado do cursor sobre o cartão e sobre as obras
  addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch" || !est) return;
    const alvo = ev.target instanceof Element ? ev.target : document.body;
    const img = alvo.closest("img[data-obra]");
    faca.style.translate = `${ev.clientX}px ${ev.clientY}px`;
    faca.classList.toggle("faca--ve", !!img || alvo === tela);
    if (img && !escolhida && !gesto) {
      const c = corDaObra(img, ev.clientX, ev.clientY);
      if (c) carrega(c);
    }
  }, { passive: true });

  // clicar numa obra carrega a espátula com a cor dela
  addEventListener("click", (ev) => {
    const img = ev.target instanceof Element && ev.target.closest("img[data-obra]");
    const c = img && est && corDaObra(img, ev.clientX, ev.clientY);
    if (!c) return;
    escolhida = false;
    marca(null);
    raspa(false);
    carrega(c);
  });

  // no cartão, mouse e dedo pintam; fora dele a página rola normalmente
  tela.addEventListener("pointerdown", (ev) => {
    if (!est || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    tela.setPointerCapture(ev.pointerId);
    inicia(noCartao(ev));
    ev.preventDefault();
  });
  tela.addEventListener("pointermove", (ev) => {
    if (!gesto) return;
    for (const e of ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev]) arrasta(noCartao(e));
  });
  tela.addEventListener("pointerup", (ev) => {
    if (!gesto) return;
    if (gesto.dist < 4 && gesto.modo === 0) { gesto = null; toque(noCartao(ev)); }
    else termina();
  });
  tela.addEventListener("pointercancel", () => termina());
  addEventListener("dragstart", (ev) => { if (ev.target instanceof HTMLImageElement) ev.preventDefault(); });

  // ---------- abertura: três passadas no cartão ----------
  function abertura() {
    const t0 = performance.now() + 450;
    const passada = (x0, y0, x1, y1, curva, larg, hex, ini, dur, n = 20, decai = 520) => {
      const pts = Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        return [L * (x0 + (x1 - x0) * t), A * (y0 + (y1 - y0) * t) + Math.sin(t * Math.PI) * curva * A];
      });
      gestos.push({ em: t0 + ini, faz() { inicia(pts[0], 1.05, hex, 0, decai); } });
      pts.slice(1).forEach((p, i) => gestos.push({ em: t0 + ini + (dur * (i + 1)) / n, faz() { if (gesto) arrasta(p, larg); } }));
      gestos.push({ em: t0 + ini + dur + 5, faz() { termina(); } });
    };
    // azul longo que acaba sem tinta, branco cruzando por baixo, magenta curto em diagonal
    passada(0.05, 0.42, 0.74, 0.3, -0.08, 46, "1b4a86", 0, 760, 22, 300);
    passada(0.2, 0.72, 0.6, 0.56, 0.05, 30, "f4f3ef", 860, 440, 14);
    passada(0.55, 0.16, 0.7, 0.8, 0, 26, "a8165a", 1400, 320, 10);
    if (calmo) { gestos.splice(0).sort((a, b) => a.em - b.em).forEach((q) => q.faz()); }
    pede();
  }

  // ---------- medidas: o cartão inteiro na resolução do aparelho ----------
  function mede() {
    const c = tela.getBoundingClientRect(), w = Math.round(c.width), h = Math.round(c.height);
    if (!w || !h || (w === L && h === A)) return;
    const primeira = !L;
    L = w; A = h;
    R = E = Math.min(devicePixelRatio || 1, 2);
    tela.width = Math.round(L * R); tela.height = Math.round(A * R);
    sw = tela.width; sh = tela.height;
    novoEstado();
    passaFita();
    gestos.length = 0;
    gesto = null;
    if (primeira) abertura();
  }

  const img = new Image();
  img.src = dados.relevo;
  Promise.all([img.decode(), document.fonts.ready]).then(() => {
    pGolpe = prog(GOLPE); pVer = prog(VER);
    texTrama = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texTrama);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    document.documentElement.classList.add("pinta"); // só agora a bandeja aparece
    mede();
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(mede, 150); }).observe(tela);
  }).catch((e) => console.warn("Espátula desligada:", e));

  tela.addEventListener("webglcontextlost", () => document.documentElement.classList.remove("pinta"));
})();
