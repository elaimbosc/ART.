import { createFileRoute } from "@tanstack/react-router";

import { useAppName } from "@/app-name";
import { BosquiApp } from "@/components/bosqui-app";
import { useRootScreens } from "@/root-screens";

const STARTER_PATHS = {
  file: "apps/web/src/routes/index.tsx",
  directory: "apps/web/src/routes/",
};

const Home = () => {
  const appName = useAppName();
  const { screens, texts } = useRootScreens();
  const Starter = screens.Starter;

  if (Starter !== undefined) {
    return <Starter texts={texts} appName={appName} paths={STARTER_PATHS} />;
  }

  return <BosquiApp />;
};

export const Route = createFileRoute("/")({
  component: Home,
});
