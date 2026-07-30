#!/usr/bin/env python3
"""Remove gray backgrounds from pet MP4s and encode compact transparent WebP (+ GIF)."""

from __future__ import annotations

import subprocess
import sys
from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "static" / "pets"
WORK = Path("/tmp/hype-pets")

VIDEOS = {
	"idle": ROOT / "assets" / "raw-pets" / "idle.mp4",
	"active": ROOT / "assets" / "raw-pets" / "active.mp4",
	"hyped": ROOT / "assets" / "raw-pets" / "hyped.mp4",
	"feral": ROOT / "assets" / "raw-pets" / "Feral.mp4",
}

FPS = 8
PAD = 6
MAX_HEIGHT = 256
TOL = 30
NEAR_MARGIN = 140


def extract_frames(video: Path, dest: Path) -> None:
	dest.mkdir(parents=True, exist_ok=True)
	for old in dest.glob("*.png"):
		old.unlink()
	subprocess.run(
		[
			"ffmpeg",
			"-y",
			"-i",
			str(video),
			"-vf",
			f"fps={FPS}",
			str(dest / "%04d.png"),
		],
		check=True,
		capture_output=True,
	)


def flood_transparent(im: Image.Image, tol: int = TOL) -> Image.Image:
	im = im.convert("RGBA")
	w, h = im.size
	pix = im.load()
	assert pix is not None
	samples = [pix[0, 0][:3], pix[w - 1, 0][:3], pix[0, h - 1][:3], pix[w - 1, h - 1][:3]]
	bg = tuple(sum(c[i] for c in samples) // 4 for i in range(3))

	def near(c: tuple[int, ...]) -> bool:
		return (
			abs(c[0] - bg[0]) <= tol
			and abs(c[1] - bg[1]) <= tol
			and abs(c[2] - bg[2]) <= tol
		)

	visited = bytearray(w * h)
	q: deque[tuple[int, int]] = deque()
	for x in range(w):
		q.append((x, 0))
		q.append((x, h - 1))
	for y in range(h):
		q.append((0, y))
		q.append((w - 1, y))

	while q:
		x, y = q.popleft()
		if x < 0 or y < 0 or x >= w or y >= h:
			continue
		idx = y * w + x
		if visited[idx]:
			continue
		visited[idx] = 1
		c = pix[x, y]
		if not near(c):
			continue
		pix[x, y] = (0, 0, 0, 0)
		q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
	return im


def keep_character_cluster(im: Image.Image) -> Image.Image:
	"""Keep largest opaque blob + nearby VFX; drop corner watermarks."""
	w, h = im.size
	pix = im.load()
	assert pix is not None
	seen = bytearray(w * h)
	comps: list[tuple[int, list[tuple[int, int]]]] = []

	for y in range(h):
		for x in range(w):
			idx = y * w + x
			if seen[idx] or pix[x, y][3] == 0:
				continue
			stack = [(x, y)]
			seen[idx] = 1
			pts: list[tuple[int, int]] = []
			while stack:
				cx, cy = stack.pop()
				pts.append((cx, cy))
				for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
					if nx < 0 or ny < 0 or nx >= w or ny >= h:
						continue
					nidx = ny * w + nx
					if seen[nidx] or pix[nx, ny][3] == 0:
						continue
					seen[nidx] = 1
					stack.append((nx, ny))
			comps.append((len(pts), pts))

	if not comps:
		return im

	comps.sort(key=lambda c: c[0], reverse=True)
	main = comps[0][1]
	xs = [p[0] for p in main]
	ys = [p[1] for p in main]
	bbox = (min(xs), min(ys), max(xs), max(ys))
	keep = set(main)
	expanded = (
		bbox[0] - NEAR_MARGIN,
		bbox[1] - NEAR_MARGIN,
		bbox[2] + NEAR_MARGIN,
		bbox[3] + NEAR_MARGIN,
	)

	for size, pts in comps[1:]:
		cx = sum(p[0] for p in pts) / size
		cy = sum(p[1] for p in pts) / size
		# ignore tiny noise and far corner marks
		if size < 12:
			continue
		if not (expanded[0] <= cx <= expanded[2] and expanded[1] <= cy <= expanded[3]):
			continue
		keep.update(pts)

	out = Image.new("RGBA", im.size, (0, 0, 0, 0))
	dst = out.load()
	assert dst is not None
	for x, y in keep:
		dst[x, y] = pix[x, y]
	return out


BodyInfo = tuple[tuple[int, int, int, int], tuple[float, float], int]


def opaque_components(
	im: Image.Image, alpha_min: int = 128
) -> list[tuple[int, list[tuple[int, int]]]]:
	"""Connected opaque blobs as (size, points)."""
	w, h = im.size
	pix = im.load()
	assert pix is not None
	seen = bytearray(w * h)
	comps: list[tuple[int, list[tuple[int, int]]]] = []
	for y in range(h):
		for x in range(w):
			idx = y * w + x
			if seen[idx] or pix[x, y][3] < alpha_min:
				continue
			stack = [(x, y)]
			seen[idx] = 1
			pts: list[tuple[int, int]] = []
			while stack:
				cx, cy = stack.pop()
				pts.append((cx, cy))
				for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
					if nx < 0 or ny < 0 or nx >= w or ny >= h:
						continue
					nidx = ny * w + nx
					if seen[nidx] or pix[nx, ny][3] < alpha_min:
						continue
					seen[nidx] = 1
					stack.append((nx, ny))
			comps.append((len(pts), pts))
	return comps


def body_info_from_pts(
	im: Image.Image, pts: list[tuple[int, int]], solid_alpha: int = 200
) -> BodyInfo:
	"""BBox + solid COM for a component (COM ignores soft VFX fringes)."""
	pix = im.load()
	assert pix is not None
	xs = [p[0] for p in pts]
	ys = [p[1] for p in pts]
	bbox = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
	solid = [(x, y) for x, y in pts if pix[x, y][3] >= solid_alpha]
	core = solid if len(solid) >= 40 else pts
	cx = sum(p[0] for p in core) / len(core)
	cy = sum(p[1] for p in core) / len(core)
	return bbox, (cx, cy), len(pts)


def pick_body(
	im: Image.Image,
	ref_com: tuple[float, float] | None = None,
	ref_size: int | None = None,
) -> BodyInfo | None:
	"""
	Pick pet body blob. Without refs: largest solid blob.
	With refs: nearest to median size/position so VFX clouds don't steal the lock.
	"""
	comps = opaque_components(im, alpha_min=128)
	if not comps:
		return None
	if ref_com is None or ref_size is None or ref_size <= 0:
		pts = max(comps, key=lambda c: c[0])[1]
		return body_info_from_pts(im, pts)

	best_pts: list[tuple[int, int]] | None = None
	best_score = float("inf")
	for size, pts in comps:
		if size < max(80, ref_size * 0.25):
			continue
		info = body_info_from_pts(im, pts)
		com = info[1]
		dist = ((com[0] - ref_com[0]) ** 2 + (com[1] - ref_com[1]) ** 2) ** 0.5
		size_pen = abs(size - ref_size) / ref_size
		score = dist / 40.0 + size_pen * 2.0
		if score < best_score:
			best_score = score
			best_pts = pts
	if best_pts is None:
		best_pts = max(comps, key=lambda c: c[0])[1]
	return body_info_from_pts(im, best_pts)


def main_component_bbox(im: Image.Image) -> tuple[int, int, int, int] | None:
	info = pick_body(im)
	return None if info is None else info[0]


def union_body_bbox(frames: list[Image.Image], vfx_pad: int = 48) -> tuple[int, int, int, int]:
	"""Crop around pet bodies; ignore far particle outliers."""
	infos = [pick_body(f) for f in frames]
	boxes = [i[0] for i in infos if i is not None]
	if not boxes:
		raise RuntimeError("No opaque pixels found")
	cxs = sorted((b[0] + b[2]) / 2 for b in boxes)
	cys = sorted((b[1] + b[3]) / 2 for b in boxes)
	mx, my = cxs[len(cxs) // 2], cys[len(cys) // 2]
	kept = [
		b
		for b in boxes
		if abs((b[0] + b[2]) / 2 - mx) < 180 and abs((b[1] + b[3]) / 2 - my) < 180
	] or boxes
	return (
		max(0, min(b[0] for b in kept) - vfx_pad - PAD),
		max(0, min(b[1] for b in kept) - vfx_pad - PAD),
		max(b[2] for b in kept) + vfx_pad + PAD,
		max(b[3] for b in kept) + vfx_pad + PAD,
	)


CANVAS = 256
TARGET_BODY = 168
ANCHOR_Y = int(CANVAS * 0.52)


def fit_height(im: Image.Image, max_h: int = MAX_HEIGHT) -> Image.Image:
	if im.height <= max_h:
		return im
	scale = max_h / im.height
	nw = max(1, int(round(im.width * scale)))
	nh = max_h
	return im.resize((nw, nh), Image.Resampling.NEAREST)


def normalize_canvas(frames: list[Image.Image]) -> list[Image.Image]:
	"""Scale body height; lock solid body COM so attached VFX can't shift the pet."""
	# Pass 1: largest-blob estimates → median size/COM reference
	draft = [pick_body(fr) for fr in frames]
	heights = [i[0][3] - i[0][1] for i in draft if i is not None]
	sizes = sorted(i[2] for i in draft if i is not None)
	coms = [i[1] for i in draft if i is not None]
	if not heights or not sizes or not coms:
		raise RuntimeError("No body height for normalize")
	heights.sort()
	med_h = heights[len(heights) // 2]
	ref_size = sizes[len(sizes) // 2]
	ref_com = (
		sorted(c[0] for c in coms)[len(coms) // 2],
		sorted(c[1] for c in coms)[len(coms) // 2],
	)
	scale = TARGET_BODY / med_h
	ref_com_s = (ref_com[0] * scale, ref_com[1] * scale)
	ref_size_s = max(1, int(ref_size * scale * scale))

	out: list[Image.Image] = []
	for fr in frames:
		nw = max(1, int(round(fr.width * scale)))
		nh = max(1, int(round(fr.height * scale)))
		scaled = fr.resize((nw, nh), Image.Resampling.NEAREST)
		info = pick_body(scaled, ref_com=ref_com_s, ref_size=ref_size_s)
		if info is None:
			bb = scaled.getbbox() or (0, 0, nw, nh)
			bcx = (bb[0] + bb[2]) / 2
			bcy = (bb[1] + bb[3]) / 2
		else:
			bcx, bcy = info[1]
		canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
		paste_x = int(round(CANVAS / 2 - bcx))
		paste_y = int(round(ANCHOR_Y - bcy))
		canvas.alpha_composite(scaled, (paste_x, paste_y))
		out.append(canvas)
	return out


def process_state(name: str, video: Path) -> None:
	if not video.exists():
		raise FileNotFoundError(video)
	frame_dir = WORK / name / "raw"
	print(f"[{name}] extract {video.name} @ {FPS}fps")
	extract_frames(video, frame_dir)
	raw_paths = sorted(frame_dir.glob("*.png"))
	print(f"[{name}] {len(raw_paths)} frames — clean")
	cleared: list[Image.Image] = []
	for path in raw_paths:
		im = flood_transparent(Image.open(path))
		im = keep_character_cluster(im)
		cleared.append(im)

	box = union_body_bbox(cleared)
	w, h = cleared[0].size
	box = (box[0], box[1], min(w, box[2]), min(h, box[3]))
	print(f"[{name}] crop {box}")
	# After body crop, also drop pixels outside (clears stray VFX)
	cropped_raw = []
	for im in cleared:
		c = im.crop(box)
		c = keep_character_cluster(c)
		bb = c.getbbox()
		cropped_raw.append(c if bb else c)
	# Re-tight crop after cleanup
	box2 = union_body_bbox(cropped_raw, vfx_pad=36)
	bw, bh = cropped_raw[0].size
	box2 = (max(0, box2[0]), max(0, box2[1]), min(bw, box2[2]), min(bh, box2[3]))
	cropped = [fit_height(im.crop(box2)) for im in cropped_raw]
	cropped = normalize_canvas(cropped)
	print(f"[{name}] size {cropped[0].size}")

	OUT_DIR.mkdir(parents=True, exist_ok=True)
	webp = OUT_DIR / f"{name}.webp"
	duration = int(1000 / FPS)

	cropped[0].save(
		webp,
		save_all=True,
		append_images=cropped[1:],
		duration=duration,
		loop=0,
		lossless=False,
		quality=90,
		method=6,
	)
	print(f"[{name}] done — {webp.stat().st_size // 1024}KB webp")


def main() -> int:
	WORK.mkdir(parents=True, exist_ok=True)
	for name, video in VIDEOS.items():
		process_state(name, video)
	print("All pets written to", OUT_DIR)
	return 0


if __name__ == "__main__":
	sys.exit(main())
