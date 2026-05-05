import type { ReactNode } from "react";
import { Group, Paper, Stack, Text } from "@mantine/core";
import { CenterFlex } from "@/components/CenterFlex.tsx";
import { XCircleIcon } from '@phosphor-icons/react';

type Props = {
	title?: string;
	message?: string;
	children?: ReactNode;
}

export function ErrorContainer({title = "Something went wrong", message, children}: Props) {
	return (
		<CenterFlex>
			<Paper c={"red"} withBorder p={"xl"} radius={"lg"}>
				<Group>
					<XCircleIcon size={36}/>
					<Stack>
						<Text fw={600}>{title}</Text>
						{message && <Text c={"dimmed"} size={"sm"} ta={"center"}>{message}</Text>}
						{children}
					</Stack>
				</Group>
			</Paper>
		</CenterFlex>
	)
}

