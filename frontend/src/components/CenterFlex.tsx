import { Flex, type FlexProps } from "@mantine/core";

export function CenterFlex({children, ...props}: FlexProps) {
	return (
		<Flex
			direction={"column"}
			align={"center"}
			justify={"center"}
			h={"100vh"}
			{...props}
		>
			{children}
		</Flex>
	)
}