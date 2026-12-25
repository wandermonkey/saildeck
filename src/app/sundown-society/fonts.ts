import localFont from "next/font/local";

/**
 * Archivo Expanded, the typeface the Sundown Society logo is drawn from. The
 * file is kept in the repo so a build never depends on reaching Google Fonts.
 */
export const pop = localFont({
  src: "./archivo-latin.woff2",
  variable: "--font-pop",
  display: "swap",
  weight: "500 800",
  // The latin file only covers a 112% width; tell the browser that is "normal".
  declarations: [{ prop: "font-stretch", value: "112%" }],
});
