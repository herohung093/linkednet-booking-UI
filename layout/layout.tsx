import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { Box } from "@mui/material";
import NavBar from "@/components/Navbar";
import { CartSide } from "@/components/CartSide";
import BookingCart from "@/components/BookingCart";
import { RootState } from "@/redux toolkit/store";

const PAGE_TITLES: Record<string, string> = {
  "/": "Select Services",
  "/add-guests": "Add Guests",
  "/staff": "Choose Staff",
  "/time": "Select Time",
  "/confirmation": "Confirmation",
  "/privacy": "Privacy Policy",
  "/terms-of-service": "Terms of Service",
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route } = useRouter();
  const storeName = useSelector(
    (state: RootState) => state.storeInfo.storeInfo?.storeName
  );
  const title = [PAGE_TITLES[route], storeName || "Booking"].filter(Boolean).join(" | ");

  // Don't show cart components on confirmation page
  const showCart = route !== "/confirmation";

  return (
    <Box className="lg:w-[80%] mx-auto" sx={{ mb: 14 }}>
      <Head>
        <title>{title}</title>
      </Head>
      <NavBar />
      <Box display="flex" flexDirection={{ xs: "column", md: "row" }}>
        <Box flex={{ xs: 1, md: 2 }} minWidth={0}>
          <main>{children}</main>
        </Box>
        {showCart && (
          <>
            <Box
              flex={{ xs: 0, md: 1 }}
              ml={{ xs: 0, md: 3 }}
              className="mt-20 top-20"
              sx={{ display: { xs: "none", md: "block" } }}
            >
              <CartSide />
            </Box>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <BookingCart />
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default Layout;
