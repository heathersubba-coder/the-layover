"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, PlusIcon, TicketIcon } from "./Icons";

const LINKS = [
  { href: "/book", label: "The Book", Icon: BookIcon, primary: false },
  { href: "/invite", label: "Invite", Icon: TicketIcon, primary: false },
  { href: "/add", label: "Add a find", Icon: PlusIcon, primary: true },
];

/** Main navigation for laptop-sized screens. Phones use the bottom bar instead. */
export default function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="topnav" aria-label="Main">
      {LINKS.map(({ href, label, Icon, primary }) => (
        <Link
          key={href}
          href={href}
          className={`topnav-link ${primary ? "primary" : ""} ${pathname === href ? "active" : ""}`}
          aria-current={pathname === href ? "page" : undefined}
        >
          <Icon />
          {label}
        </Link>
      ))}
    </nav>
  );
}
