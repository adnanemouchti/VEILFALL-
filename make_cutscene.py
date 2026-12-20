"""Paints the five static prologue illustrations (480x270) into assets/cutscene/.
Run from the project folder: python tools/make_cutscene.py   (needs Pillow)"""
import math, random
from PIL import Image, ImageDraw

W, H = 480, 270
BAY = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def h(x): return tuple(int(x[i:i+2], 16) for i in (1, 3, 5))

def canvas(): 
    im = Image.new('RGB', (W, H), h('#000000')); return im, ImageDraw.Draw(im)

def ramp_fill(im, box, ramp):
    x0, y0, x1, y1 = box; px = im.load(); n = len(ramp)-1
    for y in range(y0, y1):
        t = (y-y0)/max(1, y1-y0-1)*n; i = min(int(t), n-1); f = t-i
        for x in range(x0, x1): px[x, y] = ramp[i+1] if f*16 > BAY[y%4][x%4] else ramp[i]

def dither_rect(im, box, col, density):
    x0, y0, x1, y1 = box; px = im.load()
    for y in range(max(0, y0), min(H, y1)):
        for x in range(max(0, x0), min(W, x1)):
            if density*16 > BAY[y%4][x%4]: px[x, y] = col

def glow(im, cx, cy, rx, ry, col, strength, steps=5):
    px = im.load()
    for y in range(max(0, cy-ry), min(H, cy+ry+1)):
        for x in range(max(0, cx-rx), min(W, cx+rx+1)):
            d = math.hypot((x-cx)/rx, (y-cy)/ry)
            if d < 1:
                v = (1-d)**1.6*strength
                if v*16 > BAY[y%4][x%4]:
                    base = px[x, y]; k = min(1, v*1.1)
                    px[x, y] = tuple(int(base[i]*(1-k*.55)+col[i]*k*.55) for i in range(3))

def stars(im, rng, y0, y1, n, cols):
    px = im.load()
    for _ in range(n):
        x, y = rng.randrange(W), rng.randrange(y0, y1); px[x, y] = rng.choice(cols)
        if rng.random() < .08:
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)): px[min(W-1,max(0,x+dx)), min(H-1,max(0,y+dy))] = cols[0]

def ridge(im, rng, base, amp, col, hi, seed_off=0, snow=None, x0=0, x1=W):
    px = im.load(); ph = [rng.random()*6.3 for _ in range(4)]; tops = []
    for x in range(x0, x1):
        v = base - amp*(.5+.28*math.sin(x/37+ph[0])+.2*math.sin(x/17+ph[1])+.12*math.sin(x/7+ph[2])) + rng.randrange(-1, 2)
        tops.append(int(v))
    for i, t in enumerate(tops):
        x = x0+i
        for y in range(t, H): px[x, y] = col
        px[x, t] = hi
        if i and tops[i-1] > t:
            for k in range(1, 5):
                if t+k < H and (x+k) % 3 == 0: px[x, t+k] = hi
        if snow and t < snow:
            for k in range(0, snow-t): 
                if k < 4: px[x, t+k] = (230, 232, 245) if k < 2 else snow_col(col)
    return tops
def snow_col(c): return tuple(min(255, int(v*1.9)) for v in c)

def pine(d, x, y, hgt, col, hi):
    for i in range(hgt//3):
        w = 2+i*2; yy = y-hgt+i*3
        d.polygon([(x, yy), (x-w, yy+5), (x+w, yy+5)], fill=col)
    d.rectangle((x-1, y-3, x+1, y), fill=col)

def bitmap(im, rows, cols, x, y):
    px = im.load()
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in cols and 0 <= x+i < W and 0 <= y+j < H: px[x+i, y+j] = cols[ch]

INSIGNIA = ["..x...x...x..", ".xxx.xxx.xxx.", ".xxxxxxxxxxx.", "..x.......x..", "..xxxxxxxxx..", ".xx...x...xx.", ".xx...x...xx.", ".xxx..x..xxx.", "..xxx.x.xxx..", "...xxxxxxx...", "....xxxxx....", ".....xxx.....", "......x......"]

PAL1 = dict(body=h('#2f3654'), hi=h('#46507a'), sh=h('#1b1f35'), dk=h('#0f1224'), roof=h('#1f2340'), roofhi=h('#39426b'),
            win=h('#ffd682'), win2=h('#e8a04a'), frame=h('#0d0f1c'), banner=h('#8f1f2c'), bannerhi=h('#c23a42'), gold=h('#e0b866'))
PAL3 = dict(body=h('#4a3040'), hi=h('#7a4452'), sh=h('#2a1a28'), dk=h('#0b0710'), roof=h('#1a1220'), roofhi=h('#3a2432'),
            win=h('#a52c35'), win2=h('#6e1a28'), frame=h('#07050a'), banner=h('#4a1822'), bannerhi=h('#6e2430'), gold=h('#7a5a3a'))

def castle(im, d, pal, ruin=False, ox=272, oy=152, s=1.0, flat=None, seed=7):
    rng = random.Random(seed); rr = random.Random(seed+99)
    X = lambda x: int(round(ox+(x-272)*s)); Y = lambda y: int(round(oy+(y-152)*s))
    col = lambda c: flat if flat else c
    def R(x0, y0, x1, y1, c): d.rectangle((X(x0), Y(y0), max(X(x0), X(x1)-1), max(Y(y0), Y(y1)-1)), fill=col(c))
    def P(x, y, c): d.point((X(x), Y(y)), fill=col(c))
    GY = 152
    towers = [(140,166,100,'cone',72),(176,198,112,'flat',0),(224,246,64,'cone',38),(232,312,80,'keep',0),(300,320,64,'cone',40),(258,286,52,'spire',6),
              (326,350,98,'cone',70),(370,394,112,'flat',0),(400,426,124,'cone',100)]
    R(130, 130, 436, GY, pal['body'])
    for x in range(130, 436):
        top = 130
        if ruin and 196 < x < 224: top = 150 - (x*7 % 9)
        if ruin and 330 < x < 372: top = 140 + (x*5 % 11) + (6 if 350 < x < 362 else 0)
        if ruin and 396 < x < 404: top = 148
        if (x//6) % 2 == 0 and not ruin: R(x, 126, x+3, 130, pal['body'])
        if ruin and (x//6) % 2 == 0 and not (196 < x < 224 or 330 < x < 372 or 396 < x < 404) and (x*3 % 5): R(x, 126+(x % 3), x+3, 130, pal['body'])
        if x % 22 < 3: R(x, top, x+1, GY, pal['hi'])
        elif x % 22 > 18: R(x, top, x+1, GY, pal['sh'])
    if ruin:
        for gap in ((197, 224, 152), (331, 372, 152)):
            R(gap[0], 132, gap[1], gap[2], h('#9a3030'))
            for x in range(gap[0], gap[1]):
                top = 132 + ((x*7) % 9) + (8 if gap[0] > 300 else 3)
                R(x, 132, x+1, top, h('#9a3030'))
    for (x0, x1, top, kind, apex) in towers:
        yt = top
        if ruin: yt = top + {'cone': 22, 'flat': 14, 'keep': 22, 'spire': 54}[kind]
        for x in range(x0, x1):
            t = yt
            if ruin: t += (rr.randrange(0, 7) if (x+x0) % 3 else rr.randrange(5, 12)) + (abs(x-(x0+x1)//2)//3)
            c = pal['hi'] if x < x0+3 else pal['sh'] if x > x1-4 else pal['body']
            if kind == 'keep': c = pal['hi'] if x < x0+4 else pal['sh'] if x > x1-5 else pal['body']
            R(x, t, x+1, GY, c)
            if not ruin and kind in ('flat', 'keep') and (x-x0) % 5 < 3: R(x, t-4, x+1, t, c)
        for yy in range(yt+6, GY, 5):
            for x in range(x0+1, x1-1):
                if (x*3+yy) % 7 == 0: P(x, yy, pal['sh'])
        if not ruin and kind == 'cone':
            d.polygon([(X(x0-3), Y(top)), (X((x0+x1)//2), Y(apex)), (X(x1+3), Y(top))], fill=col(pal['roof']))
            d.line((X(x0-3), Y(top), X((x0+x1)//2), Y(apex)), fill=col(pal['roofhi']))
            R(x0-3, top, x1+3, top+2, pal['sh'])
        if not ruin and kind == 'spire':
            d.polygon([(X(x0-2), Y(top)), (X((x0+x1)//2), Y(apex)), (X(x1+2), Y(top))], fill=col(pal['roof']))
            d.line((X(x0-2), Y(top)), (X((x0+x1)//2), Y(apex)), fill=col(pal['roofhi'])) if False else d.line((X(x0-2), Y(top), X((x0+x1)//2), Y(apex)), fill=col(pal['roofhi']))
            R(x0-2, top, x1+2, top+2, pal['sh'])
            R((x0+x1)//2, apex-8, (x0+x1)//2+1, apex, pal['dk'])
    if not flat:
        for (x0, x1, top, kind, apex) in towers:
            yt = top + ({'cone': 22, 'flat': 14, 'keep': 22, 'spire': 54}[kind] if ruin else 0)
            cols = range(x0+4, x1-4, 6) if kind != 'keep' else range(x0+8, x1-8, 10)
            for cx in cols:
                for wy in range(yt+(14 if ruin else 10), GY-8, 13):
                    if ruin and rng.random() < .35: continue
                    lit = (not ruin) or rng.random() < .1
                    c = pal['win'] if lit else pal['frame']
                    R(cx, wy+2, cx+3, wy+7, pal['frame']); R(cx+1, wy+1, cx+2, wy+2, pal['frame'])
                    R(cx+1, wy+3, cx+2, wy+7, c) if lit or not ruin else None
                    if lit: P(cx+1, wy+3, pal['gold']) if not ruin else None
        kx = 272
        if not ruin:
            R(kx-7, 100, kx+7, 114, pal['frame']); R(kx-6, 101, kx+6, 113, pal['win2'])
            d.ellipse((X(kx-6), Y(101), X(kx+6), Y(113)), fill=col(pal['win']))
            R(kx-1, 101, kx, 113, pal['frame']); R(kx-6, 106, kx+6, 107, pal['frame'])
            for gx in (-6, 6): R(kx+gx-1, 118, kx+gx+1, 130, pal['frame']); R(kx+gx, 119, kx+gx+1, 130, pal['win'])
        else:
            R(kx-7, 112, kx+7, 124, pal['frame']); R(kx-4, 117, kx-2, 123, pal['win'])
        gx0, gx1 = 258, 286
        R(gx0, GY-20, gx1, GY, pal['frame'])
        d.pieslice((X(gx0), Y(GY-30), X(gx1), Y(GY-10)), 180, 360, fill=col(pal['frame']))
        if not ruin:
            R(gx0+3, GY-18, gx1-3, GY, pal['win2']); d.pieslice((X(gx0+3), Y(GY-28), X(gx1-3), Y(GY-10)), 180, 360, fill=col(pal['win2']))
            for gx in range(gx0+5, gx1-3, 4): R(gx, GY-26, gx+1, GY, pal['frame'])
            for gy in range(GY-22, GY, 5): R(gx0+3, gy, gx1-3, gy+1, pal['frame'])
        else:
            R(gx0+4, GY-8, gx1-4, GY, pal['dk']); R(gx0+9, GY-2, gx0+11, GY, pal['win'])
    for bx in (254, 292):
        if not flat:
            if not ruin:
                R(bx, 86, bx+11, 108, pal['banner']); R(bx, 86, bx+2, 108, pal['bannerhi']); R(bx+9, 86, bx+11, 108, pal['dk'])
                for k in range(0, 11, 3): R(bx+k, 108, bx+k+2, 111, pal['banner'])
                if s >= .9: bitmap(im, INSIGNIA, {'x': pal['gold']}, X(bx-1), Y(90))
            elif bx == 254:
                R(bx, 124, bx+10, 132, pal['banner']); R(bx, 132, bx+3, 142, pal['banner']); R(bx+6, 132, bx+8, 138, pal['banner']); R(bx+2, 142, bx+3, 146, pal['banner'])
                if s >= .9: bitmap(im, INSIGNIA[:6], {'x': pal['gold']}, X(bx), Y(125))
    if not ruin and not flat:
        for (x0, x1, top, kind, apex) in towers:
            if kind in ('cone', 'spire'):
                cx = (x0+x1)//2; R(cx, apex-5 if kind == 'cone' else apex-14, cx+8, (apex-2 if kind == 'cone' else apex-9), pal['banner'])
    return GY

def hill(im, d, c, hi, sh, ruin=False):
    px = im.load(); rng = random.Random(3)
    pts = [(60, 214), (96, 176), (126, 156), (140, 152), (420, 152), (440, 158), (470, 190), (480, 214)]
    d.polygon(pts + [(480, 270), (60, 270)], fill=c)
    for y in range(152, 214):
        for x in range(100, 480):
            if px[x, y] == c:
                if (x*3 + y*5) % 11 == 0: px[x, y] = sh
                if (x + y*2) % 17 == 0 and rng.random() < .6: px[x, y] = hi

def town(im, d, pal, ruin=False, lit=True, seed=11, y0=162):
    rng = random.Random(seed); rr = random.Random(seed*3)
    out = []
    for layer, (base, wmin, wmax, hmin, hmax, shade) in enumerate(((y0+6, 10, 16, 8, 12, '#151a2e'), (y0+20, 14, 22, 12, 18, '#10142a'), (y0+36, 18, 28, 16, 24, '#0c0f20'))):
        x = rng.randrange(-4, 14)
        while x < W:
            w = rng.randrange(wmin, wmax); hh = rng.randrange(hmin, hmax); gap = rng.randrange(2, 9)
            if layer < 2 and 214 < x < 262: x += w+gap; continue
            if layer == 2 and 190 < x < 290: x += w+gap; continue
            out.append((layer, x, base, w, hh, rng.random(), rng.randrange(3), shade)); x += w+gap
    for (layer, x, base, w, hh, rv, k, shade) in out:
        body = h({'#151a2e':'#2a1620','#10142a':'#20111a','#0c0f20':'#170a12'}[shade]) if ruin else h(shade); y = base-hh
        d.rectangle((x, y, x+w, base), fill=body)
        d.line((x, y, x, base), fill=tuple(min(255, v+14) for v in body))
        roofc = tuple(min(255, v+6) for v in body); roofh = tuple(min(255, v+26) for v in body)
        if ruin and rr.random() < .55:
            d.polygon([(x-1, y), (x+w//2-3, y-w//3), (x+w//3, y-2), (x+w//2+2, y-w//3+3), (x+w+1, y)], fill=roofc)
            d.line((x-1, y, x+w//2-3, y-w//3), fill=roofh)
            for i in range(3): d.point((x+rr.randrange(w), base+1), fill=h('#2a2030'))
        else:
            d.polygon([(x-2, y), (x+w//2, y-w//2-1), (x+w+2, y)], fill=roofc); d.line((x-2, y, x+w//2, y-w//2-1), fill=roofh)
            if rv < .4: d.rectangle((x+w-4, y-w//2+1, x+w-2, y-w//3), fill=body)
        for wx in range(x+3, x+w-2, 5):
            for wy in range(y+3, base-3, 6):
                if ruin: 
                    on = rr.random() < .04; d.rectangle((wx, wy, wx+1, wy+2), fill=h('#a52c35') if on else h('#06050a'))
                elif lit and rng.random() < .62:
                    d.rectangle((wx, wy, wx+1, wy+2), fill=h('#ffd682') if rng.random() < .6 else h('#e8a04a'))
                else: d.rectangle((wx, wy, wx+1, wy+2), fill=h('#06070e'))
    return out

def road(im, d, ruin=False):
    px = im.load()
    c = h('#2a2a3a') if not ruin else h('#241a24'); hi = h('#3c3c50') if not ruin else h('#352632')
    d.polygon([(252, 152), (262, 152), (300, 200), (330, 270), (160, 270), (222, 205)], fill=c)
    for y in range(152, 270):
        t = (y-152)/118
        xl = 252-(252-170)*t*t*1.0 - (0)
        for x in range(150, 340):
            if px[x, y] == c and (x*7 + y*3) % 9 == 0: px[x, y] = hi

def banner_pole(d, x, y, hgt, pal, torn=False):
    d.line((x, y, x, y+hgt), fill=h('#0d0f1c'))
    if not torn: d.polygon([(x+1, y), (x+9, y+2), (x+1, y+10), (x+3, y+5)], fill=pal['banner'])
    else: d.polygon([(x+1, y+1), (x+6, y+4), (x+2, y+8)], fill=pal['banner'])

def foreground_trees(im, d, ruin):
    rng = random.Random(5)
    for x in (6, 24, 44, 458, 440, 470, 418):
        pine(d, x, 268, rng.randrange(60, 96), h('#07080f') if not ruin else h('#080509'), h('#0f1220'))

def scene1():
    im, d = canvas(); rng = random.Random(1)
    ramp_fill(im, (0, 0, W, 160), [h(c) for c in ('#0b0e1f', '#141a35', '#232a52', '#3b3a66', '#6a4a6c', '#a85f62', '#d98f58')])
    stars(im, rng, 0, 100, 90, [h('#e8e4f0'), h('#aab0d0'), h('#7a82a8')])
    ridge(im, rng, 150, 62, h('#2a2c4c'), h('#4c4f78'), snow=108)
    ridge(im, rng, 166, 46, h('#1c1e3a'), h('#34385e'))
    glow(im, 240, 150, 220, 60, h('#ffb060'), .5)
    hill(im, d, h('#171a30'), h('#2d3254'), h('#0f1224'))
    town(im, d, PAL1, ruin=False, lit=True)
    road(im, d)
    for x, y in ((236, 160), (240, 175), (250, 190), (270, 205), (230, 190), (300, 230), (226, 215)): d.rectangle((x, y, x+1, y+1), fill=h('#ffd682'))
    castle(im, d, PAL1, ruin=False)
    glow(im, 272, 120, 120, 70, h('#ffb860'), .35)
    for x, y in ((140, 205), (190, 213), (330, 215), (344, 205), (206, 232), (320, 244), (150, 224)): banner_pole(d, x, y-14, 20, PAL1)
    foreground_trees(im, d, False)
    return im

def scene3():
    im, d = canvas(); rng = random.Random(2)
    ramp_fill(im, (0, 0, W, 160), [h(c) for c in ('#12060c', '#1b0810', '#33101a', '#561a24', '#82262e', '#b4443a', '#d4673e')])
    stars(im, rng, 0, 70, 40, [h('#7a3a44'), h('#5a2a34')])
    ridge(im, rng, 152, 62, h('#2a1520'), h('#4a2432'))
    ridge(im, rng, 168, 46, h('#1b0d16'), h('#331622'))
    glow(im, 272, 125, 170, 100, h('#e04a3a'), .75)
    hill(im, d, h('#150a12'), h('#2c1522'), h('#0c0509'), ruin=True)
    town(im, d, PAL3, ruin=True, lit=False, y0=162)
    for _ in range(140):
        x, y = rng.randrange(W), rng.randrange(60, 230); im.putpixel((x, y), h('#d4673e') if rng.random() < .5 else h('#8a2a30'))
    road(im, d, ruin=True)
    castle(im, d, PAL3, ruin=True)
    return im


def vignette(im, strength=.55, start=.55):
    px = im.load(); cx, cy = W/2, H/2
    for y in range(H):
        for x in range(W):
            d = math.hypot((x-cx)/cx, (y-cy)/cy)
            if d > start:
                v = min(1, (d-start)/(1.25-start))*strength
                if v*16 > BAY[y%4][x%4]:
                    c = px[x, y]; px[x, y] = (int(c[0]*.55), int(c[1]*.55), int(c[2]*.6))

def glyph_set(rng):
    out = []
    for _ in range(10):
        g = [[1 if rng.random() < .5 else 0 for _ in range(3)] for _ in range(5)]
        g[rng.randrange(5)] = [1, 1, 1] if rng.random() < .5 else g[0]
        out.append(g)
    return out

def pillar(im, d, rng, glyphs, cx, w, top, bot, body, hi, sh, glow_c, near_light):
    px = im.load(); x0 = cx-w//2; x1 = cx+w//2
    for y in range(top, bot):
        for x in range(max(0, x0), min(W, x1)):
            t = (x-x0)/max(1, w-1)
            c = body
            if t < .22: c = hi if (t < .1 or BAY[y%4][x%4] < 8) else body
            elif t > .72: c = sh if (t > .85 or BAY[y%4][x%4] < 8) else body
            if (x-x0) % 6 == 5: c = sh
            px[x, y] = c
    d.rectangle((x0-3, bot-8, x1+3, bot), fill=sh); d.rectangle((x0-3, bot-8, x1+3, bot-7), fill=hi)
    for by in range(top+30, bot-20, 46):
        d.rectangle((x0-2, by, x1+2, by+4), fill=body); d.line((x0-2, by, x1+2, by), fill=hi); d.line((x0-2, by+4, x1+2, by+4), fill=sh)
    gx = x0+max(2, w//2-5)
    if w >= 16:
        for gy in range(top+14, bot-24, 8):
            if (gy-top-14) % 46 < 8 and gy > top+30: continue
            g = rng.choice(glyphs); lit = rng.random() < near_light
            for j in range(5):
                for i in range(3):
                    if g[j][i] and 0 <= gx+i*2 < W:
                        px[gx+i*2, gy+j] = glow_c if lit else sh
                        if lit and w >= 30: px[gx+i*2+1, gy+j] = glow_c

def scene2():
    im, d = canvas(); rng = random.Random(4); px = im.load()
    ramp_fill(im, (0, 0, W, 270), [h(c) for c in ('#07050c', '#0e0a15', '#180f1d', '#1f1424')])
    glow(im, 240, 112, 190, 130, h('#a02a3a'), .7)
    glyphs = glyph_set(random.Random(8))
    far = ((176, 18, 20, 178), (304, 18, 20, 178), (136, 24, 6, 190), (344, 24, 6, 190))
    for (cx, w, top, bot) in far[:2]: pillar(im, d, rng, glyphs, cx, w, top, bot, h('#1c1522'), h('#2e2436'), h('#0f0a14'), h('#7a2a34'), .5)
    for x in range(160, 322, 2):
        if 190 < x < 290: continue
        px[x, 42] = h('#6a2a34'); 
    for gx in range(150, 330, 5):
        if 188 < gx < 292: continue
        g = rng.choice(glyphs)
        for j in range(5):
            for i in range(3):
                if g[j][i]: px[gx+i, 36+j] = h('#7a2a34') if rng.random() < .8 else h('#c04048')
    for (cx, w, top, bot) in far[2:]: pillar(im, d, rng, glyphs, cx, w, top, bot, h('#231a2b'), h('#382c42'), h('#120c18'), h('#8a3038'), .45)
    pillar(im, d, rng, glyphs, 78, 34, 0, 200, h('#2c2034'), h('#463850'), h('#120c18'), h('#a03a42'), .5)
    pillar(im, d, rng, glyphs, 402, 34, 0, 200, h('#2c2034'), h('#463850'), h('#120c18'), h('#a03a42'), .5)
    pillar(im, d, rng, glyphs, 22, 46, 0, 214, h('#33263c'), h('#52425c'), h('#0e0912'), h('#b04448'), .6)
    pillar(im, d, rng, glyphs, 458, 46, 0, 214, h('#33263c'), h('#52425c'), h('#0e0912'), h('#b04448'), .6)
    ramp_fill(im, (0, 178, W, 270), [h('#150d18'), h('#1c1220'), h('#241824')])
    for ox in range(-400, 900, 36):
        d.line((240+(ox-240)*.28, 178, ox, 270), fill=h('#2a1c2a'))
    for yy in (184, 192, 203, 218, 240):
        for x in range(0, W): 
            if x % 3: px[x, yy] = h('#2a1c2a')
    for (x0, x1, y0, y1, c, hc) in ((158, 322, 180, 190, '#32253a', '#54445e'), (178, 302, 169, 180, '#3a2c44', '#5e4c68'), (208, 272, 150, 169, '#443650', '#6a587a')):
        d.rectangle((x0, y0, x1, y1), fill=h(c)); d.line((x0, y0, x1, y0), fill=h(hc))
        d.rectangle((x0, y1-2, x1, y1), fill=h('#150d1a'))
        for x in range(x0+2, x1, 7): px[x, y0+3] = h('#7a2a34')
    glow(im, 240, 172, 120, 18, h('#d03c3c'), .7)
    cx, cy, ro, ri = 240, 108, 33, 22; ph = rng.random()
    for y in range(cy-ro-1, cy+ro+2):
        for x in range(cx-ro-1, cx+ro+2):
            dx, dy = x-cx, y-cy; r = math.hypot(dx, dy)
            if ri-1 <= r <= ro:
                a = math.atan2(dy, dx)
                if abs(a+math.pi/2) < .34 + .05*math.sin(x*1.7): continue
                lit = (-dx-dy)/(r+1e-6)
                c = h('#4a3c58')
                if lit > .35: c = h('#6e5e7c') if BAY[y%4][x%4] < 10 or lit > .7 else h('#5a4a68')
                elif lit < -.35: c = h('#2a2036') if lit < -.6 or BAY[y%4][x%4] < 10 else h('#3a2e46')
                if r < ri+2.2: c = h('#7e2a38') if BAY[y%4][x%4] < 9 else h('#a8404a')
                if r > ro-1.2: c = h('#1a1220')
                px[x, y] = c
    for k in range(24):
        a = k*math.pi/12+.13
        if abs(a-1.5*math.pi) < .55 or abs(a+.5*math.pi) < .55: continue
        for rr in (27, 28):
            x, y = int(cx+math.cos(a)*rr), int(cy+math.sin(a)*rr)
            px[x, y] = h('#16101c') if k % 3 else h('#b04a52')
    for side in (-1, 1):
        bx = cx+side*13; by = cy-ro+4
        d.polygon([(bx-side*5, by+8), (bx+side*3, by-4), (bx+side*6, by+4), (bx+side*2, by+10)], fill=h('#4a3c58'))
        d.line((bx-side*5, by+8, bx+side*3, by-4), fill=h('#6e5e7c'))
        d.line((bx+side*6, by+4, bx+side*2, by+10), fill=h('#2a2036'))
    d.rectangle((cx-5, cy+ro-2, cx+5, 150), fill=h('#2a2036'))
    d.polygon([(cx-14, 144), (cx+14, 144), (cx+8, cy+ro-4), (cx-8, cy+ro-4)], fill=h('#3a2e46'))
    d.line((cx-14, 144, cx+14, 144), fill=h('#6a587a'))
    glow(im, cx, cy, 44, 44, h('#e04a40'), .8)
    fx = cx; pts = []
    for y in range(cy-30, cy+31):
        fx += rng.choice((-1, 0, 0, 1)) if y % 3 == 0 else 0
        fx = max(cx-3, min(cx+3, fx)); pts.append((fx, y))
    for (fx, y) in pts:
        wdt = 2 if abs(y-cy) < 22 else 1
        for k in range(-wdt, wdt+1): px[fx+k, y] = h('#b8323a')
        px[fx, y] = h('#ff8a70') if abs(y-cy) < 24 else h('#e04a40')
        if abs(y-cy) < 14: px[fx, y] = h('#ffd0a8')
    for (fx2, fy2) in ((200, 86), (281, 80), (266, 128), (214, 122), (252, 62)):
        d.rectangle((fx2, fy2, fx2+2, fy2+2), fill=h('#4a3c58')); px[fx2, fy2] = h('#8a7a98')
    for _ in range(90):
        x, y = rng.randrange(40, 440), rng.randrange(20, 190)
        if px[x, y][0] < 80: px[x, y] = h('#6a3a46') if rng.random() < .6 else h('#a04a50')
    vignette(im)
    return im

def wanderer_back(cx, foot):
    L = Image.new('RGBA', (80, 80), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    C = dict(body=h('#3a3550'), sh=h('#2b2740'), hood=h('#524a6b'), hh=h('#766c94'), scarf=h('#a8432f'), scarfh=h('#d4664a'), belt=h('#8a6a3b'), buckle=h('#e0b866'), leg=h('#241f2e'), steel=h('#b9c4d6'), steelhi=h('#eef3ff'), steelsh=h('#7c8aa6'), grip=h('#6b4a2f'), gold=h('#e0b866'))
    X = 40; Y0 = 76
    def R(x0, y0, x1, y1, c): d.rectangle((X+x0, Y0+y0, X+x1, Y0+y1), fill=c)
    def Pt(x, y, c): d.point((X+x, Y0+y), fill=c)
    R(-5, -8, -2, 0, C['leg']); R(2, -8, 5, 0, C['leg']); R(-6, -2, -2, 0, h('#0f0c16')); R(2, -2, 6, 0, h('#0f0c16'))
    d.polygon([(X-11, Y0-8), (X+11, Y0-8), (X+14, Y0-30), (X-14, Y0-30)], fill=C['body'])
    d.polygon([(X-15, Y0-8), (X-11, Y0-8), (X-14, Y0-30), (X-17, Y0-30)], fill=C['sh'])
    d.polygon([(X-14, Y0-30), (X+14, Y0-30), (X+11, Y0-40), (X-11, Y0-40)], fill=C['body'])
    for fxo, f0 in ((-5, -34), (1, -36), (6, -32)):
        d.line((X+fxo, Y0+f0, X+fxo+(1 if fxo > 0 else -1), Y0-9), fill=C['sh'])
    d.line((X, Y0-38, X, Y0-10), fill=C['sh'])
    for k, x in enumerate(range(-15, 15, 3)):
        yy = -8+(3 if k % 2 == 0 else 0)+(1 if k % 3 == 0 else 0)
        d.polygon([(X+x, Y0-8), (X+x+3, Y0-8), (X+x+1, Y0+yy-6+4)], fill=C['body'] if x > -12 else C['sh'])
    for x in range(-12, 13):
        if x % 5 in (0, 1): Pt(x, -22, C['belt'])
    R(-12, -22, -10, -22, C['belt']); R(10, -22, 12, -22, C['belt'])
    d.polygon([(X-9, Y0-40), (X+9, Y0-40), (X+12, Y0-36), (X-12, Y0-36)], fill=C['scarf'])
    d.line((X-9, Y0-40, X+9, Y0-40), fill=C['scarfh'])
    d.polygon([(X-12, Y0-36), (X+12, Y0-36), (X+10, Y0-34), (X-10, Y0-34)], fill=h('#7a2e22'))
    tail = [(8, -36), (11, -30), (13, -24), (12, -18), (14, -13), (13, -9)]
    for i in range(len(tail)-1):
        d.line((X+tail[i][0], Y0+tail[i][1], X+tail[i+1][0], Y0+tail[i+1][1]), fill=C['scarf'], width=3)
        Pt(tail[i][0]+2, tail[i][1], C['scarfh'])
    d.polygon([(X+11, Y0-10), (X+16, Y0-10), (X+14, Y0-6)], fill=C['scarf'])
    d.polygon([(X-9, Y0-40), (X-8, Y0-52), (X-4, Y0-58), (X+4, Y0-58), (X+8, Y0-52), (X+9, Y0-40), (X+6, Y0-36), (X-6, Y0-36)], fill=C['hood'])
    d.line((X-8, Y0-52, X-4, Y0-57), fill=C['hh']); d.line((X-4, Y0-57, X+3, Y0-57), fill=C['hh'])
    for k in range(0, 9, 2): Pt(-8+k, -45+(k % 3), C['hh'])
    d.line((X, Y0-57, X, Y0-37), fill=C['body']); d.line((X+5, Y0-52, X+6, Y0-40), fill=C['body'])
    d.polygon([(X-9, Y0-40), (X-8, Y0-52), (X-7, Y0-52), (X-6, Y0-37)], fill=C['hood'])
    d.polygon([(X+9, Y0-38), (X+15, Y0-34), (X+17, Y0-20), (X+13, Y0-19), (X+11, Y0-30)], fill=C['body'])
    d.line((X+15, Y0-34, X+17, Y0-21), fill=C['hood'])
    R(14, -20, 17, -17, h('#120f1a'))
    d.line((X+16, Y0-17, X+22, Y0+0), fill=C['steel'], width=2)
    d.line((X+15, Y0-17, X+21, Y0+0), fill=C['steelhi'])
    d.line((X+17, Y0-17, X+23, Y0+0), fill=C['steelsh'])
    d.line((X+13, Y0-19, X+20, Y0-22), fill=C['gold'], width=2)
    d.line((X+15, Y0-16, X+14, Y0-12), fill=C['grip'], width=2) if False else None
    d.line((X+17, Y0-18, X+16, Y0-24), fill=C['grip'], width=2)
    Pt(16, -26, C['gold'])
    a = L.load(); out = Image.new('RGBA', L.size, (0, 0, 0, 0)); o = out.load(); ol = h('#0b0a12')
    for y in range(L.size[1]):
        for x in range(L.size[0]):
            if a[x, y][3]:
                o[x, y] = a[x, y][:3]+(255,)
            else:
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < L.size[0] and 0 <= ny < L.size[1] and a[nx, ny][3]:
                        o[x, y] = ol+(255,); break
    return out, X, Y0

def scene4():
    im, d = canvas(); rng = random.Random(6); px = im.load()
    ramp_fill(im, (0, 0, W, 165), [h(c) for c in ('#0a0812', '#17101f', '#2a1a2c', '#4a2630', '#7a3534', '#b0553c')])
    stars(im, rng, 0, 60, 40, [h('#8a7a98'), h('#5a4a68')])
    ridge(im, rng, 150, 52, h('#2a1824'), h('#4a2a34'))
    ridge(im, rng, 164, 34, h('#1c101a'), h('#341a26'))
    glow(im, 240, 140, 200, 50, h('#d4673e'), .5)
    PAL4 = dict(PAL3); PAL4.update(body=h('#3c2a38'), hi=h('#5e3c48'), sh=h('#22141f'))
    castle(im, d, PAL4, ruin=True, ox=240, oy=156, s=.82, seed=7)
    fog = rng.random()
    for y in range(120, 158):
        for x in range(W):
            if (1-abs(y-146)/26) * .6 * 16 > BAY[y%4][x%4]:
                c = px[x, y]; px[x, y] = tuple(int(c[i]*.55+(h('#6a3a3a')[i])*.45) for i in range(3))
    ramp_fill(im, (0, 156, W, 270), [h('#1c1018'), h('#150b13'), h('#0f070d')])
    for x in range(0, W):
        top = 172+int(5*math.sin(x/41)+3*math.sin(x/13+1))
        d.line((x, top, x, 270), fill=h('#150b13')); px[x, top] = h('#34202c')
        if x % 4 == 0: px[x, top+1] = h('#2a1822')
    for (x0, y0, x1, y1) in ((120, 190, 134, 204),(330, 188, 350, 200)):
        pass
    d.polygon([(236, 160), (246, 160), (330, 215), (150, 215)], fill=h('#1e1219'))
    for _ in range(260):
        x, y = rng.randrange(W), rng.randrange(158, 205)
        if px[x, y][0] < 60: px[x, y] = h('#2e1c28')
    for tx, ty, sc in ((60, 200, 1.0), (108, 196, .8), (418, 198, 1.0), (380, 194, .75)):
        tr = h('#0a050a'); d.line((tx, ty, tx, ty-int(46*sc)), fill=tr, width=2)
        for (bx, by, ex, ey) in ((0, 22, -14, 34), (0, 30, 12, 40), (0, 38, -10, 50), (0, 14, 10, 30), (0, 44, 8, 52)):
            d.line((tx, ty-int(by*sc), tx+int(ex*sc), ty-int(ey*sc)), fill=tr)
    for (bx, by, w2, h2) in ((150, 188, 26, 10), (320, 184, 22, 14), (350, 196, 30, 8), (96, 200, 18, 8)):
        d.rectangle((bx, by, bx+w2, by+h2), fill=h('#2a1c26')); d.line((bx, by, bx+w2, by), fill=h('#4a3040'))
        d.polygon([(bx, by), (bx+4, by-5), (bx+9, by)], fill=h('#2a1c26'))
    d.ellipse((222, 186, 258, 193), fill=h('#0a050a'))
    fig, fx, fy = wanderer_back(240, 190)
    im.paste(fig, (240-fx, 190-fy), fig)
    for _ in range(70):
        x, y = rng.randrange(W), rng.randrange(90, 200); px[x, y] = h('#e0743e') if rng.random() < .5 else h('#a8402e')
    vignette(im, .5, .6)
    return im

def scene5():
    im, d = canvas(); rng = random.Random(9); px = im.load()
    ramp_fill(im, (0, 0, W, 200), [h(c) for c in ('#07030a', '#12060e', '#220913', '#3a0e18', '#5a1620')])
    stars(im, rng, 0, 150, 70, [h('#7a3a44'), h('#5a2a34'), h('#a86a6a')])
    cx, cy, r = 240, 82, 46
    glow(im, cx, cy, 130, 120, h('#c03038'), .65)
    for y in range(cy-r, cy+r+1):
        for x in range(cx-r, cx+r+1):
            dx, dy = x-cx, y-cy; dd = math.hypot(dx, dy)
            if dd <= r:
                lit = (-dx*.5-dy*.7)/r
                if lit > .35: c = h('#e8684c')
                elif lit > -.05: c = h('#d0463f')
                elif lit > -.5: c = h('#a8303a')
                else: c = h('#7a2230')
                if abs(lit-.35) < .12 and BAY[y%4][x%4] < 8: c = h('#d0463f')
                if abs(lit+.05) < .12 and BAY[y%4][x%4] < 8: c = h('#a8303a')
                if dd > r-1.5: c = h('#f08a62') if lit > 0 else h('#8a2634')
                px[x, y] = c
    for (kx, ky, kr) in ((-14, -10, 8), (10, -18, 5), (16, 8, 10), (-22, 14, 6), (-4, 22, 5), (4, 0, 4)):
        for y in range(-kr, kr+1):
            for x in range(-kr, kr+1):
                if x*x+y*y <= kr*kr:
                    X2, Y2 = cx+kx+x, cy+ky+y
                    if math.hypot(X2-cx, Y2-cy) < r-2: 
                        base = px[X2, Y2]; px[X2, Y2] = tuple(int(v*.78) for v in base) if (x+y) % 2 or x+y < 0 else tuple(min(255, int(v*1.1)) for v in base)
    ridge(im, rng, 200, 30, h('#14060c'), h('#2a0c14'))
    sil = h('#050205')
    d.rectangle((0, 232, W, H), fill=sil)
    for x in range(W):
        top = 230+int(2*math.sin(x/9)+rng.randrange(0, 2)); d.line((x, top, x, 240), fill=sil)
    castle(im, d, PAL3, ruin=True, ox=240, oy=240, s=1.3, flat=sil, seed=7)
    d.rectangle((0, 240, W, H), fill=sil)
    return im

if __name__ == '__main__':
    import sys, os
    os.makedirs('assets/cutscene', exist_ok=True)
    for n, f in ((1, scene1), (2, scene2), (3, scene3), (4, scene4), (5, scene5)):
        f().save(f'assets/cutscene/scene{n}.png')
    print('ok')
