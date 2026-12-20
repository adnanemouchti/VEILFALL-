"""Paints the main-menu background and the VEILFALL logo into assets/menu/. Run from the project folder: python tools/make_menu.py (needs Pillow)"""
import math, random, sys
sys.path.insert(0, 'tools')
from PIL import Image, ImageDraw
from make_cutscene import (W, H, BAY, h, canvas, ramp_fill, glow, stars, ridge, castle, vignette, PAL3, INSIGNIA, bitmap)

FLAMES = [(60, 233), (67, 238), (421, 240), (414, 235)]

def moon(im, cx, cy, r):
    px = im.load()
    for y in range(cy-r, cy+r+1):
        for x in range(cx-r, cx+r+1):
            dx, dy = x-cx, y-cy; d = math.hypot(dx, dy)
            if d <= r:
                lit = (-dx*.5-dy*.7)/r
                c = h('#a93e40') if lit > .3 else h('#7e2a36') if lit > -.1 else h('#521a28')
                if abs(lit-.3) < .1 and BAY[y%4][x%4] < 8: c = h('#7e2a36')
                if d > r-1.2: c = h('#c4605a') if lit > 0 else h('#4a1624')
                px[x, y] = c

def arc_band(d, cx, cy, ro, ri, a0, a1, fill, steps=90):
    pts = [(cx+math.cos(math.radians(a0+(a1-a0)*i/steps))*ro, cy+math.sin(math.radians(a0+(a1-a0)*i/steps))*ro) for i in range(steps+1)]
    pts += [(cx+math.cos(math.radians(a1-(a1-a0)*i/steps))*ri, cy+math.sin(math.radians(a1-(a1-a0)*i/steps))*ri) for i in range(steps+1)]
    d.polygon(pts, fill=fill)

def masonry(px, x, y, base, mortar, hi, sh, rnd, course=7, brick=13):
    row = y//course; off = (row % 2)*(brick//2)
    if y % course == 0: return mortar
    if (x+off) % brick == 0: return mortar
    c = base
    if y % course == 1: c = hi
    elif y % course == course-1: c = sh
    if rnd < .06: c = sh
    elif rnd > .95: c = hi
    return c

def background():
    im, d = canvas(); px = im.load(); rng = random.Random(21)
    ramp_fill(im, (0, 0, W, 188), [h(c) for c in ('#06040a', '#0c0813', '#171020', '#27142a', '#3c1d2e', '#55283a', '#6e3440')])
    stars(im, rng, 0, 110, 70, [h('#a89ab8'), h('#7a6e92'), h('#58506e')])
    glow(im, 346, 36, 60, 48, h('#b03a40'), .3)
    moon(im, 346, 36, 13)
    ridge(im, rng, 166, 50, h('#1b0f1e'), h('#33203a'))
    ridge(im, rng, 176, 30, h('#120a15'), h('#26162a'))
    castle(im, d, PAL3, ruin=True, ox=240, oy=188, s=1.0, flat=h('#0a050c'), seed=7)
    for y in range(160, 200):
        for x in range(W):
            if (1-abs(y-184)/20)*.5*16 > BAY[y % 4][x % 4]:
                c = px[x, y]; px[x, y] = tuple(int(c[i]*.6+h('#5a2c3a')[i]*.4) for i in range(3))
    ramp_fill(im, (0, 188, W, 270), [h('#171019'), h('#120a14'), h('#0c060e')])
    for _ in range(900):
        x, y = rng.randrange(W), rng.randrange(190, 270)
        if px[x, y][0] < 40: px[x, y] = h('#241a28') if rng.random() < .6 else h('#0a050c')
    road = h('#1e1521'); rhi = h('#30243a')
    d.polygon([(235, 188), (245, 188), (338, 270), (142, 270)], fill=road)
    for y in range(190, 270, 1):
        t = (y-188)/82; xl = 235-(235-142)*t; xr = 245+(338-245)*t
        if (y*3) % 11 == 0:
            for x in range(int(xl), int(xr)):
                if (x//3+y) % 7: px[x, y] = rhi if (y % 2) else h('#150e18')
        for k in range(1, 5):
            xx = int(xl+(xr-xl)*k/5+math.sin(y*.3+k)*2)
            if (y+k*3) % 9 < 6: px[xx, y] = h('#150e18')
    for _ in range(120):
        x, y = rng.randrange(150, 330), rng.randrange(190, 268)
        if px[x, y] == road: px[x, y] = rhi if rng.random() < .5 else h('#150e18')
    cx, cy, ro, ri = 240, 170, 212, 196
    stone, stone_hi, stone_sh, mortar = h('#2a2036'), h('#3f3350'), h('#171020'), h('#0d0812')
    wall, wall_hi, wall_sh = h('#18111f'), h('#241a2e'), h('#0c0710')
    BREAK = 25
    for y in range(H):
        for x in range(W):
            dist = math.hypot(x-cx, y-cy)
            inwall = (y < cy and dist > ro) or (y >= cy and (x < cx-ro+2 or x > cx+ro-2))
            right_gap = x > cx and y < cy and ri-2 <= dist <= ro+2 and math.degrees(math.atan2(y-cy, x-cx)) < -(90-BREAK)+0 and False
            if inwall:
                px[x, y] = masonry(px, x, y, wall, mortar, wall_hi, wall_sh, rng.random())
    ang_b = math.degrees(math.atan2(60-cy, 419-cx))
    arc_band(d, cx, cy, ro, ri, 180, 270, stone)
    arc_band(d, cx, cy, ro, ri, 270, 360+ang_b+90-90+0, stone) if False else None
    arc_band(d, cx, cy, ro, ri, 270, 360+ang_b, stone)
    for a in range(180, 360, 4):
        if a > 360+ang_b: break
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        d.line((cx+ca*ri, cy+sa*ri, cx+ca*ro, cy+sa*ro), fill=mortar)
    for rr in ((ro+ri)//2,):
        for a10 in range(1800, int((360+ang_b)*10), 4):
            a = a10/10; x = int(cx+math.cos(math.radians(a))*rr); y = int(cy+math.sin(math.radians(a))*rr)
            if 0 <= x < W and 0 <= y < H: px[x, y] = mortar
    for a10 in range(1800, int((360+ang_b)*10), 3):
        a = a10/10; x = int(cx+math.cos(math.radians(a))*(ri+1)); y = int(cy+math.sin(math.radians(a))*(ri+1))
        if 0 <= x < W and 0 <= y < H: px[x, y] = stone_hi
    for y in range(cy, H):
        for x in list(range(cx-ro+2, cx-ri+2)) + (list(range(cx+ri-2, cx+ro-2))):
            c = masonry(px, x, y, stone, mortar, stone_hi, stone_sh, rng.random(), 9, 16)
            if x in (cx-ri+1, cx+ri-3): c = stone_hi
            px[x, y] = c
    kx = int(cx+math.cos(math.radians(360+ang_b))*(ro+ri)/2); ky = int(cy+math.sin(math.radians(360+ang_b))*(ro+ri)/2)
    for k in range(10):
        a = rng.random()*6.28; r = rng.random()*9
        d.rectangle((kx+int(math.cos(a)*r)-1, ky+int(math.sin(a)*r)+14, kx+int(math.cos(a)*r), ky+int(math.sin(a)*r)+15), fill=stone_sh)
    for (bx, topy, hgt, torn) in ((70, 60, 54, False), (408, 78, 36, True)):
        body, bhi, bdk = h('#4a1822'), h('#6a2432'), h('#2a0e15')
        d.rectangle((bx-9, topy-2, bx+9, topy), fill=h('#6b5436'))
        d.rectangle((bx-7, topy+1, bx+7, topy+hgt), fill=body); d.rectangle((bx-7, topy+1, bx-4, topy+hgt), fill=bhi); d.rectangle((bx+4, topy+1, bx+7, topy+hgt), fill=bdk)
        for k, dx in enumerate(range(-7, 8, 3)):
            ext = (4 if k % 2 else 9) + (3 if torn and k > 2 else 0)
            d.rectangle((bx+dx, topy+hgt, bx+dx+1, topy+hgt+ext), fill=body)
        if torn: d.polygon([(bx+7, topy+hgt-14), (bx+7, topy+hgt+2), (bx+2, topy+hgt-6)], fill=h('#06030a'))
        bitmap(im, [r for r in INSIGNIA[:8]], {'x': h('#7a5a3a')}, bx-6, topy+6)
    for bx, by, w2, h2 in ((92, 244, 20, 16), (370, 246, 18, 14)):
        for yy in range(by, by+h2):
            for xx in range(bx, bx+w2):
                if yy-by < 3 and (xx-bx) % 5 == 0 and yy-by == 0: continue
                px[xx, yy] = masonry(px, xx, yy, stone, mortar, stone_hi, stone_sh, rng.random(), 7, 11)
        d.polygon([(bx, by), (bx+6, by-4), (bx+11, by-1), (bx+w2, by-5), (bx+w2, by)], fill=stone_sh)
        d.line((bx, by, bx+6, by-4), fill=stone_hi)
        px[bx+w2//2, by+3] = mortar
    for _ in range(60):
        x, y = rng.choice((rng.randrange(60, 120), rng.randrange(350, 420))), rng.randrange(238, 268)
        d.rectangle((x, y, x+1, y), fill=h('#32283e') if rng.random() < .6 else h('#1a1222'))
    for (x, ytop, hh) in ((60, 233, 7), (67, 238, 4), (421, 240, 7), (414, 235, 3)):
        yb = ytop+hh+1
        d.rectangle((x-3, yb, x+3, yb+1), fill=h('#0a050c'))
        d.rectangle((x-2, yb-1, x+2, yb), fill=h('#8f8468'))
        d.rectangle((x-1, ytop, x+1, yb-1), fill=h('#a89c7e')); d.line((x-1, ytop, x-1, yb-1), fill=h('#cabf9f'))
        px[x, ytop-1] = h('#2a2118')
    vignette(im, .62, .5)
    return im

def letter_polys(ch, w, Hh):
    T = 10; s = 4
    if ch == 'I':
        return [[(0, 0, 16, s), (3, 0, 13, Hh), (0, Hh-s, 16, Hh)]], []
    if ch == 'L':
        return [[(0, 0, 16, s), (3, 0, 13, Hh), (0, Hh-s, 16, Hh), (3, Hh-s, w, Hh), (w-s, Hh-11, w, Hh)]], []
    if ch == 'E':
        return [[(0, 0, 16, s), (3, 0, 13, Hh), (0, Hh-s, 16, Hh), (3, 0, w, s), (w-s, 0, w, 10), (3, Hh-s, w, Hh), (w-s, Hh-10, w, Hh), (13, Hh//2-3, w-7, Hh//2+1), (w-11, Hh//2-6, w-8, Hh//2+4)]], []
    if ch == 'F':
        return [[(0, 0, 16, s), (3, 0, 13, Hh), (0, Hh-s, 16, Hh), (3, 0, w, s), (w-s, 0, w, 10), (13, Hh//2-3, w-7, Hh//2+1), (w-11, Hh//2-6, w-8, Hh//2+4)]], []
    if ch == 'V':
        ax = w/2
        return [[(0, 0, 16, s), (w-16, 0, w, s)]], [[(3, 0), (15, 0), (ax+3, Hh), (ax-6, Hh)], [(w-11, 0), (w-6, 0), (ax+2, Hh), (ax-1, Hh)]]
    if ch == 'A':
        ax = w/2
        return [[(0, Hh-s, 15, Hh), (w-17, Hh-s, w, Hh), (ax-4, 0, ax+4, s), (11, Hh*2//3-1, w-12, Hh*2//3+3)]], [[(ax-3, 0), (ax+3, 0), (7, Hh), (2, Hh)], [(ax-2, 0), (ax+4, 0), (w-2, Hh), (w-14, Hh)]]
def logo():
    S = 4; Hh = 42; K = .84
    spec = [('V', 38), ('E', 30), ('I', 16), ('L', 30), (None, 14), ('F', 30), ('A', 40), ('L', 30), ('L', 30)]
    total = sum(w for _, w in spec)+8*7
    CW, CH = int((total+24)*K)+2, int((Hh+40)*K)+2
    mask = Image.new('L', (CW*S, CH*S), 0); SK = S*K; md = ImageDraw.Draw(mask)
    x = 12; ox = 12; oy = 20; xs = []; crack_x = None
    for ch, w in spec:
        if ch is None:
            crack_x = x-3+w/2; x += w; continue
        rects, polys = letter_polys(ch, w, Hh)
        for r in rects:
            for (a, b, c, e) in r if isinstance(r[0], tuple) else [r]:
                md.rectangle(((x+a)*SK, (oy+b)*SK, (x+c)*SK-1, (oy+e)*SK-1), fill=255)
        for p in polys:
            md.polygon([((x+px_)*SK, (oy+py)*SK) for px_, py in p], fill=255)
        xs.append((ch, x, w)); x += w+7
    m = mask.resize((CW, CH), Image.BOX).point(lambda v: 255 if v >= 128 else 0)
    mp = m.load()
    out = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); op = out.load(); rng = random.Random(4)
    inside = lambda xx, yy: 0 <= xx < CW and 0 <= yy < CH and mp[xx, yy] > 0
    body, hi, sh, deep, edge = h('#d3c8ac'), h('#f1e8d0'), h('#8d8268'), h('#5c5240'), h('#0b0a12')
    fall_from = int([x0 for ch, x0, w in xs][4]*K)
    for yy in range(CH):
        for xx in range(CW):
            if not inside(xx, yy): continue
            c = body
            if not inside(xx, yy-1) or not inside(xx-1, yy): c = hi
            elif not inside(xx, yy+1) or not inside(xx+1, yy): c = sh
            elif not inside(xx+1, yy+1) or not inside(xx-1, yy+1): c = sh
            elif rng.random() < .07: c = h('#bdb292')
            elif rng.random() < .03: c = sh
            if xx >= fall_from and yy > int((oy+Hh-8)*K) and rng.random() < .18 and not inside(xx, yy+1): c = None
            op[xx, yy] = (c+(255,)) if c else (0, 0, 0, 0)
    for yy in range(CH):
        for xx in range(CW):
            if op[xx, yy][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1)):
                    nx, ny = xx+dx, yy+dy
                    if 0 <= nx < CW and 0 <= ny < CH and op[nx, ny][3] and op[nx, ny][:3] != edge:
                        op[xx, yy] = edge+(255,); break
    for k in range(9):
        cxp = rng.randrange(fall_from+4, int(total*K)); cyp = rng.randrange(int((oy+6)*K), int((oy+Hh-6)*K))
        for j in range(rng.randrange(3, 7)):
            if inside(cxp, cyp+j) and op[cxp, cyp+j][3] and op[cxp, cyp+j][:3] != edge: op[cxp, cyp+j] = deep+(255,)
            cxp += rng.choice((-1, 0, 1))
    cx = int(crack_x*K)
    px_c = cx
    for yy in range(4, CH-3):
        px_c += rng.choice((-1, 0, 0, 0, 1)) if yy % 3 == 0 else 0
        px_c = max(cx-2, min(cx+2, px_c))
        for xx, col in ((px_c-1, h('#3a1018')), (px_c+1, h('#3a1018')), (px_c, h('#a52c35'))):
            if 0 <= xx < CW: op[xx, yy] = col+(255,)
        if yy % 4 == 0: op[px_c, yy] = h('#d4464e')+(255,)
    for (xx, yy) in ((cx, 3), (cx-1, 2), (cx+1, 2), (cx, 1)):
        op[xx, yy] = h('#d4464e')+(255,)
    return out, (CW, CH), int(oy*K), int(Hh*K)

if __name__ == '__main__':
    import os
    os.makedirs('assets/menu', exist_ok=True)
    background().save('assets/menu/menu_bg.png')
    lg, size, oy, Hh = logo(); lg.save('assets/menu/logo.png'); print('ok', size, oy, Hh)
