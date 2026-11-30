import Image from "next/image";
import { MapPin, Sparkles } from "lucide-react";

export function ComingSoon() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_0%,#fff7e8_0%,#fdf1e2_45%,#f6e8d8_100%)] px-6 py-12 text-center">
      <span className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full bg-amber-tint/70 blur-3xl" />
      <span className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-accent-tint/60 blur-3xl" />
      <span className="pointer-events-none absolute left-8 top-24 hidden text-[90px] opacity-10 sm:block">
        🍽️
      </span>
      <span className="pointer-events-none absolute bottom-20 right-10 hidden text-[90px] opacity-10 sm:block">
        ⭐
      </span>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white p-2 shadow-[0_18px_40px_rgba(35,28,24,0.16)] ring-1 ring-line/70">
          <Image
            src="/logoreal.png"
            alt="Logo de comidasTop"
            width={112}
            height={112}
            priority
            className="h-full w-full rounded-full object-contain"
          />
        </div>

        <p className="mt-6 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Coro · Falcón
        </p>

        <h1 className="mt-2 font-display text-[46px] leading-none tracking-[-0.055em] text-ink">
          comidas<span className="text-accent">Top</span>
        </h1>

        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Pronto estaremos disponibles
        </span>

        <p className="mt-5 text-sm leading-6 text-muted">
          Estamos preparando la guía gastronómica de Coro para que descubras los
          mejores platos, puntúes tus locales favoritos y canjees beneficios.
        </p>

        <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a6a48]">
          Muy pronto
        </p>
      </div>
    </main>
  );
}
