import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-paper focus:px-4 focus:py-2">Skip to content</a>
      <Masthead />
      <main id="content" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </>
  );
}
