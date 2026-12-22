import React from "react";
import CartDialog from "./CartDialog";
import MessageDialog from "./MessageDialog";
import { useBookingNavigation } from "./useBookingNavigation";

const BookingCart: React.FC = () => {
  const { handleContinue, isContinueDisabled, message, closeMessage } =
    useBookingNavigation();

  return (
    <>
      <div
        role="region"
        aria-label="Your booking"
        className="lg:hidden fixed bottom-0 left-0 w-full bg-white px-4 pt-1
          pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_2px_10px] z-[10]"
      >
        <div className="flex justify-between items-center gap-3">
          <CartDialog />
          <button
            type="button"
            onClick={handleContinue}
            disabled={isContinueDisabled}
            className={`min-w-[9rem] px-6 py-3 rounded-xl font-medium transition-colors ${
              isContinueDisabled
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-black text-white hover:bg-gray-900"
            }`}
          >
            Continue
          </button>
        </div>
      </div>
      <MessageDialog message={message} onClose={closeMessage} />
    </>
  );
};

export default BookingCart;
