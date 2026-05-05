import type { ReactNode } from "react";
import { Skeleton, Stack, Text } from "@mantine/core";
import { CenterFlex } from "@/components/CenterFlex.tsx";

type Props = {
	message?: string;
	children?: ReactNode;
}

export function LoadingContainer({message = "Loading...", children}: Props) {
	return (
		<CenterFlex>
			{children ?? (
				<Stack w={"100%"} maw={420}>
					<Skeleton h={22} w={180} radius={"sm"}/>
					<Skeleton h={14} radius={"sm"}/>
					<Skeleton h={14} w={"80%"} radius={"sm"}/>
					<Text c={"dimmed"} size={"sm"}>{message}</Text>
				</Stack>
			)}
		</CenterFlex>
	)
}

