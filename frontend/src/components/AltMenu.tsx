"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Bilerek iki sekme: az seçenek, az dikkat dağınıklığı.
const sekmeler = [
  { yol: "/bugun", ad: "Bugün" },
  { yol: "/ilerleme", ad: "İlerleme" },
];

export function AltMenu() {
  const yol = usePathname();
  return (
    <nav className="sticky bottom-0 grid grid-cols-2 border-t border-cizgi bg-yuzey">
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
