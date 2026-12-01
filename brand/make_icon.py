#!/usr/bin/env python3
"""Genera los SVG del ícono de JGL Apps. Uso: python3 brand/make_icon.py"""
import math, pathlib
OUT = pathlib.Path(__file__).parent

def squircle(x, y, s, n=5.0, steps=360):
    """Superelipse: esquinas de curvatura continua, como los íconos de iOS y macOS."""
    r, cx, cy, pts = s / 2, x + s / 2, y + s / 2, []
    for i in range(steps):
        t = 2 * math.pi * i / steps
        c, sn = math.cos(t), math.sin(t)
        pts.append(f"{cx + r * math.copysign(abs(c) ** (2 / n), c):.2f},{cy + r * math.copysign(abs(sn) ** (2 / n), sn):.2f}")
    return "M" + "L".join(pts) + "Z"

# Monograma JGL: tres letras con el mismo grosor y extremos redondeados (lienzo 1024).
J = "M282 354 V600 C282 650 250 674 216 674 C186 674 162 660 148 636"
G = "M627 394 C604 366 570 350 532 350 C444 350 392 420 392 512 C392 604 444 674 532 674 C612 674 664 628 664 540 V526"
BAR = "M664 526 H560"  # barra de la G: el acento de la marca
L = "M754 354 V670 H876"

def art(bg_shape):
    return f'''  <defs>
    <linearGradient id="bg" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#0a1740"/><stop offset=".52" stop-color="#2557d6"/><stop offset="1" stop-color="#8a46ee"/>
    </linearGradient>
    <radialGradient id="glow" cx=".28" cy=".12" r=".85">
      <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="710">
      <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6ff"/>
    </linearGradient>
    <linearGradient id="accent" gradientUnits="userSpaceOnUse" x1="560" y1="0" x2="664" y2="0">
      <stop offset="0" stop-color="#ffa65c"/><stop offset="1" stop-color="#ff4f7b"/>
    </linearGradient>
  </defs>
  {bg_shape.format(fill="url(#bg)")}
  {bg_shape.format(fill="url(#glow)")}
  <g transform="translate(15 0)">
  <g fill="none" stroke="url(#ink)" stroke-width="76" stroke-linecap="round" stroke-linejoin="round">
    <path d="{J}"/><path d="{G}"/><path d="{L}"/>
  </g>
  <path d="{BAR}" fill="none" stroke="url(#accent)" stroke-width="76" stroke-linecap="round"/>
  </g>'''

def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">\n{body}\n</svg>\n'

# Con forma y fondo transparente (web, macOS)
(OUT / "jgl-icon.svg").write_text(svg(art(f'<path d="{squircle(0, 0, 1024)}" fill="{{fill}}"/>')))
# Cuadrado a sangre (App Store e iOS, que aplican su propia máscara)
(OUT / "jgl-icon-square.svg").write_text(svg(art('<rect width="1024" height="1024" fill="{fill}"/>')))
print("SVG listos")
