import { Button, Group, Modal, Stack, Text } from "@mantine/core";

type Props = {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  staffName?: string;
};

export function DeleteModal({
  opened,
  onClose,
  onConfirm,
  loading = false,
  staffName,
}: Props) {
  return (
    <Modal
      centered
      opened={opened}
      onClose={onClose}
      title="Delete Staff"
      size="md"
    >
      <Stack>
        <Text>
          Are you sure you want to delete
          {staffName ? ` ${staffName}` : " this staff member"}? This action can
          be undone by an administrator.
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
