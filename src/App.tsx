import { useEffect, useState } from "react";
import HomePage from "./components/HomePage";
import InvitationStudio from "./components/InvitationStudio";

type Route = {
  view: "home" | "studio";
  templateId: string;
};

function getRoute(): Route {
  const match = window.location.hash.match(/^#studio\/([a-z-]+)$/);
  return {
    view: window.location.hash.startsWith("#studio") ? "studio" : "home",
    templateId: match?.[1] ?? "palace",
  };
}

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute);

  useEffect(() => {
    const handleHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const openStudio = (templateId = "palace") => {
    window.location.hash = `studio/${templateId}`;
    setRoute({ view: "studio", templateId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openHome = () => {
    window.location.hash = "";
    setRoute({ view: "home", templateId: "palace" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return route.view === "studio" ? (
    <InvitationStudio
      key={route.templateId}
      templateId={route.templateId}
      onBack={openHome}
    />
  ) : (
    <HomePage onOpenStudio={openStudio} />
  );
}
