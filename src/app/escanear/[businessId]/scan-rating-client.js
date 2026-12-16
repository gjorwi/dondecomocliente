"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSWRConfig } from "swr";
import { KeyRound, Loader2, Star } from "lucide-react";
import {
  BackLink,
  Button,
  EmptyState,
  Pill,
  RatingLine,
  SearchField,
  SectionTitle,
} from "@/components/ui";
import { GoogleLoginButton } from "@/components/google-login-button";
import { useClientAuth } from "@/components/auth-provider";
import { normalizeText } from "@/lib/text";
import { getAdjustedProductScore } from "@/lib/scoring";
import { formatPriceSummary } from "@/lib/price";
import {
  submitRating,
  fetchScanStatus,
  registerScan,
  finishVisit,
  updateRatingComment,
} from "@/lib/api";
import { getCurrentLocation } from "@/lib/geolocation";
import { useBusiness, useCategories } from "@/lib/hooks";
import {
  clearScanSession,
  readScanSession,
  saveScanSession,
  updateScanSessionVotes,
} from "@/lib/scan-session";

function FilterChip({ children, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition ${
        selected
          ? "bg-ink text-white"
          : "bg-beige text-ink hover:bg-[#ebe0d4]"
      }`}
    >
      {children}
    </button>
  );
}

function commentsFromRatings(ratings = {}) {
  return Object.fromEntries(
    Object.entries(ratings)
      .filter(([, rating]) => rating?.comment)
      .map(([productId, rating]) => [productId, rating.comment]),
  );
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function ScanRatingClient({ businessId }) {
  const { business, products, isLoading } = useBusiness(businessId);
  const { categories } = useCategories();
  const { user, ready: authReady } = useClientAuth();
  const { mutate: mutateGlobal } = useSWRConfig();
  const userId = user?.id;
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCode = (
    searchParams.get("codigo") ||
    searchParams.get("code") ||
    ""
  )
    .trim()
    .toUpperCase();
  const fromPending = searchParams.get("pendiente") === "1";
  const supportsGps = business ? business.hasPhysicalLocation !== false : false;
  const supportsDeliveryCode = business
    ? business.hasDelivery === true || business.validationMode === "delivery_code"
    : false;
  const usesDeliveryCode = Boolean(urlCode) || (!supportsGps && supportsDeliveryCode);
  const nextPath = searchParams.toString()
    ? `${pathname}?${searchParams.toString()}`
    : pathname;
  const [scanAllowed, setScanAllowed] = useState(null);
  const [scanError, setScanError] = useState("");
  const [codeRequired, setCodeRequired] = useState(false);
  const [codeInput, setCodeInput] = useState(urlCode);
  const [validatingCode, setValidatingCode] = useState(false);
  const [visitId, setVisitId] = useState(null);
  const [visitMethod, setVisitMethod] = useState("");
  const [votesRemaining, setVotesRemaining] = useState(0);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("todas");
  const [ratings, setRatings] = useState({});
  const [messages, setMessages] = useState({});
  const [comments, setComments] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState("");
  const [visitExpiresAt, setVisitExpiresAt] = useState(null);
  const [savingCommentId, setSavingCommentId] = useState("");
  const savingCommentRef = useRef(false);

  const applyVisitPayload = useCallback(
    (payload) => {
      saveScanSession(businessId, payload.visit);
      setVisitId(payload.visit.id);
      setVisitMethod(payload.visit.validationMethod || "");
      setVisitExpiresAt(payload.visit.expiresAt || null);
      setVotesRemaining(payload.visit.votesRemaining);
      setRatings(payload.ratings || {});
      setComments(commentsFromRatings(payload.ratings));
      setScanError("");
      setCodeRequired(false);
      setScanAllowed(true);
    },
    [businessId],
  );

  useEffect(() => {
    if (!authReady || !userId || isLoading || !business) return undefined;

    let active = true;
    const session = readScanSession();
    const valid =
      session && session.businessId === businessId ? session : null;

    if (valid) {
      setScanAllowed(true);
      setCodeRequired(false);
      setVisitId(valid.visitId || null);
      setVisitExpiresAt(valid.expiresAt || null);
      setVotesRemaining(valid.votesRemaining ?? 0);

      fetchScanStatus(businessId)
        .then((payload) => {
          if (!active) return;
          setRatings(payload.ratings || {});
          setComments(commentsFromRatings(payload.ratings));
          if (!payload.visit) {
            clearScanSession();
            setScanAllowed(false);
            setVotesRemaining(0);
            if (fromPending) {
              setScanError(
                "Tu votación pendiente ya no está activa. Escanea el QR o pide un código nuevo.",
              );
            }
            return;
          }
          setVisitId(payload.visit.id);
          setVisitMethod(payload.visit.validationMethod || "");
          setVisitExpiresAt(payload.visit.expiresAt || null);
          setVotesRemaining(payload.visit.votesRemaining);
          updateScanSessionVotes(businessId, payload.visit.votesRemaining);
        })
        .catch(() => {
          // La validación definitiva también ocurre al enviar el voto.
        });
      return () => {
        active = false;
      };
    }

    if (fromPending) {
      setCodeRequired(false);
      setScanAllowed(null);
      setScanError("");
      fetchScanStatus(businessId)
        .then((payload) => {
          if (!active) return;
          if (payload.visit && payload.visit.votesRemaining > 0) {
            applyVisitPayload(payload);
            return;
          }
          setScanAllowed(false);
          setScanError(
            "Tu votación pendiente ya no está activa. Escanea el QR o pide un código nuevo.",
          );
        })
        .catch((error) => {
          if (!active) return;
          setScanAllowed(false);
          setScanError(
            error.message ||
              "No pudimos abrir tu votación pendiente. Intenta de nuevo.",
          );
        });
      return () => {
        active = false;
      };
    }

    if (usesDeliveryCode) {
      if (!urlCode) {
        setScanError("");
        setRatings({});
        setComments({});
        setScanAllowed(false);
        setCodeRequired(true);
        return () => {
          active = false;
        };
      }

      setCodeRequired(false);
      setScanAllowed(null);
      setScanError("");
      registerScan(businessId, { code: urlCode })
        .then((payload) => {
          if (!active) return;
          applyVisitPayload(payload);
          router.replace(pathname, { scroll: false });
        })
        .catch((error) => {
          if (!active) return;
          setScanError(
            error instanceof TypeError
              ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
              : error.message ||
                  "No pudimos validar el código de entrega. Intenta de nuevo.",
          );
          setScanAllowed(false);
          setCodeRequired(true);
        });
      return () => {
        active = false;
      };
    }

    setCodeRequired(false);
    setScanError("");
    setRatings({});
    setComments({});
    getCurrentLocation()
      .then((location) => registerScan(businessId, { location }))
      .then((payload) => {
        if (!active) return;
        applyVisitPayload(payload);
      })
      .catch((error) => {
        if (!active) return;
        setScanError(
          error instanceof TypeError
            ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
            : error.message ||
                "No pudimos validar que estés en el local. Intenta de nuevo.",
        );
        setScanAllowed(false);
      });

    return () => {
      active = false;
    };
  }, [
    applyVisitPayload,
    authReady,
    business,
    businessId,
    fromPending,
    isLoading,
    pathname,
    router,
    supportsDeliveryCode,
    supportsGps,
    urlCode,
    usesDeliveryCode,
    userId,
  ]);

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.label])),
    [categories],
  );

  const availableCategories = useMemo(
    () =>
      categories.filter((category) =>
        products.some((product) => product.categoryId === category.id),
      ),
    [categories, products],
  );

  const normalizedQuery = normalizeText(query);

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const categoryLabel =
          categoryNames.get(product.categoryId) || product.categoryId;
        const text = normalizeText(
          `${product.name} ${categoryLabel} ${product.description || ""}`,
        );
        const matchesQuery =
          !normalizedQuery || text.includes(normalizedQuery);
        const matchesCategory =
          categoryId === "todas" || product.categoryId === categoryId;
        return matchesQuery && matchesCategory;
      }),
    [categoryId, categoryNames, normalizedQuery, products],
  );

  const handleFinishVoting = async () => {
    if (!visitId || finishing || submittingId) return;
    const confirmed = window.confirm(
      "La votación se cierra automáticamente a las 24 h. ¿Quieres cerrarla ahora? No podrás puntuar más platos en este local durante las próximas 24 horas.",
    );
    if (!confirmed) return;

    setFinishing(true);
    setFinishError("");
    try {
      await finishVisit(visitId);
      clearScanSession();
      setVotesRemaining(0);
      await mutateGlobal("/auth/me");
      router.push("/");
    } catch (error) {
      setFinishError(
        error.message || "No pudimos terminar la votación. Intenta de nuevo.",
      );
    } finally {
      setFinishing(false);
    }
  };

  const handleCodeSubmit = async (event) => {
    event.preventDefault();
    if (validatingCode) return;
    const code = codeInput.trim().toUpperCase();
    if (!code) {
      setScanError("Ingresa el código de entrega que te envió el negocio.");
      return;
    }

    setValidatingCode(true);
    setScanError("");
    try {
      const payload = await registerScan(businessId, { code });
      applyVisitPayload(payload);
      router.replace(pathname, { scroll: false });
    } catch (error) {
      setScanError(
        error instanceof TypeError
          ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
          : error.message ||
              "No pudimos validar el código de entrega. Intenta de nuevo.",
      );
      setCodeRequired(true);
    } finally {
      setValidatingCode(false);
    }
  };

  const handleRate = async (product, value) => {
    const currentRating = ratings[product.id];
    if (
      votesRemaining <= 0 ||
      submittingId ||
      (currentRating &&
        (!currentRating.canRevise || currentRating.score === value))
    ) {
      return;
    }
    const comment = (comments[product.id] || "").trim();
    if (value <= 2 && !comment) {
      setMessages((current) => ({
        ...current,
        [product.id]: {
          type: "error",
          text: "Para puntuar con 1 o 2 estrellas debes escribir una sugerencia explicando qué se debe corregir.",
        },
      }));
      return;
    }

    setSubmittingId(product.id);
    setMessages((current) => ({ ...current, [product.id]: null }));

    try {
      const payload = await submitRating(
        product.id,
        value,
        visitId,
        comment,
      );
      const remaining =
        typeof payload.visit?.votesRemaining === "number"
          ? payload.visit.votesRemaining
          : Math.max(0, votesRemaining - 1);

      const savedRating = payload.rating || {
        score: value,
        comment: comments[product.id] || "",
        revisionCount: currentRating ? 1 : 0,
        canRevise: !currentRating,
        revised: Boolean(currentRating),
        replacesPrevious: false,
      };
      setRatings((current) => ({ ...current, [product.id]: savedRating }));
      setComments((current) => ({
        ...current,
        [product.id]: savedRating.comment || "",
      }));
      setVotesRemaining(remaining);
      updateScanSessionVotes(businessId, remaining);
      await mutateGlobal(
        (key) =>
          typeof key === "string" &&
          (key === "/auth/me" ||
            key === "/categories" ||
            key.startsWith("/businesses/") ||
            key.startsWith("/products") ||
            key.startsWith("/rankings/")),
      );

      const pointsEarned = Number(payload.pointsEarned) || 0;
      const achievements = payload.achievementsUnlocked || [];
      const pointsText =
        pointsEarned > 0 ? ` Ganaste ${pointsEarned} puntos.` : "";
      const achievementsText = achievements.length
        ? ` Logro desbloqueado: ${achievements
            .map((achievement) => achievement.title)
            .join(", ")}.`
        : "";
      const votesText =
        remaining > 0
          ? `Te queda ${remaining} ${remaining === 1 ? "voto" : "votos"} de este escaneo.`
          : "No quedan votos en este escaneo.";
      const ratingText = savedRating.revised
        ? "Actualizamos tu puntuación."
        : savedRating.replacesPrevious
          ? "Tu puntuación de este mes reemplaza la anterior."
        : "Gracias. Registramos tu voto.";
      setMessages((current) => ({
        ...current,
        [product.id]: {
          type: "success",
          text: `${ratingText} ${votesText}${pointsText}${achievementsText}`,
        },
      }));
    } catch (error) {
      setMessages((current) => ({
        ...current,
        [product.id]: {
          type: "error",
          text:
            error instanceof TypeError
              ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
              : error.message ||
                "No se pudo guardar la puntuación. Intenta de nuevo.",
        },
      }));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleSaveComment = async (product) => {
    const ratingState = ratings[product.id];
    if (!ratingState || savingCommentRef.current) return;
    const comment = (comments[product.id] || "").trim().slice(0, 500);
    if (comment === (ratingState.comment || "")) return;

    savingCommentRef.current = true;
    setSavingCommentId(product.id);
    setMessages((current) => ({ ...current, [product.id]: null }));
    try {
      const payload = await updateRatingComment(product.id, comment);
      setRatings((current) => ({ ...current, [product.id]: payload.rating }));
      setComments((current) => ({
        ...current,
        [product.id]: payload.rating.comment || "",
      }));
      setMessages((current) => ({
        ...current,
        [product.id]: { type: "success", text: "Sugerencia guardada." },
      }));
    } catch (error) {
      setMessages((current) => ({
        ...current,
        [product.id]: {
          type: "error",
          text:
            error instanceof TypeError
              ? "No pudimos conectar con la API. Verifica que esté activa e intenta de nuevo."
              : error.message || "No se pudo guardar la sugerencia.",
        },
      }));
    } finally {
      savingCommentRef.current = false;
      setSavingCommentId("");
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-lg rounded-[24px] bg-soft p-8 text-center text-sm text-muted">
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent" />
        <p className="mt-3">Preparando tu sesión…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg">
        <BackLink href="/escanear" label="Volver al escáner" />
        <div className="rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
          <Pill tone="amber">Acceso requerido</Pill>
          <h1 className="mt-3 font-display text-[28px] leading-tight tracking-[-0.035em] text-ink">
            Inicia sesión para puntuar
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Para cuidar la transparencia del ranking, las puntuaciones se
            asocian a una cuenta verificada. Así evitamos votos duplicados y
            guardamos tu historial.
          </p>
          <div className="mt-5">
            <GoogleLoginButton next={nextPath} />
          </div>
        </div>
      </div>
    );
  }

  if (isLoading && !business) {
    return (
      <div className="mx-auto max-w-lg rounded-[24px] bg-soft p-8 text-center text-sm text-muted">
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent" />
        <p className="mt-3">Cargando menú del local…</p>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="mx-auto max-w-lg">
        <BackLink href="/escanear" label="Volver al escáner" />
        <EmptyState
          title="No encontramos este local"
          description="Puede que ya no esté disponible en la demo."
          action="Volver al escáner"
          href="/escanear"
        />
      </div>
    );
  }

  const isCodeVisit = visitMethod ? visitMethod === "delivery_code" : !supportsGps;

  if (codeRequired) {
    return (
      <div className="mx-auto max-w-lg">
        <BackLink href="/escanear" label="Volver al escáner" />
        <div className="rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
          <Pill tone="amber">Validación por código</Pill>
          <h1 className="mt-3 font-display text-[28px] leading-tight tracking-[-0.035em] text-ink">
            Valida tu entrega en {business.name}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Ingresa el código de entrega que te envió el negocio para validar tu
            visita y habilitar tus votos.
          </p>
          <form onSubmit={handleCodeSubmit} className="mt-4 space-y-3">
            <label className="block text-sm font-semibold text-ink">
              Código de entrega
              <input
                value={codeInput}
                onChange={(event) =>
                  setCodeInput(
                    event.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 12),
                  )
                }
                placeholder="Ej. A7K9P2"
                autoComplete="one-time-code"
                className="mt-1.5 w-full rounded-2xl border border-line bg-soft px-4 py-3 text-sm uppercase tracking-[0.2em] text-ink outline-none placeholder:tracking-normal placeholder:text-muted focus:border-accent/60 focus:bg-white"
              />
              <span className="mt-1 block text-[11px] font-normal leading-4 text-muted">
                Te lo envía el negocio junto con tu pedido.
              </span>
            </label>
            {scanError ? (
              <p
                role="alert"
                className="rounded-2xl bg-accent-tint p-3 text-xs font-semibold leading-5 text-accent"
              >
                {scanError}
              </p>
            ) : null}
            <Button
              type="submit"
              className="w-full"
              disabled={validatingCode || !codeInput.trim()}
            >
              {validatingCode ? (
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              )}
              {validatingCode ? "Validando…" : "Validar código"}
            </Button>
          </form>
          <p className="mt-3 text-[11px] leading-5 text-muted">
            Si no tienes código, pídelo al negocio por WhatsApp. También puedes
            abrir el enlace que te enviaron.
          </p>
        </div>
      </div>
    );
  }

  if (scanAllowed === null) {
    return (
      <div className="mx-auto max-w-lg rounded-[24px] bg-soft p-8 text-center text-sm text-muted">
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent" />
        <p className="mt-3">
          {fromPending
            ? "Abriendo tu votación pendiente…"
            : usesDeliveryCode
              ? "Validando código de entrega…"
              : "Validando escaneo…"}
        </p>
      </div>
    );
  }

  if (!scanAllowed) {
    return (
      <div className="mx-auto max-w-lg">
        <BackLink href="/escanear" label="Volver al escáner" />
        {scanError ? (
          <div
            role="alert"
            className="mb-4 rounded-[20px] bg-accent-tint p-4 text-sm font-semibold leading-5 text-accent"
          >
            {scanError}
          </div>
        ) : null}
        <EmptyState
          emoji="🔒"
          title={
            scanError
              ? "No pudimos validar tu visita"
              : "Necesitas una nueva validación"
          }
          description={
            scanError ||
            (isCodeVisit
              ? "El código anterior ya fue usado o venció. Pide uno nuevo al negocio."
              : "El escaneo anterior ya fue usado o venció. Vuelve a escanear el código QR del local para seguir puntuando.")
          }
          action={isCodeVisit ? "Volver al inicio" : "Abrir escáner"}
          href={isCodeVisit ? "/" : "/escanear"}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink href="/escanear" label="Volver al escáner" />

      <section className="rounded-[30px] bg-ink px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="flex items-start gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-white/10 text-[36px]">
            {business.emoji || "🍽️"}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="open">
                {isCodeVisit ? "Código verificado" : "Escaneo verificado"}
              </Pill>
              <Pill tone={votesRemaining > 0 ? "amber" : "dark"}>
                {votesRemaining > 0
                  ? `${votesRemaining} de 2 votos disponibles`
                  : "Sin votos disponibles"}
              </Pill>
            </div>
            <h1 className="mt-2 font-display text-[30px] leading-[1.05] tracking-[-0.04em] text-white sm:text-[36px]">
              Puntúa el menú de {business.name}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              Valora el plato de 1 a 5 estrellas. Puedes volver a valorarlo en
              otro mes y cambiar tu puntuación una vez por mes.
            </p>
            {visitId ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="inline-flex min-h-10 items-center rounded-full bg-white px-4 text-xs font-semibold text-ink transition hover:bg-white/90"
                >
                  Votar después
                </button>
                <button
                  type="button"
                  onClick={handleFinishVoting}
                  disabled={finishing || Boolean(submittingId)}
                  className="inline-flex min-h-10 items-center rounded-full border border-white/25 px-4 text-xs font-semibold text-white/80 transition hover:border-white/60 hover:text-white disabled:cursor-wait disabled:opacity-60"
                >
                  {finishing ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Terminando…
                    </>
                  ) : (
                    "Terminar votación ahora"
                  )}
                </button>
                <span className="text-[11px] leading-4 text-white/60">
                  La votación se cierra automáticamente
                  {visitExpiresAt
                    ? ` el ${formatDateTime(visitExpiresAt)}`
                    : " a las 24 horas"}
                  . Puedes terminarla ahora si ya no vas a votar más.
                </span>
              </div>
            ) : null}
            {finishError ? (
              <p className="mt-2 text-[11px] font-semibold leading-4 text-mustard">
                {finishError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {votesRemaining === 0 ? (
        <div className="mt-4 rounded-[24px] bg-amber-tint p-4 text-sm leading-6 text-[#6a4700]">
          <p className="font-semibold">No quedan votos en este escaneo.</p>
          <p className="mt-1 text-xs leading-5">
            {isCodeVisit
              ? "El código de entrega queda como histórico. Para seguir votando, pide un nuevo código al negocio cuando termine la visita."
              : "El escaneo queda como histórico. Podrás volver a escanear este local cuando termine la visita."}
            {visitExpiresAt
              ? ` La votación se cerrará automáticamente el ${formatDateTime(
                  visitExpiresAt,
                )}; no necesitas hacer nada.`
              : " La votación se cerrará automáticamente a las 24 horas; no necesitas hacer nada."}
            {" "}Si quieres cerrarla ahora, usa “Terminar votación ahora” arriba.
          </p>
          <Link
            href={isCodeVisit ? "/" : "/escanear"}
            className="mt-3 inline-flex min-h-10 items-center rounded-full bg-accent px-4 text-xs font-semibold text-white transition hover:bg-[#b33a0d]"
          >
            {isCodeVisit ? "Volver al inicio" : "Escanear de nuevo"}
          </Link>
        </div>
      ) : null}

      <div className="mt-5">
        <SearchField
          value={query}
          onChange={setQuery}
          onSubmit={() => {}}
          placeholder="Busca un plato del menú"
          showButton={false}
        />
      </div>

      {availableCategories.length > 1 ? (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          <FilterChip
            selected={categoryId === "todas"}
            onClick={() => setCategoryId("todas")}
          >
            Todos
          </FilterChip>
          {availableCategories.map((category) => (
            <FilterChip
              key={category.id}
              selected={categoryId === category.id}
              onClick={() => setCategoryId(category.id)}
            >
              {category.label}
            </FilterChip>
          ))}
        </div>
      ) : null}

      <SectionTitle
        title="Platos del local"
        description={`${filteredProducts.length} ${
          filteredProducts.length === 1 ? "plato" : "platos"
        } para puntuar`}
      />

      {votesRemaining === 0 && filteredProducts.length ? (
        <p className="mb-3 rounded-2xl bg-soft p-3 text-xs leading-5 text-muted">
          Puedes seguir viendo el menú, pero necesitas un nuevo escaneo para
          votar por otros platos.
        </p>
      ) : null}

      {filteredProducts.length ? (
        <div className="grid gap-3">
          {filteredProducts.map((product) => {
            const ratingState = ratings[product.id] || null;
            const selectedRating = ratingState?.score ?? null;
            const canReviseRating = Boolean(ratingState?.canRevise);
            const message = messages[product.id];
            const score = getAdjustedProductScore(product);
            const categoryLabel =
              categoryNames.get(product.categoryId) || product.categoryId;
            const priceSummary = formatPriceSummary(product);

            return (
              <article
                key={product.id}
                aria-busy={submittingId === product.id}
                className="rounded-[24px] border border-line/70 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-tint text-[28px]">
                    {product.emoji || "🍽️"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-ink">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {categoryLabel}
                      {priceSummary ? ` · ${priceSummary}` : ""}
                    </p>
                    <div className="mt-1.5">
                      <RatingLine
                        score={score}
                        count={product.ratingsCount}
                        compact
                      />
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Tu puntuación
                    </p>
                    <p className="mt-0.5 font-display text-xl leading-none text-accent">
                      {selectedRating ? `${selectedRating}/5` : "—"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3">
                  <p className="text-[11px] font-semibold text-muted">
                    {ratingState
                      ? canReviseRating
                        ? `Tu voto: ${selectedRating}/5 · ${
                            votesRemaining > 0
                              ? "Puedes cambiarlo una vez este mes"
                              : "Cambio disponible con un nuevo escaneo"
                          }`
                        : `Tu voto: ${selectedRating}/5 · Ya usaste el cambio mensual`
                      : "Puntuar este plato"}
                  </p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => handleRate(product, value)}
                        disabled={
                          Boolean(submittingId) ||
                          votesRemaining <= 0 ||
                          (Boolean(ratingState) &&
                            (!canReviseRating || selectedRating === value))
                        }
                        aria-pressed={selectedRating === value}
                        aria-label={`${value} de 5 estrellas para ${product.name}`}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border transition disabled:opacity-50 ${
                          selectedRating === value
                            ? "border-accent bg-accent text-white"
                            : "border-line bg-soft text-ink hover:border-accent/40"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            selectedRating === value
                              ? "fill-white text-white"
                              : "fill-mustard text-mustard"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {submittingId === product.id ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent-tint px-3 py-1 text-[11px] font-semibold text-accent">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Guardando tu voto…
                  </p>
                ) : null}

                {ratingState || votesRemaining > 0 ? (
                  <div className="mt-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Sugerencia (obligatoria con 1 o 2 estrellas)
                    </p>
                    <input
                      value={comments[product.id] || ""}
                      onChange={(event) =>
                        setComments((current) => ({
                          ...current,
                          [product.id]: event.target.value,
                        }))
                      }
                      onBlur={() => handleSaveComment(product)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleSaveComment(product);
                        }
                      }}
                      disabled={
                        submittingId === product.id ||
                        savingCommentId === product.id
                      }
                      maxLength={500}
                      placeholder="Ej. Más salsa, sin cebolla, excelente atención…"
                      className="mt-1 min-h-9 w-full rounded-full border border-line bg-soft px-3 text-xs text-ink outline-none focus:border-accent/60 disabled:opacity-60"
                    />
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <p className="text-[10px] leading-4 text-muted">
                        Es privada y se comparte con el negocio. Si puntúas con
                        1 o 2 estrellas, indica qué se debe corregir.
                      </p>
                      {ratingState ? (
                        <button
                          type="button"
                          onClick={() => handleSaveComment(product)}
                          disabled={
                            savingCommentId === product.id ||
                            (comments[product.id] || "").trim() ===
                              (ratingState.comment || "")
                          }
                          className="inline-flex min-h-8 items-center gap-1 rounded-full bg-beige px-3 text-[10px] font-semibold text-ink transition hover:bg-[#ebe0d4] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingCommentId === product.id ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Guardando…
                            </>
                          ) : (
                            "Guardar sugerencia"
                          )}
                        </button>
                      ) : (
                        <span className="text-[10px] leading-4 text-muted">
                          Se guardará junto con tu voto.
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}

                {message ? (
                  <p
                    className={`mt-2 text-[11px] leading-4 ${
                      message.type === "error"
                        ? "font-semibold text-accent"
                        : "text-open"
                    }`}
                  >
                    {message.text}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          emoji="🔎"
          title="No encontramos ese plato"
          description="Prueba con otro nombre o selecciona otra categoría."
        />
      )}

      <p className="mt-8 text-center text-xs text-muted">
        Puedes valorar de nuevo cada mes y cambiar tu puntuación una vez durante
        ese mes. Cada escaneo válido habilita 2 acciones de voto durante 24
        horas.
      </p>
    </div>
  );
}
