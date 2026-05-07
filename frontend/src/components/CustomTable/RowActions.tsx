import { ActionIcon, Menu } from "@mantine/core";
import { DotsSixIcon, EyeIcon } from "@phosphor-icons/react";
import type { ColumnParams } from '@/shared/lib/columnParams.ts';

type Props<T> = {
	item: T;
	name: string;
	columnParams: ColumnParams<T>;
	showView?: boolean;
}

export function RowActions<T>({
	item,
	name,
	columnParams,
	showView = true,
}: Props<T>) {
	return (
		<Menu withArrow position={"bottom"}>
			<Menu.Target>
				<ActionIcon variant={"subtle"} color={"default"}>
					<DotsSixIcon size={16}/>
				</ActionIcon>
			</Menu.Target>
			<Menu.Dropdown>
				<Menu.Label>Actions</Menu.Label>
				{showView && (<Menu.Item
					variant={"subtle"}
					leftSection={<EyeIcon size={16}/>}
					onClick={() => columnParams.onView(item)}
				>
					View {name}
				</Menu.Item>)}
				{columnParams.menuActions?.(item)}
			</Menu.Dropdown>
		</Menu>
	)
}