"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookIcon, PlusIcon, TicketIcon } from "./Icons";

const TABS = [
  { href: "/book", label: "The Book", Icon: BookIcon, primary: false },
  { href: "/add", label: "Add", Icon: PlusIcon, primary: true },
  { href: "/invite", label: "Invite", Icon: TicketIcon, primary: false },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  // Slide away when reading down the page or typing; return on scroll up, near the top or bottom.
  useEffect(() => {
    let lastY = window.scrollY;
    let typing = false;
    function onScroll() {
      const y = window.scrollY;
      if (typing) {
        lastY = y;
        return;
      }
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 48;
      if (y < 120 || nearBottom || y < lastY - 6) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      lastY = y;
    }
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    const onFocusIn = (e: FocusEvent) => {
      if (!isField(e.target)) return;
      typing = true;
      setHidden(true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!isField(e.target)) return;
      typing = false;
      setHidden(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <nav className={`tabs quilt ${hidden ? "hidden" : ""}`} aria-label="Main">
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
