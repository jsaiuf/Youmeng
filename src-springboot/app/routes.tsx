import { createBrowserRouter } from "react-router";
import { MainLayout } from "./components/layouts/MainLayout";
import { HomePage } from "./pages/HomePage";
import { LandingPage } from "./pages/LandingPage";
import { MyTripsPage } from "./pages/MyTripsPage";
import { ExplorePage } from "./pages/ExplorePage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { SettingsPage } from "./pages/SettingsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";

export const router = createBrowserRouter([
  { path: "/", Component: LandingPage },
  { path: "/login", Component: LoginPage },
  { path: "/register", Component: RegisterPage },
  { path: "/forgot-password", Component: ForgotPasswordPage },
  {
    path: "/app",
    Component: MainLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "trips", Component: MyTripsPage },
      { path: "explore", Component: ExplorePage },
      { path: "favorites", Component: FavoritesPage },
      { path: "settings", Component: SettingsPage },
    ],
  },
]);
