import { useRoleContext } from "@/domains/role/context.tsx";
import { isNotEmpty, useForm } from "@mantine/form";
import { useMemo, useState } from "react";
import { toOptions } from "@/utils/toOptions.ts";
import type {
  RegisterRequest,
  RegisterResponse,
} from "@/domains/auth/model.ts";
import { useRegister } from "@/domains/auth/mutations.ts";
import { OPERATIONS } from "@/domains/auth/operations.ts";
import { CenterFlex } from "@/components/CenterFlex.tsx";
import {
  ActionIcon,
  Button,
  CopyButton,
  Group,
  Modal,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { CopyIcon } from "@phosphor-icons/react";
import { PhoneInput } from "@/components/PhoneInput.tsx";
import { useQuery } from "@tanstack/react-query";

export function RegisterPage() {
  const register = useRegister();
  const { map: roles, loading: rolesLoading } = useRoleContext();
  const [registered, setRegistered] = useState<RegisterResponse | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [passwordCopied, setPasswordCopied] = useState(false);

  const options = useMemo(() => {
    return toOptions(roles, {
      value: "id",
      format: (val) => `${val.name} (${val.permissions.length} permissions)`,
    });
  }, [roles]);

  const usernamesQuery = useQuery({
    queryKey: ["auth", "usernames"],
    queryFn: OPERATIONS.usernames,
    staleTime: 1000 * 60 * 10,
  });

  const usernameSet = useMemo(() => {
    const usernames = Array.isArray(usernamesQuery.data)
      ? usernamesQuery.data
      : [];
    const normalized = usernames
      .map((username) => username.trim().toLowerCase())
      .filter((username) => username.length > 0);
    return new Set(normalized);
  }, [usernamesQuery.data]);

  const form = useForm<RegisterRequest>({
    initialValues: {
      name: "",
      phone: "",
      username: "",
      role_id: "",
    },
    validate: {
      name: isNotEmpty("Name is required"),
      phone: isNotEmpty("Phone number is required"),
      username: (value) => {
        const normalized = value.trim().toLowerCase();
        if (!normalized) return "Username is required";
        if (usernamesQuery.isLoading)
          return "Checking username availability...";
        if (usernamesQuery.error)
          return "Unable to validate username availability";
        if (usernameSet.has(normalized)) return "Username already exists";
        return null;
      },
      role_id: isNotEmpty("Role is required"),
    },
    onSubmitPreventDefault: "always",
  });

  async function handleSubmit(values: RegisterRequest) {
    setRegistered(null);
    register.mutate(values, {
      onSuccess: (data) => {
        setRegistered(data);
        setPasswordCopied(false);
        setModalOpened(true);
        usernamesQuery.refetch();
        form.reset();
      },
    });
  }

  function handleCloseModal() {
    if (!passwordCopied) return;
    setModalOpened(false);
    setRegistered(null);
  }

  return (
    <CenterFlex>
      <Title ta={"center"} order={2}>
        Register a new staff
      </Title>

      <Paper
        withBorder
        shadow={"sm"}
        p={"lg"}
        mt={"lg"}
        radius={"md"}
        w={"100%"}
        maw={400}
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <TextInput
            label={"Name"}
            placeholder={"John Doe"}
            withAsterisk
            key={form.key("name")}
            {...form.getInputProps("name")}
            onBlur={(e) => {
              form.getInputProps("name").onBlur(e);

              const value = e.currentTarget.value;

              const parts = value.trim().split(" ");
              const firstname = parts[0] || "";
              const lastname = parts[parts.length - 1] || "";

              const initial = firstname.charAt(0);
              const generatedUsername = `${initial}.${lastname}`.toLowerCase();

              form.setFieldValue("username", generatedUsername);
              form.validateField("username");
            }}
          />
          <PhoneInput
            label={"Phone number"}
            placeholder={"798782288"}
            withAsterisk
            key={form.key("phone")}
            {...form.getInputProps("phone")}
          />
          <TextInput
            label={"Username"}
            placeholder={"j.doe"}
            withAsterisk
            key={form.key("username")}
            {...form.getInputProps("username")}
          />
          <Select
            label={"Role"}
            placeholder={"Select a role"}
            withAsterisk
            key={form.key("role_id")}
            {...form.getInputProps("role_id")}
            data={options}
            disabled={rolesLoading}
          />
          <Button
            fullWidth
            mt={"sm"}
            type={"submit"}
            loading={register.isPending}
          >
            Sign Up
          </Button>
        </form>
      </Paper>

      <Modal
        opened={modalOpened && Boolean(registered)}
        onClose={handleCloseModal}
        withCloseButton={false}
        closeOnClickOutside={false}
        closeOnEscape={false}
        centered
        title="Temporary credentials"
      >
        {registered && (
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              Share this password with the staff member for first login.
            </Text>
            <TextInput label="Username" value={registered.username} readOnly />
            <TextInput
              label="Temporary password"
              value={registered.generated_password}
              readOnly
              rightSection={
                <CopyButton
                  value={registered.generated_password}
                  timeout={2000}
                >
                  {({ copied, copy }) => (
                    <ActionIcon
                      variant={copied ? "filled" : "light"}
                      color={copied ? "teal" : "gray"}
                      onClick={() => {
                        copy();
                        setPasswordCopied(true);
                      }}
                      aria-label={copied ? "Password copied" : "Copy password"}
                    >
                      <CopyIcon size={16} />
                    </ActionIcon>
                  )}
                </CopyButton>
              }
            />
            <Group justify="space-between" gap="xs">
              <Text size="xs" c="dimmed">
                Copy the password to unlock closing this dialog.
              </Text>
              <Button
                size="xs"
                onClick={handleCloseModal}
                disabled={!passwordCopied}
              >
                Done
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </CenterFlex>
  );
}
