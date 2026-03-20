"""Generate article-edit-guide-slides.pptx from slide content."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import copy

# 16:9 slide size
W = Inches(13.33)
H = Inches(7.5)

BLUE = RGBColor(0x25, 0x63, 0xEB)
SLATE900 = RGBColor(0x0F, 0x17, 0x2A)
SLATE700 = RGBColor(0x33, 0x41, 0x55)
SLATE500 = RGBColor(0x64, 0x74, 0x8B)
SLATE400 = RGBColor(0x94, 0xA3, 0xB8)
SLATE200 = RGBColor(0xE2, 0xE8, 0xF0)
SLATE50  = RGBColor(0xF8, 0xFA, 0xFC)
WHITE    = RGBColor(0xFF, 0xFF, 0xFF)
GREEN    = RGBColor(0x16, 0xA3, 0x4A)
RED      = RGBColor(0xDC, 0x26, 0x26)
YELLOW   = RGBColor(0xE6, 0xBB, 0x34)

HEADER_H = Inches(1.1)
BODY_TOP  = Inches(1.25)
BODY_H    = H - BODY_TOP - Inches(0.2)
PAD_L     = Inches(0.5)
PAD_R     = Inches(0.5)
BODY_W    = W - PAD_L - PAD_R

def add_rect(slide, l, t, w, h, fill_rgb=None, border_rgb=None, border_pt=0):
    from pptx.util import Emu
    shape = slide.shapes.add_shape(1, l, t, w, h)  # MSO_SHAPE_TYPE.RECTANGLE = 1
    shape.line.width = Pt(border_pt) if border_pt else Pt(0)
    if fill_rgb:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_rgb
    else:
        shape.fill.background()
    if border_rgb and border_pt:
        shape.line.color.rgb = border_rgb
    else:
        shape.line.fill.background()
    return shape

def add_text(slide, text, l, t, w, h, font_size=12, bold=False, color=None, align=PP_ALIGN.LEFT, wrap=True, font_name='Noto Sans JP'):
    from pptx.util import Pt
    txBox = slide.shapes.add_textbox(l, t, w, h)
    tf = txBox.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color or SLATE700
    run.font.name = font_name
    return txBox

def add_slide_header(slide, num, total, title, subtitle='', accent_color=None):
    """Add consistent header to every slide."""
    accent = accent_color or BLUE
    # Background
    add_rect(slide, 0, 0, W, HEADER_H, fill_rgb=WHITE, border_pt=0)
    # Bottom border line
    add_rect(slide, 0, HEADER_H - Pt(1), W, Pt(1), fill_rgb=SLATE200)
    # Slide number
    add_text(slide, f'{num} / {total}', PAD_L, Inches(0.12), Inches(3), Inches(0.25),
             font_size=7, color=SLATE400)
    # Title
    add_text(slide, title, PAD_L, Inches(0.32), W - PAD_L - PAD_R, Inches(0.5),
             font_size=22, bold=True, color=SLATE900)
    # Subtitle
    if subtitle:
        add_text(slide, subtitle, PAD_L, Inches(0.78), W - PAD_L - PAD_R, Inches(0.28),
                 font_size=10, color=SLATE500)

def add_bullet_box(slide, items, l, t, w, h, title=None, bg=SLATE50, border=SLATE200, title_color=SLATE400, item_size=10):
    add_rect(slide, l, t, w, h, fill_rgb=bg, border_rgb=border, border_pt=0.5)
    y = t + Inches(0.12)
    if title:
        add_text(slide, title, l + Inches(0.15), y, w - Inches(0.3), Inches(0.22),
                 font_size=7.5, bold=True, color=title_color)
        y += Inches(0.22)
    for item in items:
        add_text(slide, item, l + Inches(0.15), y, w - Inches(0.3), Inches(0.22),
                 font_size=item_size, color=SLATE700)
        y += Inches(0.22)

def new_blank_slide(prs):
    layout = prs.slide_layouts[6]  # blank
    return prs.slides.add_slide(layout)

prs = Presentation()
prs.slide_width = W
prs.slide_height = H

TOTAL = 24

# ─────────────────────────────────────────────────────────────────────────────
# Slide 1: Title
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
# Gradient background simulation (light blue)
add_rect(sl, 0, 0, W, H, fill_rgb=RGBColor(0xEF, 0xF6, 0xFF))
add_text(sl, 'fukuoka-running 管理者向けガイド', Inches(1), Inches(1.5), Inches(11), Inches(0.35),
         font_size=11, bold=True, color=BLUE)
add_text(sl, '記事の編集方法', Inches(1), Inches(1.9), Inches(11), Inches(0.9),
         font_size=42, bold=True, color=SLATE900)
add_text(sl, 'はじめての方でもわかる、記事作成・編集・公開の完全ガイド', Inches(1), Inches(2.9), Inches(11), Inches(0.4),
         font_size=14, color=SLATE500)
add_rect(sl, Inches(1), Inches(3.7), Inches(3.8), Inches(0.45), fill_rgb=RGBColor(0xDB, 0xEA, 0xFE), border_rgb=BLUE, border_pt=0.5)
add_text(sl, '← → キーでスライドを切り替え', Inches(1.1), Inches(3.72), Inches(3.5), Inches(0.35),
         font_size=10, bold=True, color=BLUE)
add_text(sl, f'全{TOTAL}枚', Inches(5.2), Inches(3.75), Inches(2), Inches(0.3),
         font_size=10, color=SLATE400)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 2: 目次
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 2, TOTAL, 'このガイドの構成', '順番に読むだけで記事を投稿できるようになります')
# 4 columns
cols = [
    ('基礎知識 (3-4)', ['・このサイトの仕組み', '・記事データの流れ'], RGBColor(0xF8,0xFA,0xFC), SLATE200, SLATE400),
    ('操作手順 (5-14)', ['・Step 1: ログイン', '・Step 2: 管理画面', '・Step 3: エディタ操作', '・Step 4: フォーム入力'], RGBColor(0xEB,0xF5,0xFF), RGBColor(0xBF,0xDB,0xFE), BLUE),
    ('Markdown (15-23)', ['・Markdownとは', '・見出し・段落・改行', '・太字・斜体・装飾', '・リスト・リンク・画像', '・引用・コード・表', '・よくある間違い'], RGBColor(0xF0,0xFD,0xF4), RGBColor(0xBB,0xF7,0xD0), GREEN),
    ('仕上げ (24)', ['・Step 5: 保存と公開', '・5ステップのまとめ'], RGBColor(0xFD,0xF4,0xFF), RGBColor(0xE9,0xD5,0xFF), RGBColor(0x7C,0x3A,0xED)),
]
col_w = (W - PAD_L - PAD_R - Inches(0.3)) / 4
for i, (title, items, bg, border, tc) in enumerate(cols):
    lx = PAD_L + i * (col_w + Inches(0.1))
    box_h = BODY_H - Inches(0.1)
    add_rect(sl, lx, BODY_TOP, col_w, box_h, fill_rgb=bg, border_rgb=border, border_pt=0.75)
    add_text(sl, title, lx + Inches(0.1), BODY_TOP + Inches(0.1), col_w - Inches(0.2), Inches(0.25),
             font_size=8, bold=True, color=tc)
    for j, item in enumerate(items):
        add_text(sl, item, lx + Inches(0.1), BODY_TOP + Inches(0.42) + j*Inches(0.27), col_w - Inches(0.2), Inches(0.25),
                 font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 3: サイトの仕組み
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 3, TOTAL, 'このサイトの仕組み', '記事がどのように管理・表示されているか')
cards = [
    ('① 書く', '管理画面', 'ブラウザ上の管理画面（/admin）でタイトルや本文を入力', RGBColor(0xEB,0xF5,0xFF), RGBColor(0xBF,0xDB,0xFE), BLUE),
    ('② 保存', 'Markdownファイル', '記事はサーバー内に .md ファイルとして保存。DBは不使用', RGBColor(0xF0,0xFD,0xF4), RGBColor(0xBB,0xF7,0xD0), GREEN),
    ('③ 表示', 'サイトに反映', '保存するとすぐにサイトに表示される', RGBColor(0xFD,0xF4,0xFF), RGBColor(0xE9,0xD5,0xFF), RGBColor(0x7C,0x3A,0xED)),
]
card_w = (W - PAD_L - PAD_R - Inches(0.2)) / 3
for i, (label, heading, desc, bg, border, tc) in enumerate(cards):
    lx = PAD_L + i * (card_w + Inches(0.1))
    add_rect(sl, lx, BODY_TOP, card_w, Inches(2.2), fill_rgb=bg, border_rgb=border, border_pt=0.75)
    add_rect(sl, lx, BODY_TOP, card_w, Pt(3), fill_rgb=tc)
    add_text(sl, label, lx+Inches(0.15), BODY_TOP+Inches(0.08), card_w-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=tc)
    add_text(sl, heading, lx+Inches(0.15), BODY_TOP+Inches(0.3), card_w-Inches(0.3), Inches(0.3), font_size=13, bold=True, color=SLATE900)
    add_text(sl, desc, lx+Inches(0.15), BODY_TOP+Inches(0.65), card_w-Inches(0.3), Inches(1.4), font_size=10, color=SLATE700, wrap=True)
# Note
add_rect(sl, PAD_L, BODY_TOP+Inches(2.35), BODY_W, Inches(0.5), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.75)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.35), Pt(3), Inches(0.5), fill_rgb=BLUE)
add_text(sl, '📝 管理画面のフォームを埋めて保存するだけ。特別な知識がなくても記事を公開できます。', PAD_L+Inches(0.2), BODY_TOP+Inches(2.45), BODY_W-Inches(0.4), Inches(0.35), font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 4: データの流れ
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 4, TOTAL, '記事データの流れ', '裏側でどのように処理されているか')
half = BODY_W / 2 - Inches(0.1)
# Left: write flow
add_text(sl, '記事を書くとき（書き込み）', PAD_L, BODY_TOP, half, Inches(0.25), font_size=8, bold=True, color=SLATE400)
steps_write = [
    (RGBColor(0x25,0x63,0xEB), '① 管理画面のエディタに入力'),
    (RGBColor(0x25,0x63,0xEB), '② 「保存」または「公開する」ボタンをクリック'),
    (GREEN, '③ content/posts/スラッグ.md として保存'),
]
for j, (c, txt) in enumerate(steps_write):
    y = BODY_TOP + Inches(0.35) + j * Inches(0.75)
    add_rect(sl, PAD_L, y, Inches(0.35), Inches(0.35), fill_rgb=c)
    add_text(sl, str(j+1), PAD_L+Inches(0.1), y+Inches(0.05), Inches(0.2), Inches(0.25), font_size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_rect(sl, PAD_L+Inches(0.45), y, half-Inches(0.55), Inches(0.38), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, txt, PAD_L+Inches(0.6), y+Inches(0.05), half-Inches(0.8), Inches(0.3), font_size=10, color=SLATE700)
    if j < 2:
        add_text(sl, '↓', PAD_L+Inches(0.1), y+Inches(0.38), Inches(0.3), Inches(0.3), font_size=14, color=SLATE400, align=PP_ALIGN.CENTER)
# Right: read flow
rx = PAD_L + half + Inches(0.2)
add_text(sl, '読者が記事を見るとき（読み込み）', rx, BODY_TOP, half, Inches(0.25), font_size=8, bold=True, color=SLATE400)
steps_read = [
    (RGBColor(0x7C,0x3A,0xED), '① 読者がURLにアクセス'),
    (RGBColor(0x7C,0x3A,0xED), '② サーバーが .md ファイルを読み込み'),
    (GREEN, '③ HTMLに変換してページを表示'),
]
for j, (c, txt) in enumerate(steps_read):
    y = BODY_TOP + Inches(0.35) + j * Inches(0.75)
    add_rect(sl, rx, y, Inches(0.35), Inches(0.35), fill_rgb=c)
    add_text(sl, str(j+1), rx+Inches(0.1), y+Inches(0.05), Inches(0.2), Inches(0.25), font_size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_rect(sl, rx+Inches(0.45), y, half-Inches(0.55), Inches(0.38), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, txt, rx+Inches(0.6), y+Inches(0.05), half-Inches(0.8), Inches(0.3), font_size=10, color=SLATE700)
    if j < 2:
        add_text(sl, '↓', rx+Inches(0.1), y+Inches(0.38), Inches(0.3), Inches(0.3), font_size=14, color=SLATE400, align=PP_ALIGN.CENTER)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 5: Step 1 ログインへのアクセス
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 5, TOTAL, 'ログインページへのアクセス', '管理画面に入るには Google アカウントでのログインが必要です')
lw = Inches(4.5)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(0.6), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=RGBColor(0xBF,0xDB,0xFE), border_pt=0.5)
add_text(sl, 'アクセスURL', PAD_L+Inches(0.15), BODY_TOP+Inches(0.05), lw-Inches(0.3), Inches(0.2), font_size=8, bold=True, color=BLUE)
add_text(sl, 'https://fukuoka-running.com/login', PAD_L+Inches(0.15), BODY_TOP+Inches(0.28), lw-Inches(0.3), Inches(0.25), font_size=10, bold=True, color=SLATE900)
add_rect(sl, PAD_L, BODY_TOP+Inches(0.7), lw, Inches(0.85), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '必要なもの', PAD_L+Inches(0.15), BODY_TOP+Inches(0.75), lw-Inches(0.3), Inches(0.2), font_size=8, bold=True, color=SLATE400)
add_text(sl, '✅ 管理者として登録済みの Google アカウント', PAD_L+Inches(0.15), BODY_TOP+Inches(0.96), lw-Inches(0.3), Inches(0.22), font_size=10, color=SLATE700)
add_text(sl, '✅ インターネット接続環境', PAD_L+Inches(0.15), BODY_TOP+Inches(1.18), lw-Inches(0.3), Inches(0.22), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.65), lw, Inches(0.6), fill_rgb=RGBColor(0xFF,0xFB,0xEB), border_rgb=RGBColor(0xFB,0xBF,0x24), border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.65), Pt(3), Inches(0.6), fill_rgb=RGBColor(0xF5,0x9E,0x0B))
add_text(sl, '⚠️ ユーザー名・パスワードでのログインはできません。必ず Google アカウントを使用してください。', PAD_L+Inches(0.2), BODY_TOP+Inches(1.73), lw-Inches(0.35), Inches(0.45), font_size=10, color=SLATE700)
# Right: login mockup description
rw = BODY_W - lw - Inches(0.3)
rx = PAD_L + lw + Inches(0.3)
add_rect(sl, rx, BODY_TOP, rw, BODY_H, fill_rgb=RGBColor(0x1E,0x3A,0x5F))
add_rect(sl, rx+Inches(0.3), BODY_TOP+Inches(0.3), rw-Inches(0.6), Inches(2.5), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'fukuoka-running', rx+Inches(0.4), BODY_TOP+Inches(0.45), rw-Inches(0.8), Inches(0.3), font_size=13, bold=True, color=SLATE900, align=PP_ALIGN.CENTER)
add_text(sl, '管理者ログイン', rx+Inches(0.4), BODY_TOP+Inches(0.75), rw-Inches(0.8), Inches(0.25), font_size=9, color=SLATE500, align=PP_ALIGN.CENTER)
add_rect(sl, rx+Inches(0.4), BODY_TOP+Inches(1.1), rw-Inches(0.8), Inches(0.5), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=1)
add_text(sl, '🔵  Google でログイン', rx+Inches(0.45), BODY_TOP+Inches(1.18), rw-Inches(0.9), Inches(0.35), font_size=11, bold=True, color=SLATE700, align=PP_ALIGN.CENTER)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 6: Step 1 ログイン操作
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 6, TOTAL, 'ログイン操作の手順', '「Google でログイン」ボタンを押すだけです')
steps = [
    (BLUE, '/login にアクセスし、白いカードの「Google でログイン」ボタンをクリック'),
    (BLUE, 'Google のアカウント選択画面で、管理者として登録されたアカウントを選択'),
    (GREEN, '認証が成功すると自動的に /admin（管理画面）にリダイレクト'),
]
lw = Inches(5.5)
for j, (c, txt) in enumerate(steps):
    y = BODY_TOP + j * Inches(0.85)
    add_rect(sl, PAD_L, y, Inches(0.4), Inches(0.4), fill_rgb=c)
    add_text(sl, str(j+1), PAD_L+Inches(0.12), y+Inches(0.05), Inches(0.2), Inches(0.3), font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_rect(sl, PAD_L+Inches(0.5), y, lw-Inches(0.6), Inches(0.55), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, txt, PAD_L+Inches(0.65), y+Inches(0.08), lw-Inches(0.9), Inches(0.42), font_size=10.5, color=SLATE700, wrap=True)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.65), lw-Inches(0.2), Inches(0.55), fill_rgb=RGBColor(0xFF,0xF1,0xF2), border_rgb=RGBColor(0xF8,0x71,0x71), border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.65), Pt(3), Inches(0.55), fill_rgb=RED)
add_text(sl, '❌ 登録されていないアカウントでログインしようとすると「アクセスが拒否されました」と表示されます', PAD_L+Inches(0.2), BODY_TOP+Inches(2.73), lw-Inches(0.5), Inches(0.42), font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 7: Step 2 管理画面概要
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 7, TOTAL, '管理画面（/admin）の概要', 'ログイン後に表示される記事一覧ページ')
lw = Inches(3.2)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(1.6), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=RGBColor(0xBF,0xDB,0xFE), border_pt=0.5)
add_text(sl, 'できること', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=BLUE)
for j, item in enumerate(['✅ 記事の一覧表示', '✅ 新規記事の作成', '✅ 記事の編集', '✅ 記事の表示確認', '✅ 記事の削除']):
    add_text(sl, item, PAD_L+Inches(0.15), BODY_TOP+Inches(0.32)+j*Inches(0.22), lw-Inches(0.3), Inches(0.2), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.7), lw, Inches(1.5), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '各ボタンの役割', PAD_L+Inches(0.15), BODY_TOP+Inches(1.78), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(2.05), Inches(0.65), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '表示', PAD_L+Inches(0.22), BODY_TOP+Inches(2.07), Inches(0.5), Inches(0.22), font_size=9, bold=True, color=SLATE900)
add_text(sl, 'サイト上での見た目を確認', PAD_L+Inches(0.85), BODY_TOP+Inches(2.07), lw-Inches(1), Inches(0.22), font_size=9.5, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(2.37), Inches(0.65), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '編集', PAD_L+Inches(0.22), BODY_TOP+Inches(2.39), Inches(0.5), Inches(0.22), font_size=9, bold=True, color=SLATE900)
add_text(sl, 'エディタを開いて編集', PAD_L+Inches(0.85), BODY_TOP+Inches(2.39), lw-Inches(1), Inches(0.22), font_size=9.5, color=SLATE700)
# Right: admin mockup
rx = PAD_L + lw + Inches(0.3)
rw = BODY_W - lw - Inches(0.3)
add_rect(sl, rx, BODY_TOP, rw, BODY_H-Inches(0.1), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.75)
add_text(sl, '記事一覧', rx+Inches(0.2), BODY_TOP+Inches(0.15), Inches(3), Inches(0.3), font_size=14, bold=True, color=SLATE900)
add_rect(sl, rx+rw-Inches(1.4), BODY_TOP+Inches(0.15), Inches(1.2), Inches(0.35), fill_rgb=YELLOW)
add_text(sl, '+ 新規作成', rx+rw-Inches(1.35), BODY_TOP+Inches(0.2), Inches(1.1), Inches(0.25), font_size=9, bold=True, color=SLATE900)
# Article row
add_rect(sl, rx+Inches(0.1), BODY_TOP+Inches(0.6), rw-Inches(0.2), Inches(0.9), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_rect(sl, rx+Inches(0.15), BODY_TOP+Inches(0.65), Inches(1.5), Inches(0.8), fill_rgb=SLATE200)
add_text(sl, '福岡マラソン2026 完走レポート', rx+Inches(1.75), BODY_TOP+Inches(0.67), Inches(4), Inches(0.28), font_size=10, bold=True, color=SLATE900)
add_rect(sl, rx+Inches(1.75), BODY_TOP+Inches(0.95), Inches(0.7), Inches(0.2), fill_rgb=RGBColor(0xDC,0xFC,0xE7))
add_text(sl, '公開', rx+Inches(1.78), BODY_TOP+Inches(0.97), Inches(0.6), Inches(0.17), font_size=7, bold=True, color=GREEN)
add_rect(sl, rx+rw-Inches(1.45), BODY_TOP+Inches(0.68), Inches(0.55), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '表示', rx+rw-Inches(1.4), BODY_TOP+Inches(0.7), Inches(0.45), Inches(0.2), font_size=8, bold=True, color=SLATE900)
add_rect(sl, rx+rw-Inches(0.82), BODY_TOP+Inches(0.68), Inches(0.55), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '編集', rx+rw-Inches(0.77), BODY_TOP+Inches(0.7), Inches(0.45), Inches(0.2), font_size=8, bold=True, color=SLATE900)
# Article row 2
add_rect(sl, rx+Inches(0.1), BODY_TOP+Inches(1.6), rw-Inches(0.2), Inches(0.9), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_rect(sl, rx+Inches(0.15), BODY_TOP+Inches(1.65), Inches(1.5), Inches(0.8), fill_rgb=RGBColor(0xE2,0xE8,0xF0))
add_text(sl, 'トレーニングメニュー2026年版', rx+Inches(1.75), BODY_TOP+Inches(1.67), Inches(4), Inches(0.28), font_size=10, bold=True, color=SLATE900)
add_rect(sl, rx+Inches(1.75), BODY_TOP+Inches(1.97), Inches(0.7), Inches(0.2), fill_rgb=RGBColor(0xFE,0xF0,0x8A))
add_text(sl, '下書き', rx+Inches(1.78), BODY_TOP+Inches(1.99), Inches(0.6), Inches(0.17), font_size=7, bold=True, color=RGBColor(0x92,0x40,0x0E))
add_rect(sl, rx+rw-Inches(1.45), BODY_TOP+Inches(1.68), Inches(0.55), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '表示', rx+rw-Inches(1.4), BODY_TOP+Inches(1.7), Inches(0.45), Inches(0.2), font_size=8, bold=True, color=SLATE900)
add_rect(sl, rx+rw-Inches(0.82), BODY_TOP+Inches(1.68), Inches(0.55), Inches(0.25), fill_rgb=YELLOW)
add_text(sl, '編集', rx+rw-Inches(0.77), BODY_TOP+Inches(1.7), Inches(0.45), Inches(0.2), font_size=8, bold=True, color=SLATE900)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 8: Step 2 新規作成
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 8, TOTAL, '新規記事を作成する', '「+ 新規作成」ボタンから始まります')
steps8 = [
    (BLUE, '管理画面右上の「+ 新規作成」をクリック'),
    (BLUE, 'エディタ画面が開く。タイトル・本文を入力する（次のスライドで詳解）'),
    (GREEN, '「保存」または「公開する」ボタンを押して完了'),
]
lw = Inches(6)
for j, (c, txt) in enumerate(steps8):
    y = BODY_TOP + j * Inches(0.85)
    add_rect(sl, PAD_L, y, Inches(0.4), Inches(0.4), fill_rgb=c)
    add_text(sl, str(j+1), PAD_L+Inches(0.12), y+Inches(0.05), Inches(0.2), Inches(0.3), font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_rect(sl, PAD_L+Inches(0.5), y, lw-Inches(0.6), Inches(0.55), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, txt, PAD_L+Inches(0.65), y+Inches(0.08), lw-Inches(0.9), Inches(0.42), font_size=10.5, color=SLATE700, wrap=True)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.65), lw-Inches(0.2), Inches(0.5), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.65), Pt(3), Inches(0.5), fill_rgb=BLUE)
add_text(sl, '📝 まずは「下書き保存」して、後から内容を確認してから「公開する」でもOK', PAD_L+Inches(0.2), BODY_TOP+Inches(2.73), lw-Inches(0.5), Inches(0.35), font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 9: Step 2 編集・削除
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 9, TOTAL, '既存記事の編集・削除', '一覧の各記事にある操作ボタンを使います')
lw = Inches(5.5)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(1.8), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '操作ボタンの説明', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(0.38), Inches(0.65), Inches(0.28), fill_rgb=YELLOW)
add_text(sl, '表示', PAD_L+Inches(0.2), BODY_TOP+Inches(0.41), Inches(0.55), Inches(0.22), font_size=10, bold=True, color=SLATE900)
add_text(sl, '公開ページをブラウザで開いて確認。下書きも確認できます', PAD_L+Inches(0.9), BODY_TOP+Inches(0.41), lw-Inches(1.1), Inches(0.25), font_size=10, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(0.78), Inches(0.65), Inches(0.28), fill_rgb=YELLOW)
add_text(sl, '編集', PAD_L+Inches(0.2), BODY_TOP+Inches(0.81), Inches(0.55), Inches(0.22), font_size=10, bold=True, color=SLATE900)
add_text(sl, 'エディタを開いてタイトル・本文・設定を変更できます', PAD_L+Inches(0.9), BODY_TOP+Inches(0.81), lw-Inches(1.1), Inches(0.25), font_size=10, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(1.18), Inches(0.65), Inches(0.28), fill_rgb=RGBColor(0xFE,0xE2,0xE2))
add_text(sl, '削除', PAD_L+Inches(0.2), BODY_TOP+Inches(1.21), Inches(0.55), Inches(0.22), font_size=10, bold=True, color=RED)
add_text(sl, '編集画面の「⋯」→「削除」から。元に戻せません', PAD_L+Inches(0.9), BODY_TOP+Inches(1.21), lw-Inches(1.1), Inches(0.25), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.95), lw, Inches(0.55), fill_rgb=RGBColor(0xFF,0xF1,0xF2), border_rgb=RED, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.95), Pt(3), Inches(0.55), fill_rgb=RED)
add_text(sl, '🗑️ 削除したデータは復元できません。慎重に操作してください', PAD_L+Inches(0.2), BODY_TOP+Inches(2.05), lw-Inches(0.4), Inches(0.35), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.6), lw, Inches(0.5), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.6), Pt(3), Inches(0.5), fill_rgb=BLUE)
add_text(sl, '💡 記事の公開・非公開も編集画面から変更できます', PAD_L+Inches(0.2), BODY_TOP+Inches(2.7), lw-Inches(0.4), Inches(0.3), font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 10: エディタ画面構成
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 10, TOTAL, 'エディタの画面構成', 'フルスクリーンの Note スタイルエディタが開きます')
labels = [
    ('① トップバー', '閉じる・保存・公開するボタン', RGBColor(0xEB,0xF5,0xFF), RGBColor(0xBF,0xDB,0xFE), BLUE),
    ('② 左サイドバー', '書式ボタン・ショートカット一覧', RGBColor(0xF0,0xFD,0xF4), RGBColor(0xBB,0xF7,0xD0), GREEN),
    ('③ タイトル', '記事のタイトルを入力', RGBColor(0xFD,0xF4,0xFF), RGBColor(0xE9,0xD5,0xFF), RGBColor(0x7C,0x3A,0xED)),
    ('④ 本文エリア', 'Markdown で本文を入力', RGBColor(0xFF,0xF7,0xED), RGBColor(0xFE,0xD7,0xAA), RGBColor(0xEA,0x58,0x0C)),
]
lw = Inches(2.7)
for j, (label, desc, bg, border, tc) in enumerate(labels):
    y = BODY_TOP + j * Inches(0.82)
    add_rect(sl, PAD_L, y, lw, Inches(0.72), fill_rgb=bg, border_rgb=border, border_pt=0.75)
    add_text(sl, label, PAD_L+Inches(0.15), y+Inches(0.08), lw-Inches(0.3), Inches(0.25), font_size=10, bold=True, color=tc)
    add_text(sl, desc, PAD_L+Inches(0.15), y+Inches(0.36), lw-Inches(0.3), Inches(0.3), font_size=9.5, color=SLATE700)
# Editor mockup on right
rx = PAD_L + lw + Inches(0.3)
rw = BODY_W - lw - Inches(0.3)
add_rect(sl, rx, BODY_TOP, rw, BODY_H-Inches(0.1), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.75)
# topbar
add_rect(sl, rx, BODY_TOP, rw, Inches(0.45), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.5)
add_rect(sl, rx+Inches(0.1), BODY_TOP+Inches(0.1), Inches(0.75), Inches(0.25), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '✕ 閉じる', rx+Inches(0.13), BODY_TOP+Inches(0.13), Inches(0.7), Inches(0.2), font_size=7, color=SLATE500)
add_rect(sl, rx+rw-Inches(1.6), BODY_TOP+Inches(0.1), Inches(0.55), Inches(0.25), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '保存', rx+rw-Inches(1.57), BODY_TOP+Inches(0.13), Inches(0.5), Inches(0.2), font_size=7, color=SLATE700)
add_rect(sl, rx+rw-Inches(0.95), BODY_TOP+Inches(0.1), Inches(0.75), Inches(0.25), fill_rgb=BLUE)
add_text(sl, '公開する', rx+rw-Inches(0.92), BODY_TOP+Inches(0.13), Inches(0.7), Inches(0.2), font_size=7, bold=True, color=WHITE)
# sidebar
add_rect(sl, rx, BODY_TOP+Inches(0.45), Inches(0.5), BODY_H-Inches(0.55), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '☰', rx+Inches(0.13), BODY_TOP+Inches(0.5), Inches(0.25), Inches(0.25), font_size=12, color=SLATE400)
# wide sidebar
add_rect(sl, rx+Inches(0.5), BODY_TOP+Inches(0.45), Inches(1.3), BODY_H-Inches(0.55), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '書式: H2 H3 B S ❝ • 1. 🔗 🖼', rx+Inches(0.55), BODY_TOP+Inches(0.5), Inches(1.2), Inches(0.3), font_size=6.5, color=SLATE500)
add_text(sl, '⌘S 保存 ⌘Z 元に戻す ⌘Y やり直し', rx+Inches(0.55), BODY_TOP+Inches(1.0), Inches(1.2), Inches(0.4), font_size=6.5, color=SLATE500)
# editor area
add_text(sl, 'タイトルを入力してください', rx+Inches(1.9), BODY_TOP+Inches(0.55), rw-Inches(2.1), Inches(0.3), font_size=13, bold=True, color=SLATE900)
add_rect(sl, rx+Inches(1.9), BODY_TOP+Inches(0.9), rw-Inches(2.1), Pt(1), fill_rgb=SLATE200)
add_text(sl, 'Markdown / HTML', rx+Inches(1.9), BODY_TOP+Inches(0.95), Inches(1.5), Inches(0.2), font_size=7, color=BLUE)
add_text(sl, '## 見出し\n本文のテキストをここに入力...', rx+Inches(1.9), BODY_TOP+Inches(1.2), rw-Inches(2.1), Inches(1.5), font_size=9, color=SLATE500)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 11: 本文エリアの操作
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 11, TOTAL, '本文エリアの操作', '左サイドバーのボタンまたはキーボードショートカットで書式を挿入できます')
lw = Inches(5)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(1.9), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'サイドバーの書式ボタン', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
btns = [('H2','見出し2'),('H3','見出し3'),('B','太字'),('S̶','取り消し線'),('❝','引用'),('•','箇条書き'),('1.','番号付き'),('🔗','リンク'),('🖼','画像'),('</>','コード')]
col_w2 = (lw - Inches(0.3)) / 2
for j, (btn, desc) in enumerate(btns):
    col = j % 2
    row = j // 2
    bx = PAD_L + Inches(0.15) + col * col_w2
    by = BODY_TOP + Inches(0.35) + row * Inches(0.3)
    add_rect(sl, bx, by, Inches(0.3), Inches(0.22), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, btn, bx+Inches(0.03), by+Inches(0.02), Inches(0.25), Inches(0.18), font_size=7, bold=True, color=SLATE700)
    add_text(sl, desc, bx+Inches(0.38), by+Inches(0.03), col_w2-Inches(0.5), Inches(0.18), font_size=8.5, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.98), lw, Inches(0.75), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_text(sl, 'キーボードショートカット', PAD_L+Inches(0.15), BODY_TOP+Inches(2.05), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=BLUE)
shortcuts = [('⌘S','保存'),('⌘Z','元に戻す'),('⌘Y','やり直し')]
for j, (key, desc) in enumerate(shortcuts):
    kx = PAD_L + Inches(0.2) + j * Inches(1.5)
    add_rect(sl, kx, BODY_TOP+Inches(2.3), Inches(0.4), Inches(0.22), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, key, kx+Inches(0.03), BODY_TOP+Inches(2.32), Inches(0.35), Inches(0.18), font_size=7.5, bold=True, color=SLATE700)
    add_text(sl, desc, kx+Inches(0.48), BODY_TOP+Inches(2.32), Inches(1), Inches(0.18), font_size=9, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 12: 設定パネル
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 12, TOTAL, '記事の設定（⋯ メニュー）', 'トップバーの「⋯」ボタンからSlug・日付・抜粋を設定します')
lw = Inches(5.5)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(2.3), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '設定できる項目', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
items12 = [
    ('Slug（スラッグ）', 'URLに使われる識別子。例: fukuoka-marathon-2026'),
    ('日付', '記事の公開日。例: 2026-03-01'),
    ('抜粋', '一覧ページに表示される短い説明文'),
]
for j, (label, desc) in enumerate(items12):
    y = BODY_TOP + Inches(0.38) + j * Inches(0.62)
    add_text(sl, label, PAD_L+Inches(0.15), y, lw-Inches(0.3), Inches(0.25), font_size=11, bold=True, color=SLATE900)
    add_text(sl, desc, PAD_L+Inches(0.15), y+Inches(0.27), lw-Inches(0.3), Inches(0.28), font_size=9.5, color=SLATE500)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.38), lw, Inches(0.5), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.38), Pt(3), Inches(0.5), fill_rgb=BLUE)
add_text(sl, '💡 Slug は英数字・ハイフンのみ使用してください。日本語は使えません', PAD_L+Inches(0.2), BODY_TOP+Inches(2.48), lw-Inches(0.4), Inches(0.3), font_size=10, color=SLATE700)
# Modal mockup
rx = PAD_L + lw + Inches(0.3)
rw = BODY_W - lw - Inches(0.3)
add_rect(sl, rx, BODY_TOP, rw, BODY_H-Inches(0.1), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=1)
add_text(sl, '記事の設定', rx+Inches(0.2), BODY_TOP+Inches(0.15), rw-Inches(0.4), Inches(0.3), font_size=12, bold=True, color=SLATE900)
add_rect(sl, rx+rw-Inches(0.4), BODY_TOP+Inches(0.15), Inches(0.25), Inches(0.25), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '✕', rx+rw-Inches(0.38), BODY_TOP+Inches(0.17), Inches(0.2), Inches(0.2), font_size=8, color=SLATE400)
for j, (label, val) in enumerate([('Slug', 'fukuoka-marathon-2026'), ('日付', '2026-03-01'), ('抜粋', '今年の福岡マラソンの完走記録です。')]):
    y = BODY_TOP + Inches(0.55) + j * Inches(0.75)
    add_text(sl, label, rx+Inches(0.2), y, rw-Inches(0.4), Inches(0.2), font_size=8, bold=True, color=SLATE500)
    add_rect(sl, rx+Inches(0.2), y+Inches(0.22), rw-Inches(0.4), Inches(0.35), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, val, rx+Inches(0.3), y+Inches(0.27), rw-Inches(0.6), Inches(0.25), font_size=9, color=SLATE900)
add_rect(sl, rx+rw-Inches(1.1), BODY_TOP+BODY_H-Inches(0.65), Inches(0.75), Inches(0.3), fill_rgb=BLUE)
add_text(sl, '保存', rx+rw-Inches(1.05), BODY_TOP+BODY_H-Inches(0.6), Inches(0.65), Inches(0.22), font_size=9, bold=True, color=WHITE)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 13: フォーム入力のポイント
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 13, TOTAL, 'フォーム入力のポイント', 'タイトル・本文・設定をもれなく入力しましょう')
col3_w = (BODY_W - Inches(0.2)) / 3
cols13 = [
    ('① タイトル', 'text-2xl font-bold color=BLUE',
     '記事の見出しになります。検索結果にも表示されるのでわかりやすくつけましょう',
     '例:\n福岡マラソン2026 完走レポート',
     RGBColor(0xEB,0xF5,0xFF), RGBColor(0xBF,0xDB,0xFE), BLUE),
    ('② 本文', '',
     'Markdown 記法で書きます（次のスライドで詳解）。サイドバーの書式ボタンも活用できます',
     '## 見出し\n本文テキスト\n**太字**',
     RGBColor(0xF0,0xFD,0xF4), RGBColor(0xBB,0xF7,0xD0), GREEN),
    ('③ 設定（⋯）', '',
     'Slug・日付・抜粋を設定。Slug はURLになるため英数字とハイフンのみ',
     'slug: fukuoka-2026\ndate: 2026-03-01\nexcerpt: 概要文...',
     RGBColor(0xFD,0xF4,0xFF), RGBColor(0xE9,0xD5,0xFF), RGBColor(0x7C,0x3A,0xED)),
]
for i, (label, _, desc, example, bg, border, tc) in enumerate(cols13):
    lx = PAD_L + i * (col3_w + Inches(0.1))
    add_rect(sl, lx, BODY_TOP, col3_w, BODY_H-Inches(0.1), fill_rgb=bg, border_rgb=border, border_pt=0.75)
    add_rect(sl, lx, BODY_TOP, col3_w, Pt(3), fill_rgb=tc)
    add_text(sl, label, lx+Inches(0.15), BODY_TOP+Inches(0.1), col3_w-Inches(0.3), Inches(0.25), font_size=9, bold=True, color=tc)
    add_text(sl, desc, lx+Inches(0.15), BODY_TOP+Inches(0.42), col3_w-Inches(0.3), Inches(1.5), font_size=10, color=SLATE700, wrap=True)
    add_rect(sl, lx+Inches(0.15), BODY_TOP+Inches(2.0), col3_w-Inches(0.3), Inches(1.0), fill_rgb=WHITE, border_rgb=border, border_pt=0.5)
    add_text(sl, example, lx+Inches(0.2), BODY_TOP+Inches(2.1), col3_w-Inches(0.45), Inches(0.85), font_size=9, color=SLATE500, wrap=True)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 14: タイトルとSlug
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 14, TOTAL, 'タイトルとSlug の入力', 'タイトルは日本語OK、Slug は英数字のみ')
lw = Inches(5.5)
add_rect(sl, PAD_L, BODY_TOP, lw, Inches(1.1), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'タイトルのポイント', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
for j, t in enumerate(['✅ 日本語でわかりやすく書く', '✅ 記事の内容を端的に表す', '✅ 長すぎず30文字程度を目安に']):
    add_text(sl, t, PAD_L+Inches(0.15), BODY_TOP+Inches(0.35)+j*Inches(0.22), lw-Inches(0.3), Inches(0.2), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.2), lw, Inches(1.3), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'Slug のルール', PAD_L+Inches(0.15), BODY_TOP+Inches(1.28), lw-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
for j, t in enumerate(['✅ 英小文字・数字・ハイフン（-）のみ', '✅ スペースは使用不可', '✅ 他の記事と重複しない一意の値', '❌ 日本語、大文字、アンダースコアは不可']):
    add_text(sl, t, PAD_L+Inches(0.15), BODY_TOP+Inches(1.55)+j*Inches(0.22), lw-Inches(0.3), Inches(0.2), font_size=10, color=SLATE700 if '✅' in t else RED)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.6), lw, Inches(0.4), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.6), Pt(3), Inches(0.4), fill_rgb=BLUE)
add_text(sl, '例: fukuoka-marathon-2026-report', PAD_L+Inches(0.2), BODY_TOP+Inches(2.7), lw-Inches(0.4), Inches(0.25), font_size=10, bold=True, color=SLATE900)

# ─────────────────────────────────────────────────────────────────────────────
# Slides 15-23: Markdown slides (text-heavy, consistent layout)
# ─────────────────────────────────────────────────────────────────────────────
def md_slide(prs, num, title, subtitle, left_content, right_content):
    sl = new_blank_slide(prs)
    add_slide_header(sl, num, TOTAL, title, subtitle)
    # left
    add_rect(sl, PAD_L, BODY_TOP, BODY_W/2-Inches(0.15), BODY_H-Inches(0.1), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, left_content, PAD_L+Inches(0.15), BODY_TOP+Inches(0.15), BODY_W/2-Inches(0.45), BODY_H-Inches(0.4), font_size=10.5, color=SLATE700, wrap=True)
    # right
    add_rect(sl, PAD_L+BODY_W/2+Inches(0.15), BODY_TOP, BODY_W/2-Inches(0.15), BODY_H-Inches(0.1), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, right_content, PAD_L+BODY_W/2+Inches(0.3), BODY_TOP+Inches(0.15), BODY_W/2-Inches(0.45), BODY_H-Inches(0.4), font_size=10.5, color=SLATE700, wrap=True)
    return sl

# Slide 15: Markdownとは
sl = new_blank_slide(prs)
add_slide_header(sl, 15, TOTAL, 'Markdown とは？', 'テキストに記号を付けるだけで見出しや太字などを表現できる記法')
add_rect(sl, PAD_L, BODY_TOP, Inches(5), Inches(1.8), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=RGBColor(0xBF,0xDB,0xFE), border_pt=0.5)
add_text(sl, 'Markdown の特徴', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), Inches(4.7), Inches(0.22), font_size=8, bold=True, color=BLUE)
for j, t in enumerate(['✅ プレーンテキストで書く','✅ 覚えることが少ない（記号10個程度）','✅ 自動的に HTML に変換される','✅ エンジニア以外でも使いやすい']):
    add_text(sl, t, PAD_L+Inches(0.15), BODY_TOP+Inches(0.38)+j*Inches(0.33), Inches(4.7), Inches(0.28), font_size=11, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.88), Inches(5), Inches(0.55), fill_rgb=RGBColor(0xF0,0xFD,0xF4), border_rgb=GREEN, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.88), Pt(3), Inches(0.55), fill_rgb=GREEN)
add_text(sl, '💡 WordPressのビジュアルエディタとは違い、記号を直接タイプします。慣れると素早く書けます', PAD_L+Inches(0.2), BODY_TOP+Inches(1.98), Inches(4.7), Inches(0.38), font_size=10, color=SLATE700)
# Code comparison
rw15 = BODY_W - Inches(5.2)
rx15 = PAD_L + Inches(5.2)
add_rect(sl, rx15, BODY_TOP, rw15/2-Inches(0.05), BODY_H-Inches(0.1), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'Markdown で書く', rx15+Inches(0.1), BODY_TOP+Inches(0.08), rw15/2-Inches(0.2), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_text(sl, '# 大見出し\n## 中見出し\n\n普通の文章です。\n\n**太字テキスト**\n*斜体テキスト*\n\n- リスト項目1\n- リスト項目2', rx15+Inches(0.1), BODY_TOP+Inches(0.38), rw15/2-Inches(0.2), BODY_H-Inches(0.6), font_size=9.5, color=SLATE700)
add_rect(sl, rx15+rw15/2+Inches(0.05), BODY_TOP, rw15/2-Inches(0.05), BODY_H-Inches(0.1), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'サイト上での表示', rx15+rw15/2+Inches(0.15), BODY_TOP+Inches(0.08), rw15/2-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_text(sl, '大見出し', rx15+rw15/2+Inches(0.15), BODY_TOP+Inches(0.38), rw15/2-Inches(0.3), Inches(0.35), font_size=16, bold=True, color=SLATE900)
add_text(sl, '中見出し', rx15+rw15/2+Inches(0.15), BODY_TOP+Inches(0.78), rw15/2-Inches(0.3), Inches(0.3), font_size=13, bold=True, color=SLATE800 if False else SLATE700)
add_text(sl, '普通の文章です。\n\n太字テキスト\n斜体テキスト\n\n・リスト項目1\n・リスト項目2', rx15+rw15/2+Inches(0.15), BODY_TOP+Inches(1.15), rw15/2-Inches(0.3), BODY_H-Inches(1.5), font_size=10, color=SLATE700)

SLATE800 = RGBColor(0x1E, 0x29, 0x3B)

# Slide 16: 見出し
sl = new_blank_slide(prs)
add_slide_header(sl, 16, TOTAL, '見出し（# ハッシュ記号）', '# の数で見出しのレベルが変わります')
half16 = (BODY_W - Inches(0.2)) / 2
add_rect(sl, PAD_L, BODY_TOP, half16, BODY_H-Inches(0.8), fill_rgb=RGBColor(0xF8,0xFA,0xFC), border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'Markdown 入力', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half16-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_text(sl, '# 大見出し（H1）\n## 中見出し（H2）\n### 小見出し（H3）\n#### 小小見出し（H4）', PAD_L+Inches(0.15), BODY_TOP+Inches(0.38), half16-Inches(0.3), Inches(2.5), font_size=12, color=SLATE700)
rx16 = PAD_L + half16 + Inches(0.2)
add_rect(sl, rx16, BODY_TOP, half16, BODY_H-Inches(0.8), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '表示結果', rx16+Inches(0.15), BODY_TOP+Inches(0.08), half16-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_text(sl, '大見出し（H1）', rx16+Inches(0.15), BODY_TOP+Inches(0.38), half16-Inches(0.3), Inches(0.45), font_size=20, bold=True, color=SLATE900)
add_text(sl, '中見出し（H2）', rx16+Inches(0.15), BODY_TOP+Inches(0.88), half16-Inches(0.3), Inches(0.38), font_size=16, bold=True, color=SLATE800)
add_text(sl, '小見出し（H3）', rx16+Inches(0.15), BODY_TOP+Inches(1.3), half16-Inches(0.3), Inches(0.32), font_size=13, bold=True, color=SLATE700)
add_text(sl, '小小見出し（H4）', rx16+Inches(0.15), BODY_TOP+Inches(1.66), half16-Inches(0.3), Inches(0.28), font_size=11, bold=True, color=SLATE600 if False else SLATE500)
add_rect(sl, PAD_L, BODY_TOP+BODY_H-Inches(0.73), BODY_W, Inches(0.55), fill_rgb=RGBColor(0xFF,0xFB,0xEB), border_rgb=RGBColor(0xFB,0xBF,0x24), border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+BODY_H-Inches(0.73), Pt(3), Inches(0.55), fill_rgb=RGBColor(0xF5,0x9E,0x0B))
add_text(sl, '⚠️ # の後に半角スペースを入れないと見出しとして認識されません。「# 見出し」✅ ／「#見出し」❌', PAD_L+Inches(0.2), BODY_TOP+BODY_H-Inches(0.62), BODY_W-Inches(0.4), Inches(0.38), font_size=10, color=SLATE700)

SLATE600 = RGBColor(0x47, 0x55, 0x69)

# Slide 17: 段落と改行
sl = new_blank_slide(prs)
add_slide_header(sl, 17, TOTAL, '段落と改行', 'Markdown では「空行」が段落の区切りになります')
half17 = (BODY_W - Inches(0.2)) / 2
for col, (title17, inp, out) in enumerate([
    ('段落（空行で区切る）', '一段落目のテキスト。\n\n二段落目のテキスト。', '一段落目のテキスト。\n\n（空行後）\n\n二段落目のテキスト。'),
    ('改行（行末スペース2つ）', '1行目（スペース2つ）\n2行目', '1行目\n↵ 改行\n2行目'),
]):
    lx = PAD_L + col * (half17 + Inches(0.2))
    add_rect(sl, lx, BODY_TOP, half17, BODY_H-Inches(0.5), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, title17, lx+Inches(0.15), BODY_TOP+Inches(0.08), half17-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
    add_text(sl, '入力:', lx+Inches(0.15), BODY_TOP+Inches(0.38), half17-Inches(0.3), Inches(0.2), font_size=8, color=SLATE400)
    add_rect(sl, lx+Inches(0.15), BODY_TOP+Inches(0.6), half17-Inches(0.3), Inches(0.85), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, inp, lx+Inches(0.2), BODY_TOP+Inches(0.65), half17-Inches(0.45), Inches(0.75), font_size=9.5, color=SLATE700)
    add_text(sl, '表示:', lx+Inches(0.15), BODY_TOP+Inches(1.55), half17-Inches(0.3), Inches(0.2), font_size=8, color=SLATE400)
    add_rect(sl, lx+Inches(0.15), BODY_TOP+Inches(1.77), half17-Inches(0.3), Inches(1.0), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, out, lx+Inches(0.2), BODY_TOP+Inches(1.82), half17-Inches(0.45), Inches(0.9), font_size=9.5, color=SLATE700)

# Slide 18: テキスト装飾
sl = new_blank_slide(prs)
add_slide_header(sl, 18, TOTAL, 'テキスト装飾', '太字・斜体・取り消し線・インラインコード')
add_rect(sl, PAD_L, BODY_TOP, Inches(7), BODY_H-Inches(0.1), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '記法と表示', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), Inches(6.7), Inches(0.22), font_size=8, bold=True, color=SLATE400)
rows18 = [
    ('**太字テキスト**', '太字テキスト'),
    ('*斜体テキスト*', '斜体テキスト'),
    ('~~取り消し線~~', '取り消し線'),
    ('`コード`', 'コード'),
]
for j, (md, disp) in enumerate(rows18):
    y = BODY_TOP + Inches(0.4) + j * Inches(0.72)
    add_rect(sl, PAD_L+Inches(0.15), y, Inches(3), Inches(0.5), fill_rgb=SLATE200, border_rgb=SLATE200, border_pt=0)
    add_text(sl, md, PAD_L+Inches(0.2), y+Inches(0.1), Inches(2.85), Inches(0.32), font_size=11, bold=True, color=SLATE700)
    add_text(sl, '→', PAD_L+Inches(3.3), y+Inches(0.12), Inches(0.4), Inches(0.28), font_size=14, color=SLATE400, align=PP_ALIGN.CENTER)
    add_text(sl, disp, PAD_L+Inches(3.75), y+Inches(0.1), Inches(3), Inches(0.32), font_size=12, bold=(j==0), color=SLATE900)
rx18 = PAD_L + Inches(7.2)
rw18 = BODY_W - Inches(7.2)
add_rect(sl, rx18, BODY_TOP, rw18, BODY_H-Inches(0.1), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=RGBColor(0xBF,0xDB,0xFE), border_pt=0.5)
add_text(sl, '組み合わせ', rx18+Inches(0.15), BODY_TOP+Inches(0.08), rw18-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=BLUE)
add_text(sl, '***太字斜体***\n→ 太字かつ斜体', rx18+Inches(0.15), BODY_TOP+Inches(0.38), rw18-Inches(0.3), Inches(0.8), font_size=10, color=SLATE700)
add_rect(sl, rx18, BODY_TOP+Inches(1.2), rw18, Inches(1.3), fill_rgb=RGBColor(0xFF,0xFB,0xEB), border_rgb=RGBColor(0xFB,0xBF,0x24), border_pt=0.5)
add_rect(sl, rx18, BODY_TOP+Inches(1.2), Pt(3), Inches(1.3), fill_rgb=RGBColor(0xF5,0x9E,0x0B))
add_text(sl, '注意:\n・** は半角アスタリスク2つ\n・開く記号と閉じる記号をセットで\n・日本語の中に入れてもOK', rx18+Inches(0.2), BODY_TOP+Inches(1.28), rw18-Inches(0.35), Inches(1.1), font_size=9.5, color=SLATE700)

# Slide 19: リスト
sl = new_blank_slide(prs)
add_slide_header(sl, 19, TOTAL, 'リスト（箇条書き・番号付き）', '- または 1. で始める行がリストになります')
half19 = (BODY_W - Inches(0.2)) / 2
for col, (title19, inp, out) in enumerate([
    ('箇条書きリスト', '- 項目1\n- 項目2\n  - ネスト\n- 項目3', '・項目1\n・項目2\n    ・ネスト\n・項目3'),
    ('番号付きリスト', '1. 手順1\n2. 手順2\n3. 手順3', '1. 手順1\n2. 手順2\n3. 手順3'),
]):
    lx = PAD_L + col * (half19 + Inches(0.2))
    add_rect(sl, lx, BODY_TOP, half19, BODY_H-Inches(0.5), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, title19, lx+Inches(0.15), BODY_TOP+Inches(0.08), half19-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
    add_text(sl, '入力:', lx+Inches(0.15), BODY_TOP+Inches(0.38), Inches(1), Inches(0.2), font_size=8, color=SLATE400)
    add_rect(sl, lx+Inches(0.15), BODY_TOP+Inches(0.6), half19-Inches(0.3), Inches(1.2), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, inp, lx+Inches(0.2), BODY_TOP+Inches(0.65), half19-Inches(0.45), Inches(1.1), font_size=10, color=SLATE700)
    add_text(sl, '表示:', lx+Inches(0.15), BODY_TOP+Inches(1.9), Inches(1), Inches(0.2), font_size=8, color=SLATE400)
    add_rect(sl, lx+Inches(0.15), BODY_TOP+Inches(2.12), half19-Inches(0.3), Inches(1.0), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, out, lx+Inches(0.2), BODY_TOP+Inches(2.17), half19-Inches(0.45), Inches(0.9), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+BODY_H-Inches(0.43), BODY_W, Inches(0.38), fill_rgb=RGBColor(0xFF,0xFB,0xEB), border_rgb=RGBColor(0xFB,0xBF,0x24), border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+BODY_H-Inches(0.43), Pt(3), Inches(0.38), fill_rgb=RGBColor(0xF5,0x9E,0x0B))
add_text(sl, '⚠️ 「-」の後に半角スペース必須。スペース2つでネスト。番号付きは自動で番号が振られる', PAD_L+Inches(0.2), BODY_TOP+BODY_H-Inches(0.35), BODY_W-Inches(0.4), Inches(0.28), font_size=10, color=SLATE700)

# Slide 20: リンクと画像
sl = new_blank_slide(prs)
add_slide_header(sl, 20, TOTAL, 'リンクと画像', '[ ] と ( ) の組み合わせで記述します')
half20 = (BODY_W - Inches(0.2)) / 2
add_rect(sl, PAD_L, BODY_TOP, half20, Inches(1.5), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'リンク', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half20-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
add_text(sl, '[リンクテキスト](URL)', PAD_L+Inches(0.15), BODY_TOP+Inches(0.38), half20-Inches(0.3), Inches(0.28), font_size=11, color=SLATE700)
add_text(sl, '→ リンクテキスト（青色・下線）', PAD_L+Inches(0.15), BODY_TOP+Inches(0.7), half20-Inches(0.3), Inches(0.25), font_size=11, color=BLUE)
add_text(sl, '[公式サイト](https://example.com)', PAD_L+Inches(0.15), BODY_TOP+Inches(1.0), half20-Inches(0.3), Inches(0.25), font_size=11, color=SLATE700)
add_text(sl, '→ 公式サイト', PAD_L+Inches(0.15), BODY_TOP+Inches(1.25), half20-Inches(0.3), Inches(0.22), font_size=11, color=BLUE)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.6), half20, Inches(1.7), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '画像（サイドバーの🖼ボタン推奨）', PAD_L+Inches(0.15), BODY_TOP+Inches(1.68), half20-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
add_text(sl, '![代替テキスト](画像のURL)', PAD_L+Inches(0.15), BODY_TOP+Inches(1.98), half20-Inches(0.3), Inches(0.28), font_size=11, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(2.35), Inches(1.2), Inches(0.7), fill_rgb=SLATE200, border_rgb=SLATE200, border_pt=0)
add_text(sl, '📷', PAD_L+Inches(0.55), BODY_TOP+Inches(2.55), Inches(0.4), Inches(0.3), font_size=16, color=SLATE400, align=PP_ALIGN.CENTER)
add_text(sl, '← こんな感じで表示される', PAD_L+Inches(1.45), BODY_TOP+Inches(2.55), half20-Inches(1.6), Inches(0.25), font_size=9, color=SLATE500)
rx20 = PAD_L + half20 + Inches(0.2)
rw20 = BODY_W - half20 - Inches(0.2)
add_rect(sl, rx20, BODY_TOP, rw20, Inches(1.4), fill_rgb=RGBColor(0xEB,0xF5,0xFF), border_rgb=BLUE, border_pt=0.5)
add_rect(sl, rx20, BODY_TOP, Pt(3), Inches(1.4), fill_rgb=BLUE)
add_text(sl, '画像アップロードの手順', rx20+Inches(0.2), BODY_TOP+Inches(0.08), rw20-Inches(0.35), Inches(0.22), font_size=9, bold=True, color=BLUE)
for j, t in enumerate(['① サイドバーの 🖼 ボタンをクリック', '② ファイルを選択してアップロード', '③ 自動的に Markdown が挿入される']):
    add_text(sl, t, rx20+Inches(0.2), BODY_TOP+Inches(0.38)+j*Inches(0.3), rw20-Inches(0.35), Inches(0.25), font_size=10, color=SLATE700)
add_rect(sl, rx20, BODY_TOP+Inches(1.5), rw20, Inches(1.7), fill_rgb=RGBColor(0xFF,0xFB,0xEB), border_rgb=RGBColor(0xFB,0xBF,0x24), border_pt=0.5)
add_rect(sl, rx20, BODY_TOP+Inches(1.5), Pt(3), Inches(1.7), fill_rgb=RGBColor(0xF5,0x9E,0x0B))
add_text(sl, '注意:\n・画像は必ず代替テキストを書く\n・外部URLの画像は表示されないことがある\n・大きすぎる画像はアップロード前に圧縮推奨', rx20+Inches(0.2), BODY_TOP+Inches(1.6), rw20-Inches(0.35), Inches(1.5), font_size=10, color=SLATE700)

# Slide 21: 引用とコード
sl = new_blank_slide(prs)
add_slide_header(sl, 21, TOTAL, '引用ブロックとコード', '> で引用、バッククォートでコードを表示')
half21 = (BODY_W - Inches(0.2)) / 2
add_rect(sl, PAD_L, BODY_TOP, half21, Inches(1.3), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '引用ブロック（>）', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half21-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
add_text(sl, '入力: > 引用テキストです。\n       > 続けて書けます。', PAD_L+Inches(0.15), BODY_TOP+Inches(0.35), half21-Inches(0.3), Inches(0.5), font_size=10, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(0.9), Pt(3), Inches(0.35), fill_rgb=SLATE400)
add_text(sl, '引用テキストです。続けて書けます。', PAD_L+Inches(0.3), BODY_TOP+Inches(0.93), half21-Inches(0.5), Inches(0.3), font_size=10, color=SLATE600)
rx21 = PAD_L + half21 + Inches(0.2)
rw21 = BODY_W - half21 - Inches(0.2)
add_rect(sl, rx21, BODY_TOP, rw21, Inches(0.9), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'インラインコード（`）', rx21+Inches(0.15), BODY_TOP+Inches(0.08), rw21-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
add_text(sl, '入力: `npm install`', rx21+Inches(0.15), BODY_TOP+Inches(0.35), rw21-Inches(0.3), Inches(0.25), font_size=10, color=SLATE700)
add_rect(sl, rx21+Inches(0.15), BODY_TOP+Inches(0.62), Inches(1.3), Inches(0.25), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'npm install', rx21+Inches(0.2), BODY_TOP+Inches(0.65), Inches(1.2), Inches(0.2), font_size=9.5, bold=True, color=SLATE900)
add_rect(sl, rx21, BODY_TOP+Inches(1.0), rw21, Inches(1.6), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, 'コードブロック（``` 3つ）', rx21+Inches(0.15), BODY_TOP+Inches(1.08), rw21-Inches(0.3), Inches(0.22), font_size=8.5, bold=True, color=SLATE400)
add_text(sl, '```javascript\nconst x = 1;\nconsole.log(x);\n```', rx21+Inches(0.15), BODY_TOP+Inches(1.35), rw21-Inches(0.3), Inches(0.75), font_size=9.5, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(2.7), BODY_W, Inches(0.5), fill_rgb=RGBColor(0x1E,0x29,0x3B))
add_text(sl, 'const x = 1;\nconsole.log(x);', PAD_L+Inches(0.2), BODY_TOP+Inches(2.75), BODY_W-Inches(0.4), Inches(0.4), font_size=10, color=RGBColor(0x86,0xEF,0xAC))

# Slide 22: 表
sl = new_blank_slide(prs)
add_slide_header(sl, 22, TOTAL, '表（テーブル）', '| パイプ記号 | でセルを区切ります')
half22 = (BODY_W - Inches(0.2)) / 2
add_rect(sl, PAD_L, BODY_TOP, half22, BODY_H-Inches(0.1), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '入力', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half22-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_text(sl, '| 名前 | タイム | 順位 |\n|:-----|:------:|-----:|\n| 田中 | 3:45:00 | 1位 |\n| 鈴木 | 4:02:30 | 2位 |\n| 佐藤 | 4:15:10 | 3位 |', PAD_L+Inches(0.15), BODY_TOP+Inches(0.38), half22-Inches(0.3), Inches(1.8), font_size=10, color=SLATE700)
add_text(sl, ':---  左揃え\n:---: 中央揃え\n---:  右揃え', PAD_L+Inches(0.15), BODY_TOP+Inches(2.3), half22-Inches(0.3), Inches(0.8), font_size=9.5, color=SLATE500)
rx22 = PAD_L + half22 + Inches(0.2)
rw22 = BODY_W - half22 - Inches(0.2)
add_rect(sl, rx22, BODY_TOP, rw22, BODY_H-Inches(0.1), fill_rgb=WHITE, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '表示結果', rx22+Inches(0.15), BODY_TOP+Inches(0.08), rw22-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
# Table header
add_rect(sl, rx22+Inches(0.15), BODY_TOP+Inches(0.38), rw22-Inches(0.3), Inches(0.32), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
col22_w = (rw22-Inches(0.45)) / 3
for ci, (h, align) in enumerate([('名前', PP_ALIGN.LEFT), ('タイム', PP_ALIGN.CENTER), ('順位', PP_ALIGN.RIGHT)]):
    add_text(sl, h, rx22+Inches(0.15)+ci*col22_w, BODY_TOP+Inches(0.41), col22_w, Inches(0.25), font_size=9, bold=True, color=SLATE600, align=align)
for ri, (n, t, r) in enumerate([('田中','3:45:00','1位'),('鈴木','4:02:30','2位'),('佐藤','4:15:10','3位')]):
    ry = BODY_TOP + Inches(0.78) + ri * Inches(0.38)
    add_rect(sl, rx22+Inches(0.15), ry, rw22-Inches(0.3), Inches(0.35), fill_rgb=SLATE50 if ri%2==0 else WHITE, border_rgb=SLATE200, border_pt=0.5)
    add_text(sl, n, rx22+Inches(0.18), ry+Inches(0.05), col22_w-Inches(0.05), Inches(0.25), font_size=10, color=SLATE700, align=PP_ALIGN.LEFT)
    add_text(sl, t, rx22+Inches(0.15)+col22_w, ry+Inches(0.05), col22_w, Inches(0.25), font_size=10, color=SLATE700, align=PP_ALIGN.CENTER)
    add_text(sl, r, rx22+Inches(0.15)+2*col22_w, ry+Inches(0.05), col22_w-Inches(0.05), Inches(0.25), font_size=10, color=SLATE700, align=PP_ALIGN.RIGHT)

# Slide 23: よくある間違い
sl = new_blank_slide(prs)
add_slide_header(sl, 23, TOTAL, 'よくある間違いと対処法', 'ハマりがちなポイントを確認しましょう')
half23 = (BODY_W - Inches(0.2)) / 2
wrong = [
    '× #見出し  ← #の後にスペースがない',
    '× **太字*  ← アスタリスクの数が合っていない',
    '× -項目    ← -の後にスペースがない',
    '× 全角スペースを使っている',
    '× 改行のつもりが段落になっている（空行不足）',
]
right = [
    '○ # 見出し  ← #の後に半角スペース',
    '○ **太字**  ← 開始と終了を揃える',
    '○ - 項目    ← -の後に半角スペース',
    '○ 記号はすべて半角で入力する',
    '○ 段落の間は必ず空行を1行入れる',
]
add_rect(sl, PAD_L, BODY_TOP, half23, BODY_H-Inches(0.1), fill_rgb=RGBColor(0xFF,0xF1,0xF2), border_rgb=RGBColor(0xFE,0xA3,0xA3), border_pt=0.5)
add_text(sl, '❌ よくある間違い', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half23-Inches(0.3), Inches(0.25), font_size=9, bold=True, color=RED)
for j, t in enumerate(wrong):
    add_text(sl, t, PAD_L+Inches(0.15), BODY_TOP+Inches(0.42)+j*Inches(0.53), half23-Inches(0.3), Inches(0.48), font_size=10, color=SLATE700)
rx23 = PAD_L + half23 + Inches(0.2)
rw23 = BODY_W - half23 - Inches(0.2)
add_rect(sl, rx23, BODY_TOP, rw23, BODY_H-Inches(0.1), fill_rgb=RGBColor(0xF0,0xFD,0xF4), border_rgb=RGBColor(0x86,0xEF,0xAC), border_pt=0.5)
add_text(sl, '✅ 正しい書き方', rx23+Inches(0.15), BODY_TOP+Inches(0.08), rw23-Inches(0.3), Inches(0.25), font_size=9, bold=True, color=GREEN)
for j, t in enumerate(right):
    add_text(sl, t, rx23+Inches(0.15), BODY_TOP+Inches(0.42)+j*Inches(0.53), rw23-Inches(0.3), Inches(0.48), font_size=10, color=SLATE700)

# ─────────────────────────────────────────────────────────────────────────────
# Slide 24: Step 5 保存・公開 + まとめ
# ─────────────────────────────────────────────────────────────────────────────
sl = new_blank_slide(prs)
add_slide_header(sl, 24, TOTAL, '保存・公開 & 5ステップのおさらい', '最後に保存または公開して完了です')
half24 = (BODY_W - Inches(0.2)) / 2
add_rect(sl, PAD_L, BODY_TOP, half24, Inches(1.6), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.5)
add_text(sl, '保存ボタンの使い分け', PAD_L+Inches(0.15), BODY_TOP+Inches(0.08), half24-Inches(0.3), Inches(0.22), font_size=8, bold=True, color=SLATE400)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(0.38), Inches(0.9), Inches(0.32), fill_rgb=SLATE50, border_rgb=SLATE200, border_pt=0.75)
add_text(sl, '保存', PAD_L+Inches(0.3), BODY_TOP+Inches(0.42), Inches(0.7), Inches(0.25), font_size=10, bold=True, color=SLATE600, align=PP_ALIGN.CENTER)
add_text(sl, '下書きとして保存。サイトには公開されません', PAD_L+Inches(1.15), BODY_TOP+Inches(0.42), half24-Inches(1.4), Inches(0.28), font_size=10, color=SLATE700)
add_rect(sl, PAD_L+Inches(0.15), BODY_TOP+Inches(0.82), Inches(1.0), Inches(0.32), fill_rgb=BLUE)
add_text(sl, '公開する', PAD_L+Inches(0.2), BODY_TOP+Inches(0.86), Inches(0.95), Inches(0.25), font_size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
add_text(sl, 'サイトに即時公開。status: published になります', PAD_L+Inches(1.25), BODY_TOP+Inches(0.86), half24-Inches(1.4), Inches(0.28), font_size=10, color=SLATE700)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.7), half24, Inches(0.45), fill_rgb=RGBColor(0xF0,0xFD,0xF4), border_rgb=GREEN, border_pt=0.5)
add_rect(sl, PAD_L, BODY_TOP+Inches(1.7), Pt(3), Inches(0.45), fill_rgb=GREEN)
add_text(sl, '💡 ショートカット: ⌘S で保存できます', PAD_L+Inches(0.2), BODY_TOP+Inches(1.8), half24-Inches(0.4), Inches(0.28), font_size=10, color=SLATE700)
rx24 = PAD_L + half24 + Inches(0.2)
rw24 = BODY_W - half24 - Inches(0.2)
add_text(sl, '5ステップのおさらい', rx24, BODY_TOP+Inches(0.05), rw24, Inches(0.22), font_size=8, bold=True, color=SLATE400)
steps24 = [
    (BLUE, 'Step 1', 'ログイン — /login から Google アカウントでログイン'),
    (BLUE, 'Step 2', '管理画面 — /admin で記事一覧を確認、新規作成・編集'),
    (BLUE, 'Step 3', 'エディタ — タイトル・本文入力。サイドバーの書式ボタンを活用'),
    (BLUE, 'Step 4', '設定 — ⋯ メニューで Slug・日付・抜粋を設定'),
    (GREEN, 'Step 5', '公開 — 「公開する」ボタンでサイトに即時反映！'),
]
for j, (c, step, desc) in enumerate(steps24):
    y = BODY_TOP + Inches(0.35) + j * Inches(0.6)
    add_rect(sl, rx24, y, Inches(0.55), Inches(0.42), fill_rgb=c)
    add_text(sl, str(j+1), rx24+Inches(0.18), y+Inches(0.07), Inches(0.25), Inches(0.28), font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_rect(sl, rx24+Inches(0.65), y, rw24-Inches(0.75), Inches(0.45), fill_rgb=RGBColor(0xEB,0xF5,0xFF) if c==BLUE else RGBColor(0xF0,0xFD,0xF4), border_rgb=RGBColor(0xBF,0xDB,0xFE) if c==BLUE else RGBColor(0xBB,0xF7,0xD0), border_pt=0.5)
    add_text(sl, f'{step}: {desc}', rx24+Inches(0.75), y+Inches(0.08), rw24-Inches(0.95), Inches(0.32), font_size=10, color=SLATE700, wrap=True)

# Save
prs.save('article-edit-guide-slides.pptx')
print('Done: article-edit-guide-slides.pptx')
