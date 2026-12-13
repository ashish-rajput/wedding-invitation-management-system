import { useEffect, useState } from "react";
import HomePage from "./components/HomePage";
import InvitationStudio from "./components/InvitationStudio";

type View = "home" | "studio";

function getView(): View {
  return window.location.hash === "#studio" ? "studio" : "home";
}

export default function App() {
  const [view, setView] = useState<View>(getView);

  useEffect(() => {
    const handleHashChange = () => setView(getView());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigate = (nextView: View) => {
    window.location.hash = nextView === "studio" ? "studio" : "";
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return view === "studio" ? (
    <InvitationStudio onBack={() => navigate("home")} />
  ) : (
    <HomePage onOpenStudio={() => navigate("studio")} />
  );
}
