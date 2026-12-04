import type { ReactNode } from "react";
import Footer from "@/components/Footer/Footer";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
