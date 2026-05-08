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

  const items = [
    { label: 'Dashboard', path: '/'},
    { label: 'Manifests', path: '/manifests'},
    { label: 'Manifest Items', path: '/manifest_items'},
    { label: 'Parties', path: '/parties'},
    { label: 'Destination Ports', path: '/dest_ports'},
    { label: 'Goods Descriptions', path: '/goods_descriptions'},
    { label: 'Delivery Notes', path: '/delivery_notes'},
    { label: 'Staff', path: '/staff'},
    { label: 'Roles', path: '/roles'}
  ];

  return (
    <AppShell
      layout="alt"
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
      <AppShell.Navbar p={"xs"}>
        <Center mt={"sm"}>
          <Image src={"/logo.png"} w={100} />
        </Center>
        <Divider my={"sm"} />
        <Flex direction={"column"} gap={"xs"}>
          <Text tt={"uppercase"} c={"dimmed"} size={"xs"}>
            Applications
          </Text>
          {items.map((item) => (
            <Button
              key={item.path}
              variant={"subtle"}
              justify={"left"}
              leftSection={<DotsSixVerticalIcon size={16} />}
              component={Link}
              to={item.path}
            >

            </Button>
          ))}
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
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/staff"}
          >
            Staff
          </Button>
          <Button
            variant={"subtle"}
            justify={"left"}
            leftSection={<DotsSixVerticalIcon size={16} />}
            component={Link}
            to={"/roles"}
          >
            Roles
          </Button>
          <Divider/>
          <Group>
            <Switch
              size="md"
              onLabel={<SunIcon size={16} />}
              offLabel={<MoonStarsIcon size={16} />}
              checked={computedColorScheme === "dark"}
              onChange={() =>
                setColorScheme(computedColorScheme === "light" ? "dark" : "light")
              }
            />
            <Text size={"sm"}>Switch to {computedColorScheme === "light" ? "dark" : "light"} mode</Text>
          </Group>
        </Flex>
      </AppShell.Navbar>
      <AppShell.Main style={{ display: "flex", flexDirection: "column" }}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
