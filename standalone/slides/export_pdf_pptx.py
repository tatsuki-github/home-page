#!/usr/bin/env python3
"""
article-edit-guide-slides.html → PDF + PPTX

ブラウザの「画面表示」と同じ描画でキャプチャする（screen メディア、印刷 CSS は使わない）。

差分を減らすための対策:
  - 可能なら Google Chrome 本番（channel=chrome）を使用（Playwright 同梱 Chromium との描画差を避ける）
  - Tailwind CDN・Web フォント・レイアウト確定まで待機
  - 撮影は #slide-container を直接キャプチャ（ビューポートと一致、ズレ防止）
  - アニメーション無効化・2 フレーム待ちでレイアウト安定
  - Retina 等で HTML と比較する場合は SLIDES_EXPORT_DPR=2（任意）

比較用: 手元の見た目は Google Chrome でウィンドウを 1920×1080（DevTools デバイスモード可）に近づけると一致しやすいです。
"""
from __future__ import annotations

import os
import shutil
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
HTML = HERE / "article-edit-guide-slides.html"
PDF_OUT = HERE / "article-edit-guide-slides.pdf"
PPTX_OUT = HERE / "article-edit-guide-slides.pptx"

VIEWPORT_W = 1920
VIEWPORT_H = 1080


def _require_playwright():
    try:
        from playwright.sync_api import sync_playwright

        return sync_playwright
    except ImportError:
        raise SystemExit(
            "Playwright が必要です:\n"
            "  python3 -m venv .venv && .venv/bin/pip install playwright img2pdf python-pptx\n"
            "  .venv/bin/python -m playwright install chromium\n"
            "  （Chrome で揃えたい場合: Google Chrome をインストールしたうえで channel=chrome を使用）"
        ) from None


def _dpr() -> float:
    raw = os.environ.get("SLIDES_EXPORT_DPR", "1").strip()
    try:
        v = float(raw)
        return v if 0.5 <= v <= 4 else 1.0
    except ValueError:
        return 1.0


def _launch_chromium(p):
    """本番 Chrome を優先（見た目を手元の Chrome に近づける）。"""
    use_bundled = os.environ.get("PLAYWRIGHT_USE_BUNDLED_CHROMIUM", "").lower() in (
        "1",
        "true",
        "yes",
    )
    common = {
        "headless": True,
        "args": [
            "--lang=ja-JP",
            "--force-color-profile=srgb",
            "--disable-partial-raster",
        ],
    }
    if use_bundled:
        return p.chromium.launch(**common)
    try:
        return p.chromium.launch(channel="chrome", **common)
    except Exception as exc:
        print(
            f"注意: Google Chrome での起動に失敗したため同梱 Chromium を使用します ({exc})",
            file=sys.stderr,
        )
        return p.chromium.launch(**common)


def _wait_layout_ready(page) -> None:
    """Tailwind・vw/vh・フォントが効いた後のスライド寸法になるまで待つ。"""
    page.wait_for_selector("#slide-container", timeout=60_000)
    page.wait_for_selector(".slide", timeout=60_000)
    page.wait_for_function(
        """() => {
        const el = document.querySelector('.slide');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 1800 && r.height >= 900;
    }""",
        timeout=60_000,
    )
    try:
        page.evaluate("() => document.fonts.ready")
    except Exception:
        pass
    page.wait_for_timeout(400)


def _next_two_frames(page) -> None:
    page.evaluate(
        """() => new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve(undefined));
        });
    })"""
    )


def _screenshot_slide_area(page, fp: Path) -> None:
    """#slide-container を撮影（画面と同じ矩形・デバイススケール込み）。"""
    loc = page.locator("#slide-container")
    try:
        loc.screenshot(
            path=str(fp),
            type="png",
            animations="disabled",
            scale="device",
        )
    except TypeError:
        loc.screenshot(path=str(fp), type="png")


def capture_slides_pngs(out_dir: Path) -> tuple[int, list[Path]]:
    sync_playwright = _require_playwright()
    out_dir.mkdir(parents=True, exist_ok=True)
    dpr = _dpr()

    with sync_playwright() as p:
        browser = _launch_chromium(p)
        context = browser.new_context(
            viewport={"width": VIEWPORT_W, "height": VIEWPORT_H},
            device_scale_factor=dpr,
            locale="ja-JP",
            color_scheme="light",
            reduced_motion="reduce",
        )

        page = context.new_page()
        page.emulate_media(media="screen")
        page.goto(HTML.as_uri(), wait_until="load", timeout=120_000)
        page.wait_for_load_state("networkidle", timeout=120_000)
        # スクロールバー・余白を画面表示に寄せる
        page.add_style_tag(
            content="""
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
            }
        """
        )

        # Tailwind CDN（window.tailwind が無い版もあるためレイアウト待ちに依存）
        try:
            page.wait_for_function(
                "() => typeof tailwind !== 'undefined'",
                timeout=15_000,
            )
        except Exception:
            pass

        _wait_layout_ready(page)

        n = page.evaluate("() => document.querySelectorAll('.slide').length")
        if n < 1:
            browser.close()
            raise SystemExit("スライドが見つかりません (.slide)")

        paths: list[Path] = []
        for i in range(n):
            page.evaluate(
                """(idx) => {
                document.querySelectorAll('.slide').forEach((s, j) => {
                  s.classList.toggle('slide-current', j === idx);
                });
            }""",
                i,
            )
            _next_two_frames(page)
            page.wait_for_timeout(120)
            fp = out_dir / f"slide_{i:02d}.png"
            _screenshot_slide_area(page, fp)
            paths.append(fp)

        browser.close()

    if dpr != 1.0:
        print(f"  (device_scale_factor={dpr} でキャプチャ)", file=sys.stderr)

    return n, paths


def export_pdf_from_pngs(pngs: list[Path], dest: Path) -> None:
    try:
        import img2pdf
    except ImportError:
        raise SystemExit("PDF 結合に img2pdf が必要です: pip install img2pdf") from None

    dest.parent.mkdir(parents=True, exist_ok=True)
    with open(dest, "wb") as f:
        f.write(img2pdf.convert([str(p) for p in pngs]))
    print(f"Wrote {dest} ({len(pngs)} pages, screen raster, img2pdf)")


def export_pptx_from_pngs(pngs: list[Path], dest: Path) -> None:
    from pptx import Presentation
    from pptx.util import Inches

    prs = Presentation()
    prs.slide_width = Inches(13.333333333333334)
    prs.slide_height = Inches(7.5)

    try:
        blank_layout = prs.slide_layouts[6]
    except IndexError:
        blank_layout = prs.slide_layouts[-1]

    for fp in pngs:
        slide = prs.slides.add_slide(blank_layout)
        slide.shapes.add_picture(
            str(fp), 0, 0, width=prs.slide_width, height=prs.slide_height
        )

    prs.save(dest)
    print(f"Wrote {dest} ({len(pngs)} slides)")


def main() -> None:
    if not HTML.is_file():
        raise SystemExit(f"HTML が見つかりません: {HTML}")

    tmp = Path(tempfile.mkdtemp(prefix="slides_export_"))
    try:
        n, pngs = capture_slides_pngs(tmp)
        export_pdf_from_pngs(pngs, PDF_OUT)
        export_pptx_from_pngs(pngs, PPTX_OUT)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
