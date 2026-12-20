#!/usr/bin/env python3
"""Regenerate launcher/desktop icons from the shared SVG using Chromium and ImageMagick."""
from pathlib import Path
import struct
import os
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src/assets/termignon-logo.svg'
ICONS = ROOT / 'src-tauri/icons'
ANDROID = ROOT / 'src-tauri/gen/android/app/src/main/res'


def convert(*args):
    subprocess.run(['convert', *map(str, args)], check=True)


def render(svg, output, size, tmp):
    browser = os.environ.get('CHROMIUM', '/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell')
    browser = shutil.which(browser) or browser
    html = tmp / 'render.html'
    html.write_text('<style>html,body{margin:0;width:100%;height:100%;overflow:hidden}svg{width:100%;height:100%}</style>' + svg)
    subprocess.run([browser, '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                    '--default-background-color=00000000', f'--window-size={size},{size}',
                    f'--screenshot={output}', html.as_uri()], check=True, stdout=subprocess.DEVNULL)


def generate():
    svg = SOURCE.read_text()
    # All extremities fit the central 66 dp circle on the 108 dp adaptive canvas.
    foreground = svg.replace('</defs>', '</defs><g transform="translate(18.9 16.3) scale(.65)">').replace('</svg>', '</g></svg>')
    (ICONS / 'android-foreground.svg').write_text(foreground)
    (ICONS / 'android-background.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><path fill="#0b1220" d="M0 0h108v108H0z"/></svg>\n')
    mono = '''<?xml version="1.0" encoding="utf-8"?>
<!-- Same geometry as the SVG foreground; terminal window is transparent. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
  <group android:scaleX="0.65" android:scaleY="0.65"
      android:translateX="18.9" android:translateY="16.3">
    <path android:fillColor="#FFFFFFFF" android:fillType="evenOdd"
        android:pathData="M12,86L44,30L58,54L68,40L96,86Z M41,56H67Q72,56 72,61V75Q72,80 67,80H41Q36,80 36,75V61Q36,56 41,56Z"/>
    <path android:fillColor="#00000000" android:strokeColor="#FFFFFFFF"
        android:strokeWidth="3.4" android:strokeLineCap="round"
        android:strokeLineJoin="round" android:pathData="M44,63l7,5 -7,5M56,74h9"/>
  </group>
</vector>
'''
    adaptive = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@drawable/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
  <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>
</adaptive-icon>
'''
    with tempfile.TemporaryDirectory() as tmp:
        master = Path(tmp) / 'master.png'
        render(svg, master, 1024, Path(tmp))
        foreground_master = Path(tmp) / 'foreground.png'
        render(foreground, foreground_master, 1024, Path(tmp))
        # Preserve the existing Windows tile dimensions (including wide tiles).
        for p in ICONS.glob('*.png'):
            if p.name == 'drag-file.png':
                continue
            dims = subprocess.check_output(['identify', '-format', '%wx%h', str(p)]).decode()
            convert(master, '-resize', dims, '-gravity', 'center', '-background', 'none', '-extent', dims, 'PNG32:' + str(p))
        convert(master, '-define', 'icon:auto-resize=256,128,64,48,32,16', ICONS / 'icon.ico')
        # Standard PNG-backed ICNS entries; no macOS tooling required.
        chunks = []
        for tag, size in [('icp4',16),('icp5',32),('icp6',64),('ic07',128),('ic08',256),('ic09',512),('ic10',1024)]:
            p = Path(tmp) / f'{size}.png'
            convert(master, '-resize', f'{size}x{size}', 'PNG32:' + str(p))
            data = p.read_bytes()
            chunks.append(tag.encode() + struct.pack('>I', len(data) + 8) + data)
        body = b''.join(chunks)
        (ICONS / 'icon.icns').write_bytes(b'icns' + struct.pack('>I', len(body) + 8) + body)
        for res in [ICONS / 'android', ANDROID]:
            (res / 'drawable').mkdir(exist_ok=True)
            (res / 'drawable/ic_launcher_monochrome.xml').write_text(mono)
            (res / 'drawable/ic_launcher_background.xml').write_text('''<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#0b1220" android:pathData="M0,0h108v108H0z"/></vector>\n''')
            (res / 'drawable-v24').mkdir(exist_ok=True)
            (res / 'drawable-v24/ic_launcher_foreground.xml').write_text('''<bitmap xmlns:android="http://schemas.android.com/apk/res/android" android:src="@mipmap/ic_launcher_foreground" android:gravity="fill"/>\n''')
            (res / 'values/ic_launcher_background.xml').write_text('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#0b1220</color></resources>\n')
            for name in ['ic_launcher.xml', 'ic_launcher_round.xml']:
                (res / 'mipmap-anydpi-v26' / name).write_text(adaptive)
            for density, factor in [('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)]:
                folder = res / f'mipmap-{density}'
                fg = folder / 'ic_launcher_foreground.png'
                size = int(108 * factor)
                convert(foreground_master, '-resize', f'{size}x{size}', 'PNG32:' + str(fg))
                convert('-size', f'{size}x{size}', 'xc:#0b1220', 'PNG32:' + str(folder / 'ic_launcher_background.png'))
                for name in ['ic_launcher.png','ic_launcher_round.png']:
                    convert(fg, '-background', '#0b1220', '-alpha', 'remove', '-resize', f'{int(48*factor)}x{int(48*factor)}', 'PNG32:' + str(folder / name))


if __name__ == '__main__':
    generate()
