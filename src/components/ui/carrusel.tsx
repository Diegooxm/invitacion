import { useCallback, useEffect, useRef, useState } from "react";

export type Foto = { archivo: string; texto: string; anio?: string };

export default function Carrusel({ fotos, calmado }: { fotos: Foto[]; calmado: boolean }) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);

  const ir = useCallback((i: number) => {
    const el = pista.current;
    if (!el) return;
    const n = (i + fotos.length) % fotos.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: calmado ? "auto" : "smooth" });
  }, [fotos.length, calmado]);

  // La diapositiva visible se calcula con el scroll (también funciona al deslizar con el dedo).
  function onScroll() {
    const el = pista.current!;
    setActual(Math.round(el.scrollLeft / el.clientWidth));
  }

  useEffect(() => {
    if (calmado || pausa || fotos.length < 2) return;
    const id = window.setInterval(() => ir(actual + 1), 4500);
    return () => window.clearInterval(id);
  }, [actual, calmado, pausa, fotos.length, ir]);

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos de Antonia"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
    >
      <div className="relative">
        <div ref={pista} onScroll={onScroll} className="carrusel-pista flex snap-x snap-mandatory overflow-x-auto rounded-2xl border-4 border-borde/50">
          {fotos.map((f, i) => (
            <figure key={f.archivo} className="m-0 w-full shrink-0 snap-center" aria-roledescription="diapositiva" aria-label={`${i + 1} de ${fotos.length}`}>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-lila">
                <img src={`fotos/${f.archivo}`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
                <img src={`fotos/${f.archivo}`} alt={f.texto} loading={i === 0 ? "eager" : "lazy"} className="relative h-full w-full object-contain" />
              </div>
            </figure>
          ))}
        </div>
        {fotos.length > 1 && (
          <>
            <button type="button" className="carrusel-flecha left-2" onClick={() => ir(actual - 1)} aria-label="Foto anterior">‹</button>
            <button type="button" className="carrusel-flecha right-2" onClick={() => ir(actual + 1)} aria-label="Foto siguiente">›</button>
          </>
        )}
      </div>
      {fotos.length > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {fotos.map((f, i) => (
            <button
              key={f.archivo}
              type="button"
              onClick={() => ir(i)}
              aria-label={`Ir a la foto ${i + 1}`}
              aria-current={i === actual}
              className={`h-3 w-3 rounded-full border-2 border-morado p-0 ${i === actual ? "bg-morado" : "bg-transparent"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
