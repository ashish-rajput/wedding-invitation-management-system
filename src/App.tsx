import { useEffect, useState } from "react";
import GuestInvitation from "./components/GuestInvitation";
import HomePage from "./components/HomePage";
import MyInvitations from "./components/MyInvitations";
import PolicyPage from "./components/PolicyPage";
import SignInDialog from "./components/SignInDialog";
import StudioLoader from "./components/StudioLoader";
import { policyLinks } from "./data/policyLinks";
import { takeReturn } from "./lib/drafts";
import { isLoginReturn, loginError, supabase } from "./lib/supabase";
import TemplateCatalogProvider from "./lib/templateCatalog";
import { useSession } from "./lib/useSession";

type Route = {
  view: "home" | "studio" | "account";
  templateId: string;
  invitationId: string | null;
};

const ACCOUNT_HASH = "#my-invitations";

function getRoute(): Route {
  const { hash } = window.location;
  const match = hash.match(/^#studio\/([a-z-]+)(?:\/([0-9a-f-]{36}))?$/);
  return {
    view: hash.startsWith("#studio") ? "studio" : hash === ACCOUNT_HASH ? "account" : "home",
    templateId: match?.[1] ?? "palace",
    invitationId: match?.[2] ?? null,
  };
}

const guestSlug = window.location.pathname.match(/^\/i\/([a-z0-9-]+)\/?$/)?.[1];

const policy = policyLinks.find(
  ({ slug }) => window.location.pathname.replace(/\/$/, "") === `/${slug}`,
);

export default function App() {
  if (guestSlug) return <GuestInvitation slug={guestSlug} />;
  if (policy) {
    return (
      <TemplateCatalogProvider>
        <PolicyPage slug={policy.slug} />
      </TemplateCatalogProvider>
    );
  }
  return <Site />;
}

function Site() {
  const [route, setRoute] = useState<Route>(getRoute);
  const [signInReturn, setSignInReturn] = useState<string | null>(loginError ? "" : null);
  const session = useSession();
  const isSignedIn = Boolean(session);

  useEffect(() => {
    const handleHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // After a login link, reopen the page the customer was on.
  useEffect(() => {
    if (!isLoginReturn || !isSignedIn) return;
    const hash = takeReturn();
    if (hash) window.location.hash = hash;
  }, [isSignedIn]);

  const goTo = (hash: string) => {
    window.location.hash = hash;
    setRoute(getRoute());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openStudio = (templateId = "palace", invitationId?: string) =>
    goTo(`#studio/${templateId}${invitationId ? `/${invitationId}` : ""}`);
  const openHome = () => goTo("");
  const openAccount = () => (isSignedIn ? goTo(ACCOUNT_HASH) : setSignInReturn(ACCOUNT_HASH));
  const signIn = () => setSignInReturn(window.location.hash);

  const renderView = () => {
    if (route.view === "studio") {
      return (
        <StudioLoader
          key={`${route.templateId}/${route.invitationId}`}
          templateId={route.templateId}
          invitationId={route.invitationId}
          isSignedIn={isSignedIn}
          onSignIn={signIn}
          onBack={openHome}
        />
      );
    }
    if (route.view === "account" && session) {
      return (
        <MyInvitations
          key={session.user.id}
          email={session.user.email ?? ""}
          onOpen={openStudio}
          onBack={openHome}
        />
      );
    }
    return (
      <HomePage onOpenStudio={openStudio} onOpenAccount={supabase ? openAccount : undefined} />
    );
  };

  return (
    <TemplateCatalogProvider>
      {renderView()}
      {signInReturn !== null && !isSignedIn && supabase && (
        <SignInDialog
          returnTo={signInReturn}
          initialError={signInReturn === "" ? loginError : null}
          onClose={() => setSignInReturn(null)}
        />
      )}
    </TemplateCatalogProvider>
  );
}
