"use client";

import { usePathname } from "next/navigation";
import { LazyMotion } from "framer-motion";
import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";
import FloatingDock from "@/components/marketing/FloatingDock";
import MobileCtaBar from "@/components/marketing/MobileCtaBar";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import CustomCursor from "@/components/ui/CustomCursor";
import ScrollProgress from "@/components/ui/ScrollProgress";
import SmoothScroll from "@/components/ui/SmoothScroll";

const loadMotionFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrAuth =
    pathname?.startsWith("/admin") || pathname?.startsWith("/auth");

  if (isAdminOrAuth) {
    return (
      <LazyMotion features={loadMotionFeatures}>
        <main className="min-h-screen bg-[#060913] text-[#F5EFE6] cursor-default">
          <CustomCursor />
          {children}
        </main>
      </LazyMotion>
    );
  }

  return (
    <LazyMotion features={loadMotionFeatures}>
      <SmoothScroll>
        <GoogleAnalytics />
        <ScrollProgress />
        <CustomCursor />
        <Navbar />
        <main>{children}</main>
        <Footer />
        {/* Espacio para que la barra fija móvil no tape el final de la página */}
        <div className="h-16 lg:hidden" aria-hidden="true" />
        <FloatingDock />
        <MobileCtaBar />
      </SmoothScroll>
    </LazyMotion>
  );
}
