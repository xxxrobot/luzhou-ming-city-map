from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageFilter
import numpy as np
from scipy.ndimage import gaussian_filter, median_filter

ROOT = Path(__file__).resolve().parents[1] if Path(__file__).resolve().parent.name == '.wanliwork' else Path(__file__).resolve().parents[2]
SRC = ROOT / 'reference' / 'nlc-wanli-luzhoufuzhi-p13-fuzhi-tu.png'
OUT = ROOT / 'reference' / 'wanli-reading'
OUT.mkdir(parents=True, exist_ok=True)
WORK = Path(__file__).resolve().parent

FONT_DIR = Path('C:/Windows/Fonts')
KAI = str(FONT_DIR / 'simkai.ttf')
FANG = str(FONT_DIR / 'simfang.ttf')
SONG = str(FONT_DIR / 'simsun.ttc')
HEI = str(FONT_DIR / 'simhei.ttf')
YAHEI = str(FONT_DIR / 'msyh.ttc')
YAHEI_B = str(FONT_DIR / 'msyhbd.ttc')

def F(path, size):
    return ImageFont.truetype(path, size)

# -----------------------------------------------------------------------------
# 1. Clean, tone-correct and enlarge the scan (no invented strokes).
# -----------------------------------------------------------------------------
source = Image.open(SRC).convert('L')
arr = np.asarray(source, dtype=np.float32)
med = median_filter(arr, size=3)
bg = gaussian_filter(med, sigma=22)
ratio = med / np.maximum(bg, 1.0)
s = np.clip((1.0 - ratio - 0.055) / 0.50, 0.0, 1.0)
s = s * s * (3.0 - 2.0 * s)  # gentle S-curve; retain grey edges without amplifying paper noise
PAPER = np.array([249, 244, 232], dtype=np.float32)
INK = np.array([24, 22, 18], dtype=np.float32)
rgb = PAPER[None, None, :] * (1.0 - s[..., None]) + INK[None, None, :] * s[..., None]
enh = Image.fromarray(np.uint8(np.clip(rgb, 0, 255)), 'RGB')
enh = enh.resize((enh.width * 2, enh.height * 2), Image.Resampling.LANCZOS)
enh = enh.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=3))
enh.save(OUT / 'wanli-fuzhi-tu-enhanced.png', optimize=True)

# -----------------------------------------------------------------------------
# 2. Reading plate (an editorial overlay on the enhanced original).
# -----------------------------------------------------------------------------
W, H = 3600, 2700
BG = (245, 239, 226)
INK_TXT = (42, 32, 25)
MUTED = (109, 91, 74)
RED = (159, 52, 39)
BLUE = (37, 92, 146)
PLUM = (120, 57, 103)
ORANGE = (164, 86, 24)
GREEN = (38, 113, 86)
CYAN = (20, 116, 135)
BORDER = (185, 164, 128)

poster = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(poster)

# page frame
d.rounded_rectangle((30, 30, W - 30, H - 30), radius=18, outline=BORDER, width=3)
d.line((86, 252, W - 86, 252), fill=(193, 174, 141), width=2)

# header
d.text((92, 58), '明万历《庐州府志》卷首 · 国家图书馆中华古籍资源库藏本 · 第13页', font=F(FANG, 30), fill=MUTED)
d.text((86, 91), '庐州府治之图', font=F(KAI, 132), fill=INK_TXT)
# small red reading seal
d.rounded_rectangle((902, 107, 997, 218), radius=7, fill=RED)
d.text((927, 115), '校', font=F(KAI, 44), fill=(255, 248, 232))
d.text((927, 163), '读', font=F(KAI, 44), fill=(255, 248, 232))
d.text((90, 232), '万历府治图 · 清晰校读版　｜　原图保持不涂改，现代题名、编号与分区为本次校读所加', font=F(FANG, 31), fill=INK_TXT)
d.text((W - 92, 78), 'WANLI LUZHOU MAP  ·  READING EDITION', font=F(FANG, 25), fill=(126, 107, 82), anchor='ra')
d.text((W - 92, 118), '1573—1620', font=F(KAI, 44), fill=RED, anchor='ra')

# geometry of map and index card
mx, my, mw = 76, 286, 2444
mh = round(mw * enh.height / enh.width)
# map shadow
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sh)
sd.rounded_rectangle((mx + 10, my + 14, mx + mw + 10, my + mh + 14), radius=14, fill=(45, 32, 19, 55))
sh = sh.filter(ImageFilter.GaussianBlur(12))
poster = Image.alpha_composite(poster.convert('RGBA'), sh).convert('RGB')
d = ImageDraw.Draw(poster)
poster.paste(enh.resize((mw, mh), Image.Resampling.LANCZOS), (mx, my))
d = ImageDraw.Draw(poster)
d.rectangle((mx - 1, my - 1, mx + mw, my + mh), outline=(126, 103, 73), width=3)

# legend card
lx, ly, lw, lh = 2566, my, 956, mh
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sh)
sd.rounded_rectangle((lx + 9, ly + 12, lx + lw + 9, ly + lh + 12), radius=22, fill=(45, 32, 19, 45))
sh = sh.filter(ImageFilter.GaussianBlur(11))
poster = Image.alpha_composite(poster.convert('RGBA'), sh).convert('RGB')

over = Image.new('RGBA', (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(over)
od.rounded_rectangle((lx, ly, lx + lw, ly + lh), radius=22, fill=(253, 248, 238, 255), outline=(176, 153, 116, 255), width=3)
poster = Image.alpha_composite(poster.convert('RGBA'), over).convert('RGB')
d = ImageDraw.Draw(poster)

# map coordinate transform (indices were measured in the 1521 × 1294 scan)
sx, sy = mw / 1521.0, mh / 1294.0
def X(x):
    return mx + x * sx
def Y(y):
    return my + y * sy

# categories and indices -------------------------------------------------------
CATS = [
    ('A', '西北官署带', BLUE, [
        (1, '合肥县', '原题「合肥縣」· 县治'),
        (2, '庐州府', '原题「廬州府」· 府治'),
        (3, '庐州卫', '原题「廬州衛」'),
        (4, '乡贤祠', '原题「鄉賢祠」· 原五贤祠，列于官署带'),
        (5, '府学', '原题「府學」'),
        (6, '名宦祠', '原题「名宦祠」'),
        (7, '西察院', '原题「西察院」'),
        (8, '公馆', '原题「公館」'),
        (9, '东察院', '原题「東察院」'),
    ]),
    ('B', '祠庙与寺观', PLUM, [
        (10, '城隍庙', '原题「城隍廟」'),
        (11, '地藏寺', '北门内，元时建'),
        (12, '东岳庙', '原题「東嶽廟」· 在城东北部'),
        (13, '白鹤观', '原题「白鶴觀」· 教弩台西'),
    ]),
    ('C', '学校与仓储', ORANGE, [
        (14, '景贤书院', '原题「景賢書院」· 亦称包公祠'),
        (15, '县学', '原题「縣學」'),
        (16, '预备仓', '原题「預備倉」'),
        (17, '军器局', '原题「軍器局」'),
    ]),
    ('D', '教场与坛祠', GREEN, [
        (18, '教场', '原题「教場」'),
        (19, '西坛', '原题「西壇」· 城外西侧'),
        (20, '张祠', '原题「張祠」· 待考'),
    ]),
    ('E', '池、关与河', CYAN, [
        (21, '放生池', '原题「放生池」'),
        (22, '水关', '原题疑为「水關」· 西北水口'),
        (23, '金斗河', '穿城水道 · 原图未题河名，今读'),
        (24, '南淝河', '外绕水道 · 古称淝水，今读'),
    ]),
]

# where each numbered badge sits on the original scan (x, y in 1521×1294 pixels)
# most are centred just above the original vertical inscription so that no ink is covered.
PINS = {
    1: (390, 579), 2: (437, 580), 3: (488, 580), 4: (526, 580), 5: (562, 573),
    6: (598, 574), 7: (638, 575), 8: (679, 575), 9: (722, 575),
    10: (628, 438), 11: (1023, 360), 12: (1082, 360), 13: (1121, 360),
    14: (805, 715), 15: (850, 715), 16: (914, 715), 17: (915, 813),
    18: (727, 351), 19: (133, 625), 20: (282, 237), 21: (329, 580),
    22: (561, 428), 23: (455, 531), 24: (1384, 406),
}
COLORS = {}
for letter, _name, col, items in CATS:
    for num, _n, _note in items:
        COLORS[num] = col

# translucent regional outlines (分区)
def group_box(x1, y1, x2, y2, col, letter, letter_pos=None):
    box = [X(x1), Y(y1), X(x2), Y(y2)]
    od.rounded_rectangle(box, radius=18, fill=col + (15,), outline=col + (205,), width=4)
    # attach tiny letter tab at top-left, outside the ink columns
    if letter_pos is None:
        bx, by = box[0] - 2, box[1] - 42
    else:
        bx, by = letter_pos
    od.rounded_rectangle((bx, by, bx + 54, by + 46), radius=10, fill=col + (245,), outline=(255, 250, 237, 255), width=2)
    od.text((bx + 27, by + 23), letter, font=F(YAHEI_B, 29), fill=(255, 250, 238, 255), anchor='mm')

# We composite the regional boxes before pins and labels.
poster = Image.alpha_composite(poster.convert('RGBA'), over).convert('RGB')
od = ImageDraw.Draw(poster)

# Since the boxes are drawn after the legend card, the map's translucent boxes can be drawn directly onto an overlay again.
boxes_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
old_od = od
od = ImageDraw.Draw(boxes_layer)
group_box(356, 570, 744, 698, BLUE, 'A', (X(356) - 2, Y(570) - 76))
group_box(986, 366, 1144, 469, PLUM, 'B', (X(986) - 62, Y(366) - 44))
group_box(783, 722, 943, 899, ORANGE, 'C', (X(783) - 62, Y(722) - 42))
poster = Image.alpha_composite(poster.convert('RGBA'), boxes_layer).convert('RGB')
od = old_od
d = ImageDraw.Draw(poster)

# markers + labels -------------------------------------------------------------
num_font = F(YAHEI_B, 25)
for num, (px, py) in PINS.items():
    cx, cy = X(px), Y(py)
    col = COLORS[num]
    # halo ring so the badge reads against both paper and ink
    d.ellipse((cx - 27, cy - 27, cx + 27, cy + 27), fill=(252, 247, 235))
    d.ellipse((cx - 24, cy - 24, cx + 24, cy + 24), fill=col)
    d.text((cx, cy + 1), str(num), font=num_font, fill=(255, 252, 240), anchor='mm')

# direct modern water labels (the only non-original names drawn on the map)
def pill(x, y, text, fg, bg, border, size=30, pad_x=15, pad_y=8):
    f = F(YAHEI_B, size)
    bbox = d.textbbox((0, 0), text, font=f)
    w = (bbox[2] - bbox[0]) + pad_x * 2
    h = (bbox[3] - bbox[1]) + pad_y * 2
    d.rounded_rectangle((x, y, x + w, y + h), radius=11, fill=bg, outline=border, width=2)
    d.text((x + pad_x - bbox[0], y + pad_y - bbox[1]), text, font=f, fill=fg)
    return w, h

# water badge 23: to the right of its marker, in the blank band over the river
wx, wy = X(455) + 35, Y(531) - 24
pill(wx, wy, '今读 · 金斗河', CYAN, (249, 252, 247), (55, 132, 147), 28, 13, 7)
# water badge 24: directly below-left of its marker
wx, wy = X(1384) - 24, Y(406) + 35
pill(wx, wy, '今读 · 南淝河', CYAN, (249, 252, 247), (55, 132, 147), 28, 13, 7)

# legend text ------------------------------------------------------------------
tx = lx + 36
ty = ly + 32
d.text((tx, ty), 'READING INDEX  /  校读索引', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 38), '原图题名 · 现代读法', font=F(KAI, 46), fill=INK_TXT)
d.line((tx, ty + 103, lx + lw - 36, ty + 103), fill=(196, 176, 143), width=2)
d.text((tx, ty + 119), '彩色编号与分组框为现代校读标记，不是原图内容。', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 152), '「」内为按原图位置整理的原题名（繁体）。', font=F(FANG, 24), fill=MUTED)

cur_y = ty + 205
name_f = F(YAHEI_B, 30)
note_f = F(YAHEI, 20)
cat_f = F(YAHEI_B, 31)
for letter, title, col, items in CATS:
    # category swatch with letter
    d.rounded_rectangle((tx, cur_y + 2, tx + 42, cur_y + 40), radius=9, fill=col)
    d.text((tx + 21, cur_y + 21), letter, font=F(YAHEI_B, 25), fill=(255, 250, 238), anchor='mm')
    d.text((tx + 56, cur_y + 18), title, font=cat_f, fill=col, anchor='lm')
    d.line((tx + 56 + d.textlength(title, font=cat_f) + 20, cur_y + 22, lx + lw - 36, cur_y + 22), fill=(216, 201, 175), width=1)
    cur_y += 53
    for num, nm, note in items:
        # colored small marker in the legend
        bx, by = tx + 13, cur_y + 24
        d.ellipse((bx - 16, by - 16, bx + 16, by + 16), fill=col)
        d.text((bx, by + 1), str(num), font=F(YAHEI_B, 18), fill=(255, 250, 238), anchor='mm')
        d.text((tx + 43, cur_y + 23), nm, font=name_f, fill=INK_TXT, anchor='lm')
        d.text((tx + 205, cur_y + 24), note, font=note_f, fill=(91, 78, 63), anchor='lm')
        cur_y += 48

# legend footer note, pinned to bottom of card
note1 = '提示：原图未题金斗河、南淝河河名；编号23、24为据方志与水道关系所加的今读定位。'
note2 = '本版只增强已见墨迹，不对残字、漫漶字作臆补；个别小字另见说明。'
note3 = '寺观祠祀见配套PLATE 02《包公书院与诸宫庙》；仓廪、公廨与城外坛祠见PLATE 03。'
d.line((tx, lh + ly - 128, lx + lw - 36, lh + ly - 128), fill=(211, 194, 164), width=2)
d.text((tx, lh + ly - 113), note1, font=F(FANG, 22), fill=MUTED)
d.text((tx, lh + ly - 78), note2, font=F(FANG, 22), fill=MUTED)
d.text((tx, lh + ly - 43), note3, font=F(FANG, 22), fill=MUTED)

# footer under the map
fy = my + mh + 30
d.line((mx, fy, mx + mw, fy), fill=(193, 174, 141), width=2)
d.text((mx, fy + 17), '读法', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 15), '原图为写景式木刻，没有统一比例尺。现代题名、编号、分区和蓝色河名用于导读；原题名仍保留在图上的原位。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, fy + 66), '限制', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 64), '本版据国图《[萬曆]廬州府志》第13页书影（1521×1294）作去噪、提清、2倍放大和制作校读索引；漫漶残泐处不补笔，历史判断请与方志原文互证。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, H - 101), '明万历刻本晚于1556年约17—64年，所绘是万历时期格局；不可当作嘉靖三十五年的逐点原貌或测绘图。', font=F(FANG, 26), fill=MUTED)
d.text((lx, H - 92), '底图：国家图书馆·中华古籍资源库　第13页', font=F(FANG, 25), fill=MUTED)
print('footer line ends:', round(mx + 82 + d.textlength('本版据国图《[萬曆]廬州府志》第13页书影（1521×1294）作去噪、提清、2倍放大和制作校读索引；漫漶残泐处不补笔，历史判断请与方志原文互证。', font=F(FANG, 29))), 'map right:', mx + mw)

poster.save(OUT / 'wanli-fuzhi-tu-reading.png', optimize=True)
poster.save(OUT / 'wanli-fuzhi-tu-reading.pdf', 'PDF', resolution=300.0, title='Wanli Luzhou Map - Reading Edition', author='Luzhou historic map project')
poster.resize((1800, 1350), Image.Resampling.LANCZOS).save(OUT / 'preview.jpg', quality=92, optimize=True)
print('map', (mx, my, mw, mh), 'legend', (lx, ly, lw, lh), 'footer y', fy)
print('saved', OUT)
