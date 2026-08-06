"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const navLinks = [
  { href: "#yonalishlar", label: "Yo'nalishlar" },
  { href: "#afzalliklar", label: "Afzalliklar" },
  { href: "#jamoa", label: "Ustozlar" },
  { href: "#fikrlar", label: "Fikrlar" },
  { href: "#aloqa", label: "Aloqa" },
];

export function SiteHeader() {
  const [isStuck, setIsStuck] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const textColor = isStuck ? "text-registon-ink-2" : "text-white";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isStuck ? "bg-white/95 py-2.5 shadow-md backdrop-blur" : "bg-transparent py-4"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1180px] items-center gap-5 px-6 sm:px-10">
        <Link href="#hero" className="flex items-center gap-3">
          <Image
            src="/brand/logo.jpg"
            alt="Registon"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <span className={`text-lg font-semibold tracking-tight ${textColor}`}>Registon</span>
        </Link>

        <nav className="ml-auto hidden items-center gap-6 text-sm font-medium md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className={`hover:text-registon-orange ${textColor}`}>
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="/login"
          className={`hidden rounded-full px-5 py-2 text-sm font-semibold transition md:inline-flex ${
            isStuck
              ? "bg-registon-orange text-white hover:bg-registon-orange-dark"
              : "bg-white text-registon-orange-deep hover:bg-registon-cream"
          }`}
        >
          Xodimlar uchun kirish
        </a>

        <button
          type="button"
          aria-label="Menyu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((v) => !v)}
          className={`ml-auto flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-xl md:hidden ${
            isStuck ? "bg-registon-ink/10" : "bg-white/15"
          }`}
        >
          <span
            className={`h-0.5 w-5 rounded-full transition ${isStuck ? "bg-registon-ink" : "bg-white"} ${
              isOpen ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-5 rounded-full transition ${isStuck ? "bg-registon-ink" : "bg-white"} ${
              isOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-0.5 w-5 rounded-full transition ${isStuck ? "bg-registon-ink" : "bg-white"} ${
              isOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 top-[64px] z-40 flex flex-col gap-6 bg-registon-ink px-8 py-10 text-white md:hidden">
          <nav className="flex flex-col gap-5 text-lg">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setIsOpen(false)}>
                {link.label}
              </a>
            ))}
          </nav>
          <a
            href="/login"
            onClick={() => setIsOpen(false)}
            className="w-fit rounded-full bg-registon-orange px-5 py-2.5 text-sm font-semibold text-white"
          >
            Xodimlar uchun kirish
          </a>
        </div>
      )}
    </header>
  );
}
