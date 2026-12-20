"""Regenerates character sprite strips and placeholder sounds.
Run from the project folder: python tools/make_assets.py   (needs Pillow and numpy)
Enemy, gate and combat sound assets for Phase 2 are included.
Environment art is not touched."""
import wave
import numpy as np
from PIL import Image, ImageDraw

def c(h): return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
OUT = c('0b0a12')

def outline(im):
    src = im.load(); res = im.copy(); dst = res.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            if src[x, y][3]: continue
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                X, Y = x+dx, y+dy
                if 0 <= X < w and 0 <= Y < h and src[X, Y][3]: dst[x, y] = OUT; break
    return res

def sheet(frames, path):
    w, h = frames[0].size; s = Image.new('RGBA', (w*len(frames), h))
    for i, f in enumerate(frames): s.paste(f, (i*w, 0))
    s.save(path)

# ---------------- Wanderer: 32x26, feet on row 23, faces right ----------------
def wanderer(bob=0, legs=(9,13), lean=0, scarf=0, eyes=True, crouch=0):
    im = Image.new('RGBA', (32, 26)); d = ImageDraw.Draw(im)
    o = 4
    for x in legs:
        d.rectangle((o+x, 19, o+x+1, 23), fill=c('241f2e')); d.point((o+x+2, 23), fill=c('241f2e'))
    y = bob + crouch
    t = o + lean            # torso/head shift
    b = o + lean//2         # hem shift
    d.polygon([(t+9,10+y),(t+15,10+y),(b+18,20+y),(b+15,19+y),(b+13,21+y),(b+11,19+y),(b+7,21+y)], fill=c('3a3550'))
    d.polygon([(t+9,11+y),(t+11,11+y),(b+10,18+y),(b+8,20+y)], fill=c('2b2740'))
    d.line((t+13,12+y,b+15,19+y), fill=c('524a6b'))
    d.rectangle((t+10,16+y,t+15,16+y), fill=c('8a6a3b')); d.point((t+13,16+y), fill=c('e0b866'))
    d.polygon([(t+8,10+y),(t+8,6+y),(t+10,3+y),(t+14,3+y),(t+16,6+y),(t+16,10+y)], fill=c('524a6b'))
    d.line((t+9,5+y,t+10,4+y), fill=c('766c94')); d.line((t+11,3+y,t+13,3+y), fill=c('766c94'))
    d.rectangle((t+12,6+y,t+15,9+y), fill=c('120f1a'))
    if eyes:
        d.point((t+13,7+y), fill=c('ffd9a0')); d.point((t+15,7+y), fill=c('ffd9a0'))
    d.rectangle((t+9,10+y,t+15,11+y), fill=c('a8432f'))
    d.line((t+9,11+y,t+5,13+y+scarf), fill=c('a8432f'), width=2)
    d.point((t+11,10+y), fill=c('d4664a'))
    return outline(im)

def ball(stage):
    im = Image.new('RGBA', (32, 26)); d = ImageDraw.Draw(im)
    if stage == 0:    # diving
        d.polygon([(8,20),(14,11),(23,13),(25,19),(16,22)], fill=c('3a3550'))
        d.ellipse((18,11,26,18), fill=c('524a6b')); d.point((24,14), fill=c('ffd9a0'))
        d.line((17,15,7,16), fill=c('a8432f'), width=2)
        d.line((11,21,7,23), fill=c('241f2e'), width=2)
    elif stage == 1:  # rolled up
        d.ellipse((9,12,23,23), fill=c('3a3550')); d.ellipse((11,13,19,19), fill=c('524a6b'))
        d.line((8,19,14,15), fill=c('a8432f'), width=2); d.point((19,16), fill=c('ffd9a0'))
    else:             # rising
        return wanderer(legs=(8,15), lean=2, scarf=-2, crouch=2)
    return outline(im)

def fallen(stage):
    im = Image.new('RGBA', (32, 26)); d = ImageDraw.Draw(im)
    if stage == 0: return wanderer(legs=(8,14), lean=-3, scarf=2, eyes=False)
    if stage == 1: return wanderer(legs=(8,14), lean=-1, scarf=1, eyes=False, crouch=3)
    if stage == 2:
        d.polygon([(7,23),(11,16),(19,17),(25,23)], fill=c('3a3550'))
        d.ellipse((19,15,27,22), fill=c('524a6b'))
        d.line((19,19,10,18), fill=c('a8432f'), width=2)
    else:
        d.polygon([(4,23),(8,20),(21,20),(24,23)], fill=c('3a3550'))
        d.ellipse((20,18,28,23), fill=c('524a6b'))
        d.line((20,21,13,23), fill=c('a8432f'), width=2)
        d.line((3,23,6,22), fill=c('241f2e'), width=2)
    return outline(im)

frames = [wanderer(0, scarf=0), wanderer(0, scarf=1), wanderer(1, scarf=1), wanderer(1, scarf=0)]     # 0-3 idle
frames += [wanderer(0,(7,15),1,0), wanderer(1,(10,12),1,1), wanderer(0,(15,7),1,0), wanderer(1,(12,10),1,1)]  # 4-7 walk
frames += [wanderer(0,(8,13),-2,1), wanderer(1,(7,16),3,-2,crouch=1), wanderer(0,(8,15),2,-1)]          # 8-10 attack
frames += [ball(0), ball(1), ball(2)]                                                                   # 11-13 dodge
frames += [wanderer(0,(8,14),-3,-2,eyes=False)]                                                         # 14 hurt
frames += [fallen(i) for i in range(4)]                                                                 # 15-18 death
# 19-21 second swing (backhand), 22-24 third swing (overhead finisher). Appended so earlier numbers stay valid.
frames += [wanderer(0,(10,14),2,-1,crouch=1), wanderer(0,(14,8),-1,3), wanderer(1,(12,10),-2,1)]
frames += [wanderer(-2,(10,13),-3,2), wanderer(1,(5,18),5,-3,crouch=2), wanderer(1,(7,17),3,0,crouch=3)]
sheet(frames, 'assets/sprites/wanderer.png')

# ---------------- Drowned Husk: 32x28, feet on row 25, faces right ------------

RAMPS = {}
def mat(base, hi, sh, deep=None, edge=None):
    b = c(base); vs = []
    for i in range(4):
        v = (b[0]+i, b[1], b[2], 255); vs.append(v)
        RAMPS[v] = (b, c(hi), c(sh), c(deep or sh), c(edge or hi))
    return vs

def shade(im):
    src = im.load(); res = im.copy(); dst = res.load(); w, h = im.size
    def same(p, x, y): return 0 <= x < w and 0 <= y < h and src[x, y] == p
    for y in range(h):
        for x in range(w):
            p = src[x, y]; r = RAMPS.get(p)
            if not r: continue
            base, hi, sh, deep, edge = r
            top = not same(p, x, y-1) and same(p, x, y+1) and same(p, x, y+2)
            left = not same(p, x-1, y) and same(p, x+1, y) and same(p, x+2, y)
            bot = not same(p, x, y+1) and same(p, x, y-1) and same(p, x, y-2)
            right = not same(p, x+1, y) and same(p, x-1, y) and same(p, x-2, y)
            dst[x, y] = edge if top and left else hi if top or left else deep if bot and right else sh if bot or right else base
    return res

def finish(im): return outline(shade(im))
CLR = (0, 0, 0, 0)
def tools(im):
    d = ImageDraw.Draw(im)
    return d, (lambda x0, y0, x1, y1, col: d.rectangle((x0, y0, x1, y1), fill=col)), (lambda x, y, col: d.point((x, y), fill=col))

# ---------------- Husk: forsaken soldier, 32x28, faces right ------------------
H_IRON = mat('393B3A', '66645B', '242625', '181A1A', '81766A')
H_SKIN = mat('48413D', '62534A', '302B29')
H_CLOTH = mat('37302D', '51413B', '211F1F', None, '6B5146')
H_WINE = mat('5C2530', '7E3541', '3A171F')
STEEL = mat('5D5B55', '8D8A7D', '2F2D2B')
RUST_D, RUST_M, RUST_H = c('542E25'), c('78432F'), c('9A6041')
H_EYE, H_EYEH, H_EYEOFF = c('A52C35'), c('E05A50'), c('3A1A1E')
H_DEEP, H_EDGE, H_SKD = c('181A1A'), c('81766A'), c('302B29')

H_IRD = mat('2B2D2C', '484A48', '181A1A', None, '66645B')

def husk(bob=0, legs=(9,16), lean=0, arm='hang', glow=False, rise=0, hem=0, dead=False, knee=False):
    im = Image.new('RGBA', (32, 28)); d, R, P = tools(im)
    y = bob - rise; l = lean; h = lean//2
    I, S, C, W, D = H_IRON, H_SKIN, H_CLOTH, H_WINE, H_IRD
    free = arm in ('hang', 'down')
    if free:
        R(8+h, 12+y, 9+h, 15+y, C[1]); R(7+h, 16+y, 9+h, 19+y, D[1]); P(8+h, 17+y, RUST_D); R(7+h, 20+y, 8+h, 21+y, S[2]); P(9+h, 21+y, H_SKD); P(7+h, 22+y, H_SKD)
    bl, fl = 2+legs[0], 2+legs[1]
    if knee:
        R(bl-2, 23, bl+7, 24, D[0]); R(bl+7, 22, bl+9, 25, I[1]); R(bl-3, 25, bl+9, 25, D[2]); P(bl+2, 24, RUST_M)
    else:
        R(bl, 21, bl+1, 24, D[0]); R(bl+2, 21, bl+2, 24, S[0]); P(bl+2, 23, H_EDGE); P(bl, 22, H_DEEP)
        R(bl-1, 25, bl+2, 25, D[2]); P(bl+3, 25, D[2])
        R(fl, 21, fl+2, 24, I[0]); P(fl+1, 23, RUST_M); P(fl+1, 24, RUST_D); P(fl, 22, RUST_D)
        R(fl, 25, fl+3, 25, I[2]); P(fl+4, 25, I[2])
    R(10+h, 17+y, 19+h, 20+y, C[0])
    for x in range(10, 20):
        ln = (x*5 + hem*2) % 4
        if ln >= 1: P(x+h, 21+y, C[0])
        if ln == 3: P(x+h, 22+y, c('6B5146'))
    R(14+h, 17+y, 16+h, 21+y, W[0]); P(14+h, 22+y, W[0]); P(16+h, 22+y+(hem % 2), W[0]); P(15+h, 23+y, W[1])
    R(10+h, 16+y, 19+h, 16+y, C[2]); P(15+h, 16+y, H_EDGE); P(16+h, 16+y, H_EDGE)
    R(11+l, 10+y, 18+l, 12+y, I[0]); R(11+h, 13+y, 18+h, 15+y, I[0]); R(10+h, 12+y, 10+h, 15+y, C[1])
    P(14+l, 10+y, C[1]); P(15+l, 11+y, C[1]); P(13+h, 14+y, RUST_M); P(12+h, 15+y, RUST_D); P(13+h, 15+y, RUST_D); P(16+h, 13+y, H_DEEP); P(16+h, 14+y, H_DEEP)
    R(7+l, 10+y, 10+l, 12+y, D[0]); P(7+l, 10+y, CLR); P(8+l, 13+y, D[0]); P(9+l, 12+y, RUST_D)
    R(11+l, 8+y, 17+l, 8+y, I[1]); R(10+l, 9+y, 18+l, 11+y, I[1]); R(11+l, 12+y, 17+l, 12+y, I[1])
    P(11+l, 9+y, H_EDGE); P(17+l, 10+y, H_DEEP); P(10+l, 11+y, RUST_M); P(11+l, 12+y, RUST_D); P(11+l, 11+y, RUST_D)
    R(13+l, 9+y, 19+l, 10+y, W[1]); R(9+l, 11+y, 10+l, 14+y, W[2]); P(9+l, 15+y, W[2]); P(10+l, 15+y+(hem % 2), W[2])
    R(16+l, 3+y, 20+l, 3+y, I[2]); R(15+l, 4+y, 21+l, 8+y, I[2]); R(15+l, 9+y, 19+l, 9+y, I[2])
    P(15+l, 4+y, CLR); P(15+l, 5+y, CLR); P(16+l, 3+y, CLR)
    R(19+l, 6+y, 21+l, 8+y, S[0]); P(21+l, 8+y, S[1])
    P(20+l, 7+y, H_EYEOFF if dead else H_EYEH if glow else H_EYE); P(21+l, 7+y, H_EYEOFF if dead else H_EYE)
    R(19+l, 5+y, 21+l, 5+y, D[0]); R(17+l, 3+y, 19+l, 3+y, I[1]); P(18+l, 2+y, I[1])
    P(18+l, 4+y, H_DEEP); P(18+l, 5+y, H_DEEP); P(17+l, 6+y, H_DEEP); P(17+l, 7+y, H_DEEP); P(16+l, 8+y, RUST_M); P(17+l, 9+y, RUST_D)
    def blade(x0, y0, x1, y1):
        d.line((x0, y0, x1, y1), fill=STEEL[0], width=2); d.line((x0-1, y0, x1-1, y1), fill=H_EDGE)
        P((x0+x1)//2, (y0+y1)//2, RUST_M)
    def hand(x, yy): R(x, yy, x+1, yy+1, S[1]); P(x+2, yy, H_SKD); P(x+2, yy+1, H_SKD)
    if arm in ('hang', 'down'):
        R(15+l, 12+y, 17+l, 15+y, I[2]); P(16+l, 13+y, RUST_M); R(17+l, 15+y, 19+l, 18+y, I[0]); P(18+l, 17+y, RUST_D)
        if arm == 'hang':
            hand(18+l, 19+y); R(17+l, 21+y, 21+l, 21+y, H_EDGE); blade(19+l, 22+y, 20+l, 27)
        else:
            R(19+l, 17+y, 21+l, 19+y, I[0]); hand(21+l, 20+y); R(21+l, 22+y, 25+l, 22+y, H_EDGE); blade(24+l, 23+y, 28, 27)
    elif arm == 'raise1':
        d.line((15+l, 11+y, 11+l, 6+y), fill=I[2], width=3); hand(10+l, 4+y); R(8+l, 3+y, 12+l, 3+y, H_EDGE); blade(10+l, 2+y, 9+l, 0)
    elif arm == 'raise2':
        d.line((15+l, 11+y, 9+l, 8+y), fill=I[2], width=3); hand(6+l, 6+y); blade(5+l, 5+y, 1+l, 1)
    elif arm == 'strike':
        d.line((17+l, 12+y, 24, 14+y), fill=I[2], width=3); R(24, 14+y, 26, 17+y, I[0]); hand(26, 15+y); blade(27, 16+y, 31, 16+y)
    else:
        d.line((17+l, 11+y, 23+l, 7+y), fill=I[2], width=3); hand(23+l, 5+y); blade(25+l, 5+y, 26+l, 0)
    return finish(im)

def husk_prone(stage):
    im = Image.new('RGBA', (32, 28)); d, R, P = tools(im)
    I, S, C, W = H_IRON, H_SKIN, H_CLOTH, H_WINE
    if stage == 1:
        R(2, 24, 8, 25, C[0]); R(0, 25, 3, 26, I[1]); R(8, 21, 18, 25, I[0]); R(9, 19, 15, 21, I[1]); P(10, 20, H_EDGE); P(13, 23, RUST_M); P(14, 24, RUST_D)
        R(12, 25, 16, 26, W[0]); R(18, 22, 23, 26, I[2]); R(20, 22, 23, 24, S[0]); P(21, 23, H_EYEOFF); P(22, 23, H_EYEOFF); P(19, 22, CLR)
        R(23, 24, 27, 25, I[3]); R(27, 24, 29, 25, S[1]); d.line((22, 27, 31, 26), fill=STEEL[0]); d.line((22, 26, 31, 25), fill=H_EDGE)
    else:
        R(1, 24, 10, 26, C[0]); R(3, 25, 12, 27, W[0]); R(9, 23, 21, 27, I[0]); R(11, 22, 17, 23, I[1]); P(13, 25, RUST_M); P(15, 26, RUST_D); P(18, 24, RUST_D)
        R(22, 24, 28, 27, I[2]); R(25, 25, 28, 26, S[0]); P(26, 25, H_EYEOFF); P(18, 22, CLR); P(7, 27, W[1])
        d.line((6, 20, 14, 18), fill=STEEL[0], width=1); d.line((6, 19, 14, 17), fill=H_EDGE); R(14, 21, 15, 22, H_SKIN[1])
    return finish(im)

def husk_set():
    f = [husk(0), husk(1)]
    f += [husk(0,(9,16),0,hem=0), husk(1,(8,17),0,hem=1), husk(0,(10,15),0,hem=2), husk(1,(11,14),0,hem=3)]
    f += [husk(0,lean=-2,arm='raise1',glow=True,hem=1), husk(1,lean=-4,arm='raise2',glow=True,hem=2)]
    f += [husk(0,(7,17),4,'strike',True,hem=3)]
    f += [husk(2,(8,17),3,'down',hem=1)]
    f += [husk(0,lean=-3,arm='flail',rise=1,hem=2)]
    f += [husk(2,(8,14),-4,'flail',rise=0,dead=True,hem=3), husk(7,(6,6),1,'down',dead=True,knee=True,hem=1), husk_prone(1), husk_prone(2)]
    return f
sheet(husk_set(), 'assets/sprites/drowned_husk.png')

# ---------------- Stalker: hollow hunter, 32x28, faces right ------------------
S_BODY = mat('211D27', '46364E', '15131B', '0D0C12', '62506A')
S_BODY2 = mat('2B2432', '46364E', '15131B', '0D0C12', '62506A')
S_FAB = mat('29222F', '44364D', '17141E')
S_CLAW = mat('5A5158', '82747E', '302A33')
S_EYE, S_EYEH, S_EYED, S_VOID = c('9C2533'), c('D94A4A'), c('35171E'), c('0D0C12')

def stalker(bob=0, legs=(0,0), lean=0, arm='hang', glow=False, wisp=0, dead=False):
    im = Image.new('RGBA', (32, 28)); d, R, P = tools(im)
    B, B2, F, K = S_BODY, S_BODY2, S_FAB, S_CLAW
    y = bob; l = lean; sway = wisp % 3
    def limb(pts, col, w=2): d.line(pts, fill=col, width=w)
    def claws(x, yy, dirs):
        for dx, dy in dirs: d.line((x, yy, x+dx, yy+dy), fill=K[0])
        P(x, yy, K[1])
    for hip, dx, col in ((12, legs[0], B2[1]), (15, legs[1], B[0])):
        kn = (hip-3+dx//2 if hip == 12 else hip+3+dx//2, 21+y//2); ft = (hip-2+dx if hip == 12 else hip+4+dx, 25)
        limb(((hip+l//2, 17+y), kn), col); limb((kn, ft), col, 1); R(ft[0], 25, ft[0]+2, 25, col); P(ft[0]+3, 25, K[0]); P(ft[0]+3, 26, K[2])
    if arm in ('hang', 'flail'):
        limb(((14+l, 12+y), (10+l, 16+y)), B2[2]); limb(((10+l, 16+y), (16+l, 25)), B2[2], 1); claws(16+l, 25, ((2, 1), (1, 1), (3, -1)))
    for k, (x0, y0, x1, y1) in enumerate(((11+l, 8+y, 5+l-(sway == 1), 18+y+sway), (13+l, 9+y, 8+l+(sway == 2), 22+y))):
        d.line((x0, y0, x1, y1), fill=F[0], width=2); P(x1, y1+1, F[1]); P(x1+1, y1+2, F[2]); P(x0, y0+3, F[1])
    d.polygon([(10+l//2, 16+y), (11+l, 9+y), (17+l, 9+y), (17+l//2, 17+y), (13+l//2, 19+y)], fill=B[0])
    d.polygon([(8+l, 8+y), (13+l, 5+y), (16+l, 8+y), (14+l, 12+y), (10+l, 13+y)], fill=B2[0])
    for i in range(3): P(13+l, 12+y+i*2, B[1]); P(14+l, 12+y+i*2, B[3])
    P(9+l, 7+y, B[1]); P(11+l, 6+y, B[1])
    d.polygon([(16+l, 8+y), (19+l, 2+y), (24+l, 2+y), (27+l, 5+y), (27+l, 10+y), (22+l, 11+y), (17+l, 11+y)], fill=B2[0])
    d.polygon([(17+l, 6+y), (13+l, 7+y+sway//2), (14+l, 11+y), (17+l, 10+y)], fill=F[0])
    R(23+l, 6+y, 26+l, 10+y, S_VOID); P(27+l, 8+y, S_VOID); P(23+l, 5+y, S_VOID)
    ey = S_EYED if dead else None
    P(23+l, 7+y, ey or S_EYE); P(24+l, 7+y, ey or (S_EYEH if glow else S_EYE)); P(25+l, 8+y, ey or S_EYE); P(26+l, 8+y, ey or (S_EYEH if glow else S_EYE))
    P(23+l, 8+y, S_EYED); P(26+l, 9+y, S_EYED)
    if arm == 'hang':
        limb(((15+l, 11+y), (12+l, 14+y)), B[0]); limb(((12+l, 14+y), (21+l, 25)), B[0]); R(20+l, 23, 22+l, 24, B[0]); claws(23+l, 25, ((2, 1), (1, 2), (3, -1)))
    elif arm == 'coil':
        limb(((15+l, 11+y), (10+l, 8+y)), B[0]); limb(((10+l, 8+y), (5+l, 12+y)), B[0]); claws(4+l, 13+y, ((-2, 2), (-1, 3), (-3, 0)))
        limb(((14+l, 13+y), (9+l, 16+y)), B2[2]); limb(((9+l, 16+y), (5+l, 20+y)), B2[2]); claws(4+l, 21+y, ((-2, 2), (-1, 3), (-3, 0)))
    elif arm == 'strike':
        limb(((18+l, 12+y), (24, 14+y)), B[0]); limb(((24, 14+y), (28, 13+y)), B[0]); claws(29, 13+y, ((2, -1), (2, 1), (1, 2)))
        limb(((17+l, 15+y), (23, 18+y)), B2[2]); limb(((23, 18+y), (27, 20+y)), B2[2]); claws(28, 20+y, ((2, -1), (2, 1), (1, 2)))
    else:
        limb(((15+l, 11+y), (10+l, 5+y)), B[0]); limb(((10+l, 5+y), (6+l, 1+y)), B[0]); claws(5+l, 1+y, ((-2, 1), (-1, 2), (0, 3)))
    for k in range(3): P(2+((wisp*3+k*9) % 25), 3+((wisp*5+k*7) % 18), B[2])
    return finish(im)

def stalker_down(stage):
    im = Image.new('RGBA', (32, 28)); d, R, P = tools(im)
    B, B2, F, K = S_BODY, S_BODY2, S_FAB, S_CLAW
    if stage == 1:
        d.polygon([(8, 25), (10, 17), (17, 15), (21, 20), (19, 25)], fill=B[0]); d.polygon([(6, 25), (9, 14), (13, 14), (13, 22)], fill=B2[0])
        d.polygon([(17, 17), (21, 14), (26, 15), (28, 20), (24, 24), (18, 22)], fill=B2[0]); R(22, 18, 26, 21, S_VOID); P(23, 19, S_EYED); P(25, 19, S_EYED)
        d.line((14, 17, 10, 25), fill=B[0], width=2); d.line((14, 18, 20, 25), fill=B[0], width=2); P(21, 25, K[0]); P(22, 26, K[0]); P(9, 26, K[0])
        for i, xx in enumerate((4, 5, 11)): d.line((xx, 16+i, xx-1, 24), fill=F[0], width=2)
    elif stage == 2:
        d.polygon([(3, 26), (6, 21), (17, 20), (23, 23), (22, 26)], fill=B[0]); d.polygon([(4, 22), (9, 19), (16, 21), (9, 24)], fill=B2[0])
        d.polygon([(20, 22), (24, 20), (29, 22), (29, 26), (22, 26)], fill=B2[0]); R(25, 22, 28, 24, S_VOID); P(26, 23, S_EYED); P(28, 23, S_EYED)
        d.line((1, 25, 10, 27), fill=B[0], width=1); d.line((17, 25, 30, 27), fill=B[0]); P(31, 27, K[0]); P(30, 26, K[0])
        d.line((2, 22, 12, 20), fill=F[0], width=2); R(6, 24, 14, 25, F[1])
    else:
        d.polygon([(2, 27), (5, 23), (16, 22), (26, 24), (30, 27)], fill=F[0]); d.polygon([(8, 27), (11, 24), (20, 24), (24, 27)], fill=B2[0])
        R(20, 23, 25, 26, S_VOID); P(21, 25, S_EYED); P(23, 25, S_EYED)
        d.line((3, 26, 8, 27), fill=K[0]); d.line((26, 27, 31, 26), fill=K[0]); P(14, 24, K[1]); P(15, 25, K[0]); P(16, 24, K[0])
    return finish(im)

def stalker_set():
    f = [stalker(0,(-2,2),wisp=0), stalker(1,(-2,2),wisp=1)]
    f += [stalker(0,(-5,5),2,wisp=0), stalker(1,(-1,2),2,wisp=1), stalker(0,(4,-3),2,wisp=2), stalker(1,(1,0),2,wisp=0)]
    f += [stalker(2,(-4,2),-2,'coil',True,wisp=1), stalker(4,(-6,3),-3,'coil',True,wisp=2)]
    f += [stalker(0,(-7,1),3,'strike',True,wisp=0), stalker(3,(-4,4),1,wisp=1), stalker(-1,(-2,3),-3,'flail',wisp=2)]
    f += [stalker(2,(-4,4),-4,'flail',dead=True,wisp=1), stalker_down(1), stalker_down(2), stalker_down(3)]
    return f
sheet(stalker_set(), 'assets/sprites/stalker.png')

# ---------------- Brute: ironbound executioner, 48x44, faces right ------------
B_IRON = mat('393B3C', '74736A', '202324', '202324', '918778')
B_IRON2 = mat('484A49', '74736A', '202324', None, '918778')
B_IRD = mat('202324', '393B3C', '121415', None, '484A49')
B_FLESH = mat('514B46', '71665B', '302D2A', '211F1F', '71665B')
B_CHAIN = mat('393534', '665B50', '211F20')
BR_D, BR_M, BR_H = c('512D24'), c('754331'), c('986044')
B_EYE, B_EYEH, B_EYED = c('A43B2C'), c('D96A3E'), c('421C19')
B_EDGE, B_DEEP = c('918778'), c('202324')

B_TORSO = mat('302D2A', '514B46', '211F1E')
OL = c('141617')
def brute(bob=0, legs=(0,0), lean=0, arm='hang', glow=False, sway=0, dead=False):
    im = Image.new('RGBA', (48, 44)); d, R, P = tools(im)
    I, I2, D, FL, CH, W, T = B_IRON, B_IRON2, B_IRD, B_FLESH, B_CHAIN, H_WINE, B_TORSO
    y = bob; l = lean; h = l//2
    part = lambda pts, col: d.polygon(pts, fill=col, outline=OL)
    block = lambda x0, y0, x1, y1, col: d.rectangle((x0, y0, x1, y1), fill=col, outline=OL)
    for x, dx, M in ((12, legs[0], D), (27, legs[1], I)):
        x += dx
        block(x, 31, x+8, 41, M[0]); R(x+1, 36, x+7, 37, I2[1] if M is I else I[1]); R(x-1, 40, x+9, 41, OL); R(x, 40, x+8, 40, M[2] if M is D else I[2])
        P(x+3, 38, BR_M); P(x+4, 38, BR_D); P(x+5, 34, B_EDGE)
    part([(8+h, 34+y), (6+l, 21+y), (13+l, 12+y), (36+l, 13+y), (41+l, 23+y), (38+h, 34+y)], T[0])
    block(10+h, 29+y, 37+h, 33+y, I[0]); block(21+h, 29+y, 26+h, 33+y, I2[1]); P(23+h, 31+y, B_EDGE)
    R(19+h, 34+y, 25+h, 37+y, W[0]); P(20+h, 38+y+(sway % 2), W[0]); P(23+h, 38+y, W[1]); P(24+h, 39+y-(sway % 2), W[2]); P(19+h, 38+y, W[2])
    R(32+h, 34+y, 36+h, 36+y, H_CLOTH[0]); P(33+h, 37+y, H_CLOTH[0]); P(36+h, 37+y+(sway % 2), H_CLOTH[2])
    part([(14+l, 16+y), (33+l, 16+y), (35+l, 28+y), (12+l, 28+y)], I[0]); R(23+l, 18+y, 23+l, 27+y, OL)
    R(13+h, 26+y, 34+h, 26+y, OL); P(17+l, 19+y, B_EDGE); P(30+l, 19+y, B_EDGE); P(17+l, 24+y, B_EDGE); P(30+l, 24+y, B_EDGE)
    P(15+l, 22+y, BR_M); P(16+l, 23+y, BR_D); P(33+l, 26+y, BR_M); P(33+l, 27+y, BR_D)
    part([(4+l, 21+y), (8+l, 9+y), (19+l, 8+y), (20+l, 18+y), (10+l, 24+y)], I[0]); P(6+l, 21+y, BR_M); P(7+l, 22+y, BR_D)
    block(31+l, 12+y, 41+l, 21+y, I[0]); block(34+l, 16+y, 41+l, 21+y, D[0]); R(36+l, 17+y, 40+l, 17+y, OL)
    P(37+l, 17+y, B_EYED if dead else B_EYE); P(38+l, 17+y, B_EYED if dead else B_EYEH if glow else B_EYE); P(36+l, 17+y, OL); P(39+l, 17+y, OL)
    for k in range(3): P(36+l+k*2, 19+y, OL); P(36+l+k*2, 20+y, OL)
    P(32+l, 13+y, B_EDGE); P(40+l, 13+y, B_EDGE); P(33+l, 15+y, BR_M); P(33+l, 16+y, BR_D)
    part([(15+l, 12+y), (20+l, 6+y), (31+l, 6+y), (34+l, 12+y), (32+l, 19+y), (17+l, 19+y)], I2[0])
    P(21+l, 8+y, B_EDGE); P(24+l, 11+y, B_EDGE); P(30+l, 11+y, B_EDGE); P(24+l, 17+y, B_EDGE); P(30+l, 17+y, B_EDGE)
    P(18+l, 17+y, BR_M); P(19+l, 18+y, BR_D); P(28+l, 8+y, OL); P(28+l, 9+y, OL); P(27+l, 10+y, OL); P(27+l, 11+y, OL)
    cx0, cy0, cx1, cy1 = 27+l, 19+y, 12+h, 29+y+(sway % 2)
    for k in range(10):
        t = k/9; px = (1-t)**2*cx0 + 2*(1-t)*t*(14+l) + t*t*cx1; py = (1-t)**2*cy0 + 2*(1-t)*t*(24+y) + t*t*cy1
        P(round(px), round(py), CH[1] if k % 2 else CH[0]); P(round(px)+1, round(py)+1, OL)
    for k in range(3): P(38+h, 33+y+k*2, CH[0]); P(39+h, 34+y+k*2, CH[1])
    def fist(x0, y0):
        block(x0-4, y0-4, x0+4, y0+4, FL[0]); R(x0-3, y0-3, x0+3, y0-2, I2[0])
        for k in (-2, 0, 2): P(x0+k, y0+1, FL[2]); P(x0+k, y0+2, FL[2])
        P(x0-3, y0-3, B_EDGE); P(x0+3, y0-3, B_EDGE)
    def armor(x0, y0, x1, y1):
        d.line((x0, y0, x1, y1), fill=OL, width=10); d.line((x0, y0, x1, y1), fill=FL[0], width=8); d.line((x0, y0, x1, y1), fill=I2[0], width=6)
        mx, my = (x0*2+x1)//3, (y0*2+y1)//3
        P(mx, my, B_EDGE); P(mx+1, my+3, B_EDGE); P(mx+2, my+1, BR_M)
    if arm == 'raise1': armor(27+l, 17+y, 37, 11+y); fist(39, 9+y)
    elif arm == 'raise2': armor(25+l, 16+y, 27, 8+y); fist(28, 5+y)
    elif arm == 'slam': armor(28+l, 20, 39, 32); fist(41, 37)
    elif arm == 'flail': armor(22+l, 19+y, 10, 24+y); fist(8, 26+y)
    else: armor(26+l, 20+y, 32+l, 31+y); fist(33+l, 35+y)
    return finish(im)

def brute_down(stage):
    im = Image.new('RGBA', (48, 44)); d, R, P = tools(im)
    I, I2, D, FL, CH, W = B_IRON, B_IRON2, B_IRD, B_FLESH, B_CHAIN, H_WINE
    if stage == 1:
        R(8, 34, 40, 41, D[0]); d.polygon([(6, 41), (8, 28), (16, 22), (32, 23), (38, 30), (40, 41)], fill=FL[0])
        d.polygon([(8, 36), (11, 26), (24, 22), (28, 32), (22, 38)], fill=I2[0]); R(14, 30, 26, 33, I[0]); R(22, 34, 27, 38, W[0]); P(24, 39, W[1])
        R(30, 24, 38, 31, I2[0]); R(32, 27, 38, 29, I[2]); P(35, 28, B_EYED); P(36, 28, B_EYED); R(14, 38, 36, 41, I[0]); R(34, 36, 44, 41, I2[1]); R(36, 38, 43, 41, FL[0])
        for k in range(6): P(14+k*3, 31+(k % 2)*2, CH[1])
    elif stage == 2:
        d.polygon([(3, 41), (6, 32), (16, 27), (30, 28), (40, 35), (43, 41)], fill=I2[0]); R(8, 33, 20, 36, I[0]); d.polygon([(18, 30), (28, 29), (35, 35), (20, 38)], fill=I[0])
        R(30, 31, 38, 37, I2[1]); R(34, 33, 38, 35, I[2]); P(36, 34, B_EYED); R(36, 38, 46, 41, FL[0]); R(33, 38, 38, 41, I[1])
        R(12, 37, 17, 41, W[0]); P(16, 41, W[2]); R(2, 39, 10, 41, D[0]); P(20, 31, BR_M); P(21, 32, BR_D); P(13, 34, BR_M)
        for k in range(7): P(8+k*3, 38+(k % 2), CH[1])
    else:
        R(3, 38, 22, 41, I2[0]); R(8, 36, 16, 38, I[0]); R(20, 36, 31, 41, I[1]); R(26, 34, 34, 38, I2[0]); R(28, 36, 33, 37, I[2]); P(30, 36, B_EYED)
        R(34, 39, 45, 41, FL[0]); R(10, 40, 14, 41, W[0]); R(16, 39, 22, 40, FL[2]); P(6, 37, BR_M); P(7, 38, BR_D); P(24, 38, BR_M); P(39, 38, B_EDGE)
        for k in range(8): P(11+k*3, 37+(k % 3 == 0), CH[1]); P(12+k*3, 38+(k % 2), CH[0])
    return finish(im)

def brute_set():
    f = [brute(0, sway=0), brute(1, sway=1)]
    f += [brute(0,(-2,2),sway=0), brute(1,(-1,1),sway=1), brute(0,(2,-2),sway=0), brute(1,(1,-1),sway=1)]
    f += [brute(0,(-1,1),-1,'raise1',True,1), brute(-2,(-2,1),-3,'raise2',True,0)]
    f += [brute(3,(-2,3),4,'slam',True,1), brute(3,(-1,2),3,'slam',False,0), brute(-1,(0,0),-3,'flail',False,1)]
    f += [brute(2,(-2,2),-4,'flail',False,0,True), brute_down(1), brute_down(2), brute_down(3)]
    return f
sheet(brute_set(), 'assets/sprites/brute.png')

# ---------------- Placeholder sounds -----------------------------------------
RATE = 22050
rng = np.random.default_rng(3)
def t(sec): return np.arange(int(RATE*sec))/RATE
def sweep(sec, f0, f1):
    f = np.linspace(f0, f1, len(t(sec)))
    return np.sin(2*np.pi*np.cumsum(f)/RATE)
def noise(sec, smooth=1):
    n = rng.uniform(-1, 1, len(t(sec)))
    return np.convolve(n, np.ones(smooth)/smooth, mode='same')
def env(x, attack=0.005, power=2.0):
    n = len(x); a = max(1, int(RATE*attack))
    e = (1 - np.arange(n)/n) ** power
    e[:a] *= np.linspace(0, 1, a)
    return x*e
def save(name, x, peak):
    x = x/np.max(np.abs(x))*peak
    with wave.open(f'assets/audio/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((x*32767).astype('<i2').tobytes())

save('swing', env(noise(.14,4), .04, 1.5), .35)
save('hit', env(sweep(.12,220,60), .002, 2) + .6*env(noise(.12,2), .001, 5), .7)
save('kill', env(sweep(.3,170,35), .002, 1.6) + .7*env(noise(.3,3), .001, 4), .85)
save('dodge', env(noise(.2,10), .06, 1.8), .3)
save('hurt', env(np.sign(sweep(.22,190,80)), .002, 2) + .5*env(noise(.22,3), .001, 4), .6)
save('alert', env(sweep(.22,260,430), .02, 1.2), .35)
save('windup', env(sweep(.5,70,150)*(1+.5*np.sin(2*np.pi*23*t(.5))), .3, .6), .4)
save('lunge', env(noise(.18,6), .01, 1.5) + .5*env(sweep(.18,140,70), .005, 2), .45)
save('death', env(sweep(.9,160,40), .01, 1.4) + .25*env(noise(.9,12), .1, 2), .65)

# ---------------- Stalker: 32x28, thin and fast, faces right ------------------

# ---------------- Gates -------------------------------------------------------
def north_gate(stage):  # 0 shut, 1 rising, 2 open
    im = Image.new('RGBA', (48, 44)); d = ImageDraw.Draw(im)
    d.pieslice((4,2,43,36), 180, 360, fill=c('56607a')); d.rectangle((4,19,43,42), fill=c('56607a'))
    d.pieslice((9,7,38,34), 180, 360, fill=c('07060c')); d.rectangle((9,20,38,42), fill=c('07060c'))
    if stage == 2:
        for i, col in enumerate(('10262b','15343a','1d4a56')): d.ellipse((14+i*3,28+i*3,33-i*3,44), fill=c(col))
    lift = [0, 16, 30][stage]
    for x in range(12, 38, 6):
        if 42-lift > 12:
            d.line((x,10,x,42-lift), fill=c('7c8aa6')); d.point((x,43-lift), fill=c('b9c4d6'))
    for yy in (18, 31):
        if yy < 42-lift: d.line((9,yy,38,yy), fill=c('8a6a3b'))
    for x in (6, 40):
        for yy in (22, 30, 38): d.line((x-1,yy,x+1,yy), fill=c('2a3042'))
    d.rectangle((21,1,26,5), fill=c('8a6a3b')); d.point((23,3), fill=c('9ff5d8') if stage == 2 else c('a8432f')); d.point((24,3), fill=c('9ff5d8') if stage == 2 else c('a8432f'))
    return outline(im)
sheet([north_gate(i) for i in range(3)], 'assets/environments/gate_north.png')

def south_gate(shut):
    im = Image.new('RGBA', (48, 16)); d = ImageDraw.Draw(im)
    d.rectangle((0,0,47,15), fill=c('56607a')); d.rectangle((5,0,42,15), fill=c('07060c') if shut else c('1c2231'))
    if shut:
        for x in range(8, 42, 5): d.line((x,0,x,15), fill=c('7c8aa6'))
        d.line((5,5,42,5), fill=c('8a6a3b')); d.line((5,11,42,11), fill=c('8a6a3b'))
    return im
sheet([south_gate(True), south_gate(False)], 'assets/environments/gate_south.png')

save('swing2', env(noise(.13,3), .03, 1.5), .35)
save('swing3', env(noise(.24,7), .08, 1.3) + .5*env(sweep(.24,300,90), .02, 1.5), .55)
save('slam', env(sweep(.4,110,28), .002, 1.8) + .8*env(noise(.4,8), .001, 3), .9)
save('gate', env(np.sign(sweep(.3,95,60)), .01, 2) + env(noise(.3,2), .001, 6), .5)
save('pick', env(sweep(.35,520,1040), .01, 1.6), .35)
save('heal', env(sweep(.45,330,660), .1, 1.2) + .5*env(sweep(.45,495,990), .1, 1.2), .35)
save('ui', env(sweep(.07,210,120), .004, 2.5) + .5*env(noise(.07,5), .002, 5), .22)
