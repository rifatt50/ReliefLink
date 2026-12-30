"use client";

import { AlertDialog, Button, Spinner } from "@heroui/react";

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  isDeleting: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  isOpen,
  isDeleting,
  title,
  description,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onCancel();
      }}
    >
      <AlertDialog.Backdrop variant="blur">
        <AlertDialog.Container>
          <AlertDialog.Dialog className="mx-3 max-w-[calc(100vw-1.5rem)] sm:mx-0 sm:max-w-[420px]">
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>{title}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm text-muted">{description}</p>
            </AlertDialog.Body>
            <AlertDialog.Footer className="flex-col-reverse gap-2 sm:flex-row">
              <Button
                className="w-full sm:w-auto"
                isDisabled={isDeleting}
                variant="tertiary"
                onPress={onCancel}
              >
                Cancel
              </Button>
              <Button
                className="w-full sm:w-auto"
                isPending={isDeleting}
                variant="danger"
                onPress={onConfirm}
              >
                {({ isPending }) => (
                  <>
                    {isPending ? <Spinner color="current" size="sm" /> : null}
                    {isPending ? "Deleting..." : "Delete"}
                  </>
                )}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
