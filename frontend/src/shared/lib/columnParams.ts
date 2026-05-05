import type { ReactNode } from "react";

export type ColumnParams<T> = {
	onView: (item: T) => void;
	menuActions?: (item: T) => ReactNode;
}