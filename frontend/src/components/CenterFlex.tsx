import { Flex, type FlexProps } from "@mantine/core";

export function CenterFlex({children, ...props}: FlexProps) {
	return (
		<Flex
			direction={"column"}
			align={"center"}
			justify={"center"}
			h={"calc(100vh - var(--app-shell-header-height))"}
			{...props}
		>
			{children}
		</Flex>
	)
}