import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({
    // Keep source material in underscored files and folders out of the public
    // site, as in the original content collection.
    loader: glob({
      base: "./src/content/docs",
      pattern: ["**/[^_]*.{md,mdx,markdown,mdown,mkdn,mkd,mdwn}", "!**/_*/**"],
    }),
    schema: docsSchema(),
  }),
};
