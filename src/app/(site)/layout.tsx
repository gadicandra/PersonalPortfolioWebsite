import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Nav } from "@/components/ui/Nav";
import { SectionRail } from "@/components/ui/SectionRail";

// Portfolio chrome lives here so /journal stays out of Lenis, Nav and the rail.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <SmoothScroll>
      <Nav />
      <SectionRail />
      {children}
    </SmoothScroll>
  );
}
