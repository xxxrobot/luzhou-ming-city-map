from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'reference' / 'wanli-reading'
ENH = OUT / 'wanli-fuzhi-tu-enhanced.png'

FONT_DIR = Path('C:/Windows/Fonts')
KAI = str(FONT_DIR / 'simkai.ttf')
FANG = str(FONT_DIR / 'simfang.ttf')
HEI = str(FONT_DIR / 'simhei.ttf')
YAHEI = str(FONT_DIR / 'msyh.ttc')
YAHEI_B = str(FONT_DIR / 'msyhbd.ttc')

def F(path, size):
    return ImageFont.truetype(path, size)

# Same page geometry and palette as the main reading plate.
W, H = 3600, 2700
BG = (245, 239, 226)
INK_TXT = (42, 32, 25)
MUTED = (109, 91, 74)
RED = (159, 52, 39)
BORDER = (185, 164, 128)

OCHRE = (153, 90, 34)      # 佛寺
PLUM = (107, 58, 139)      # 宫观、坛庙
TEAL = (35, 104, 121)      # 祠祀、学宫
CRIMSON = (161, 48, 43)    # 包公遗迹

enh = Image.open(ENH).convert('RGB')
poster = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(poster)
d.rounded_rectangle((30, 30, W - 30, H - 30), radius=18, outline=BORDER, width=3)
d.line((86, 252, W - 86, 252), fill=(193, 174, 141), width=2)

# header
d.text((92, 58), '明万历《庐州府志》卷首 · 国家图书馆中华古籍资源库藏本 · 第13页 · 增补校读', font=F(FANG, 30), fill=MUTED)
d.text((86, 91), '包公书院与诸宫庙', font=F(KAI, 126), fill=INK_TXT)
d.rounded_rectangle((1122, 107, 1228, 218), radius=7, fill=RED)
d.text((1157, 114), '增', font=F(KAI, 44), fill=(255, 248, 232))
d.text((1157, 162), '补', font=F(KAI, 44), fill=(255, 248, 232))
d.text((90, 232), '万历府治图 · 祠庙寺观与包公遗迹位置校读　｜　编号自1起，与主校读版的1—24号不通用', font=F(FANG, 31), fill=INK_TXT)
d.text((W - 92, 78), 'WANLI LUZHOU MAP  ·  SUPPLEMENTARY PLATE', font=F(FANG, 25), fill=(126, 107, 82), anchor='ra')
d.text((W - 92, 118), 'PLATE 02', font=F(KAI, 42), fill=RED, anchor='ra')

mx, my, mw = 76, 286, 2444
mh = round(mw * enh.height / enh.width)

# map shadow and paste
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sh)
sd.rounded_rectangle((mx + 10, my + 14, mx + mw + 10, my + mh + 14), radius=14, fill=(45, 32, 19, 55))
sh = sh.filter(ImageFilter.GaussianBlur(12))
poster = Image.alpha_composite(poster.convert('RGBA'), sh).convert('RGB')
d = ImageDraw.Draw(poster)
poster.paste(enh.resize((mw, mh), Image.Resampling.LANCZOS), (mx, my))
d = ImageDraw.Draw(poster)
d.rectangle((mx - 1, my - 1, mx + mw, my + mh), outline=(126, 103, 73), width=3)

# index card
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

sx, sy = mw / 1521.0, mh / 1294.0
def X(x):
    return mx + x * sx
def Y(y):
    return my + y * sy

CATS = [
    ('A', '佛寺', OCHRE, [
        (1, '地藏寺', '原题「地藏寺」· 北门内，元时建'),
        (2, '明教寺', '原题「明教寺」· 教弩台上'),
        (3, '罗汉寺', '原题「羅漢寺」· 明教寺后'),
        (4, '五星寺', '原题「五星寺」· 惠政桥西'),
        (5, '天王寺', '原题「天王寺」· 放生池南'),
        (6, '万寿寺', '原题「萬壽寺」· 时雍门内'),
    ]),
    ('B', '宫观与坛庙', PLUM, [
        (7, '东岳庙', '原题「東嶽廟」· 在城东北部'),
        (8, '白鹤观', '原题「白鶴觀」· 教弩台西'),
        (9, '南岳庙', '原题「南嶽廟」· 县桥北首'),
        (10, '伍子胥庙', '原题疑为「伍子胥廟」· 待考'),
        (11, '中圣宫', '原题疑为「中聖宮」· 子胥台俗称'),
        (12, '城隍庙', '原题「城隍廟」· 在西北偏中'),
        (13, '关王庙', '原题「關王廟」· 后世称关帝庙'),
        (14, '马神祠', '原题「馬神祠」· 末字稍泐，方志作马神庙'),
        (15, '佑圣宫', '原题「佑聖宮」· 西南城内'),
        (16, '佐圣宫', '原题「佐聖宮」· 东南城内，方志或作左圣宫'),
    ]),
    ('C', '祠祀与学宫', TEAL, [
        (17, '乡贤祠', '原题「鄉賢祠」· 原五贤祠，列于府学官署带'),
        (18, '名宦祠', '原题「名宦祠」· 在府学东'),
        (19, '景贤书院（包公祠）', '原题「景賢書院」· 亦称包公祠'),
    ]),
    ('D', '包公遗迹（校订）', CRIMSON, [
        (20, '包公书院', '原题「包公書院」· 南薰门外偏东；南岸附近有家庙'),
        (21, '包公旧宅（节妇台）', '研究标注位置 · 附近有南宋建包公祠的记载'),
        (22, '包公井', '研究标注位置 · 原图未见清晰的同名题字'),
    ]),
]

# Numbered badge centres, in coordinates of the 1521×1294 source scan.
PINS = {
    1: (1023, 360), 2: (1150, 360), 3: (1068, 485), 4: (855, 462), 5: (330, 717), 6: (1105, 815),
    7: (1079, 360), 8: (1120, 360), 9: (812, 457), 10: (911, 437), 11: (970, 478), 12: (628, 438),
    13: (804, 605), 14: (862, 605), 15: (415, 846), 16: (1031, 911),
    17: (527, 575), 18: (598, 574), 19: (805, 715),
    20: (1240, 1035), 21: (916, 640), 22: (884, 706),
}
COLORS = {}
for _letter, _name, col, items in CATS:
    for num, _n, _note in items:
        COLORS[num] = col

# Markers: a warm paper halo keeps the labels readable against the aged ink.
num_font = F(YAHEI_B, 25)
for num, (px, py) in PINS.items():
    cx, cy = X(px), Y(py)
    col = COLORS[num]
    d.ellipse((cx - 27, cy - 27, cx + 27, cy + 27), fill=(252, 247, 235))
    d.ellipse((cx - 24, cy - 24, cx + 24, cy + 24), fill=col)
    d.text((cx, cy + 1), str(num), font=num_font, fill=(255, 252, 240), anchor='mm')

# A quiet box marks the compact north-east group; it does not replace any original linework.
group = (X(783), Y(432), X(1172), Y(550))
od = ImageDraw.Draw(over)
# The index card was already composited, so draw this subtle outline on a fresh layer.
marks = Image.new('RGBA', (W, H), (0, 0, 0, 0))
md = ImageDraw.Draw(marks)

# A thin, soft-gold bracket around the north-east temple cluster.
bcol = (138, 104, 51, 135)
x1, y1, x2, y2 = group
for xx in range(int(x1), int(x2), 18):
    md.line((xx, y1, min(xx + 9, x2), y1), fill=bcol, width=2)
    md.line((xx, y2, min(xx + 9, x2), y2), fill=bcol, width=2)
for yy in range(int(y1), int(y2), 18):
    md.line((x1, yy, x1, min(yy + 9, y2)), fill=bcol, width=2)
    md.line((x2, yy, x2, min(yy + 9, y2)), fill=bcol, width=2)
# bracket tag
md.rounded_rectangle((x1 + 4, y1 - 42, x1 + 238, y1 - 4), radius=8, fill=(138, 104, 51, 228))
md.text((x1 + 18, y1 - 24), '北城东部 · 寺观群', font=F(YAHEI_B, 23), fill=(255, 249, 234, 255), anchor='lm')
poster = Image.alpha_composite(poster.convert('RGBA'), marks).convert('RGB')
d = ImageDraw.Draw(poster)

# Index text
tx = lx + 36
ty = ly + 32
d.text((tx, ty), 'SUPPLEMENT  /  增补索引', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 38), '原图题名 · 逐点寻访', font=F(KAI, 46), fill=INK_TXT)
d.line((tx, ty + 103, lx + lw - 36, ty + 103), fill=(196, 176, 143), width=2)
d.text((tx, ty + 119), '编号、色标与金框为现代校读标记，不是原图内容。', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 152), '「」内为按原图位置整理的原题名（繁体）。', font=F(FANG, 24), fill=MUTED)

cur_y = ty + 205
name_f = F(YAHEI_B, 28)
note_f = F(YAHEI, 20)
cat_f = F(YAHEI_B, 31)
for letter, title, col, items in CATS:
    d.rounded_rectangle((tx, cur_y + 2, tx + 42, cur_y + 40), radius=9, fill=col)
    d.text((tx + 21, cur_y + 21), letter, font=F(YAHEI_B, 25), fill=(255, 250, 238), anchor='mm')
    d.text((tx + 56, cur_y + 18), title, font=cat_f, fill=col, anchor='lm')
    d.line((tx + 56 + d.textlength(title, font=cat_f) + 20, cur_y + 22, lx + lw - 36, cur_y + 22), fill=(216, 201, 175), width=1)
    cur_y += 52
    for num, nm, note in items:
        bx, by = tx + 13, cur_y + 22
        d.ellipse((bx - 15, by - 15, bx + 15, by + 15), fill=col)
        d.text((bx, by + 1), str(num), font=F(YAHEI_B, 17), fill=(255, 250, 238), anchor='mm')
        # Long names in category C/D get a slightly smaller face so the note stays aligned.
        nf = F(YAHEI_B, 26 if len(nm) >= 8 else 28)
        d.text((tx + 43, cur_y + 22), nm, font=nf, fill=INK_TXT, anchor='lm')
        d.text((tx + 286, cur_y + 23), note, font=note_f, fill=(91, 78, 63), anchor='lm')
        cur_y += 47

# Bottom note of the index card
note1 = '读法：佛寺、宫观、祠祀依原图题名；第20—22项为包公遗迹校订位置。'
note2 = '待考：伍子胥庙、中圣宫、佐圣宫个别字迹残泐；第21、22项据研究标注。'
d.line((tx, lh + ly - 102, lx + lw - 36, lh + ly - 102), fill=(211, 194, 164), width=2)
d.text((tx, lh + ly - 86), note1, font=F(FANG, 21), fill=MUTED)
d.text((tx, lh + ly - 48), note2, font=F(FANG, 21), fill=MUTED)

# Footer beneath the map
fy = my + mh + 30
d.line((mx, fy, mx + mw, fy), fill=(193, 174, 141), width=2)
d.text((mx, fy + 17), '配套', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 15), '本图是《万历〈庐州府治之图〉· 清晰校读版》的增补分图（PLATE 02）；编号单独编排，仓廪、公廨与城外坛祠另见PLATE 03。原图墨迹与增强底图均未改动。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, fy + 66), '取材', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 64), '原书影据国图第13页；包公书院、景贤书院、乡贤祠与诸佛寺宫观的位置和异名，参校《合肥全攻略》相关考证及方志。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, H - 101), '特别说明：本图只标注原图中可辨或可由文献定位的宗教祠祀与包公纪念地点，不表示已经把全部小字、神像与建筑细部逐一考定。', font=F(FANG, 26), fill=MUTED)
d.text((lx, H - 92), '底图：国家图书馆·中华古籍资源库　第13页', font=F(FANG, 25), fill=MUTED)

poster.save(OUT / 'wanli-fuzhi-tu-temples-reading.png', optimize=True)
poster.save(OUT / 'wanli-fuzhi-tu-temples-reading.pdf', 'PDF', resolution=300.0, title='Wanli Luzhou Map - Temples and Bao Shrines Supplementary Plate', author='Luzhou historic map project')
poster.resize((1800, 1350), Image.Resampling.LANCZOS).save(OUT / 'temples-preview.jpg', quality=92, optimize=True)
print('saved', OUT)
