import { Button, Group, Modal, Stack, Text } from "@mantine/core";

type Props = {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  roleName?: string;
};

export function DeleteModal({
  opened,
  onClose,
  onConfirm,
  loading = false,
  roleName,
}: Props) {
  return (
    <Modal
      centered
      opened={opened}
      onClose={onClose}
      title="Delete Role"
      size="md"
    >
      <Stack>
        <Text>
          Are you sure you want to delete
          {roleName ? ` ${roleName}` : " this role"}? This may affect staff
          access.
        </Text>
        <Group justify="flex-end">
          <Button
            variant="subtle"
            color="gray"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button color="red" onClick={onConfirm} loading={loading}>
            Delete
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
