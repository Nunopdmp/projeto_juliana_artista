"""Prepara o papel, as aguadas e as obras do site.

uso: python ferramentas/preparar_imagens.py <pasta-com-as-obras> <pasta-site>

- papel: textura de prensagem a frio, sem emenda, gerada por ruido periodico
- vinheta(): tira o fundo do papel de uma obra e deixa so a tinta (transparente),
  para ela assentar direto no papel da pagina. Serve tambem para os scans da Juliana.
- pintura(): obra de pagina inteira, com a borda irregular de tinta sobre papel
"""
import sys, io, json, base64, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ORIG, SITE = map(pathlib.Path, sys.argv[1:3])
IMG = SITE / "img"; IMG.mkdir(exist_ok=True)
rng = np.random.default_rng(7)

def ruido(h, w, lo, hi, rng=rng):
    """ruido periodico so com ondas entre lo e hi pixels"""
    f = np.hypot(np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None])
    band = np.exp(-(np.log(np.maximum(f, 1e-6) * np.sqrt(lo * hi)) / np.log(hi / lo)) ** 2 * 2.2)
    band[0, 0] = 0
    n = np.fft.ifft2(np.fft.fft2(rng.standard_normal((h, w))) * band).real
    return n / n.std()

def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------- papel ----------
N = 640
alt = ruido(N, N, 5, 11) + 0.5 * ruido(N, N, 12, 30) + 0.22 * ruido(N, N, 2, 4)
alt = np.tanh(alt * 0.8)                      # topos achatados pela prensa
gx = np.roll(alt, -1, 1) - np.roll(alt, 1, 1); gy = np.roll(alt, -1, 0) - np.roll(alt, 1, 0)
luz = -(gx * 0.8 + gy)                         # luz rasante do alto, a esquerda
luz /= luz.std()
tom = 1 + 0.0125 * np.clip(luz, -3, 3) + 0.004 * alt + 0.003 * ruido(N, N, 90, 260)
papel = np.clip(np.array([250, 249, 246]) * tom[..., None] * 0.985, 0, 255)
Image.fromarray(papel.astype("uint8")).save(IMG / "papel.webp", quality=86, method=6)
h8 = Image.fromarray(((alt - alt.min()) / np.ptp(alt) * 255).astype("uint8"))
b = io.BytesIO(); h8.save(b, "WEBP", quality=55, method=6)
relevo = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

def tile(h, w):
    H = (alt - alt.min()) / np.ptp(alt)
    return np.tile(H, (h // N + 1, w // N + 1))[:h, :w]

# ---------- obras ----------
def abrir(nome, corte=None, larg=None):
    im = Image.open(ORIG / f"{nome}.jpg").convert("RGB")
    if corte:
        W, H = im.size; im = im.crop((int(corte[0]*W), int(corte[1]*H), int(corte[2]*W), int(corte[3]*H)))
    if larg and im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    return np.asarray(im).astype(float) / 255

cores = {}
def guardar_cores(nome, rgb, a=None):
    """grade 14x14 com a cor mais viva de cada regiao: e dela que o pincel bebe"""
    h, w, _ = rgb.shape; g = 14; out = []
    for j in range(g):
        for i in range(g):
            c = rgb[j*h//g:(j+1)*h//g, i*w//g:(i+1)*w//g].reshape(-1, 3)
            if a is not None:
                k = a[j*h//g:(j+1)*h//g, i*w//g:(i+1)*w//g].ravel() > .45
                if k.mean() < .12: out.append(0); continue
                c = c[k]
            sat = c.max(1) - c.min(1)
            m = c[sat >= np.quantile(sat, .7)].mean(0)
            out.append("%02x%02x%02x" % tuple((m * 255).astype(int)))
    cores[nome] = out

def vinheta(nome, saida, corte, larg, preto=.0, branco=.93, apaga=(), q=76, esfuma=.03, rasga=False):
    rgb = abrir(nome, corte, larg); h, w, _ = rgb.shape
    lum = rgb.min(2)
    # fundo: o papel original, estimado pelos pontos claros e espalhado sob a obra
    # so conta como papel o claro que encosta na margem; as luzes da obra ficam
    claro = nd.binary_opening(lum > np.quantile(lum, .8) * .86, iterations=2)
    rot, _ = nd.label(claro)
    toca = np.unique(np.concatenate([rot[0], rot[:, 0], rot[:, -1], rot[:h//3, -1]])); toca = toca[toca > 0]
    claro = nd.binary_erosion(np.isin(rot, toca), iterations=3)
    Y, X = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None] - .5
    B = np.stack([np.ones_like(X), X, Y, X*Y, X*X, Y*Y], 2)
    idx = np.flatnonzero(claro)[::37]; A = B.reshape(-1, 6)[idx]
    bg = np.stack([B @ np.linalg.lstsq(A, rgb[..., c].ravel()[idx], rcond=None)[0] for c in range(3)], 2)
    bg = np.clip(bg, .5, 1)
    t = np.clip(rgb / bg, 0, 1)
    t = np.clip((t - preto) / (branco - preto), 0, 1)
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    for x0, y0, x1, y1 in apaga:
        t[int(y0*h):int(y1*h), int(x0*w):int(x1*w)] = 1
    a = 1 - t.min(2)
    cor = np.where(a[..., None] > 1e-3, (t - (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0)
    if esfuma:
        e = esfuma if isinstance(esfuma, tuple) else (esfuma,) * 4   # esq, topo, dir, base
        m = np.ones((h, w))
        if e[0]: m *= sm(0, e[0], xx)
        if e[1]: m *= sm(0, e[1], yy)
        if e[2]: m *= sm(0, e[2], 1 - xx)
        if e[3]: m *= sm(0, e[3], 1 - yy)
        a = a * m
    if rasga:                                          # a tinta acaba em borda de papel, sem degrade
        yp, xp = np.mgrid[0:h, 0:w].astype(float)
        n = ruido(h, w, 60, 300) * 9 + ruido(h, w, 10, 40) * 2 + (tile(h, w) - .5) * 5
        a = a * sm(-1.2, 1.2, np.minimum.reduce([xp, w - 1 - xp, h - 1 - yp]) + n - 24)
    a = np.where(a < .03, 0, a)
    rot, n = nd.label(nd.binary_dilation(a > .05, iterations=2))   # pintas soltas do papel antigo
    tam = nd.sum_labels(np.ones_like(a), rot, np.arange(n + 1)); a = np.where(tam[rot] < 260, 0, a)
    Image.fromarray((np.dstack([np.clip(cor, 0, 1), a]) * 255).astype("uint8")).save(IMG / saida, quality=q, method=6)
    guardar_cores(saida.split(".")[0], rgb, a); print(saida, w, h, (IMG / saida).stat().st_size // 1024, "KB")

def pintura(nome, saida, corte, larg, q=84):
    rgb = abrir(nome, corte, larg); h, w, _ = rgb.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    n = ruido(h, w, 120, 420) * 1.9 + ruido(h, w, 14, 50) * .45 + (tile(h, w) - .5) * 2.2
    d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) + n - 7
    a = sm(-1.2, 1.2, d)
    borda = 1 - .16 * np.exp(-np.maximum(d, 0) / 3.2)      # pigmento junta na borda
    Image.fromarray((np.dstack([np.clip(rgb * borda[..., None], 0, 1), a]) * 255).astype("uint8")).save(IMG / saida, quality=q, method=6)
    guardar_cores(saida.split(".")[0], rgb); print(saida, w, h, (IMG / saida).stat().st_size // 1024, "KB")

vinheta("asa", "asa.webp", (0, .12, 1, .995), 1280, branco=.91, apaga=[(.36, .80, .52, 1), (0, 0, .03, .62)], esfuma=(.006, .02, 0, .02))
vinheta("lebre", "lebre.webp", (.06, .04, .985, .86), 1000, branco=.86, esfuma=(.04, .04, .06, .03))
vinheta("fritil", "fritilaria.webp", (.02, .01, .99, .985), 800, branco=.86, esfuma=.03)
vinheta("relva", "relva.webp", (.015, .012, .985, .985), 1000, branco=.88, esfuma=0, rasga=True)
pintura("azulrigi", "rigi.webp", (.012, .02, .985, .975), 1240)
pintura("jardim", "jardim.webp", (.012, .02, .985, .975), 1240)
pintura("motiv", "hammamet.webp", (.085, .06, .935, .925), 1000)
pintura("barco", "barco.webp", (.015, .03, .975, .965), 1240)

# ---------- aguadas ----------
def aguada(saida, w, h, rgb, dens, margem=14, seca=0, seed=1, minimo=0, onda=1):
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h, 0:w].astype(float)
    n = ruido(h, w, 70 * onda, 240 * onda, r) * margem * .26 / onda ** .3 + ruido(h, w, 14 * onda, 50 * onda, r) * .6 + (tile(h, w) - .5) * 1.8
    px = np.minimum(xx, w - 1 - xx); py = np.minimum(yy, h - 1 - yy)
    R = margem * 1.6                                   # cantos que a agua arredonda
    d = np.where((px < R) & (py < R), R - np.hypot(R - px, R - py), np.minimum(px, py)) - margem + n
    a = sm(-1, 1.2, d)
    if seca:                                            # fim de pincelada: pincel seco
        g = tile(h, w); risco = ruido(h, w, 3, 14, r); risco = nd.uniform_filter1d(risco, 90, axis=1); risco /= risco.std()
        a = a * sm(0, .5, (1 - xx / w) / seca + .30 * risco + .5 * (g - .5))
    flor = ruido(h, w, 200, 900, r); fl2 = ruido(h, w, 60, 200, r)
    k = 1 + .15 * flor + .035 * fl2 - .22 * (tile(h, w) - .5)   # poças + granulacao
    k = k + .55 * np.exp(-np.maximum(d, 0) / 2.6) + .16 * np.exp(-np.maximum(d, 0) / 16)
    k = np.maximum(k, minimo) * dens
    T = np.exp(np.log(np.array(rgb) / 255.) * k[..., None])
    al = 1 - T.min(2); c = np.clip((T - (1 - al[..., None])) / np.maximum(al[..., None], 1e-3), 0, 1)
    Image.fromarray((np.dstack([c, al * a]) * 255).astype("uint8")).save(IMG / saida, quality=88, method=6)
    print(saida, (IMG / saida).stat().st_size // 1024, "KB")

CARMIM, MAR, COBALTO = (170, 44, 84), (28, 112, 128), (40, 70, 150)
aguada("aguada-botao.webp", 540, 200, CARMIM, 1.0, 9, seed=3, minimo=.9, onda=2.4)
aguada("aguada-botao-viva.webp", 540, 200, CARMIM, 1.32, 9, seed=3, minimo=.95, onda=2.4)
for i, d in enumerate((.22, .6, 1.25), 1):
    aguada(f"diluicao-{i}.webp", 760, 84, COBALTO, d, 10, seca=.34, seed=20 + i)

js = "// Gerado por ferramentas/preparar_imagens.py. Nao editar a mao.\nwindow.AQUARELA = " + json.dumps({"relevo": relevo, "lado": N, "cores": cores}, separators=(",", ":")) + ";\n"
(SITE / "js" / "tintas.js").write_text(js, encoding="utf8"); print("tintas.js", len(js) // 1024, "KB")
