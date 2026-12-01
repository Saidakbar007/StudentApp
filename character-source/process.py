import os
from collections import deque
from PIL import Image, ImageDraw

SRC = os.path.join(os.path.dirname(__file__), 'stickers')
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'stickers')
os.makedirs(OUT, exist_ok=True)

MAPPING = {
    1: 'morning', 2: 'laugh', 3: 'cry', 4: 'sleepy', 5: 'question',
    6: 'shock', 7: 'confused', 8: 'wow', 9: 'approve', 10: 'sunglasses',
    11: 'cool-class', 12: 'hey', 13: 'remind', 14: 'sneeze', 15: 'love',
    16: 'angry', 18: 'yummy', 22: 'goodnight', 23: 'hooray', 24: 'kiss',
    20: 'neutral',
}

BG_THRESH = 22
PAD = 7
EDGE_TRIM = 14  # drop a border margin first — the source grid was cut on equal cells, not on each
# sticker's real silhouette, so neighbouring stickers bleed a few px into every cell's edge.


def largest_component_mask(alpha, w, h):
    """Connected-component labeling over opaque pixels (4-neighbour BFS), pure Python — keeps only
    the biggest blob so a neighbouring sticker's bled-in fragment (a smaller, disconnected blob
    touching the frame edge) gets dropped instead of being kept in the crop."""
    visited = bytearray(w * h)
    best = []
    best_len = 0
    for sy in range(h):
        for sx in range(w):
            idx = sy * w + sx
            if visited[idx] or alpha[idx] == 0:
                continue
            comp = []
            q = deque([idx])
            visited[idx] = 1
            while q:
                cur = q.popleft()
                comp.append(cur)
                cy, cx = divmod(cur, w)
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < h and 0 <= nx < w:
                        nidx = ny * w + nx
                        if not visited[nidx] and alpha[nidx] != 0:
                            visited[nidx] = 1
                            q.append(nidx)
            if len(comp) > best_len:
                best_len = len(comp)
                best = comp
    keep = bytearray(w * h)
    for idx in best:
        keep[idx] = 1
    return keep


for num, name in MAPPING.items():
    path = os.path.join(SRC, f'sticker_{num:02d}.png')
    im = Image.open(path).convert('RGBA')
    im = im.crop((EDGE_TRIM, EDGE_TRIM, im.width - EDGE_TRIM, im.height - EDGE_TRIM))
    w, h = im.size

    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for seed in seeds:
        if im.getpixel(seed)[3] == 0:
            continue
        ImageDraw.floodfill(im, seed, (0, 0, 0, 0), thresh=BG_THRESH)

    pixels = im.load()
    alpha = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            alpha[y * w + x] = 1 if pixels[x, y][3] > 0 else 0

    keep = largest_component_mask(alpha, w, h)
    for y in range(h):
        for x in range(w):
            if not keep[y * w + x]:
                r, g, b, _ = pixels[x, y]
                pixels[x, y] = (r, g, b, 0)

    bbox = im.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        x0 = max(0, x0 - PAD)
        y0 = max(0, y0 - PAD)
        x1 = min(w, x1 + PAD)
        y1 = min(h, y1 + PAD)
        im = im.crop((x0, y0, x1, y1))

    out_path = os.path.join(OUT, f'{name}.webp')
    im.save(out_path, 'WEBP', quality=92, method=6)
    print(name, im.size)
