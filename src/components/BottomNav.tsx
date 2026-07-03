"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, MealIcon, ScaleIcon, UserIcon } from "./icons";

const NAV_ITEMS = [
  { href: "/", label: "ホーム", Icon: HomeIcon },
  { href: "/meals", label: "食事", Icon: MealIcon },
  { href: "/weight", label: "体重", Icon: ScaleIcon },
  { href: "/profile", label: "プロフィール", Icon: UserIcon },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-20 border-t border-neutral-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <ul className="flex justify-around max-w-lg mx-auto">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-xs ${
                  active ? "text-emerald-600" : "text-neutral-400"
                }`}
              >
                <Icon className="w-6 h-6" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
