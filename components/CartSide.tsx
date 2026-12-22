import React from "react";
import { Box, Paper } from "@mui/material";
import Cart from "./Cart";
import MessageDialog from "./MessageDialog";
import { useBookingNavigation } from "./useBookingNavigation";

export const CartSide: React.FC = () => {
  const { handleContinue, isContinueDisabled, message, closeMessage } =
    useBookingNavigation();

  return (
    <Box component="aside" aria-label="Your booking" p={4}>
      <Paper
        elevation={3}
        sx={{ maxWidth: 350, minWidth: 300, borderRadius: 3, overflow: "hidden" }}
      >
        <Cart onContinue={handleContinue} disableContinueButton={isContinueDisabled} />
      </Paper>
      <MessageDialog message={message} onClose={closeMessage} />
    </Box>
  );
};
