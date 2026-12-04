import { Bricolage_Grotesque } from "next/font/google";

/** Bold, modern display face used only on the Sundown Society page. */
export const pop = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-pop",
  display: "swap",
  weight: ["500", "700", "800"],
});
