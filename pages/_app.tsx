import { useEffect, useLayoutEffect, useState } from "react";
import type { AppProps } from "next/app";
import { Provider } from "react-redux";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { GoogleAnalytics } from "@next/third-parties/google";
import defaultTheme from "tailwindcss/defaultTheme";
import Layout from "@/layout/layout";
import store, { restoreBooking } from "@/redux toolkit/store";
import { loadBooking, saveBooking } from "@/ulti/bookingStorage";
import "@/styles/globals.css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";

// Gives MUI components the same font and main colour as the Tailwind ones.
const theme = createTheme({
  palette: { primary: { main: "#000000" } },
  typography: {
    fontFamily: defaultTheme.fontFamily.sans.join(","),
    button: { textTransform: "none", fontSize: "1rem" },
  },
});

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function App({ Component, pageProps }: AppProps) {
  const [isRestored, setIsRestored] = useState(false);

  // After a reload, bring back the booking before the first paint. The new key
  // remounts the page, because pages read the booking when they mount.
  useIsomorphicLayoutEffect(() => {
    const storeUuid = new URLSearchParams(window.location.search).get("storeUuid");
    const saved = loadBooking(storeUuid);
    if (saved) {
      store.dispatch(restoreBooking(saved));
      setIsRestored(true);
    }
    return store.subscribe(() => saveBooking(store.getState()));
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <Layout>
          <GoogleAnalytics gaId="G-9YEEVK03WR" />
          <GoogleReCaptchaProvider reCaptchaKey="6LeYggQqAAAAAPJ9aKFdqTOKj_Yr77myhhCS2sg-">
            <Component key={isRestored ? "restored" : "initial"} {...pageProps} />
          </GoogleReCaptchaProvider>
        </Layout>
      </ThemeProvider>
    </Provider>
  );
}
