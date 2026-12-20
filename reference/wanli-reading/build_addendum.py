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
d.text((92, 58), '明万历《庐州府志》卷首 · 国家图书馆中华古籍资源库藏本 · 第13页 · 补遗校读', font=F(FANG, 30), fill=MUTED)
d.text((86, 91), '公廨 · 仓廪 · 坛祠', font=F(KAI, 126), fill=INK_TXT)
d.rounded_rectangle((1392, 107, 1498, 218), radius=7, fill=RED)
d.text((1427, 114), '补', font=F(KAI, 44), fill=(255, 248, 232))
d.text((1427, 162), '遗', font=F(KAI, 44), fill=(255, 248, 232))
d.text((90, 232), '万历府治图 · 天王寺以东的公廨仓廪与城外坛祠　｜　编号自1起，与前两张分图均不通用', font=F(FANG, 31), fill=INK_TXT)
d.text((W - 92, 78), 'WANLI LUZHOU MAP  ·  ADDENDUM PLATE', font=F(FANG, 25), fill=(126, 107, 82), anchor='ra')
d.text((W - 92, 118), 'PLATE 03', font=F(KAI, 42), fill=RED, anchor='ra')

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
    ('A', '仓廪', OCHRE, [
        (1, '永丰仓', '原题「永豐倉」· 城隍庙西北，知府宋鉴创设'),
        (2, '预备仓', '原题「預備倉」· 县学东南；后改建庐阳书院'),
        (3, '惠民仓', '原题「惠民倉」· 府治东南、万寿寺东，知府龙诰建'),
        (4, '便民仓', '原题「便民倉」· 天王寺东侧、府西官廨群内'),
    ]),
    ('B', '公廨、亭与官营机构', TEAL, [
        (5, '申明亭', '原题「申明亭」· 与旌善亭并在府西官廨群'),
        (6, '旌善亭', '原题「旌善亭」· 与申明亭并列'),
        (7, '医学', '原题「醫學」· 明代府县地方医政机构'),
        (8, '阴阳学', '原题「陰陽學」· 掌占候、星历、择日之职'),
        (9, '军器局', '原题「軍器局」· 在预备仓之南'),
        (10, '公馆（城中部）', '原题「公館」· 在关王庙、马神祠之间；疑即马政公馆'),
        (11, '蔡公祠', '原题疑为「蔡公祠」· 首字稍泐，待考'),
        (12, '织染局（疑）', '原题疑为「織染局」· 在县学西南水畔，三字残甚'),
    ]),
    ('C', '城外坛祠', PLUM, [
        (13, '南坛（山川坛）', '原题「南壇」· 南薰门外；即风云雷雨山川坛'),
        (14, '西坛（社稷坛）', '原题「西壇」· 西平门外；即社稷坛'),
        (15, '张祠', '原题「張祠」· 西北城外；或即张公遗爱祠'),
    ]),
]

# Numbered badge centres, in coordinates of the 1521×1294 source scan.
PINS = {
    1: (560, 437), 2: (914, 715), 3: (1163, 812), 4: (397, 690),
    5: (432, 690), 6: (466, 690), 7: (520, 699), 8: (592, 700),
    9: (915, 813), 10: (834, 600), 11: (665, 694), 12: (718, 813),
    13: (892, 1081), 14: (133, 625), 15: (282, 237),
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

# Index text
tx = lx + 36
ty = ly + 32
d.text((tx, ty), 'ADDENDUM  /  补遗索引', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 38), '仓廪 · 公廨 · 坛祠', font=F(KAI, 46), fill=INK_TXT)
d.line((tx, ty + 103, lx + lw - 36, ty + 103), fill=(196, 176, 143), width=2)
d.text((tx, ty + 119), '编号与色标为现代校读标记，不是原图内容。', font=F(FANG, 24), fill=MUTED)
d.text((tx, ty + 152), '「」内为按原图位置整理的原题名（繁体）；疑为暂读。', font=F(FANG, 24), fill=MUTED)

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
note1 = '读法：1—4为仓廪，5—12为公廨与官营机构，13—15为城外坛祠。'
note2 = '待考：蔡公祠、织染局、张祠等字迹残泐；10号公馆的性质亦待核。'
d.line((tx, lh + ly - 102, lx + lw - 36, lh + ly - 102), fill=(211, 194, 164), width=2)
d.text((tx, lh + ly - 86), note1, font=F(FANG, 21), fill=MUTED)
d.text((tx, lh + ly - 48), note2, font=F(FANG, 21), fill=MUTED)

# Footer beneath the map
fy = my + mh + 30
d.line((mx, fy, mx + mw, fy), fill=(193, 174, 141), width=2)
d.text((mx, fy + 17), '配套', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 15), '本图是《万历〈庐州府治之图〉》补遗分图之三；编号单独编排，收前两张分图未列的仓廪、公廨与城外坛祠。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, fy + 66), '取材', font=F(YAHEI_B, 27), fill=RED)
d.text((mx + 82, fy + 64), '原书影据国图第13页；仓廪、公廨、坛祠的方位与名称，对读《合肥全攻略》书影及《古今图书集成·职方典》等方志。', font=F(FANG, 29), fill=INK_TXT)
d.text((mx, H - 101), '特别说明：本图只作原图题名与位置的校读；蔡公祠、织染局及张祠的完整名号、祠祀对象与性质仍待更清晰书影复核。', font=F(FANG, 26), fill=MUTED)
d.text((lx, H - 92), '底图：国家图书馆·中华古籍资源库　第13页', font=F(FANG, 25), fill=MUTED)

poster.save(OUT / 'wanli-fuzhi-tu-addendum-reading.png', optimize=True)
poster.save(OUT / 'wanli-fuzhi-tu-addendum-reading.pdf', 'PDF', resolution=300.0, title='Wanli Luzhou Map - Granaries, Offices and Suburban Altars Addendum', author='Luzhou historic map project')
poster.resize((1800, 1350), Image.Resampling.LANCZOS).save(OUT / 'addendum-preview.jpg', quality=92, optimize=True)
print('saved', OUT)
