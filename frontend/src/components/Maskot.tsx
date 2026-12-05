import Image from "next/image";
import type { Avatar } from "@/lib/avatar";

// Öğrencinin kahramanı. Görseller sola bakıyor; sahnede bossa (sağa) dönsün diye aynalanır.
// Animasyon (vuruş) dıştaki kapta, aynalama içteki resimde: ikisi aynı transform'u ezmesin.
export function Maskot({ avatar, className = "", boyut }: { avatar: Avatar; className?: string; boyut: number }) {
  return (
    <span className={`inline-block shrink-0 ${className}`}>
      <Image src={avatar.resim} alt="" width={boyut} height={boyut} className="-scale-x-100" />
    </span>
  );
}
