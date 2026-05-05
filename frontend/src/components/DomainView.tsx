import type { WithID } from "@/shared/lib/withID.ts";
import { type ReactNode } from "react";
import { Button, Center, Group, Skeleton, Stack, Text } from "@mantine/core";
import { LoadingContainer } from "@/components/LoadingContainer.tsx";
import { ErrorContainer } from "@/components/ErrorContainer.tsx";
import { FileArrowDownIcon } from "@phosphor-icons/react";

type Props<T extends WithID> = {
	item: T | undefined;
	name: string;
	isLoading: boolean;
	isError: boolean;
	renderTable: (item: T) => ReactNode;
	onExport: (ids: string[], filters: Record<string, any>) => void;
}

export function DomainView<T extends WithID>({
	item,
	name,
	isLoading,
	isError,
	renderTable,
	onExport,
}: Props<T>) {
	if (isLoading) {
		return (
			<LoadingContainer>
				<Stack>
					<Group>
						<Skeleton h={36} w={120} radius={"sm"}/>
					</Group>
					<Center>
						<Stack w={"100%"} maw={720}>
							<Skeleton h={22} w={240} radius={"sm"}/>
							<Skeleton h={16} radius={"sm"}/>
							<Skeleton h={16} radius={"sm"}/>
							<Skeleton h={16} w={"75%"} radius={"sm"}/>
						</Stack>
					</Center>
				</Stack>
			</LoadingContainer>
		);
	}

	if (isError) {
		return <ErrorContainer title={`Failed to load ${name.toLowerCase()}`}/>;
	}

	if (!item) {
		return <Text>{name} not found</Text>;
	}

	return (
		<>

			<Stack mt={"sm"}>
				<Group justify={"flex-end"}>
					<Button
						variant={"light"}
						leftSection={<FileArrowDownIcon size={16}/>}
						onClick={() => {
							if (item.id) {
								onExport([item.id.toString()], {});
							}
						}}
					>
						Export
					</Button>
				</Group>
				{renderTable(item)}
			</Stack>
		</>
	)
}