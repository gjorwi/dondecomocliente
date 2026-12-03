"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Award,
  Check,
  Download,
  ExternalLink,
  Share2,
  Trophy,
  X,
} from "lucide-react";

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

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function imageUrl(recognition) {
  return `/api/recognitions/${encodeURIComponent(
    recognition.slug,
  )}/${encodeURIComponent(recognition.period)}/${encodeURIComponent(
    recognition.categoryKey,
  )}/image`;
}

function verifyUrl(recognition) {
  if (typeof window === "undefined") return recognition.verifyPath || "";
  return new URL(
    recognition.verifyPath || recognition.verifyUrl,
    window.location.origin,
  ).toString();
}

export function RecognitionBadge({
  businessId,
  businessName,
  recognitions = [],
}) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState("");
  const [sharingId, setSharingId] = useState("");
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!recognitions.length) return null;

  const prepared = recognitions.map((recognition) => ({
    ...recognition,
    slug: recognition.slug || businessId,
  }));

  const share = async (recognition) => {
    const url = verifyUrl(recognition);
    const title = `${businessName} · Primer lugar en ${recognition.category}`;
    const text = `Reconocimiento oficial de comidasTop: ${businessName}, primer lugar en ${recognition.category} (${periodLabel(
      recognition.period,
    )}). Verifica el premio aquí:`;
    const shareKey = `${recognition.period}-${recognition.categoryKey}`;
    setSharingId(shareKey);

    try {
      const response = await fetch(imageUrl(recognition));
      if (!response.ok) throw new Error("No se pudo cargar la imagen.");
      const blob = await response.blob();
      const file = new File(
        [blob],
        `premio-${businessId}-${recognition.period}-${recognition.categoryKey}.png`,
        { type: blob.type || "image/png" },
      );

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title,
          text,
          url,
        });
      } else if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await copyText(url);
        setCopiedId(shareKey);
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      try {
        await copyText(url);
        setCopiedId(shareKey);
      } catch {
        // Sin permisos de portapapeles.
      }
    } finally {
      setSharingId("");
      window.setTimeout(() => setCopiedId(""), 2200);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="mt-3 flex w-full items-center gap-3 rounded-[24px] border border-mustard/40 bg-amber-tint p-4 text-left transition hover:border-accent/40 hover:bg-[#f8e6c2]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-mustard shadow-sm">
          <Trophy className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-[#5c3d00]">
            Primer lugar en comidasTop
          </span>
          <span className="mt-0.5 block text-xs leading-5 text-[#6a4700]">
            {recognitions.length === 1
              ? "1 categoría ganada por competición"
              : `${recognitions.length} categorías ganadas por competición`}{" "}
            · Toca para ver y compartir los premios
          </span>
        </span>
        <Award className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recognition-modal-title"
        >
          <button
            type="button"
            aria-label="Cerrar premios"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/65 backdrop-blur-sm"
          />

          <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-2xl sm:rounded-[28px]">
            <div className="flex items-start gap-3 border-b border-line/70 bg-white px-5 py-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-tint text-mustard">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id="recognition-modal-title"
                  className="font-display text-xl leading-tight tracking-[-0.03em] text-ink"
                >
                  Premios de {businessName}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Reconocimientos oficiales emitidos por comidasTop. Cada imagen
                  incluye un QR y un enlace para verificar el premio.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-ink transition hover:bg-[#ebe0d4]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
              {prepared.map((recognition) => {
                const key = `${recognition.period}-${recognition.categoryKey}`;
                const previewUrl = imageUrl(recognition);
                const publicVerifyUrl = verifyUrl(recognition);
                const isCopied = copiedId === key;
                const isSharing = sharingId === key;

                return (
                  <article
                    key={key}
                    className="overflow-hidden rounded-[24px] border border-line/70 bg-white shadow-sm"
                  >
                    <Image
                      src={previewUrl}
                      alt={`Premio de ${businessName} en ${recognition.category}, ${periodLabel(
                        recognition.period,
                      )}`}
                      width={1080}
                      height={1080}
                      unoptimized
                      loading="lazy"
                      className="aspect-square w-full bg-beige object-cover"
                    />
                    <div className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-tint px-2.5 py-1 text-[11px] font-semibold text-open">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Verificado
                        </span>
                        <span className="rounded-full bg-beige px-2.5 py-1 text-[11px] font-semibold text-ink">
                          {periodLabel(recognition.period)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-ink">
                        Primer lugar en {recognition.category}
                      </h3>
                      <p className="mt-0.5 text-sm text-muted">
                        {recognition.productName || "Plato ganador"}
                        {recognition.score
                          ? ` · ${Number(recognition.score).toFixed(2)} estrellas`
                          : ""}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => share(recognition)}
                          disabled={isSharing}
                          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent px-4 text-xs font-semibold text-white transition hover:bg-[#b33a0d] disabled:opacity-60"
                        >
                          {isSharing ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          ) : isCopied ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Share2 className="h-4 w-4" aria-hidden="true" />
                          )}
                          {isCopied ? "Enlace copiado" : "Compartir premio"}
                        </button>
                        <a
                          href={previewUrl}
                          download={`premio-${businessId}-${recognition.period}-${recognition.categoryKey}.png`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-beige px-4 text-xs font-semibold text-ink transition hover:bg-[#ebe0d4]"
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Descargar imagen
                        </a>
                        <a
                          href={publicVerifyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold text-ink transition hover:bg-soft"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          Ver verificación
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
