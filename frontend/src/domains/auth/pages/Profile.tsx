import { Avatar, Button, Card, Group, Stack, Text } from "@mantine/core";
import { Link } from "@tanstack/react-router";
import { useAuthContext } from "@/domains/auth/context.tsx";
import { useLogout } from "@/domains/auth/mutations.ts";
import { useStaffContext } from '@/domains/staff/context.tsx';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';
import { useStaffMember } from '@/hooks/use-staff-member.ts';
import { CenterFlex } from '@/components/CenterFlex.tsx';
import { ErrorContainer } from '@/components/ErrorContainer.tsx';

export function ProfilePage() {
  const { user, isLoading, error } = useAuthContext();
  const logout = useLogout();
  const { map: staff, loading: staffLoading } = useStaffContext();
  const { name, phone, avatar } = useStaffMember(user, staff) ?? {};

  if (isLoading || staffLoading) {
    return <LoadingContainer />;
  }

  if (error) {
    return <ErrorContainer/>;
  }

  return (
    <CenterFlex>
      <Card withBorder radius="lg" p="xl">
        <Stack gap="sm">
          <Avatar
            size={"xl"}
            mx={"auto"}
            color={"pink"}
          >
            {avatar}
          </Avatar>

          {user && (
            <Stack gap={"sm"} w={"100%"}>
              <Text size="sm">
                Username:
                <Text size={"sm"} fw={600}>{user.username}</Text>
              </Text>
              <Text size="sm">
                Role: <Text size={"sm"} fw={600}>{user.role}</Text>
              </Text>
              <Text size="sm">
                Staff ID: <Text size={"sm"} fw={600}>{user.staff_id}</Text>
              </Text>
              <Text size="sm">
                Name: <Text size={"sm"} fw={600}>{name}</Text>
              </Text>
              <Text size="sm">
                Phone: <Text size={"sm"} fw={600}>{phone}</Text>
              </Text>
            </Stack>
          )}

          <Group mt="md">
            <Button component={Link} to="/auth/change-password" variant="light">
              Reset password
            </Button>
            <Button
              color="red"
              onClick={() => logout.mutate()}
              loading={logout.isPending}
            >
              Log out
            </Button>
          </Group>
        </Stack>
      </Card>
    </CenterFlex>
  );
}
