import { useState } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { RootState } from "@/redux toolkit/store";
import { getSelectedStaffId } from "@/redux toolkit/cartSlice";

const hasServices = (guest?: Guest) => (guest?.guestServices?.length ?? 0) > 0;

/** The "Continue" behaviour shared by the desktop cart and the mobile bottom bar. */
export const useBookingNavigation = () => {
  const router = useRouter();
  const cart = useSelector((state: RootState) => state.cart);
  const storeUuid = useSelector((state: RootState) => state.storeInfo.storeUuid);
  const selectedStaffId = useSelector(getSelectedStaffId);
  const [message, setMessage] = useState<string | null>(null);

  const goTo = (path: string) => router.push(`${path}?storeUuid=${storeUuid}`);
  const guestWithoutService = cart.guests.find((guest) => !hasServices(guest));

  const askForService = (guest?: Guest) =>
    setMessage(
      guest && guest.name !== "Me"
        ? `Please select a service for ${guest.name}`
        : "Please select a service"
    );

  const handleContinue = () => {
    switch (router.route) {
      case "/": {
        const currentGuest = cart.guests.find(
          (guest) => guest.name === cart.currentGuestName
        );
        if (!hasServices(currentGuest)) {
          askForService(currentGuest);
        } else if (cart.isGroupBooking) {
          goTo("/add-guests/");
        } else if (guestWithoutService) {
          askForService(guestWithoutService);
        } else {
          goTo("/staff/");
        }
        break;
      }
      case "/add-guests":
        if (cart.guests.length === 0 || guestWithoutService) {
          askForService(guestWithoutService);
        } else {
          goTo("/staff/");
        }
        break;
      case "/staff":
        goTo("/time/");
        break;
      case "/time":
        if (cart.selectedHour) {
          goTo("/confirmation/");
        } else {
          setMessage("Please select a time");
        }
        break;
      default:
        goTo("/");
    }
  };

  const isContinueDisabled =
    (router.route === "/staff" && selectedStaffId === null) ||
    (router.route === "/time" && !cart.selectedHour);

  return {
    handleContinue,
    isContinueDisabled,
    message,
    closeMessage: () => setMessage(null),
  };
};
