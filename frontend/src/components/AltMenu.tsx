"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Bilerek üç sekme: az seçenek, az dikkat dağınıklığı. Ana ekran Bugün.
const sekmeler = [
  { yol: "/bugun", ad: "Bugün" },
  { yol: "/takvim", ad: "Takvim" },
  { yol: "/ilerleme", ad: "İlerleme" },
];

export function AltMenu() {
  const yol = usePathname();
  return (
    <nav className="sticky bottom-0 grid grid-cols-3 border-t border-cizgi bg-yuzey">
      {sekmeler.map((s) => {
        const aktif = yol.startsWith(s.yol);
        return (
          <Link
            key={s.yol}
            href={s.yol}
            aria-current={aktif ? "page" : undefined}
            className={`py-4 text-center text-base ${aktif ? "font-bold text-yesil" : "text-soluk"}`}
          >
            {s.ad}
          </Link>
        );
      })}
    </nav>
  );
}
