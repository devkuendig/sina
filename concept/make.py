"""Generates 3 concept frames (SVG -> PNG) for the Sina short film."""
import subprocess, pathlib

OUT = pathlib.Path(__file__).parent
W, H = 1600, 900

DEFS = """
<defs>
  <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7fb8e6"/><stop offset="1" stop-color="#e8f3f7"/></linearGradient>
  <linearGradient id="skyEve" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3b4a7a"/><stop offset=".55" stop-color="#e98a6b"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
  <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9fb4cf"/><stop offset="1" stop-color="#c9d6e3"/></linearGradient>
  <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6f8fa8"/><stop offset="1" stop-color="#8fa9b8"/></linearGradient>
  <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8cc063"/><stop offset="1" stop-color="#4f8a3c"/></linearGradient>
  <linearGradient id="meadowEve" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9a9a52"/><stop offset="1" stop-color="#3d5a2e"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
  <radialGradient id="flame" cx=".5" cy=".8" r=".7">
    <stop offset="0" stop-color="#fff6c2"/><stop offset=".4" stop-color="#ffc23d"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient>
  <linearGradient id="lens" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff3d6e"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".65" stop-color="#3fd17a"/><stop offset="1" stop-color="#3a8bff"/></linearGradient>
  <linearGradient id="bread" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d99a4e"/><stop offset="1" stop-color="#9c5f26"/></linearGradient>
  <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6f8f6c"/><stop offset="1" stop-color="#4c6b4b"/></linearGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="haze"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".25"/></filter>
</defs>"""


def tree(x, y, s=1.0, c1="#2f6b3f", c2="#24573a"):
    return f"""<g transform="translate({x},{y}) scale({s})">
  <rect x="-6" y="-20" width="12" height="40" fill="#5a3d2b"/>
  <path d="M0,-200 L-60,-60 L-30,-60 L-75,10 L75,10 L30,-60 L60,-60 Z" fill="{c1}"/>
  <path d="M0,-200 L60,-60 L30,-60 L75,10 L0,10 Z" fill="{c2}"/>
</g>"""


def head(cx, cy, smile="M-14,18 Q0,30 14,18", tilt=0):
    """Sina's head: brown wavy bob, navy cap, rainbow sport shades."""
    return f"""<g transform="translate({cx},{cy}) rotate({tilt})">
  <path d="M-44,-10 C-56,20 -50,50 -36,58 C-30,40 -28,30 -26,20 Z" fill="#4a2e1f"/>
  <path d="M44,-10 C56,20 50,50 36,58 C30,40 28,30 26,20 Z" fill="#4a2e1f"/>
  <ellipse cx="0" cy="10" rx="36" ry="42" fill="#f1c6a3"/>
  <ellipse cx="-22" cy="26" rx="8" ry="5" fill="#ec9a8a" opacity=".55"/>
  <ellipse cx="22" cy="26" rx="8" ry="5" fill="#ec9a8a" opacity=".55"/>
  <path d="M-40,-6 C-46,-40 46,-40 40,-6 C30,-16 -30,-16 -40,-6 Z" fill="#4a2e1f"/>
  <path d="M-40,-14 C-40,-52 40,-52 40,-14 Z" fill="#1d2a4f"/>
  <path d="M-4,-50 C20,-50 40,-36 40,-14 L10,-14 Z" fill="#2f5fb3"/>
  <path d="M-42,-14 L62,-14 C66,-6 50,-2 20,-4 L-42,-6 Z" fill="#1d2a4f"/>
  <path d="M-36,2 Q0,-8 36,2 L34,14 Q18,20 4,12 L-4,12 Q-18,20 -34,14 Z" fill="url(#lens)" stroke="#f4f4f4" stroke-width="3"/>
  <path d="M-24,4 L-12,4" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
  <path d="{smile}" stroke="#7a3b2e" stroke-width="4" fill="#fff" stroke-linecap="round"/>
</g>"""


def sina_hiking(x, y):
    return f"""<g transform="translate({x},{y})" filter="url(#shadow)">
  <!-- backpack + bread + Blevita -->
  <rect x="-92" y="-250" width="70" height="120" rx="18" fill="#b5452f"/>
  <rect x="-86" y="-210" width="58" height="40" rx="8" fill="#963624"/>
  <ellipse cx="-58" cy="-268" rx="52" ry="30" fill="url(#bread)"/>
  <path d="M-90,-276 l12,10 M-72,-284 l12,10 M-54,-288 l12,10 M-36,-284 l12,10" stroke="#f2cf96" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(-60,-312) rotate(-6)">
    <rect x="-34" y="-14" width="68" height="28" rx="4" fill="#e23a2a"/>
    <rect x="-34" y="-14" width="68" height="8" fill="#ffd34d"/>
    <text x="0" y="10" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="#fff" text-anchor="middle">Blévita</text>
  </g>
  <!-- legs mid-stride -->
  <path d="M-20,-60 L-50,40" stroke="#1f2a44" stroke-width="30" stroke-linecap="round"/>
  <path d="M10,-60 L40,30" stroke="#26335a" stroke-width="30" stroke-linecap="round"/>
  <ellipse cx="-56" cy="48" rx="26" ry="12" fill="#151515"/>
  <ellipse cx="50" cy="38" rx="26" ry="12" fill="#151515"/>
  <path d="M-78,52 h44 M28,42 h44" stroke="#eee" stroke-width="3"/>
  <!-- torso -->
  <path d="M-38,-180 C-50,-120 -40,-70 -34,-50 L30,-50 C38,-80 40,-130 28,-180 Z" fill="url(#shirt)"/>
  <path d="M-30,-172 L-40,-120" stroke="#3e5a3d" stroke-width="20" stroke-linecap="round"/>
  <!-- arms with hiking pole -->
  <path d="M20,-165 Q55,-130 70,-95" stroke="#f1c6a3" stroke-width="20" stroke-linecap="round" fill="none"/>
  <path d="M20,-170 Q40,-150 46,-140" stroke="#5f7f5c" stroke-width="24" stroke-linecap="round"/>
  <line x1="74" y1="-110" x2="104" y2="45" stroke="#c0c6cc" stroke-width="6"/>
  {head(-2, -228)}
</g>"""


def sina_sitting(x, y, holding_baby=False):
    arm = """<path d="M20,-120 Q90,-120 140,-170" stroke="#f1c6a3" stroke-width="18" stroke-linecap="round" fill="none"/>
  <line x1="120" y1="-160" x2="300" y2="-250" stroke="#7b5534" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(300,-250) rotate(-27)"><rect x="-6" y="-14" width="60" height="28" rx="14" fill="#c4553f"/>
  <path d="M8,-14 v28 M22,-14 v28 M36,-14 v28" stroke="#8c2f22" stroke-width="3"/></g>""" if not holding_baby else ""
    return f"""<g transform="translate({x},{y})" filter="url(#shadow)">
  <rect x="-80" y="-40" width="180" height="40" rx="10" fill="#7a5a3c"/>
  <rect x="-80" y="-40" width="180" height="10" rx="5" fill="#94704c"/>
  <path d="M-20,-60 L70,-60 L80,40" stroke="#1f2a44" stroke-width="32" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <ellipse cx="90" cy="48" rx="26" ry="12" fill="#151515"/>
  <path d="M-40,-190 C-52,-130 -40,-80 -34,-50 L30,-50 C38,-90 40,-140 28,-190 Z" fill="url(#shirt)"/>
  {arm}
  {head(-4, -238, "M-16,16 Q0,34 16,16", -4 if holding_baby else 6)}
</g>"""


def fire(x, y, big=1.0):
    return f"""<g transform="translate({x},{y}) scale({big})">
  <circle cx="0" cy="-40" r="230" fill="url(#glow)"/>
  <g fill="#6b6b6b">{"".join(f'<ellipse cx="{dx}" cy="{dy}" rx="22" ry="14"/>' for dx,dy in [(-70,0),(-40,14),(0,18),(40,14),(70,0)])}</g>
  <path d="M-55,-5 L55,-25 M-55,-25 L55,-5" stroke="#5a3b25" stroke-width="16" stroke-linecap="round"/>
  <path d="M0,-150 C30,-100 55,-70 40,-25 C30,0 -30,0 -40,-25 C-55,-70 -20,-90 0,-150 Z" fill="url(#flame)"/>
  <path d="M5,-90 C20,-60 25,-40 15,-22 C5,-10 -15,-12 -18,-28 C-22,-50 -5,-60 5,-90 Z" fill="#fff4c4" opacity=".9"/>
  <circle cx="-30" cy="-180" r="4" fill="#ffd27a"/><circle cx="25" cy="-220" r="3" fill="#ffb84d"/><circle cx="8" cy="-260" r="2.5" fill="#ffd27a"/>
</g>"""


def stork(x, y, s=1.0):
    return f"""<g transform="translate({x},{y}) scale({s})" filter="url(#shadow)">
  <path d="M-40,0 C-160,-120 -300,-80 -340,-40 C-260,-50 -180,-20 -60,30 Z" fill="#f7f7f2"/>
  <path d="M-300,-48 C-320,-44 -335,-42 -340,-40 C-300,-30 -280,-30 -250,-28 Z" fill="#1b1b1b"/>
  <path d="M-40,0 C-130,-200 -40,-260 40,-230 C-20,-150 -10,-80 20,10 Z" fill="#ffffff"/>
  <path d="M-100,-210 C-80,-250 -40,-260 40,-230 C0,-225 -60,-215 -100,-210 Z" fill="#1b1b1b"/>
  <ellipse cx="0" cy="20" rx="90" ry="42" fill="#fafaf5"/>
  <path d="M-80,40 L-150,70 M-60,50 L-120,100" stroke="#e8503a" stroke-width="6" stroke-linecap="round"/>
  <path d="M70,0 C110,-20 120,-60 150,-70" stroke="#fafaf5" stroke-width="26" stroke-linecap="round" fill="none"/>
  <circle cx="160" cy="-74" r="26" fill="#fafaf5"/>
  <circle cx="168" cy="-82" r="5" fill="#222"/><circle cx="170" cy="-84" r="1.8" fill="#fff"/>
  <path d="M180,-80 L300,-50 L182,-64 Z" fill="#e8503a"/>
  <!-- bundle -->
  <path d="M290,-54 C300,20 260,60 230,70 M290,-54 C310,20 340,60 360,70" stroke="#f2e6d0" stroke-width="5" fill="none"/>
  <path d="M220,60 C230,140 370,140 370,60 Z" fill="#fff1dc"/>
  <path d="M220,60 C260,80 330,80 370,60" stroke="#e7cfa8" stroke-width="4" fill="none"/>
  <circle cx="296" cy="52" r="30" fill="#f6d2b4"/>
  <path d="M272,40 C280,18 312,18 322,36 C312,30 300,28 290,34 Z" fill="#c98b4e"/>
  <circle cx="286" cy="54" r="7" fill="#2a1a12"/><circle cx="306" cy="54" r="7" fill="#2a1a12"/>
  <circle cx="288" cy="51" r="2.5" fill="#fff"/><circle cx="308" cy="51" r="2.5" fill="#fff"/>
  <path d="M290,68 Q296,74 302,68" stroke="#a24a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <!-- pointing arm -->
  <path d="M276,74 L230,110" stroke="#f6d2b4" stroke-width="12" stroke-linecap="round"/>
</g>"""


def bubble(x, y, w, h, text_lines, tail_dx, tail_dy):
    tl = "".join(f'<tspan x="{x+w/2}" dy="{0 if i==0 else 34}">{t}</tspan>' for i, t in enumerate(text_lines))
    return f"""<g filter="url(#shadow)">
  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="28" fill="#fff"/>
  <path d="M{x+w*0.3},{y+h-2} L{x+w*0.3+tail_dx},{y+h+tail_dy} L{x+w*0.3+40},{y+h-2} Z" fill="#fff"/>
  <text x="{x+w/2}" y="{y+46}" font-family="Comic Neue, Chalkboard, 'Comic Sans MS', sans-serif" font-size="26" fill="#333" text-anchor="middle">{tl}</text>
</g>"""


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{DEFS}{body}</svg>'


# --- Scene 1: hiking up -------------------------------------------------
scene1 = svg(f"""
<rect width="{W}" height="{H}" fill="url(#skyDay)"/>
<circle cx="1320" cy="160" r="70" fill="#fff6d6"/><circle cx="1320" cy="160" r="140" fill="#fff6d6" opacity=".25"/>
<g fill="#fff" opacity=".9"><ellipse cx="300" cy="140" rx="110" ry="30"/><ellipse cx="360" cy="120" rx="70" ry="34"/><ellipse cx="980" cy="200" rx="90" ry="22"/></g>
<path d="M0,520 L200,300 L330,410 L520,180 L700,390 L860,260 L1080,450 L1250,240 L1600,500 L1600,900 L0,900 Z" fill="url(#mtnFar)" filter="url(#haze)"/>
<path d="M520,180 L470,240 L500,235 L525,255 L550,232 L580,250 Z M1250,240 L1210,290 L1240,285 L1262,300 L1290,280 Z" fill="#fff"/>
<path d="M0,620 L300,430 L520,560 L760,420 L1000,580 L1300,450 L1600,600 L1600,900 L0,900 Z" fill="url(#mtnMid)"/>
<path d="M0,900 L0,700 C300,640 700,760 1000,620 C1200,540 1450,520 1600,470 L1600,900 Z" fill="url(#meadow)"/>
<path d="M180,900 C420,820 700,780 900,700 C1050,640 1200,590 1380,520" stroke="#d9c49a" stroke-width="46" fill="none" stroke-linecap="round"/>
{tree(1440,560,.8)}{tree(1520,540,.95)}{tree(1360,600,.6,'#3c7a49','#2c6040')}
{tree(110,780,1.1)}{tree(40,800,.9)}
{sina_hiking(760, 720)}
<g fill="#fff"><circle cx="300" cy="820" r="5"/><circle cx="330" cy="840" r="4"/><circle cx="1180" cy="640" r="4"/></g>
<g fill="#ffd34d"><circle cx="300" cy="820" r="2"/><circle cx="330" cy="840" r="2"/><circle cx="1180" cy="640" r="2"/></g>
""")

# --- Scene 2: fire at the clearing (evening) ----------------------------
scene2 = svg(f"""
<rect width="{W}" height="{H}" fill="url(#skyEve)"/>
<path d="M0,500 L260,330 L480,440 L760,280 L1040,430 L1300,320 L1600,460 L1600,900 L0,900 Z" fill="#6b5f86" opacity=".8"/>
{"".join(tree(x, 600, s, '#24403a', '#1b3330') for x, s in [(60,1.4),(170,1.2),(260,1.5),(1340,1.3),(1440,1.6),(1540,1.2)])}
<path d="M0,900 L0,640 C400,600 1200,600 1600,640 L1600,900 Z" fill="url(#meadowEve)"/>
<ellipse cx="820" cy="790" rx="420" ry="60" fill="#ffb55a" opacity=".18" filter="url(#soft)"/>
{fire(900, 790)}
{sina_sitting(560, 800)}
<g fill="#fff" opacity=".85"><circle cx="1200" cy="90" r="2"/><circle cx="1050" cy="60" r="1.5"/><circle cx="400" cy="70" r="1.8"/><circle cx="700" cy="40" r="1.4"/></g>
""")

# --- Scene 3: the stork & the question ---------------------------------
scene3 = svg(f"""
<rect width="{W}" height="{H}" fill="url(#skyEve)"/>
{"".join(tree(x, 620, s, '#24403a', '#1b3330') for x, s in [(80,1.3),(200,1.5),(1420,1.4),(1530,1.2)])}
<path d="M0,900 L0,660 C400,620 1200,620 1600,660 L1600,900 Z" fill="url(#meadowEve)"/>
{fire(1100, 820, .8)}
{sina_sitting(620, 820, holding_baby=True)}
{stork(780, 230, .9)}
{bubble(1080, 70, 470, 130, ["Ich will es Gotti, wo mir", "zeigt, wie mer es Füür macht!"], -60, 60)}
""")

for name, s in [("01_aufstieg", scene1), ("02_feuer", scene2), ("03_storch", scene3)]:
    p = OUT / f"{name}.svg"
    p.write_text(s)
    subprocess.run(["convert", "-density", "96", str(p), str(OUT / f"{name}.png")], check=True)
    print("wrote", name)
