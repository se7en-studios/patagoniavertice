"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig } from "framer-motion";
import Navbar from "@/components/marketing/Navbar";
import Footer from "@/components/marketing/Footer";
import FloatingDock from "@/components/marketing/FloatingDock";
import MobileCtaBar from "@/components/marketing/MobileCtaBar";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import CustomCursor from "@/components/ui/CustomCursor";
import ScrollProgress from "@/components/ui/ScrollProgress";
import SmoothScroll from "@/components/ui/SmoothScroll";
import CommandPalette from "@/components/ui/CommandPalette";
import AltumToast from "@/components/ui/AltumToast";
import CarpetaPrivadaDrawer from "@/components/catalogo/CarpetaPrivadaDrawer";
import ThemeLivePreviewBridge from "@/components/marketing/ThemeLivePreviewBridge";
import { SiteConfigProvider } from "@/components/marketing/SiteConfigContext";
import { DEFAULT_SITE_CONFIG, type SiteConfig } from "@/lib/site-config-types";
import { captureUtmAttribution } from "@/lib/utm";

const loadMotionFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

export default function AppShell({
  children,
  siteConfig = DEFAULT_SITE_CONFIG,
}: {
  children: React.ReactNode;
  siteConfig?: SiteConfig;
}) {
  const pathname = usePathname();
  const isAdminOrAuth =
    pathname?.startsWith("/admin") || pathname?.startsWith("/auth");

  useEffect(() => {
    if (!isAdminOrAuth) captureUtmAttribution();
  }, [isAdminOrAuth, pathname]);

  if (isAdminOrAuth) {
    return (
      <SiteConfigProvider value={siteConfig}>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={loadMotionFeatures}>
            <main className="min-h-screen bg-[#F7F4EE] text-[#161513] cursor-default">
              <CustomCursor />
              {children}
            </main>
          </LazyMotion>
        </MotionConfig>
      </SiteConfigProvider>
    );
  }

  return (
    <SiteConfigProvider value={siteConfig}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadMotionFeatures}>
          <SmoothScroll>
            <ThemeLivePreviewBridge />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#161513] focus:px-5 focus:py-2.5 focus:font-body focus:text-xs focus:uppercase focus:tracking-[0.2em] focus:text-[#F7F4EE] focus:shadow-lg"
            >
              Saltar al contenido principal
            </a>
            <GoogleAnalytics />
            <ScrollProgress />
            <CustomCursor />
            <Navbar />
            <main id="main-content" tabIndex={-1} className="focus:outline-none">
              {children}
            </main>
            <Footer />
            {/* Espacio para que la barra fija móvil no tape el final de la página */}
            <div className="h-16 lg:hidden" aria-hidden="true" />
            <FloatingDock />
            <MobileCtaBar />
            <CommandPalette />
            <CarpetaPrivadaDrawer />
            <AltumToast />
          </SmoothScroll>
        </LazyMotion>
      </MotionConfig>
    </SiteConfigProvider>
  );
}
