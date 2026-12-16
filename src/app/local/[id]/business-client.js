"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import {
  BackLink,
  CardGrid,
  DishCard,
  EmptyState,
  Pill,
  SectionTitle,
} from "@/components/ui";
import { BusinessDetailSkeleton } from "@/components/detail-skeletons";
import { RecognitionBadge } from "@/components/recognition-badge";
import { ShareButton } from "@/components/share-button";
import { trackBusinessEvent } from "@/lib/api";
import { formatScore } from "@/lib/scoring";
import { useBusiness } from "@/lib/hooks";
import { paymentMethodLabel } from "@/lib/payment-methods";
import { useClientAuth } from "@/components/auth-provider";
import { useSaved } from "@/components/saved-provider";

function formatMoney(value) {
  return `$${Number(value).toFixed(2)}`;
}

function DeliveryRates({ business }) {
  const shortFee = business.deliveryShortFee;
  const longFee = business.deliveryLongFee;
  const freeFrom = business.freeDeliveryFrom;
  const hasRates =
    typeof shortFee === "number" ||
    typeof longFee === "number" ||
    typeof freeFrom === "number";

  if (!hasRates) return null;

  return (
    <div className="mt-2 rounded-2xl bg-soft p-3 text-xs leading-5 text-muted">
      <p className="font-semibold text-ink">Tarifas de delivery</p>
      {typeof shortFee === "number" ? (
        <p className="mt-0.5">Delivery corto: {formatMoney(shortFee)}</p>
      ) : null}
      {typeof longFee === "number" ? (
        <p className="mt-0.5">Delivery largo: {formatMoney(longFee)}</p>
      ) : null}
      {typeof freeFrom === "number" ? (
        <p className="mt-0.5 text-open">
          Delivery gratis en compras desde {formatMoney(freeFrom)}
        </p>
      ) : null}
    </div>
  );
}

export default function BusinessClient({ businessId }) {
  const { business, products, isLoading } = useBusiness(businessId);
  const { isSaved, toggleSaved } = useSaved();
  const { user } = useClientAuth();
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!business?.id) return undefined;

    trackBusinessEvent(business.id, "business_view");

    const element = menuRef.current;
    if (!element) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      trackBusinessEvent(business.id, "menu_view");
      return undefined;
    }

    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (fired) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          fired = true;
          trackBusinessEvent(business.id, "menu_view");
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [business?.id]);

  const toggleFavorite = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    toggleSaved(`local:${business.id}`).catch(() => {});
  };

  if (isLoading && !business) {
    return <BusinessDetailSkeleton />;
  }

  if (!business) {
    return (
      <div>
        <BackLink href="/" />
        <EmptyState
          title="No encontramos este establecimiento"
          description="Puede que ya no esté disponible en la demo."
          action="Volver a explorar"
          href="/"
        />
      </div>
    );
  }

  const savedKey = `local:${business.id}`;
  const saved = isSaved(savedKey);
  const whatsappUrl = `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(
    `Hola, vi ${business.name} en comidasTop. ¿Me comparten información del menú?`,
  )}`;
  const coordinates = business.location;
  const hasCoordinates =
    typeof coordinates?.lat === "number" &&
    Number.isFinite(coordinates.lat) &&
    typeof coordinates?.lng === "number" &&
    Number.isFinite(coordinates.lng);
  const mapQuery = hasCoordinates
    ? `${coordinates.lat},${coordinates.lng}`
    : business.address;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    mapQuery,
  )}`;
  const businessArea = [business.municipality, business.parish, business.sector]
    .filter(Boolean)
    .join(" · ");
  const metrics = {
    score: business.score,
    ratingsCount: business.ratingsCount ?? 0,
    ratedProducts: business.ratedProducts ?? 0,
    activeProducts: business.activeProducts ?? products.length,
    categories: business.categories || [],
  };
  const isPhysical = business.hasPhysicalLocation !== false;

  return (
    <div>
      <BackLink href="/" />

      <section className="relative h-48 overflow-hidden rounded-[30px] bg-accent-tint sm:h-56">
        {business.coverImageUrl || business.coverImage ? (
          <Image
            src={business.coverImageUrl || business.coverImage}
            alt={`Portada de ${business.name}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 1152px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[92px] sm:text-[110px]">
            {business.emoji || "🍽️"}
          </div>
        )}
        {business.coverImageUrl || business.coverImage ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
        ) : null}
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {business.isVerified ? (
            <Pill tone="open">
              <BadgeCheck className="mr-1 h-3.5 w-3.5" />
              Datos verificados
            </Pill>
          ) : (
            <Pill>Datos por verificar</Pill>
          )}
          <Pill tone={business.isOpen ? "open" : "dark"}>
            {business.isOpen ? "Abierto ahora" : "Cerrado"}
          </Pill>
        </div>
        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={saved ? "Quitar de favoritos" : "Añadir a favoritos"}
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-105"
        >
          <Heart
            className={`h-5 w-5 ${
              saved ? "fill-accent text-accent" : "text-ink"
            }`}
          />
        </button>
        {business.logoImageUrl || business.logoImage ? (
          <div className="absolute bottom-4 right-4 z-10 h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-beige p-1.5 shadow-md sm:h-24 sm:w-24">
            <Image
              src={business.logoImageUrl || business.logoImage}
              alt={`Logo de ${business.name}`}
              width={96}
              height={96}
              unoptimized
              className="h-full w-full rounded-full object-contain"
            />
          </div>
        ) : null}
      </section>

      <div className="mt-4">
        <h1 className="font-display text-[36px] leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
          {business.name}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {business.category}
          {businessArea ? ` · ${businessArea}` : business.zone ? ` · ${business.zone}` : ""}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Pill tone={business.hasDelivery ? "open" : "beige"}>
            {!isPhysical
              ? "Solo delivery"
              : business.hasDelivery
                ? "Con servicio de delivery"
                : "Sin servicio de delivery"}
          </Pill>
          {(business.categoryPositions?.length
            ? business.categoryPositions
            : business.categoryPosition
              ? [
                  {
                    categoryKey: business.categoryKey,
                    categoryLabel: business.categoryLabel,
                    position: business.categoryPosition,
                  },
                ]
              : []
          ).map((position) => (
            <Pill
              key={`${position.categoryKey}-${position.position}`}
              tone="beige"
            >
              #{position.position} en {position.categoryLabel}
            </Pill>
          ))}
          {business.hasDelivery &&
          (typeof business.deliveryShortFee === "number" ||
            typeof business.deliveryLongFee === "number") ? (
            <span className="text-[11px] text-muted">
              {typeof business.deliveryShortFee === "number"
                ? `Corto ${formatMoney(business.deliveryShortFee)}`
                : null}
              {typeof business.deliveryShortFee === "number" &&
              typeof business.deliveryLongFee === "number"
                ? " · "
                : null}
              {typeof business.deliveryLongFee === "number"
                ? `Largo ${formatMoney(business.deliveryLongFee)}`
                : null}
            </span>
          ) : null}
          {business.hasDelivery &&
          typeof business.freeDeliveryFrom === "number" ? (
            <span className="text-[11px] font-semibold text-open">
              Gratis desde {formatMoney(business.freeDeliveryFrom)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-soft p-4">
        <div>
          <p className="text-xs text-muted">Puntuación del establecimiento</p>
          <div className="mt-1 flex items-end gap-1">
            <Star className="mb-1.5 h-6 w-6 fill-mustard text-mustard" />
            <span className="font-display text-[38px] leading-none text-ink">
              {formatScore(metrics.score)}
            </span>
            <span className="mb-1 text-sm text-muted">/ 5</span>
          </div>
        </div>
        <p className="text-[11px] leading-5 text-muted">
          {metrics.ratedProducts} de {metrics.activeProducts} platos puntuados
          {metrics.ratingsCount ? ` · ${metrics.ratingsCount} calificaciones` : ""}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackBusinessEvent(business.id, "whatsapp")}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-[#b33a0d]"
        >
          <MessageCircle className="h-4 w-4" />
          Contactar por WhatsApp
        </a>
        <a
          href={`tel:${business.phone.replace(/[^0-9+]/g, "")}`}
          onClick={() => trackBusinessEvent(business.id, "call")}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-beige px-5 text-sm font-semibold text-ink transition hover:bg-[#ebe0d4]"
        >
          <Phone className="h-4 w-4" />
          Llamar
        </a>
        {isPhysical ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackBusinessEvent(business.id, "directions")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-beige px-5 text-sm font-semibold text-ink transition hover:bg-[#ebe0d4]"
          >
            <MapPin className="h-4 w-4" />
            Cómo llegar
          </a>
        ) : null}
        <ShareButton
          path={`/local/${business.id}`}
          title={business.name}
          text={`Mira ${business.name} en comidasTop.`}
          onShared={(channel) =>
            trackBusinessEvent(business.id, "business_share", { channel })
          }
        />
      </div>

      <RecognitionBadge
        businessId={business.id}
        businessName={business.name}
        recognitions={business.recognitions || []}
      />

      <div ref={menuRef} className="mt-5">
        <div className="mb-3">
          <h2 className="font-display text-[24px] leading-tight tracking-[-0.03em] text-ink">
            Menú puntuado
          </h2>
          <p className="mt-1 text-sm leading-5 text-muted">
            Las puntuaciones corresponden a cada plato; no hay reseñas escritas.
          </p>
        </div>
        {products.length ? (
          <CardGrid>
            {products.map((product) => (
              <DishCard key={product.id} product={product} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState
            title="Menú en preparación"
            description="Este establecimiento todavía no publicó platos."
          />
        )}
      </div>

      <section className="mt-5 grid gap-4 rounded-[24px] bg-white p-4 shadow-sm sm:grid-cols-2">
        <div>
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-open" />
            <p className="text-sm font-semibold text-ink">Horario</p>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted">
            {business.hours || "Horario no indicado por el establecimiento."}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" />
            <p className="text-sm font-semibold text-ink">
              {isPhysical ? "Dirección" : "Zona de entrega"}
            </p>
          </div>
          {isPhysical ? (
            <p className="mt-1 whitespace-pre-line text-xs leading-5 text-muted">
              {business.address}
              {business.locationReference
                ? `\nReferencia: ${business.locationReference}`
                : ""}
            </p>
          ) : (
            <>
              <p className="mt-1 text-xs leading-5 text-muted">
                {businessArea || business.zone || "No especificada"}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-muted">
                La dirección exacta de la base no se muestra públicamente.
              </p>
            </>
          )}
        </div>
      </section>

      {metrics.categories.length > 0 ? (
        <>
          <SectionTitle title="Por categoría" />
          <div className="grid gap-2 sm:grid-cols-2">
            {metrics.categories.map((category) => (
              <div
                key={category.id}
                className="flex min-h-12 items-center justify-between rounded-2xl bg-soft px-4"
              >
                <span className="text-sm text-muted">{category.label}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
                  <Star className="h-4 w-4 fill-mustard text-mustard" />
                  {formatScore(category.score)}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : null}

      <div className="mt-6 rounded-[24px] bg-white p-5 shadow-sm">
        <h2 className="font-display text-xl tracking-[-0.03em] text-ink">
          Sobre el local
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {business.description}
        </p>
        {isPhysical ? (
          <>
            <p className="mt-3 text-xs text-muted">{business.address}</p>
            {business.locationReference ? (
              <p className="mt-1 whitespace-pre-line text-xs text-muted">
                Referencia: {business.locationReference}
              </p>
            ) : null}
            {businessArea ? (
              <p className="mt-1 text-xs text-muted">{businessArea}</p>
            ) : null}
          </>
        ) : (
          <>
            <p className="mt-3 text-xs text-muted">
              Zona de entrega:{" "}
              {businessArea || business.zone || "No especificada"}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              La dirección exacta de la base no se muestra públicamente.
            </p>
          </>
        )}
        <p className="mt-1 text-xs text-muted">
          {business.hasDelivery
            ? "Ofrece servicio de delivery."
            : "No ofrece servicio de delivery."}
        </p>
        {business.hasDelivery ? <DeliveryRates business={business} /> : null}
        {business.paymentMethods?.length ? (
          <div className="mt-3 rounded-2xl bg-soft p-3">
            <p className="text-xs font-semibold text-ink">Tipos de pago</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {business.paymentMethods.map((method) => (
                <Pill key={method} tone="beige">
                  {paymentMethodLabel(method)}
                </Pill>
              ))}
            </div>
          </div>
        ) : null}
        <p className="mt-1 text-xs text-muted">{business.phone}</p>
      </div>

      <div className="mt-5 flex justify-center">
        <Link
          href="/buscar"
          className="text-sm font-semibold text-accent hover:underline"
        >
          Seguir explorando Coro
        </Link>
      </div>
    </div>
  );
}
