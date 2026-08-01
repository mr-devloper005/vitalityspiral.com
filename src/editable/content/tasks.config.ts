import type { TaskKey } from "@/lib/site-config";

export const slot4TaskSupport = {
  article: false,
  classified: false,
  sbm: false,
  profile: false,
  pdf: true,
  listing: true,
  image: false,
} satisfies Record<TaskKey, boolean>;

export const slot4TaskNotes = {
  article: "Journal pages and article detail backlinks",
  classified: "Notices pages and detail backlinks",
  sbm: "Shelves pages and detail backlinks",
  profile: "Contributors pages",
  pdf: "Field Notes library pages and detail backlinks",
  listing: "Places directory pages and detail backlinks",
  image: "Gallery pages and detail backlinks",
} satisfies Record<TaskKey, string>;
