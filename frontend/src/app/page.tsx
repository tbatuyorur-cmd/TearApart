"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { kullaniciIdOku } from "@/lib/kullanici";

// Giriş noktası: kurulumu bitirmiş kullanıcı doğrudan Bugün ekranına gider.
export default function Giris() {
  const router = useRouter();
  useEffect(() => {
    router.replace(kullaniciIdOku() ? "/bugun" : "/kurulum");
  }, [router]);
  return null;
}
