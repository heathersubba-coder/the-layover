"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, PlusIcon, TicketIcon } from "./Icons";

const TABS = [
  { href: "/book", label: "The Book", Icon: BookIcon, primary: false },
  { href: "/add", label: "Add", Icon: PlusIcon, primary: true },
  { href: "/invite", label: "Invite", Icon: TicketIcon, primary: false },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="tabs quilt" aria-label="Main">
      {TABS.map(({ href, label, Icon, primary }) => (
        <Link
          key={href}
          href={href}
          className={`tab ${primary ? "primary" : ""} ${pathname === href ? "active" : ""}`}
          aria-current={pathname === href ? "page" : undefined}
        >
          <span className="ico">
            <Icon />
          </span>
          <span className="tab-label">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
