#!/usr/bin/env python3
"""把工作区源码打包成自包含单文件离线版 lode-runner-apple2.html。

用法：python tools/build_single.py
输入：index.html、style.css、levels.js、engine.js、render.js、audio.js、main.js、
      assets/fonts/PressStart2P-Regular.ttf、assets/favicon.svg
输出：lode-runner-apple2.html（零外部依赖，file:// 双击可玩；不含 analytics 标签）
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPTS = ['levels.js', 'engine.js', 'render.js', 'audio.js', 'main.js']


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
