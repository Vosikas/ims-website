import { EB_Garamond } from "next/font/google";

/*
 * The school's motto is written in polytonic Greek, with its breathings and circumflexes, and
 * Source Serif 4 has no letters for them. EB Garamond has them all, upright and italic. Only the
 * home page shows the motto, so only the home page loads this font.
 */
export const polytonic = EB_Garamond({
  subsets: ["greek", "greek-ext", "latin"],
  style: ["italic"],
  display: "swap",
});
