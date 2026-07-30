export interface SparkPoint {
	index: number;
	value: number;
	x: number;
	y: number;
}

/** Build SVG polyline points for a sparkline in a fixed viewBox. */
export function sparklinePoints(
	values: number[],
	width = 120,
	height = 36,
	pad = 2
): string {
	return sparklineCoords(values, width, height, pad)
		.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
		.join(' ');
}

export function sparklineCoords(
	values: number[],
	width = 120,
	height = 36,
	pad = 2
): SparkPoint[] {
	if (values.length === 0) return [];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = max - min || 1;
	const innerW = width - pad * 2;
	const innerH = height - pad * 2;
	return values.map((value, index) => {
		const x =
			values.length === 1 ? width / 2 : pad + (index / (values.length - 1)) * innerW;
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
