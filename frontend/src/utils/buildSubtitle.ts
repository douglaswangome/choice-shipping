export function buildSubtitle(
	base: string,
	filters: Array<{
		label: string
		ids: string | undefined
		map: Record<string, string> | undefined
	}>,
): string {
	const parts = filters
	.map(f => buildFilterPart(f.label, f.ids, f.map))
	.filter(Boolean) as string[]

	return parts.length > 0
		? `${base} — ${parts.join(" · ")}`
		: base
}

function buildFilterPart(
	label: string,
	ids: string | undefined,
	map: Record<string, string> | undefined,
): string | null {
	if (!ids || !map) return null

	const names = ids
	.split(",")
	.filter(Boolean)
	.map(id => map[id] ?? null)
	.filter(Boolean) as string[]

	if (names.length === 0) return null

	return `${label}: ${names.join(" · ")}`
}