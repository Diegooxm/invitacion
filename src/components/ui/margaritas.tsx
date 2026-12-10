// Gerberas y ramas decorativas en SVG, al estilo de la invitación de referencia.
// Solo usan los colores de la paleta (lila, morado, borde, nube y los tonos del boleto).
type Tono = "morado" | "claro";

const COLORES: Record<Tono, { exterior: string; interior: string }> = {
  morado: { exterior: "#b9aee6", interior: "#85789f" },
  claro: { exterior: "#f7f5ff", interior: "#b9aee6" },
};

export function Gerbera({ tono = "morado", className = "", style }: { tono?: Tono; className?: string; style?: React.CSSProperties }) {
  const c = COLORES[tono];
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={className} style={style}>
      <g stroke="#85789f" strokeWidth="0.7" strokeLinejoin="round">
        <g fill={c.exterior}>
          {Array.from({ length: 24 }, (_, i) => (
            <rect key={i} x="-4.6" y="-47" width="9.2" height="32" rx="4.6" transform={`rotate(${(360 / 24) * i})`} />
          ))}
        </g>
        <g fill={c.interior}>
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x="-4" y="-35" width="8" height="26" rx="4" transform={`rotate(${(360 / 16) * i + 10})`} />
          ))}
        </g>
      </g>
      <circle r="12" fill="#594070" stroke="#3f2a55" strokeWidth="1.2" />
      <g fill="#b9aee6">
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx="0" cy="-6.5" r="1.3" transform={`rotate(${36 * i})`} />
        ))}
      </g>
      <circle r="3.2" fill="#b9aee6" />
    </svg>
  );
}

// Rama con hojas, como los eucaliptos de la referencia (en tonos de la paleta).
export function Rama({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const hojas: Array<[number, number, number, number, string]> = [
    [22, 42, -35, 1, "#85789f"], [40, 30, 40, 0.9, "#594070"], [58, 24, -30, 1, "#85789f"],
    [78, 16, 38, 0.9, "#594070"], [98, 12, -28, 0.8, "#85789f"], [118, 8, 35, 0.7, "#594070"],
  ];
  return (
    <svg viewBox="0 0 140 80" aria-hidden="true" className={className} style={style}>
      <path d="M2 74 C 40 66, 90 40, 136 8" fill="none" stroke="#594070" strokeWidth="2" strokeLinecap="round" />
      {hojas.map(([x, y, giro, esc, color], i) => (
        <ellipse key={i} cx={x} cy={y} rx={9 * esc} ry={4.6 * esc} fill={color} opacity="0.85" transform={`rotate(${giro} ${x} ${y})`} />
      ))}
    </svg>
  );
}

// [lado, arriba %, tamaño px, giro °, desfase s, tono]
const LATERALES: Array<["l" | "r", number, number, number, number, Tono]> = [
  ["r", 6, 64, -20, 1.2, "claro"], ["l", 16, 58, 35, 2.1, "morado"], ["r", 22, 86, 5, 0.6, "morado"],
  ["l", 30, 78, -15, 1.8, "claro"], ["r", 40, 60, 25, 0.3, "claro"], ["l", 48, 92, 12, 2.6, "morado"],
  ["r", 56, 74, -30, 1.1, "morado"], ["l", 64, 58, 40, 0.9, "claro"], ["r", 72, 90, -8, 2.3, "claro"],
  ["l", 80, 76, 18, 1.5, "morado"], ["r", 86, 58, 32, 0.2, "morado"], ["l", 90, 66, -12, 2.8, "claro"],
];

// Capa dentro de un contenedor `relative`; no bloquea clics ni lectura.
export default function Margaritas() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-x-clip">
      {/* Esquina superior izquierda: ramo grande */}
      <Rama className="absolute -top-2 left-[-1.5rem] w-[clamp(7rem,22vw,13rem)] rotate-[18deg]" />
      <Gerbera className="margarita absolute -top-[clamp(2rem,6vw,4rem)] -left-[clamp(2.5rem,7vw,5rem)] w-[clamp(9rem,28vw,17rem)]" style={{ ["--giro" as string]: "-8deg" }} />
      <Gerbera tono="claro" className="margarita absolute top-[clamp(7rem,22vw,13rem)] -left-[clamp(1.5rem,4vw,3rem)] w-[clamp(4rem,11vw,7rem)]" style={{ ["--giro" as string]: "20deg", animationDelay: "1.4s" }} />

      {/* Esquina inferior derecha: ramo grande */}
      <Rama className="absolute right-[-1rem] bottom-[clamp(5rem,14vw,9rem)] w-[clamp(7rem,22vw,13rem)] -rotate-[160deg]" />
      <Gerbera className="margarita absolute -right-[clamp(2.5rem,7vw,5rem)] -bottom-[clamp(2rem,6vw,4rem)] w-[clamp(9rem,28vw,17rem)]" style={{ ["--giro" as string]: "10deg", animationDelay: "0.7s" }} />
      <Gerbera tono="claro" className="margarita absolute right-[clamp(5rem,15vw,11rem)] -bottom-[clamp(1.5rem,4vw,3rem)] w-[clamp(5rem,14vw,9rem)]" style={{ ["--giro" as string]: "-18deg", animationDelay: "2s" }} />

      {LATERALES.map(([lado, arriba, tam, giro, demora, tono], i) => (
        <Gerbera
          key={i}
          tono={tono}
          className="margarita absolute"
          style={{
            top: `${arriba}%`,
            [lado === "l" ? "left" : "right"]: `${-tam * 0.5}px`,
            width: tam,
            height: tam,
            ["--giro" as string]: `${giro}deg`,
            animationDelay: `${demora}s`,
          }}
        />
      ))}
    </div>
  );
}
