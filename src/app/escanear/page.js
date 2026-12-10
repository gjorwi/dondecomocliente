import { Suspense } from "react";
import ScanClient from "./scan-client";

export const metadata = {
  title: "Validar visita · comidasTop",
  description:
    "Escanea el QR del local o ingresa tu código de entrega para validar tu visita y puntuar tus platos.",
};

export default function ScanPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg rounded-[24px] bg-soft p-8 text-center text-sm text-muted">
          Cargando escáner…
        </div>
      }
    >
      <ScanClient />
    </Suspense>
  );
}
