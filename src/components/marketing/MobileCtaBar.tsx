"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { m } from "framer-motion";
import { WHATSAPP_URL } from "@/lib/constants";
import { track } from "@/lib/analytics";
import { LUX_EASE } from "@/lib/animation-config";

const itemCls =
  "flex-1 flex items-center justify-center py-3.5 font-body text-[10px] uppercase tracking-[0.2em]";

const SHOW_AFTER_PX = 420;

export default function MobileCtaBar() {
  const pathname = usePathname() || "";
  const isHome = pathname === "/";
  const isPropertyDetail = /^\/proyectos\/[^/]+$/.test(pathname);
  const [visible, setVisible] = useState(!isHome);

  useEffect(() => {
    if (!isHome) {
      setVisible(true);
      return;
    }
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  if (isPropertyDetail) return null;

  return (
    <m.nav
      aria-label="Contacto rápido"
      aria-hidden={!visible}
      initial={false}
      animate={{ y: visible ? 0 : 120, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.55, ease: LUX_EASE }}
      className="lg:hidden fixed inset-x-4 z-50 flex items-center overflow-hidden rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8]/95 shadow-[0_20px_48px_-16px_rgba(22,21,19,0.22)] backdrop-blur-2xl"
      style={{
        bottom: "calc(env(safe-area-inset-bottom) + 12px)",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <a
        href="tel:+5492996095742"
        tabIndex={visible ? 0 : -1}
        onClick={() =>
          track("cta_click", { origen: "mobile_bar", accion: "llamar" })
        }
        className={`${itemCls} text-[#161513]/85 border-r border-[#161513]/[0.1]`}
      >
        Llamar
      </a>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? 0 : -1}
        onClick={() => track("whatsapp_click", { origen: "mobile_bar" })}
        className={`${itemCls} gap-2 text-[#161513] border-r border-[#161513]/[0.1]`}
      >
        <span className="relative w-5 h-5 rounded-full overflow-hidden ring-1 ring-[#9A783C] shrink-0">
          <Image
            src="/estela-avatar.jpg"
            alt="Estela Mari Rojas"
            fill
            sizes="20px"
            className="object-cover object-top"
          />
        </span>
        <span>WhatsApp</span>
      </a>
      <Link
        href="/#sec-tasador"
        tabIndex={visible ? 0 : -1}
        onClick={() =>
          track("cta_click", { origen: "mobile_bar", accion: "tasar" })
        }
        className={`${itemCls} font-semibold gap-1 bg-[#161513] text-[#F7F4EE]`}
      >
        <span>Tasar</span>
        <span aria-hidden="true">↗</span>
      </Link>
    </m.nav>
  );
}
