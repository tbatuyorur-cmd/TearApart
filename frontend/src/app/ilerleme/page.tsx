import { AltMenu } from "@/components/AltMenu";

// Yer tutucu: dashboard (puan, haftalık halka, sınav yolları, rozetler) #16'da.
export default function Ilerleme() {
  return (
    <>
      <main className="flex flex-1 flex-col px-6 pt-10">
        <h1 className="font-baslik text-[28px] font-semibold">İlerleme</h1>
        <p className="mt-3 text-soluk">Puanın, haftalık hedefin ve sınav yolların burada olacak.</p>
      </main>
      <AltMenu />
    </>
  );
}
