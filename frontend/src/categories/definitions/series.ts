import { Clapperboard, Tv } from "lucide-react";
import type { CategoryDefinition } from "../types";

export const series: CategoryDefinition = {
  id: "series",
  label: "Series",
  itemLabel: "serie",
  childrenLabel: "Capítulos",
  active: true,
  vote: { icon: Clapperboard, label: "Dar voto" },
  list: { icon: Tv, verb: "Ver luego" },
  identifiers: [
    {
      key: "imdbId",
      label: "IMDb ID",
      description: "Identificador de la serie en IMDb",
      requirement: "required",
      pattern: /^tt\d{7,8}$/,
      grantsCertification: true,
    },
  ],
};
