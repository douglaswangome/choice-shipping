import {
  AppShell,
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Image,
  Switch,
  Text,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import {
  DotsSixVerticalIcon,
  MoonStarsIcon,
  SunIcon,
} from "@phosphor-icons/react";
import { Link, Outlet } from "@tanstack/react-router";

export function Layout() {
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });

  return (
    <AppShell
      layout="alt"
      header={{ height: 72 }}
      navbar={{ width: 300, breakpoint: "sm" }}
      styles={{
        header: {
          right: 0,
          width: "calc(100vw - var(--app-shell-navbar-width)",
          borderBottom: 0,
        },
      }}
      px={"lg"}
    >
      <AppShell.Header px={"xs"}>
        <Group align="center" justify="flex-end" h="100%" mr={"sm"}>
          <Switch
            size="md"
            onLabel={<SunIcon size={16} />}
            offLabel={<MoonStarsIcon size={16} />}
            checked={computedColorScheme === "dark"}
            onChange={() =>
              setColorScheme(computedColorScheme === "light" ? "dark" : "light")
            }
          />
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p={"xs"}>
        <Center mt={"sm"}>
          <Image src={"/logo.png"} w={100} />
        </Center>
        <Divider my={"sm"} />
        <Flex direction={"column"} gap={"xs"}>
          <Text tt={"uppercase"} c={"dimmed"} size={"xs"}>
            Applications
          </Text>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/manifests"}
          >
            Manifests
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/manifest_items"}
          >
            Manifest Items
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/delivery_notes"}
          >
            Delivery Notes
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/goods_descriptions"}
          >
            Goods Descriptions
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/parties"}
          >
            Parties
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/dest_ports"}
          >
            Destination Ports
          </Button>
        </Flex>
      </AppShell.Navbar>
      <AppShell.Main style={{ display: "flex", flexDirection: "column" }}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
