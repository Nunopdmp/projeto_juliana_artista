"""Prepara a tela, as camadas de tinta a espátula e as obras do protótipo em acrílica.

uso: python ferramentas/preparar_acrilica.py <pasta-com-as-obras> <pasta-do-prototipo>
ex.: python ferramentas/preparar_acrilica.py referencias/placeholders/acrilica versoes/acrilica-2026-12

- caderno: papel quadriculado de 5 mm, o fundo da página
- tela: algodão em tafetá com gesso, sem emenda, com o relevo para o shader (o cartão de provas de cor)
- faca(): tinta grossa posta com espátula (plano liso, estrias, cristas nas bordas,
  lábio onde a lâmina para). Gera o campo da loja, o botão e as três camadas da escada.
- obra(): pintura opaca que termina em borda de tinta cortada a espátula.
  Serve também para as fotos das telas da Juliana.

É separado de preparar_imagens.py para não tocar no site de aquarela.
"""
import sys, io, json, base64, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ORIG, SAIDA = map(pathlib.Path, sys.argv[1:3])
SO = set(sys.argv[3:])            # vazio: gera tudo
faz = lambda parte: not SO or parte in SO
IMG = SAIDA / "img"; IMG.mkdir(parents=True, exist_ok=True)
(SAIDA / "js").mkdir(exist_ok=True)
rng = np.random.default_rng(11)


def ruido(h, w, lo, hi, r=rng):
    """ruído periódico só com ondas entre lo e hi pixels"""
    f = np.hypot(np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None])
    band = np.exp(-(np.log(np.maximum(f, 1e-6) * np.sqrt(lo * hi)) / np.log(hi / lo)) ** 2 * 2.2)
    band[0, 0] = 0
    n = np.fft.ifft2(np.fft.fft2(r.standard_normal((h, w))) * band).real
    return n / n.std()


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.


def lum(c):
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return c[..., 0] * .2126 + c[..., 1] * .7152 + c[..., 2] * .0722


def salvar(arr, nome, q=84, alfa=None):
    a = np.clip(arr, 0, 1)
    if alfa is not None: a = np.dstack([a, np.clip(alfa, 0, 1)])
    Image.fromarray((a * 255 + .5).astype("uint8")).save(IMG / nome, quality=q, method=6)
    print(nome, a.shape[1], a.shape[0], (IMG / nome).stat().st_size // 1024, "KB")


def luz(H, forte=1.0, brilho=.3, exp=28):
    """luz rasante do alto à esquerda sobre um campo de altura (em px)"""
    gy, gx = np.gradient(H)
    n = np.dstack([-gx * forte, -gy * forte, np.ones_like(H)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-.55, -.65, .52]); L /= np.linalg.norm(L)
    d = n @ L
    sombra = 1 + 1.05 * (d - L[2])
    R = 2 * d[..., None] * n - L                     # reflexo, olhando de frente
    spec = np.clip(R[..., 2], 0, 1) ** exp * brilho
    return sombra, spec


# ---------- tela: algodão em tafetá, com gesso ----------
N = 1024                     # textura em 2x: 1024 px aparecem como 512 px de CSS
P = 12                       # um fio a cada 6 px de CSS
y, x = np.mgrid[0:N, 0:N].astype(float)
i, j = x // P, y // P
fx, fy = (x % P) / P, (y % P) / P
esp_v = 1 + .18 * np.tile(rng.standard_normal(N // P), N // P + 1)[:N][i.astype(int) % (N // P)]
esp_h = 1 + .18 * np.tile(rng.standard_normal(N // P), N // P + 1)[:N][j.astype(int) % (N // P)]
urd = np.sin(np.pi * fx) ** .7 * esp_v                           # urdidura (vertical)
tra = np.sin(np.pi * fy) ** .7 * esp_h                           # trama (horizontal)
cima = ((i + j) % 2 == 0)
ond_v = .55 + .45 * np.sin(np.pi * fy) ** 2                       # o fio sobe e desce
ond_h = .55 + .45 * np.sin(np.pi * fx) ** 2
fio = np.where(cima, np.maximum(urd * ond_v, tra * .6), np.maximum(tra * ond_h, urd * .6))
fio += .08 * ruido(N, N, 3, 10)                                   # fibras
gesso = np.tanh((fio - .35) * 1.6) * .5 + .5                      # o gesso enche os vales
pinc = ruido(N, N, 30, 160); pinc = nd.uniform_filter1d(pinc, 70, axis=1); pinc /= pinc.std()
alt = gesso * 1.0 + .22 * pinc + .25 * ruido(N, N, 200, 700)      # pinceladas do primer
sombra, spec = luz(alt * 1.1, brilho=.03, exp=12)
tom = (1 + .3 * (sombra - 1)) * (1 + .006 * ruido(N, N, 120, 500))
base = hexrgb("EAECEC")
tela = np.clip(base[None, None] * tom[..., None] + spec[..., None], 0, 1)
if faz("tela"): salvar(tela, "tela.webp", q=70)
h = (alt - alt.min()) / np.ptp(alt)
h8 = Image.fromarray((h * 255).astype("uint8")).resize((N // 2, N // 2), Image.LANCZOS)
b = io.BytesIO(); h8.save(b, "WEBP", quality=60, method=6)
relevo = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
H2 = np.asarray(h8).astype(float) / 255


def trama(hh, ww):
    return np.tile(H2, (hh // H2.shape[0] + 1, ww // H2.shape[1] + 1))[:hh, :ww]


# ---------- espátula ----------
def ruido1(v, sem, onda):
    """ruído suave numa direção só (para bordas que não sejam onduladas regulares)"""
    k = np.arange(-400, 401, dtype=float)
    g = np.random.default_rng(int(sem * 1000) % 2**31).standard_normal(k.size)
    g = nd.gaussian_filter1d(g, onda); g /= g.std() + 1e-9
    return np.interp(v, k, g)


class Camada:
    """uma área de tinta: altura (px), cor e cobertura"""
    def __init__(s, h, w, dente=None):
        s.h, s.w = h, w
        s.H = np.zeros((h, w)); s.C = np.zeros((h, w, 3)); s.A = np.zeros((h, w))
        # onde a tinta acaba ela pega no alto da superfície: grão do papel, ou a trama se for tela
        s.dente = dente if dente is not None else np.clip(.5 + .22 * ruido(h, w, 2, 7) + .12 * ruido(h, w, 10, 40), 0, 1)

    def golpe(s, x0, y0, ang, comp, larg, cor, carga=1.0, carga1=None, mistura=.35, r=rng, estria=.16,
              lado_crista=1.0, inicio=True, labio=True, perfis=None, sem=None):
        """um trecho da passada da lâmina, de (x0, y0) na direção ang, por comp px.
        Uma passada inteira é uma sequência de trechos (veja passada()): só o primeiro
        começa rasgado e só o último deixa o lábio; a carga cai contínua entre eles."""
        carga1 = carga if carga1 is None else carga1
        d = np.array([np.cos(ang), np.sin(ang)]); n = np.array([-d[1], d[0]])
        pad = larg * .8 + 12
        cs = np.array([[0, -larg / 2], [0, larg / 2], [comp, -larg / 2], [comp, larg / 2]])
        pts = np.array([x0, y0]) + cs[:, :1] * d + cs[:, 1:] * n
        xa, ya = np.floor(pts.min(0) - pad).astype(int); xb, yb = np.ceil(pts.max(0) + pad).astype(int)
        xa, ya = max(xa, 0), max(ya, 0); xb, yb = min(xb, s.w), min(yb, s.h)
        if xb <= xa or yb <= ya: return
        yy, xx = np.mgrid[ya:yb, xa:xb].astype(float)
        u = (xx - x0) * d[0] + (yy - y0) * d[1]
        v = (xx - x0) * n[0] + (yy - y0) * n[1]
        sem = r.uniform(0, 1000) if sem is None else sem
        uabs = xx * d[0] + yy * d[1]                      # posição ao longo, contínua entre trechos
        e = 1.6 * np.sin(uabs / 130 + sem) + .7 * np.sin(uabs / 31 + 2 * sem)
        meia = larg / 2 + e
        ini = sm(-2, 16 + larg * .1, u + larg * .12 * ruido1(v, sem, 14) + 3 * ruido1(v, sem + 9, 4)) if inicio else 1.0
        fimc = comp + (2.2 * np.sin(v / 15 + sem) + larg * .07 * ruido1(v, sem + 13, 10) - .02 * v * v / max(larg, 1) if labio else 6)
        dentro = (np.abs(v) < meia) & (u > (-1.5 if inicio else -6)) & (u < fimc)
        # transição: cada trecho entra aos poucos sobre o anterior, sem degrau nas estrias
        a = 1.0 if inicio else sm(-6, 6, u)
        if perfis is None:
            k = np.arange(-int(larg), int(larg) + 1)
            perfis = (k, np.convolve(r.standard_normal(k.size), np.ones(3) / 3, "same"),
                      np.repeat(r.standard_normal(k.size // 6 + 2), 6)[:k.size])
        k, p1, p2 = perfis
        perfil = np.interp(v, k, p1); perfil2 = np.interp(v, k, p2)
        estr = .6 * perfil + .5 * perfil2 + .25 * np.sin(uabs / 70 + v / 9 + sem)
        ct = carga + (carga1 - carga) * np.clip(u / max(comp, 1), 0, 1)
        t = ct * 9 * (1 + estria * estr)
        tx = s.dente[ya:yb, xa:xb]
        pega = sm(.15, .55, ct * 1.15 + .35 * (tx - .5) + .1 * perfil)
        # geometria (onde a lâmina passa) separada da cobertura (onde a tinta pega):
        # repassar o mesmo trecho não acumula, então não há emenda entre trechos
        g = nd.gaussian_filter((dentro * ini).astype(float), .7)
        cob = g * pega
        Hv, Cv, Av = s.H[ya:yb, xa:xb], s.C[ya:yb, xa:xb], s.A[ya:yb, xa:xb]
        listra = sm(.3, 1.4, estr) * mistura * sm(.05, .4, Av)
        novo = cor[None, None] * (1 - listra[..., None]) + Cv * listra[..., None]
        f = g * (pega + (1 - pega) * (1 - Av))         # sem tinta embaixo, a cor nova vale inteira
        f = np.where(Av < .02, (g > 1e-3).astype(float), f)   # tela limpa: a cor entra inteira, sem franja escura
        f = f * a; ca_ = cob * a
        Cv[:] = novo * f[..., None] + Cv * (1 - f[..., None])
        Hv[:] = Hv * (1 - ca_) + t * ca_
        fora = np.abs(v) - meia
        crista = np.exp(-((fora - 1.5) / 2.4) ** 2) * (u > -1) * (u < fimc) * (sm(0, 30, u) if inicio else 1) * lado_crista
        crista *= .6 + .4 * np.sin(uabs / 23 + sem * 3) ** 2
        lab = np.exp(-((u - fimc - 1) / 3.2) ** 2) * (np.abs(v) < meia + 1) * 1.5 if labio else 0
        mont = (crista * 3.6 + lab * 5.5) * ct * sm(.1, .5, pega)
        ca = np.clip(mont / 3, 0, 1) * (1 - g) * (1 - Av)
        Cv[:] = Cv * (1 - ca[..., None]) + cor[None, None] * ca[..., None]
        Hv[:] = Hv + mont * (1 - g)
        Av[:] = np.maximum(Av, np.maximum(cob, np.clip(mont / 3, 0, 1) * (1 - g)))

    def passada(s, pts, larg, cor, carga=1.0, decai=900., r=rng, var_larg=.1, **kw):
        """uma passada inteira ao longo de um caminho: largura e carga mudam sem emenda"""
        pts = np.asarray(pts, float)
        k = np.arange(-int(larg * 1.3), int(larg * 1.3) + 1)
        perfis = (k, np.convolve(r.standard_normal(k.size), np.ones(3) / 3, "same"),
                  np.repeat(r.standard_normal(k.size // 6 + 2), 6)[:k.size])
        sem = r.uniform(0, 1000); dist = 0.; ult = len(pts) - 2
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]; dv = b - a; L = float(np.hypot(*dv))
            if L < .5: continue
            c0 = carga * np.exp(-dist / decai); c1 = carga * np.exp(-(dist + L) / decai)
            w = larg * (1 + var_larg * np.sin(dist / 140 + sem))
            s.golpe(a[0], a[1], np.arctan2(dv[1], dv[0]), L, w, cor, c0, c1,
                    r=r, inicio=(i == 0), labio=(i == ult), perfis=perfis, sem=sem, **kw)
            dist += L

    def pronta(s, brilho=.32, forte=.55, fundo=None):
        H = nd.gaussian_filter(s.H, .6)
        sombra, spec = luz(H, forte=forte, brilho=brilho)
        cor = s.C * np.clip(sombra, .55, 1.4)[..., None] + spec[..., None] * s.A[..., None]
        if fundo is not None:   # campo opaco: onde não há tinta aparece o fundo pintado
            cor = cor * s.A[..., None] + fundo * (1 - s.A[..., None])
        return np.clip(cor, 0, 1), s.A


def curva(x0, y0, x1, y1, flecha, passo=26):
    """caminho de x0,y0 a x1,y1 com uma barriga de 'flecha' px: o braço gira, não desliza reto"""
    L = np.hypot(x1 - x0, y1 - y0); n = max(3, int(L / passo))
    t = np.linspace(0, 1, n)[:, None]
    p0, p1 = np.array([x0, y0]), np.array([x1, y1]); m = (p0 + p1) / 2
    nrm = np.array([-(y1 - y0), x1 - x0]) / max(L, 1)
    c = m + nrm * flecha * 2
    return (1 - t) ** 2 * p0 + 2 * (1 - t) * t * c + t ** 2 * p1


# tubos (provisórios até chegarem as cores reais da Juliana)
FTALO = hexrgb("1B4A86"); FTALO_ESC = hexrgb("14335F"); ULTRA = hexrgb("23368A"); VERDE = hexrgb("11695A")
MAGENTA = hexrgb("A8165A"); MAGENTA_ESC = hexrgb("7E0E43"); AMARELO = hexrgb("F0A81A"); BRANCO = hexrgb("F4F3EF")


def campo(nome, w, h, seed, esc=2.0):
    """o campo de azul-ftalo da loja, em 2x: passadas longas e curvas, umas sobre as outras"""
    r = np.random.default_rng(seed)
    c = Camada(h, w)
    tons = [FTALO, FTALO, FTALO, FTALO_ESC, FTALO * .8 + ULTRA * .2, FTALO * .88 + VERDE * .12, FTALO * .93 + BRANCO * .07]
    # base: faixas largas que cobrem tudo; por cima, passadas menores e mais variadas
    y = -60 * esc
    while y < h + 60 * esc:
        larg = r.uniform(110, 160) * esc
        x0 = r.uniform(-240, -60) * esc; x1 = w + r.uniform(60, 240) * esc
        c.passada(curva(x0, y, x1, y + r.normal(0, 30) * esc, r.normal(0, 24) * esc, 26 * esc), larg,
                  tons[r.integers(len(tons))], carga=r.uniform(.8, 1.0), decai=2600 * esc, r=r, mistura=.45)
        y += larg * r.uniform(.55, .8)
    for _ in range(int(w * h / (52000 * esc * esc))):
        larg = r.uniform(60, 130) * esc; comp = r.uniform(260, 760) * esc
        x0 = r.uniform(-200 * esc, w); y0 = r.uniform(-40 * esc, h + 40 * esc)
        ang = r.normal(0, .16) + (np.pi if r.random() < .3 else 0)
        x1, y1 = x0 + np.cos(ang) * comp, y0 + np.sin(ang) * comp
        c.passada(curva(x0, y0, x1, y1, r.normal(0, 26) * esc, 24 * esc), larg, tons[r.integers(len(tons))],
                  carga=r.uniform(.85, 1.05), decai=r.uniform(1400, 2600) * esc, r=r, mistura=.55)
    cor, A = c.pronta(brilho=.16, forte=.75, fundo=FTALO_ESC)
    # o campo termina em cima e embaixo numa borda de espátula
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    xs = xx[0]
    b1 = ruido1(xs - w / 2, seed, 90 * esc)[None] * 7 * esc + 2 * esc * ruido1(xs - w / 2, seed + 4, 14 * esc)[None]
    b2 = ruido1(xs - w / 2, seed + 2, 110 * esc)[None] * 8 * esc + 2 * esc * ruido1(xs - w / 2, seed + 6, 14 * esc)[None]
    borda = np.minimum(yy - 34 * esc - b1, h - 1 - yy - 30 * esc - b2)
    a = sm(-1, 1.4, borda)
    lab = np.exp(-((borda - 2 * esc) / (3 * esc)) ** 2)
    s2, sp2 = luz(nd.gaussian_filter(lab * 6 * esc, .8), forte=.6, brilho=.2)
    cor = np.clip(cor * s2[..., None] + sp2[..., None], 0, 1)
    l = lum(cor)[a > .9]
    print(f"  {nome}: luminância p50 {np.median(l):.3f} p99 {np.quantile(l, .99):.3f}"
          f" -> contraste com branco no p99 {1.05 / (np.quantile(l, .99) + .05):.1f}:1")
    salvar(cor, nome, q=88, alfa=a)


def botao(nome, seed, cor, cor2, viva=False):
    r = np.random.default_rng(seed)
    w, h = 1120, 400                                   # 2x
    c = Camada(h, w)
    c.passada(curva(60, 214, 1000, 196, -10, 40), 260, cor, carga=1.0, decai=3000, r=r, estria=.16)
    if viva:
        c.passada(curva(300, 236, 980, 224, -6, 40), 170, cor * 1.08, carga=.95, decai=1400, r=r, mistura=.45)
    corf, A = c.pronta(brilho=.38 if viva else .26, forte=.3)
    l = lum(corf)[A > .9]
    print(f"  {nome}: contraste com branco no p95 {1.05 / (np.quantile(l, .95) + .05):.1f}:1")
    salvar(corf, nome, q=86, alfa=A)


def degrau(nome, seed, carga, larg):
    """a mesma passada, cada vez mais grossa: do print ao original"""
    r = np.random.default_rng(seed)
    w, h = 1520, 220                                   # 2x
    c = Camada(h, w)
    c.passada(curva(20, 112, 1420, 104, -6, 40), larg * 2, AMARELO, carga=carga, decai=1500 + 2500 * carga, r=r, estria=.2)
    if carga > .9: c.passada(curva(520, 100, 1380, 96, 4, 40), larg * 1.6, AMARELO * .92 + BRANCO * .08, carga=1, decai=2000, r=r, mistura=.4)
    corf, A = c.pronta(brilho=.34, forte=.3 + .12 * carga)
    salvar(corf, nome, q=84, alfa=A)


def pingo(hexcor, seed):
    """a amostra da bandeja: uma passada curta de espátula, com lábio"""
    r = np.random.default_rng(seed)
    w, h = 120, 84
    c = Camada(h, w)
    ang = r.normal(-.12, .08)
    c.passada(curva(14, 46, 14 + 80 * np.cos(ang), 46 + 80 * np.sin(ang), 3, 12), 46, hexrgb(hexcor), carga=1.0, decai=900, r=r, estria=.22)
    corf, A = c.pronta(brilho=.34, forte=.7)
    salvar(corf, f"pingo-{hexcor}.webp", q=88, alfa=A)


# ---------- papel quadriculado: o caderno ----------
def caderno():
    """papel de caderno quadriculado, 5 mm (20 px de CSS), em 2x e sem emenda"""
    N2, Q = 800, 40
    yy, xx = np.mgrid[0:N2, 0:N2].astype(float)
    grao = 1 + .010 * ruido(N2, N2, 2, 6) + .008 * ruido(N2, N2, 40, 200)
    base = hexrgb("F3F4F1")[None, None] * grao[..., None]
    # a linha impressa: fina, um pouco irregular na tinta
    def linha(p):
        d = np.abs(((p + Q / 2) % Q) - Q / 2)
        return np.exp(-(d / 1.05) ** 2)
    tinta = .55 + .45 * sm(-1, 1, ruido(N2, N2, 30, 140))
    l = np.clip(np.maximum(linha(xx), linha(yy)) * tinta, 0, 1)
    azul = hexrgb("8FA9CC")
    papel = base * (1 - l[..., None] * .36) + azul[None, None] * l[..., None] * .36
    salvar(papel, "caderno.webp", q=78)


if faz("caderno"): caderno()
if faz("campo"):
    campo("campo-loja.webp", 2880, 2000, 5)
    campo("campo-loja-alto.webp", 800, 4200, 6, esc=1.6)   # o campo no celular: ~390 x 2050 px de CSS
if faz("botao"):
    botao("botao.webp", 5, MAGENTA, MAGENTA_ESC)
    botao("botao-viva.webp", 5, MAGENTA, MAGENTA_ESC, viva=True)
if faz("degrau"):
    degrau("camada-1.webp", 21, .6, 56)
    degrau("camada-2.webp", 22, .7, 70)
    degrau("camada-3.webp", 23, 1.0, 84)
if faz("pingo"):
    for k, hx in enumerate(["1b4a86", "a8165a", "f0a81a", "11695a", "9a4220", "f4f3ef"]):
        pingo(hx, 40 + k)


# ---------- obras ----------
def abrir(nome, corte=None, larg=None):
    im = Image.open(ORIG / f"{nome}.jpg").convert("RGB")
    if corte:
        W, Hh = im.size; im = im.crop((int(corte[0] * W), int(corte[1] * Hh), int(corte[2] * W), int(corte[3] * Hh)))
    if larg and im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    return np.asarray(im).astype(float) / 255


cores = {}


def guardar_cores(nome, rgb):
    """grade 14x14 com a cor mais viva de cada região: é dela que a espátula se carrega"""
    h, w, _ = rgb.shape; g = 14; out = []
    for jj in range(g):
        for ii in range(g):
            c = rgb[jj * h // g:(jj + 1) * h // g, ii * w // g:(ii + 1) * w // g].reshape(-1, 3)
            sat = c.max(1) - c.min(1)
            m = c[sat >= np.quantile(sat, .7)].mean(0)
            out.append("%02x%02x%02x" % tuple((m * 255).astype(int)))
    cores[nome] = out


def obra(nome, saida, corte, larg, q=82):
    """a pintura termina numa borda de tinta cortada a espátula, com lábio e os dentes da tela"""
    rgb = abrir(nome, corte, larg); h, w, _ = rgb.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    r = np.random.default_rng(len(nome))
    # cada lado é uma sequência de trechos retos, como passadas de lâmina
    def lado(n, amp):
        nos = r.normal(0, amp, n // 90 + 3)
        return np.interp(np.arange(n), np.linspace(0, n, nos.size), nos)
    d = np.minimum.reduce([xx - 6 - lado(h, 2.2)[:, None], yy - 6 - lado(w, 2.2)[None],
                           w - 1 - xx - 6 - lado(h, 2.2)[:, None], h - 1 - yy - 6 - lado(w, 2.2)[None]])
    tx = trama(h, w)
    a = sm(-1, 1, d + 3 * (tx - .5) * sm(6, 0, d))
    labio = np.exp(-((d - 3) / 3) ** 2) * 2.2
    sombra, spec = luz(nd.gaussian_filter(labio, .9), forte=.5, brilho=.14)
    sombra = np.clip(sombra, .82, 1.2)
    cor = np.clip(rgb * sombra[..., None] + spec[..., None], 0, 1)
    salvar(cor, saida, q=q, alfa=a)
    guardar_cores(saida.split(".")[0], rgb)


if faz("obras"):
    obra("marina", "marina.webp", (.004, .004, .996, .996), 1400)
    obra("lirios", "lirios.webp", (.02, .025, .985, .975), 1320)
    obra("papoulas", "papoulas.webp", (.045, .035, .955, .965), 860)
    obra("ninfeias", "ninfeias.webp", (.006, .006, .994, .994), 1000)
    obra("amendoeira", "amendoeira.webp", (.004, .004, .996, .996), 1240)
    obra("barcos", "barcos.webp", (.006, .006, .994, .994), 1240)
    obra("relva", "relva.webp", (.3, .12, .76, .995), 1000)

js = "// Gerado por ferramentas/preparar_acrilica.py. Não editar à mão.\nwindow.ACRILICA = " + json.dumps(
    {"relevo": relevo, "lado": N // 2, "cores": cores}, separators=(",", ":")) + ";\n"
if faz("obras"):   # as cores vêm das obras: sem elas o arquivo ficaria incompleto
    (SAIDA / "js" / "tintas-acrilica.js").write_text(js, encoding="utf8"); print("tintas-acrilica.js", len(js) // 1024, "KB")
