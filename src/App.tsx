import { useEffect, useRef, useState, type FormEvent } from "react";
import AdmitOneTicket, { TICKET_LAYOUT, TICKET_TEXTURE } from "@/components/ui/admit-one-ticket";
import Confetti from "@/components/ui/confetti";
import Carrusel from "@/components/ui/carrusel";
import Margaritas from "@/components/ui/margaritas";
import { API_URL, EVENTO, FOTOS, FOTO_90, MAX_PERSONAS } from "./config";

const mapaTexto = encodeURIComponent(`${EVENTO.lugar}, ${EVENTO.direccion}`);
const mapaBusqueda = encodeURIComponent(EVENTO.direccion);

function Boleto() {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const el = caja.current!;
    const obs = new ResizeObserver(([e]) => setAncho(Math.min(741, Math.floor(e.contentRect.width))));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={caja} className="flex w-full justify-center" aria-label="Boleto de invitación a los 90 años de Antonia Romo" role="img">
      {ancho > 0 && (
        <div className="drop-shadow-xl">
          <AdmitOneTicket
            name="Antonia Romo"
            presenter="Una vida para celebrar"
            event="90 años de historias"
            venue="Salón Caribe Lux"
            dates="10 ene 2027"
            stubText="Invitado"
            watermark="90"
            tilt={undefined}
            width={ancho}
            layout={{ ...TICKET_LAYOUT, inkColor: "#3f2a55", watermarkColor: "#85789f", watermarkOpacity: 0.35 }}
            texture={{ ...TICKET_TEXTURE, colorBack: "#d9d6ff", colorFront: "#f7f5ff", colorHighlight: "#b9aee6", speed: 0.15 }}
          />
        </div>
      )}
    </div>
  );
}

function Cuenta() {
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const s = Math.max(0, Math.floor((Date.parse(EVENTO.inicio) - ahora) / 1000));
  if (s === 0) return <p className="text-center text-2xl font-bold">¡Llegó el día!</p>;
  const partes = [["Días", Math.floor(s / 86400)], ["Horas", Math.floor(s / 3600) % 24], ["Min", Math.floor(s / 60) % 60], ["Seg", s % 60]] as const;
  return (
    <div className="grid grid-cols-4 gap-2 text-center">
      {partes.map(([nombre, n]) => (
        <div key={nombre} className="rounded-2xl bg-lila py-3">
          <div className="text-3xl font-bold tabular-nums">{String(n).padStart(2, "0")}</div>
          <div className="text-sm">{nombre}</div>
        </div>
      ))}
    </div>
  );
}

const googleCalendar =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("90 años de Antonia Romo") +
  "&dates=20270110T203000Z/20270111T013000Z&location=" + mapaTexto +
  "&details=" + encodeURIComponent("Inicio de la recepción 14:30 hrs. Vestimenta formal.");

function descargarIcs() {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//antonia90//ES", "BEGIN:VEVENT", "UID:antonia-romo-90@invitacion",
    "DTSTAMP:20261204T000000Z", "DTSTART:20270110T203000Z", "DTEND:20270111T013000Z", "SUMMARY:90 años de Antonia Romo",
    "LOCATION:" + `${EVENTO.lugar}, ${EVENTO.direccion}`.replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "90-antonia-romo.ics";
  a.click();
  URL.revokeObjectURL(a.href);
}

async function enviar(datos: Record<string, unknown>) {
  const r = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(datos) });
  return (await r.json()) as { ok: boolean; mensaje: string };
}

function useEnvio(tipo: "asistencia" | "mensaje") {
  const [estado, setEstado] = useState<{ ok: boolean; mensaje: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const abierto = useRef(Date.now());
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setOcupado(true);
    setEstado(null);
    try {
      const res = await enviar({ tipo, ...Object.fromEntries(new FormData(form)), segundos: Math.round((Date.now() - abierto.current) / 1000) });
      setEstado(res);
      if (res.ok) form.reset();
    } catch {
      setEstado({ ok: false, mensaje: "No pudimos enviar. Revisa tu conexión e intenta otra vez." });
    }
    setOcupado(false);
  }
  return { estado, ocupado, onSubmit };
}

const Trampa = () => (
  <input name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0" />
);

function Aviso({ estado }: { estado: { ok: boolean; mensaje: string } | null }) {
  return (
    <p role="status" className={estado ? "mt-4 rounded-2xl bg-lila p-4 text-center font-bold" : "sr-only"}>
      {estado?.mensaje}
    </p>
  );
}

const soloLetras = "[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .\\-]{2,40}";

function Asistencia() {
  const { estado, ocupado, onSubmit } = useEnvio("asistencia");
  return (
    <section className="tarjeta" id="confirmar">
      <h2 className="titulo">¿Nos acompañas?</h2>
      <form onSubmit={onSubmit} className="relative grid gap-4 sm:grid-cols-2">
        <label className="font-bold">Nombre
          <input className="campo mt-1" name="nombre" required pattern={soloLetras} maxLength={40} autoComplete="given-name" placeholder="Tu nombre" />
        </label>
        <label className="font-bold">Apellidos
          <input className="campo mt-1" name="apellidos" required pattern={soloLetras} maxLength={40} autoComplete="family-name" placeholder="Tus apellidos" />
        </label>
        <label className="font-bold sm:col-span-2">¿Cuántas personas asistirán?
          <input className="campo mt-1" name="personas" type="number" inputMode="numeric" min={1} max={MAX_PERSONAS} required placeholder="Por ejemplo, 2" />
        </label>
        <Trampa />
        <button className="boton sm:col-span-2" disabled={ocupado || !API_URL}>{ocupado ? "Enviando…" : "Confirmar asistencia"}</button>
      </form>
      {!API_URL && <p className="mt-4 text-center">Las confirmaciones se abrirán muy pronto.</p>}
      <Aviso estado={estado} />
    </section>
  );
}

function Muro() {
  const { estado, ocupado, onSubmit } = useEnvio("mensaje");
  const [mensajes, setMensajes] = useState<Array<{ nombre: string; mensaje: string }>>([]);
  useEffect(() => {
    if (!API_URL) return;
    fetch(API_URL + "?accion=muro").then((r) => r.json()).then((d) => setMensajes(d.mensajes ?? [])).catch(() => {});
  }, []);
  return (
    <section className="tarjeta">
      <h2 className="titulo">Muro de felicitaciones</h2>
      {mensajes.length > 0 && (
        <ul className="mb-6 grid list-none gap-3 p-0 sm:grid-cols-2">
          {mensajes.map((m, i) => (
            <li key={i} className="rounded-2xl bg-lila p-4">
              <p className="m-0 break-words">{m.mensaje}</p>
              <p className="mt-2 mb-0 text-right italic">— {m.nombre}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={onSubmit} className="relative grid gap-4">
        <label className="font-bold">Tu nombre
          <input className="campo mt-1" name="nombre" required maxLength={60} />
        </label>
        <label className="font-bold">Tu mensaje para Antonia
          <textarea className="campo mt-1" name="mensaje" required maxLength={280} rows={3} />
        </label>
        <Trampa />
        <button className="boton claro" disabled={ocupado || !API_URL}>{ocupado ? "Enviando…" : "Enviar felicitación"}</button>
      </form>
      <Aviso estado={estado} />
    </section>
  );
}

export default function App() {
  const [calmado] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (
    <>
      <Confetti autoPlay={!calmado} loop zIndex={40} />
      <div className="relative overflow-x-clip">
      <Margaritas />
      <main className="relative z-10 mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-7 px-4 py-8">
        <header className="rounded-[2rem] border-8 border-borde p-1.5">
          <div className="rounded-[1.4rem] border-4 border-borde/50 px-3 py-10 text-center">
            <p className="m-0 mb-4 text-xl italic">Una vida para celebrar</p>
            <h1 className="m-0">
              <span className="foto-90 mx-auto block aspect-[5/4] w-[min(80%,22rem)] overflow-hidden">
                <img src={FOTO_90} alt="Antonia Romo rodeada de ramos de flores" className="h-full w-full scale-[2.1] object-cover [transform-origin:54%_27%] object-[54%_27%]" />
              </span>
              <span className="relative -mt-[clamp(4.5rem,20vw,7rem)] flex items-center justify-center gap-4 text-[clamp(6rem,30vw,10rem)] leading-none font-normal">
                <i aria-hidden="true" className="h-px w-8 bg-morado sm:w-32" /><span className="numero-90">90</span><i aria-hidden="true" className="h-px w-8 bg-morado sm:w-32" />
              </span>
              <span className="block text-[clamp(1.8rem,7vw,3rem)] font-normal">años de historias</span>
              <span className="mt-4 block text-[clamp(2.2rem,10vw,4.5rem)] font-normal uppercase">Antonia Romo</span>
            </h1>
            <p className="mb-6">Tu presencia hará más especial este día<br />¡Te esperamos!</p>
            <a className="boton" href="#confirmar">Confirmar asistencia</a>
          </div>
        </header>

        {FOTOS.length > 0 && (
          <section className="tarjeta">
            <h2 className="titulo">Nuestros recuerdos</h2>
            <Carrusel fotos={FOTOS} calmado={calmado} />
          </section>
        )}

        <Boleto />

        <section className="tarjeta">
          <h2 className="titulo">Nos vemos pronto...</h2>
          <Cuenta />
          <dl className="mt-6 grid gap-3 text-center sm:grid-cols-3">
            {[["Fecha", "Domingo 10 de enero de 2027", ""], ["Horario", "14:30 hrs", "Inicio de la recepción"], ["Lugar", "Salón Caribe Lux", "Vestimenta formal"]].map(([t, v, n]) => (
              <div key={t} className="rounded-2xl bg-lila p-4">
                <dt className="text-sm font-bold tracking-widest uppercase">{t}</dt>
                <dd className="m-0 mt-2 text-xl font-bold">{v}</dd>
                {n && <dd className="m-0 text-base">{n}</dd>}
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a className="boton" href={googleCalendar} target="_blank" rel="noopener noreferrer">Agregar a Google Calendar</a>
            <button type="button" className="boton claro" onClick={descargarIcs}>Agregar a otro calendario</button>
          </div>
        </section>

        <section className="tarjeta text-center">
          <h2 className="titulo">Ubicación</h2>
          <p>{EVENTO.lugar}<br />{EVENTO.direccion}</p>
          <iframe title="Mapa del salón" className="h-72 w-full rounded-2xl border-0" loading="lazy" src={`https://www.google.com/maps?q=${mapaBusqueda}&output=embed`} />
          <a className="boton mt-4" href={`https://www.google.com/maps/search/?api=1&query=${mapaBusqueda}`} target="_blank" rel="noopener noreferrer">¿Cómo llegar?</a>
        </section>

        <Asistencia />
        <Muro />
        <footer className="py-4 text-center font-bold italic">¡Celebra con nosotros!</footer>
      </main>
      </div>
    </>
  );
}
