import type { ReactNode } from "react";

// Sabit "rastgele" zerreler: her render'da aynı, saf.
const kesir = (x: number) => x - Math.floor(x);
const ZERRELER = Array.from({ length: 70 }, (_, i) => ({
  sol: kesir(Math.sin(i * 12.9898) * 43758.5453) * 100,
  ust: kesir(Math.sin(i * 78.233) * 12345.678) * 100,
  dx: 30 + kesir(Math.sin(i * 3.7) * 9999) * 90,
  dy: -20 - kesir(Math.sin(i * 5.3) * 7777) * 70,
  gecikme: kesir(Math.sin(i * 9.1) * 5555) * 0.5,
}));

// Adım bitince kart toz olup dağılır.
export function TozKart({ dagil, children }: { dagil: boolean; children: ReactNode }) {
  return (
    <div className={`relative ${dagil ? "toz-aktif" : ""}`}>
      <div className="toz-icerik">{children}</div>
      {dagil && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {ZERRELER.map((z, i) => (
            <span
              key={i}
              className="zerre"
              style={
                {
                  left: `${z.sol}%`,
                  top: `${z.ust}%`,
                  "--dx": `${z.dx}px`,
                  "--dy": `${z.dy}px`,
                  animationDelay: `${z.gecikme}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
