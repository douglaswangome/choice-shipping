export function cleanEmptyParams<T extends Record<string, unknown>>(
	search: T
) {
	const defaultPage = Number(import.meta.env.VITE_API_PAGE_NUMBER ?? 1);
	const defaultSize = Number(import.meta.env.VITE_API_PAGE_SIZE ?? 10);

	const newSearch = { ...search };
	Object.keys(newSearch).forEach((key) => {
		const value = newSearch[key];
		if (
			value === undefined ||
			value === "" ||
			value === "," ||
			value === "null,null" ||
			value === "," ||
			(typeof value === "number" && isNaN(value))
		) {
			delete newSearch[key];
		}
	});

	if (Number(search.page) === defaultPage) delete newSearch.page;
	if (Number(search.size) === defaultSize) delete newSearch.size;
	if (newSearch.sort === ",desc") delete newSearch.sort;

	return newSearch;
}