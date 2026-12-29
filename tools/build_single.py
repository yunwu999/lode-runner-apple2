#!/usr/bin/env python3
"""把工作区源码打包成自包含单文件离线版 lode-runner-apple2.html。

用法：python tools/build_single.py
输入：index.html、style.css、levels.js、engine.js、modes.js、render.js、audio.js、donate.js、hidpad.js、input.js、main.js、
      assets/fonts/PressStart2P-Regular.ttf、assets/favicon.svg
      （可选）assets/alipay-qr.png|jpg|jpeg|webp —— 存在时自动内联进 donate.js 的配置
输出：lode-runner-apple2.html（零外部依赖，file:// 双击可玩；不含 analytics 标签）
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPTS = ['levels.js', 'engine.js', 'modes.js', 'render.js', 'audio.js', 'donate.js', 'hidpad.js', 'input.js', 'main.js']
QR_FILES = [
    ('assets/alipay-qr.png', 'image/png'),
    ('assets/alipay-qr.jpg', 'image/jpeg'),
    ('assets/alipay-qr.jpeg', 'image/jpeg'),
    ('assets/alipay-qr.webp', 'image/webp'),
]


def inline_donate_qr(code: str) -> str:
    """单文件版：把支付宝收款码图片内联成 data URI，离线双击也能显示收款码。"""
    for rel, mime in QR_FILES:
        p = ROOT / rel
        if p.exists():
            b64 = base64.b64encode(p.read_bytes()).decode()
            data_uri = f'data:{mime};base64,{b64}'
            code = code.replace("'assets/alipay-qr.png'", repr(data_uri))
            break
    return code


def build() -> str:
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    css = (ROOT / 'style.css').read_text(encoding='utf-8')

    font_b64 = base64.b64encode((ROOT / 'assets/fonts/PressStart2P-Regular.ttf').read_bytes()).decode()
    css = css.replace(
        "url('assets/fonts/PressStart2P-Regular.ttf') format('truetype')",
        f"url('data:font/ttf;base64,{font_b64}') format('truetype')",
    )

    # 单文件离线版刻意去掉 analytics 外链，保持零网络请求
    html = re.sub(
        r'\s*<script async src="https://cdn\.jsdelivr\.net/npm/@tencent-ai/workbuddy-analytics[^"]*"></script>',
        '',
        html,
    )

    fav_b64 = base64.b64encode((ROOT / 'assets/favicon.svg').read_bytes()).decode()
    html = html.replace('href="assets/favicon.svg"', f'href="data:image/svg+xml;base64,{fav_b64}"')

    style_tag = '<link rel="stylesheet" href="style.css" />'
    assert style_tag in html, 'style.css link not found in index.html'
    html = html.replace(style_tag, '<style>\n' + css + '\n</style>')

    for name in SCRIPTS:
        code = (ROOT / name).read_text(encoding='utf-8')
        if name == 'donate.js':
            code = inline_donate_qr(code)
        tag = f'  <script src="{name}"></script>'
        assert tag in html, f'script tag not found: {name}'
        assert '</script>' not in code, f'{name} contains </script>, cannot inline safely'
        html = html.replace(tag, '  <script>\n' + code + '\n</script>')

    return html


def main():
    out = ROOT / 'lode-runner-apple2.html'
    html = build()
    out.write_text(html, encoding='utf-8', newline='')
    print(f'wrote {out} ({out.stat().st_size} bytes)')


if __name__ == '__main__':
    main()
