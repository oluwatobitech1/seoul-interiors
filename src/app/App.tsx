import { RouterProvider } from "react-router";
import { router } from "./routes";

const savedTheme = localStorage.getItem("seoul-theme");
document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";

export default function App() {
  return <RouterProvider router={router} />;
}
