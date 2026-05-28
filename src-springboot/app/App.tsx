import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "./components/ui/sonner";
import { router } from "./routes";
import { syncUserWithToken, useUserStore } from "@/store/userStore";

function AuthSync() {
  useEffect(() => {
    syncUserWithToken();
    return useUserStore.persist.onFinishHydration(() => {
      syncUserWithToken();
    });
  }, []);
  return null;
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthSync />
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
    </ThemeProvider>
  );
}
