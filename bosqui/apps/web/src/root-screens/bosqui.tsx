import type { RootScreens, RootTexts } from "@/root-screens";

const FRENCH: RootTexts = {
  lang: "fr",
  dir: "ltr",
  missingChunkTitle: "Bosqui a été mis à jour",
  missingChunk: "Cette page ne peut pas se charger. Recharge-la pour obtenir la dernière version.",
  reload: "Recharger",
  errorTitle: "Une erreur est survenue",
  errorDescription: "La page a rencontré un problème inattendu. Réessaie dans un instant.",
  retry: "Réessayer",
  errorDetails: "Détails",
  notFound: "Page introuvable",
  notFoundDescription: "Cette adresse ne correspond à aucune page.",
  home: "Retour à l’accueil",
  starterEyebrow: "Bienvenue",
  starterHint: ({ file, directory }) => (
    <>
      Modifie {file}, ou ajoute une route dans {directory}.
    </>
  ),
};

const bosquiRootScreens: RootScreens = {
  resolveLocale: () => "fr",
  texts: () => FRENCH,
};

export default bosquiRootScreens;
