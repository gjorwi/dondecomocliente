import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, Star, Trophy } from "lucide-react";
import { ShareButton } from "@/components/share-button";
import { Pill } from "@/components/ui";

export const instant = false;

export const metadata = {
  title: "Premio verificado · comidasTop",
};

const API_URL = (process.env.API_URL || "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

function periodLabel(period) {
  if (!period) return "";
  const [year, month] = String(period).split("-").map(Number);
  if (!year || !month) return String(period);
  const label = new Intl.DateTimeFormat("es-VE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return label.charAt(0).toLocaleUpperCase("es-VE") + label.slice(1);
}

async function getVerification({ slug, period, categoryKey }) {
  try {
    const response = await fetch(
      `${API_URL}/recognitions/${encodeURIComponent(
        slug,
      )}/${encodeURIComponent(period)}/${encodeURIComponent(categoryKey)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}

export default async function RecognitionVerificationPage({ params }) {
  const { slug, period, categoryKey } = await params;
  const verification = await getVerification({ slug, period, categoryKey });

  if (!verification) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
          Verificación de premios
        </p>
        <h1 className="mt-2 font-display text-[38px] leading-none tracking-[-0.045em] text-ink">
          Premio no verificado
        </h1>
        <div className="mt-5 rounded-[28px] bg-white p-6 shadow-sm">
          <Pill tone="red">Sin coincidencia</Pill>
          <p className="mt-3 text-sm leading-6 text-muted">
            No encontramos una captura oficial de comidasTop que coincida con
            este negocio, periodo y categoría. El enlace o el QR pueden estar
            incompletos.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-[#b33a0d]"
          >
            Volver a comidasTop
          </Link>
        </div>
      </div>
    );
  }

  const { business, category, recognition } = verification;
  const imageUrl = `/api/recognitions/${encodeURIComponent(
    business.id,
  )}/${encodeURIComponent(recognition.period)}/${encodeURIComponent(
    recognition.categoryKey,
  )}/image`;
  const path = `/premio/${encodeURIComponent(
    business.id,
  )}/${encodeURIComponent(recognition.period)}/${encodeURIComponent(
    recognition.categoryKey,
  )}`;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
        Verificación de premios
      </p>
      <h1 className="mt-2 font-display text-[38px] leading-none tracking-[-0.045em] text-ink">
        Premio verificado
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
        Este reconocimiento fue emitido por comidasTop a partir de una captura
        oficial de los rankings por categoría.
      </p>

      <section className="mt-5 overflow-hidden rounded-[28px] bg-white shadow-sm">
        <Image
          src={imageUrl}
          alt={`Premio de ${business.name} en ${category.name}`}
          width={1080}
          height={1080}
          unoptimized
          className="aspect-square w-full bg-beige object-cover"
        />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-green-tint px-2.5 py-1 text-[11px] font-semibold text-open">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Verificado
            </span>
            <span className="rounded-full bg-beige px-2.5 py-1 text-[11px] font-semibold text-ink">
              {periodLabel(recognition.period)}
            </span>
          </div>

          <h2 className="mt-3 font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">
            {business.name}
          </h2>
          <p className="mt-1 text-sm font-semibold text-accent">
            Primer lugar en {category.name}
          </p>
          <p className="mt-1 text-sm text-muted">
            {recognition.productName || "Plato ganador"}
            {recognition.score ? (
              <span className="ml-2 inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="h-4 w-4 fill-mustard text-mustard" />
                {Number(recognition.score).toFixed(2)}
              </span>
            ) : null}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/local/${business.id}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-[#b33a0d]"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Ver el local
            </Link>
            <ShareButton
              path={path}
              title={`${business.name} · Primer lugar en ${category.name}`}
              text={`Reconocimiento oficial de comidasTop para ${business.name}.`}
              label="Compartir verificación"
            />
          </div>

          <p className="mt-5 rounded-2xl bg-soft px-4 py-3 text-[11px] leading-5 text-muted">
            La autenticidad se valida contra la captura oficial del ranking
            {recognition.publishedAt
              ? ` publicada el ${new Intl.DateTimeFormat("es-VE", {
                  dateStyle: "medium",
                  timeZone: "America/Caracas",
                }).format(new Date(recognition.publishedAt))}`
              : ""}
            . El QR de la imagen abre esta misma página.
          </p>
        </div>
      </section>

      <div className="mt-5 flex justify-center">
        <Link
          href="/"
          className="text-sm font-semibold text-accent hover:underline"
        >
          Seguir explorando comidasTop
        </Link>
      </div>
    </div>
  );
}
