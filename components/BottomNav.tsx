"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/book", label: "The Book", icon: "℘" },
  { href: "/add", label: "Add", icon: "✎" },
  { href: "/invite", label: "Invite", icon: "❦" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="tabs">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`tab ${pathname === t.href ? "active" : ""}`}
        >
          <span className="ico">{t.icon}</span>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
