"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, MapPin } from "lucide-react";
import { BackLink, Button, Pill } from "@/components/ui";
import { QrScanner } from "@/components/qr-scanner";
import { lookupDeliveryCode, registerScan } from "@/lib/api";
import { getCurrentLocation } from "@/lib/geolocation";
import { saveScanSession } from "@/lib/scan-session";

function parseQr(value) {
  const text = String(value || "").trim();
  if (!text) return null;

  try {
    const url = new URL(text, window.location.origin);
    const match = url.pathname.match(/\/escanear\/([^/?#]+)/);
    if (match) {
      return {
        businessId: decodeURIComponent(match[1]),
        code: url.searchParams.get("codigo") || url.searchParams.get("code") || "",
      };
    }
  } catch {
    // También aceptamos QRs que contengan solo el identificador del negocio.
  }

  return /^[a-z0-9][a-z0-9-]*$/i.test(text)
    ? { businessId: text, code: "" }
    : null;
}

export default function ScanClient() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [scannerKey, setScannerKey] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  const handleCodeSubmit = async (event) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;

    setCodeLoading(true);
    setCodeError("");
    try {
      const payload = await lookupDeliveryCode(normalized);
      router.push(
        `/escanear/${payload.business.id}?codigo=${encodeURIComponent(
          normalized,
        )}`,
      );
    } catch (lookupError) {
      setCodeError(
        lookupError.message ||
          "No encontramos ese código de entrega. Verifícalo e intenta de nuevo.",
      );
    } finally {
      setCodeLoading(false);
    }
  };

  const handleResult = useCallback(
    async (data) => {
      if (verifying) return;

      const parsed = parseQr(data);
      if (!parsed?.businessId) {
        setError("El QR no corresponde a un local de comidasTop. Intenta de nuevo.");
        setScannerKey((current) => current + 1);
        return;
      }

      const { businessId, code } = parsed;
      if (code) {
        router.push(
          `/escanear/${businessId}?codigo=${encodeURIComponent(code)}`,
        );
        return;
      }

      setVerifying(true);
      setError("");

      try {
        const location = await getCurrentLocation();
        const payload = await registerScan(businessId, { location });
        saveScanSession(businessId, payload.visit);
        router.push(`/escanear/${businessId}`);
      } catch (scanError) {
        setError(
          scanError instanceof TypeError
            ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
            : scanError.message ||
                "No pudimos validar tu ubicación. Intenta escanear de nuevo.",
        );
        setScannerKey((current) => current + 1);
      } finally {
        setVerifying(false);
      }
    },
    [router, verifying],
  );

  return (
    <div className="mx-auto max-w-lg">
      <BackLink href="/" />

      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
        Escáner
      </p>
      <h1 className="mt-2 font-display text-[38px] leading-none tracking-[-0.045em] text-ink">
        Valida tu visita
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Escanea el QR del local o ingresa el código de entrega que te envió el
        negocio. Así habilitamos tus votos.
      </p>

      <section className="mt-6 rounded-[24px] border border-line bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-tint text-accent">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">
              ¿Tienes un código de entrega?
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Si el negocio te envió un código de entrega, escríbelo aquí para
              validar tu visita.
            </p>
          </div>
        </div>
        <form onSubmit={handleCodeSubmit} className="mt-3 flex gap-2">
          <input
            value={code}
            onChange={(event) =>
              setCode(
                event.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "")
                  .slice(0, 12),
              )
            }
            placeholder="Ej. A7K9P2"
            autoComplete="one-time-code"
            aria-label="Código de entrega"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-soft px-4 text-sm uppercase tracking-[0.18em] text-ink outline-none placeholder:tracking-normal placeholder:text-muted focus:border-accent/60 focus:bg-white"
          />
          <Button
            type="submit"
            disabled={codeLoading || !code.trim()}
            className="shrink-0"
          >
            {codeLoading ? "Buscando…" : "Continuar"}
          </Button>
        </form>
        {codeError ? (
          <p
            role="alert"
            className="mt-2 rounded-2xl bg-accent-tint p-3 text-xs font-semibold leading-5 text-accent"
          >
            {codeError}
          </p>
        ) : null}
      </section>

      <section className="relative mt-6 rounded-[32px] bg-ink p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Pill tone="amber">Cámara en vivo</Pill>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">
            Escanea el QR de la mesa
          </span>
        </div>
        <QrScanner key={scannerKey} onResult={handleResult} />

        {verifying ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[32px] bg-ink/85 px-6 text-center text-sm font-semibold text-white">
            <Loader2 className="h-7 w-7 animate-spin text-mustard" aria-hidden="true" />
            Validando que estés en el local…
          </div>
        ) : null}
      </section>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-[20px] bg-accent-tint p-4 text-sm font-semibold leading-5 text-accent"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="mt-4 flex items-start gap-2 rounded-[24px] bg-green-tint p-4 text-xs leading-5 text-open">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          Al validar tu visita permitimos <strong>2 votos</strong> durante las
          próximas <strong>24 horas</strong>. Con el QR confirmamos tu ubicación;
          con el código de entrega no necesitas compartirla.
        </p>
      </div>

      <div className="mt-3 rounded-[24px] bg-amber-tint p-4 text-xs leading-5 text-[#6a4700]">
        <p className="font-semibold">¿Dónde está el QR?</p>
        <p className="mt-1">
          Pídelo en el local o búscalo en la mesa. Si el negocio es solo
          delivery, pídele su código de entrega y úsalo arriba.
        </p>
      </div>
    </div>
  );
}
