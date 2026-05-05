export type TableBottom = {
	state: { page:number, size:number };
	setPage: (page:number) => void;
	setSize: (size:number) => void;
	pages: number;
	items:number;
}