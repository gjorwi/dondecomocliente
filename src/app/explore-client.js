"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Gift, ScanLine, Sparkles, Star, Store } from "lucide-react";
import {
  BusinessCard,
  CardGrid,
  CardSkeleton,
  SearchField,
  SectionTitle,
} from "@/components/ui";
import {
  CategoryChips,
  CategoryChipsSkeleton,
  TopThreePodium,
} from "@/components/podium";
import { PromoCarousel } from "@/components/promo-carousel";
import { HomeCoupons } from "@/components/home-coupons";
import {
  useBusinesses,
  useCategories,
  usePromotions,
  useRanking,
} from "@/lib/hooks";

const ratingSteps = [
  {
    icon: ScanLine,
    title: "Escanea el QR",
    text: "Confirma tu visita en el local con el QR y tu ubicación.",
  },
  {
    icon: Star,
    title: "Puntúa tus platos",
    text: "Asigna de 1 a 5 estrellas a cada plato que pruebes.",
  },
  {
    icon: Sparkles,
    title: "Suma puntos",
    text: "Gana puntos con el primer voto de cada escaneo y descubre nuevos locales.",
  },
  {
    icon: Gift,
    title: "Canjea beneficios",
    text: "Cambia tus puntos por cupones en tus locales favoritos.",
  },
];

function readLastPodiumCategory() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem("podium:last-category");
  } catch {
    return null;
  }
}

export default function ExploreClient({ initialPromotions = null }) {
  const router = useRouter();
  const pathname = usePathname();
  const mountedRef = useRef(false);
  const [query, setQuery] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [podiumVisit, setPodiumVisit] = useState(() => ({
    seed: Math.random(),
    lastCategoryId: readLastPodiumCategory(),
  }));
  const [podiumSelection, setPodiumSelection] = useState(null);
  const { categories, isLoading: categoriesLoading } = useCategories();
  const { businesses, isLoading: businessesLoading } = useBusinesses();
  const { promotions, isLoading: promotionsLoading } =
    usePromotions(initialPromotions);

  const availableCategories = useMemo(
    () => categories.filter((category) => category.available !== false),
    [categories],
  );

  const chipCategories = useMemo(
    () =>
      categories
        .filter((category) => category.top)
        .map((category) => ({
          id: category.id,
          label: category.label,
          image: category.image,
        })),
    [categories],
  );
  const randomCategoryId = useMemo(() => {
    if (!chipCategories.length) return null;
    const pool =
      podiumVisit.lastCategoryId && chipCategories.length > 1
        ? chipCategories.filter(
            (category) => category.id !== podiumVisit.lastCategoryId,
          )
        : chipCategories;
    const index = Math.floor(podiumVisit.seed * pool.length);
    return pool[index]?.id ?? null;
  }, [chipCategories, podiumVisit]);

  // Al volver a la portada desde otra página, se elige otra categoría.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return undefined;
    }
    if (pathname !== "/") return undefined;

    const frame = requestAnimationFrame(() => {
      setSelectedCategoryId(null);
      setPodiumSelection(null);
      setPodiumVisit({
        seed: Math.random(),
        lastCategoryId: readLastPodiumCategory(),
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const activeCategoryId =
    selectedCategoryId &&
    chipCategories.some((category) => category.id === selectedCategoryId)
      ? selectedCategoryId
      : randomCategoryId;

  useEffect(() => {
    if (!activeCategoryId || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(
        "podium:last-category",
        activeCategoryId,
      );
    } catch {
      // Si el navegador bloquea sessionStorage, seguimos con la selección actual.
    }
  }, [activeCategoryId]);
  const {
    ranking,
    isLoading: rankingLoading,
    podiumSource,
    podiumPeriod,
    podiums,
  } = useRanking(activeCategoryId);
  const activeCategory = chipCategories.find(
    (category) => category.id === activeCategoryId,
  );
  const activeCategoryLabel = activeCategory?.label || "";
  const activeCategoryImage = activeCategory?.image;
  const defaultPodiumKey = podiums?.previous?.available
    ? "previous"
    : "current";
  const selectedPodiumKey =
    podiumSelection?.categoryId === activeCategoryId
      ? podiumSelection.key
      : defaultPodiumKey;
  const selectedPodium = podiums?.[selectedPodiumKey] || {
    ranking,
    source: podiumSource,
    period: podiumPeriod,
  };
  const canNavigatePodiums = Boolean(podiums?.previous?.available);

  const recommendedBusinesses = useMemo(
    () =>
      businesses
        .filter((business) => !onlyOpen || business.isOpen)
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 4),
    [businesses, onlyOpen],
  );

  const openSearch = () => {
    const trimmed = query.trim();
    router.push(trimmed ? `/buscar?q=${encodeURIComponent(trimmed)}` : "/buscar");
  };

  return (
    <div>
      <section className="relative overflow-hidden rounded-[32px] bg-accent px-5 py-5 text-white sm:px-8 sm:py-6">
        <div className="relative z-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
              Coro · Falcón
            </p>
            <h1 className="mt-3 whitespace-nowrap font-display text-[clamp(20px,7.2vw,52px)] leading-[1.02] tracking-[-0.045em]">
              ¿Qué se te antoja hoy?
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-5 text-white/80 sm:text-sm">
              Descubre dónde comer en Coro, compara los platos mejor puntuados y
              comparte tu voto para ayudar a otros a elegir.
            </p>
          </div>
          {categoriesLoading ? (
            <CategoryChipsSkeleton className="mt-5" />
          ) : availableCategories.length ? (
            <div className="no-scrollbar mt-5 flex w-full flex-nowrap gap-2 overflow-x-auto pb-1">
              {availableCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/buscar?categoria=${category.id}`}
                  className="inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/12 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-xs font-semibold text-white/75">
              Aún no hay categorías con platos publicados.
            </p>
          )}
        </div>
        <span className="pointer-events-none absolute -right-12 -top-10 hidden text-[190px] opacity-20 sm:block">
          🍽️
        </span>
      </section>

      <div className="mx-auto mt-5 max-w-3xl">
        <SearchField
          value={query}
          onChange={setQuery}
          onSubmit={openSearch}
          placeholder="¿Qué quieres comer?"
        />
      </div>

      <PromoCarousel promotions={promotions} loading={promotionsLoading} />

      <HomeCoupons />

      <SectionTitle
        title="Mejores por categoría"
        action={activeCategoryId ? "Ver todos" : undefined}
        href={activeCategoryId ? `/categoria/${activeCategoryId}` : undefined}
      />

      {categoriesLoading ? (
        <div className="mt-5">
          <CategoryChipsSkeleton light />
          <div className="mt-4">
            <TopThreePodium loading />
          </div>
        </div>
      ) : (
        <>
          {chipCategories.length ? (
            <div className="mt-5">
              <CategoryChips
                categories={chipCategories}
                activeId={activeCategoryId}
                onSelect={setSelectedCategoryId}
              />
            </div>
          ) : null}

          <div className={chipCategories.length ? "mt-4" : "mt-5"}>
            {rankingLoading ? (
              <TopThreePodium
                loading
                categoryLabel={activeCategoryLabel}
                categoryImage={activeCategoryImage}
              />
            ) : (
              <>
                <TopThreePodium
                  entries={selectedPodium.ranking}
                  categoryLabel={activeCategoryLabel}
                  categoryImage={activeCategoryImage}
                  podiumSource={selectedPodium.source}
                  podiumPeriod={selectedPodium.period}
                  navigationEnabled={canNavigatePodiums}
                  canGoPrevious={
                    canNavigatePodiums && selectedPodiumKey !== "previous"
                  }
                  canGoNext={
                    canNavigatePodiums && selectedPodiumKey !== "current"
                  }
                  onPrevious={() =>
                    setPodiumSelection({
                      categoryId: activeCategoryId,
                      key: "previous",
                    })
                  }
                  onNext={() =>
                    setPodiumSelection({
                      categoryId: activeCategoryId,
                      key: "current",
                    })
                  }
                />
                {!selectedPodium.ranking.length ? (
                  <p className="mt-3 text-center text-xs font-semibold leading-5 text-muted">
                    {chipCategories.length
                      ? "Aún no hay platos publicados en esta categoría."
                      : "Aún no hay categorías disponibles para mostrar un Top."}
                  </p>
                ) : null}
              </>
            )}
          </div>
        </>
      )}

      <div className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:overflow-visible">
        {ratingSteps.map(({ icon: Icon, title, text }, index) => (
          <div
            key={title}
            className="flex min-w-[220px] flex-1 snap-start items-start gap-3 rounded-[20px] border border-line/60 bg-white/70 p-3 shadow-sm lg:min-w-0"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-tint text-accent">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                Paso {index + 1}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink">{title}</p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between gap-3 rounded-[24px] bg-white px-4 py-3.5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-ink">Solo abiertos ahora</p>
          <p className="mt-0.5 text-xs text-muted">
            Filtra locales listos para atenderte
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={onlyOpen}
          aria-label="Filtrar establecimientos abiertos ahora"
          onClick={() => setOnlyOpen((current) => !current)}
          className={`relative h-8 w-14 shrink-0 rounded-full p-1 transition ${
            onlyOpen ? "bg-open" : "bg-line"
          }`}
        >
          <span
            className={`block h-6 w-6 rounded-full bg-white shadow-sm transition ${
              onlyOpen ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <SectionTitle
        title={onlyOpen ? "Locales abiertos ahora" : "Locales recomendados"}
        action="Ver todos"
        href="/buscar"
      />
      {businessesLoading ? (
        <CardGrid>
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </CardGrid>
      ) : recommendedBusinesses.length ? (
        <CardGrid>
          {recommendedBusinesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </CardGrid>
      ) : (
        <div className="rounded-[24px] bg-soft p-6 text-center text-sm text-muted">
          No hay locales abiertos con ese filtro en este momento.
        </div>
      )}

      <Link
        href="/solicitud-negocio"
        className="group mt-8 flex flex-col gap-5 rounded-[28px] bg-accent p-6 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-7"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:h-14 sm:w-14">
            <Store className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
              Para negocios
            </p>
            <h2 className="mt-1 font-display text-[22px] leading-tight tracking-[-0.035em] sm:text-[26px]">
              ¿Tienes un negocio de comida?
            </h2>
          </div>
        </div>
        <span className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-accent sm:w-auto">
          Solicitar registro
          <ArrowRight
            className="h-4 w-4 transition group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </Link>

    </div>
  );
}
