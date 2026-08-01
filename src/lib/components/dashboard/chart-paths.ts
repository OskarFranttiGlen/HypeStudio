export interface SparkPoint {
	index: number;
	value: number;
	x: number;
	y: number;
}

/** Build SVG polyline points for a sparkline in a fixed viewBox. */
export function sparklinePoints(values: number[], width = 120, height = 36, pad = 2): string {
	return sparklineCoords(values, width, height, pad)
		.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
		.join(' ');
}

export function sparklineCoords(values: number[], width = 120, height = 36, pad = 2): SparkPoint[] {
	if (values.length === 0) return [];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = max - min || 1;
	const innerW = width - pad * 2;
	const innerH = height - pad * 2;
	return values.map((value, index) => {
		const x = values.length === 1 ? width / 2 : pad + (index / (values.length - 1)) * innerW;
		const y = pad + innerH - ((value - min) / span) * innerH;
		return { index, value, x, y };
	});
}

export function sparkAreaPath(points: string, width = 120, height = 36): string {
	if (!points) return '';
	const coords = points.split(' ');
	const first = coords[0]?.split(',')[0] ?? '0';
	const last = coords[coords.length - 1]?.split(',')[0] ?? String(width);
	return `M ${first},${height} L ${points.replaceAll(' ', ' L ')} L ${last},${height} Z`;
}

/** Catmull-Rom → cubic Bézier stroke so activity charts look less sawtooth. */
export function sparkCurvePath(coords: readonly SparkPoint[]): string {
	if (coords.length === 0) return '';
	const first = coords[0];
	if (!first) return '';
	if (coords.length === 1) return `M ${first.x.toFixed(1)},${first.y.toFixed(1)}`;
	if (coords.length === 2) {
		const second = coords[1];
		if (!second) return `M ${first.x.toFixed(1)},${first.y.toFixed(1)}`;
		return `M ${first.x.toFixed(1)},${first.y.toFixed(1)} L ${second.x.toFixed(1)},${second.y.toFixed(1)}`;
	}

	let path = `M ${first.x.toFixed(1)},${first.y.toFixed(1)}`;
	for (let index = 0; index < coords.length - 1; index += 1) {
		const p0 = coords[index - 1] ?? coords[index];
		const p1 = coords[index];
		const p2 = coords[index + 1];
		const p3 = coords[index + 2] ?? p2;
		if (!p0 || !p1 || !p2 || !p3) continue;
		const cp1x = p1.x + (p2.x - p0.x) / 6;
		const cp1y = p1.y + (p2.y - p0.y) / 6;
		const cp2x = p2.x - (p3.x - p1.x) / 6;
		const cp2y = p2.y - (p3.y - p1.y) / 6;
		path += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
	}
	return path;
}

/** Closed area under a smooth spark curve. */
export function sparkSmoothAreaPath(
	coords: readonly SparkPoint[],
	_width = 120,
	height = 36
): string {
	const curve = sparkCurvePath(coords);
	if (!curve) return '';
	const first = coords[0];
	const last = coords[coords.length - 1];
	if (!first || !last) return '';
	return `${curve} L ${last.x.toFixed(1)},${height} L ${first.x.toFixed(1)},${height} Z`;
}

export interface BarDatum {
	label: string;
	value: number;
}

export function normalizeBars(
	items: BarDatum[],
	maxHeight = 48
): Array<BarDatum & { height: number }> {
	const peak = Math.max(...items.map((i) => i.value), 1);
	return items.map((item) => ({
		...item,
		height: Math.max(4, Math.round((item.value / peak) * maxHeight))
	}));
}
