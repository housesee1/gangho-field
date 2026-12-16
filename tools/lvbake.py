# 움직이는 일러스트(12/16): 구역 지정(tools/lv_specs.py) → 움직임 지도 illust/live/<b_|a_><id>.png (160x480) 굽기 + 확인용 그림(/tmp/lvchk)
# 쓰는 법: python3 tools/lvbake.py [b_maeseolhwa ...]   (b_=기본 그림, a_=각성 그림. 인자가 없으면 전부)
# 지도: 위 절반 R,G=흔들림 방향·세기(128이 0, ±16px), B=물결 위상 / 아래 절반 R=숨결, G=가슴, B=얼굴(꽃잎이 안 덮게). 셰이더는 src/48_live.js
import cv2, numpy as np, math, sys, os, importlib
from PIL import Image
W, H, MW, MH = 640, 960, 160, 240
VMAX, PHMAX, LAM = 16.0, 4*math.pi, 65.0
D = os.path.dirname(os.path.abspath(__file__))+'/../'
SRC = D+'illust/'
OUT = D+'illust/live/'
CHK = '/tmp/lvchk/'
def load(key):
    sub = 'awake/' if key.startswith('a_') else ''
    return np.array(Image.open(SRC+sub+key[2:]+'.webp').convert('RGB'))[:, :, ::-1].copy()
def pmask(pts, blur):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255)
    return cv2.GaussianBlur(m, (0, 0), blur).astype(np.float32)/255
def lmask(pts, width, blur):
    m = np.zeros((H, W), np.uint8); cv2.polylines(m, [np.array(pts, np.int32)], False, 255, width, cv2.LINE_AA)
    return np.clip(cv2.GaussianBlur(m, (0, 0), blur).astype(np.float32)/255*1.5, 0, 1)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def bake(spec):
    still = np.zeros((H, W), np.float32)
    for s in spec.get('still', []):
        if s[0] == 'L': still += lmask(s[1], s[2], s[3] if len(s) > 3 else 10)
        else: still += pmask(s, 11)
    free = 1 - np.clip(still, 0, 1)
    vx = np.zeros((H, W), np.float32); vy = np.zeros_like(vx); ph = np.zeros_like(vx); wsum = np.zeros_like(vx)
    for f in spec.get('flow', []):
        poly, a, b, amp = f[0], f[1], f[2], f[3]
        o = f[4] if len(f) > 4 else {}
        m = pmask(poly, o.get('blur', 16))
        d = np.array([b[0]-a[0], b[1]-a[1]], np.float32); L = float(np.hypot(*d)); d /= L
        proj = (XX-a[0])*d[0] + (YY-a[1])*d[1]
        w = m*(o.get('base', 0) + (1-o.get('base', 0))*np.clip(proj/L, 0, 1)**o.get('pw', 1.2))*free
        n = (-d[1], d[0])
        if n[1] < 0: n = (-n[0], -n[1])
        vx += w*amp*n[0]; vy += w*amp*n[1]
        ph += w*(proj/LAM + o.get('ph', 0)); wsum += w
    ph = np.where(wsum > 1e-4, ph/np.maximum(wsum, 1e-4), 0)
    ph = cv2.GaussianBlur(np.clip(ph, 0, PHMAX), (0, 0), 6)
    br = np.zeros_like(vx); bu = np.zeros_like(vx)
    fc = pmask(spec['still'][0], 14) if spec.get('still') and spec['still'][0][0] != 'L' else np.zeros_like(vx)   # 첫 번째 고정 구역 = 얼굴
    if spec.get('breath'): br = pmask(spec['breath'], 30)*(1-np.clip(still, 0, 1)*.6)*(1-np.clip(fc*1.6, 0, 1))   # 숨결이 턱까지 번지지 않게
    if spec.get('bust'): bu = pmask(spec['bust'], 11)
    ds = lambda m: cv2.resize(m, (MW, MH), interpolation=cv2.INTER_AREA)
    q = lambda m: np.clip(np.round(m), 0, 255).astype(np.uint8)
    top = np.dstack([q(ds(vx)/VMAX*127+128), q(ds(vy)/VMAX*127+128), q(ds(ph)/PHMAX*255)])
    bot = np.dstack([q(ds(br)*255), q(ds(bu)*255), q(ds(fc)*255)])
    return np.vstack([top, bot]), still     # RGB
def disp(mp, u):
    # 셰이더와 같은 계산 (mp: 160x480 RGB)
    up = lambda m: cv2.resize(m.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
    vx = (up(mp[:MH, :, 0])-128)/127*VMAX; vy = (up(mp[:MH, :, 1])-128)/127*VMAX; ph = up(mp[:MH, :, 2])/255*PHMAX
    br = up(mp[MH:, :, 0])/255; bu = up(mp[MH:, :, 1])/255
    T = 2*math.pi; gust = .75+.25*math.sin(T*u-.6)
    w1 = np.sin(T*2*u-ph)+.4*np.sin(T*5*u-2.3*ph+1.1); w2 = np.sin(T*2*u-ph+1.3)
    dx = gust*(vx*w1 - vy*.35*w2); dy = gust*(vy*w1 + vx*.35*w2)
    dy += -1.3*br*math.sin(T*2*u); s = math.sin(T*2*u-.5); dx += -.7*bu*s; dy += -1.0*bu*s
    return dx, dy
def render(img, mp, u):
    dx, dy = disp(mp, u); z = 1.012
    mx = (XX-W*.5)/z+W*.5-dx; my = (YY-H*.42)/z+H*.42-dy
    return cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def check(key, spec):
    img = load(key); mp, still = bake(spec)
    os.makedirs(OUT, exist_ok=True); os.makedirs(CHK, exist_ok=True)
    Image.fromarray(mp).save(OUT+f'{key}.png')
    up = lambda m: cv2.resize(m.astype(np.float32), (W, H))
    mag = np.hypot((up(mp[:MH, :, 0])-128)/127*VMAX, (up(mp[:MH, :, 1])-128)/127*VMAX)
    ov = img.astype(np.float32)*.5
    ov[..., 2] += np.clip(mag/8, 0, 1)*200; ov[..., 1] += up(mp[MH:, :, 0])/255*110; ov[..., 0] += up(mp[MH:, :, 1])/255*200
    ov *= (1-np.clip(still, 0, 1)[..., None]*.75)
    a = render(img, mp, .10); b = render(img, mp, .35)
    sheet = np.hstack([np.clip(ov, 0, 255).astype(np.uint8), a, b])
    cv2.imwrite(CHK+f'{key}.jpg', cv2.resize(sheet, (1440, 720), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 82])
if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import lv_specs as specs
    keys = sys.argv[1:] or list(specs.SPEC)
    for k in keys: check(k, specs.SPEC[k]); print('ok', k)
