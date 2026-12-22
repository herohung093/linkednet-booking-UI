import React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";

interface MessageDialogProps {
  message: string | null;
  onClose: () => void;
}

const MessageDialog: React.FC<MessageDialogProps> = ({ message, onClose }) => (
  <AlertDialog.Root open={message !== null} onOpenChange={(open) => !open && onClose()}>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-[1200]" />
      <AlertDialog.Content
        aria-describedby={undefined}
        className="fixed top-[50%] left-[50%] w-[90vw] max-w-[360px] translate-x-[-50%]
          translate-y-[-50%] rounded-xl bg-white p-6 shadow-xl z-[1200]"
      >
        <AlertDialog.Title className="mb-6 text-lg font-medium text-gray-900 text-center">
          {message}
        </AlertDialog.Title>
        <AlertDialog.Action
          className="w-full px-6 py-3 bg-black text-white rounded-xl font-medium
            hover:bg-gray-900 transition-colors"
        >
          OK
        </AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>
);

export default MessageDialog;
