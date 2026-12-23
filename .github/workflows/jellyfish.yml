import json
import os
import urllib.request

USERNAME = os.environ["GITHUB_REPOSITORY_OWNER"]
TOKEN = os.environ["GITHUB_TOKEN"]

QUERY = """
query($userName: String!) {
  user(login: $userName) {
    contributionsCollection {
      contributionCalendar {
        weeks {
          contributionDays {
            contributionLevel
          }
        }
      }
    }
  }
}
"""

COLORS = {
    "NONE": "#161b22",
    "FIRST_QUARTILE": "#4a151b",
    "SECOND_QUARTILE": "#801b26",
    "THIRD_QUARTILE": "#b32432",
    "FOURTH_QUARTILE": "#e63946",
}

def fetch_contributions():
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": QUERY, "variables": {"userName": USERNAME}}).encode(),
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "jellyfish-contribution-generator",
        },
    )
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
    return data["data"]["user"]["contributionsCollection"]["contributionCalendar"]["weeks"]

def build_svg(weeks):
    cell, gap, pad = 12, 3, 20
    step = cell + gap
    width = pad * 2 + len(weeks) * step
    height = pad * 2 + 7 * step

    rects = []
    for x, week in enumerate(weeks):
        for y, day in enumerate(week["contributionDays"]):
            color = COLORS.get(day["contributionLevel"], "#161b22")
            rx = pad + x * step
            ry = pad + y * step
            rects.append(f'<rect x="{rx}" y="{ry}" width="{cell}" height="{cell}" rx="2.5" fill="{color}" />')

    grid_svg = "\n    ".join(rects)

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="bellGrad" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffccd5" stop-opacity="0.95" />
      <stop offset="55%" stop-color="#ff4d6d" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#e63946" stop-opacity="0.85" />
    </radialGradient>
  </defs>

  <!-- Nền tối đồng bộ GitHub Dark -->
  <rect width="100%" height="100%" rx="8" fill="#0d1117" />

  <!-- Lưới commit thật -->
  <g>
    {grid_svg}
  </g>

  <!-- Con sứa đỏ phát sáng bơi lượn -->
  <g filter="url(#glow)">
    <animateMotion dur="16s" repeatCount="indefinite" rotate="auto"
      path="M -40,{height // 2} Q {width * 0.25},25 {width * 0.5},{height // 2} T {width + 50},{height // 2}" />
    <g transform="rotate(90)">
      <!-- Xúc tu uốn lượn -->
      <path d="M -8,4 Q -12,16 -6,28" stroke="#ff758f" stroke-width="2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="1.8s" repeatCount="indefinite"
          values="M -8,4 Q -12,16 -6,28; M -8,4 Q -4,16 -10,28; M -8,4 Q -12,16 -6,28" />
      </path>
      <path d="M 0,5 Q 4,18 -2,32" stroke="#ff4d6d" stroke-width="2.2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="1.6s" repeatCount="indefinite"
          values="M 0,5 Q 4,18 -2,32; M 0,5 Q -4,18 2,32; M 0,5 Q 4,18 -2,32" />
      </path>
      <path d="M 8,4 Q 12,16 6,28" stroke="#ff758f" stroke-width="2" fill="none" stroke-linecap="round">
        <animate attributeName="d" dur="2s" repeatCount="indefinite"
          values="M 8,4 Q 12,16 6,28; M 8,4 Q 4,16 10,28; M 8,4 Q 12,16 6,28" />
      </path>
      <!-- Chuông sứa co bóp nhẹ -->
      <path d="M -15,4 C -15,-14 15,-14 15,4 C 10,7 5,3 0,6 C -5,3 -10,7 -15,4 Z" fill="url(#bellGrad)">
        <animateTransform attributeName="transform" type="scale" dur="1.8s" repeatCount="indefinite"
          values="1 1; 1.08 0.92; 1 1" />
      </path>
    </g>
  </g>
</svg>'''

if __name__ == "__main__":
    os.makedirs("dist", exist_ok=True)
    svg = build_svg(fetch_contributions())
    with open("dist/github-jellyfish-kana.svg", "w", encoding="utf-8") as f:
        f.write(svg)
