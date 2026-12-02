"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { BackLink, EmptyState, Pill } from "@/components/ui";
import {
  CategoryChips,
  CategoryChipsSkeleton,
  TopThreePodium,
} from "@/components/podium";
import { CategoryDetailSkeleton } from "@/components/detail-skeletons";
import { useCategories, useRanking } from "@/lib/hooks";

export default function CategoryClient({ categoryId }) {
  const [podiumSelection, setPodiumSelection] = useState(null);
  const {
    category,
    ranking,
    isLoading,
    podiumSource,
    podiumPeriod,
    podiums,
  } = useRanking(categoryId);
  const { categories, isLoading: categoriesLoading } = useCategories();

  const chipCategories = categories
    .filter((item) => item.available !== false)
    .map((item) => ({
      id: item.id,
      label: item.label,
      image: item.image,
    }));
  const defaultPodiumKey = podiums?.previous?.available
    ? "previous"
    : "current";
  const selectedPodiumKey =
    podiumSelection?.categoryId === categoryId
      ? podiumSelection.key
      : defaultPodiumKey;
  const selectedPodium = podiums?.[selectedPodiumKey] || {
    ranking,
    source: podiumSource,
    period: podiumPeriod,
  };
  const canNavigatePodiums = Boolean(podiums?.previous?.available);

  if (isLoading && !category) {
    return <CategoryDetailSkeleton />;
  }

  if (!category) {
    return (
      <div>
        <BackLink href="/" />
        <EmptyState
          title="Categoría no encontrada"
          description="La categoría que buscas no está disponible."
          action="Volver a explorar"
          href="/"
        />
      </div>
    );
  }

  return (
    <div>
      <BackLink href="/" />

      <section className="rounded-[30px] bg-accent-tint px-5 py-6 sm:px-7 sm:py-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Pill tone="amber">Coro · puntuación automática</Pill>
            <h1 className="mt-3 max-w-2xl font-display text-[34px] leading-[1.05] tracking-[-0.04em] text-ink sm:text-[44px]">
              Top 3 de {category.label.toLowerCase()}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Los platos mejor puntuados y el establecimiento que los prepara.
            </p>
          </div>
          <Image
            src={category.image}
            alt=""
            width={80}
            height={80}
            className="hidden h-20 w-20 shrink-0 rounded-[24px] object-cover sm:block"
          />
        </div>
      </section>

      <div className="mt-5">
        {categoriesLoading ? (
          <CategoryChipsSkeleton light />
        ) : (
          <CategoryChips
            categories={chipCategories}
            activeId={categoryId}
            hrefFor={(item) => `/categoria/${item.id}`}
          />
        )}
      </div>

      <div className="mt-4">
        {isLoading && !podiums ? (
          <TopThreePodium
            loading
            categoryLabel={category.label}
            categoryImage={category.image}
          />
        ) : podiums ? (
          <>
            <TopThreePodium
              entries={selectedPodium.ranking}
              categoryLabel={category.label}
              categoryImage={category.image}
              podiumSource={selectedPodium.source}
              podiumPeriod={selectedPodium.period}
              navigationEnabled={canNavigatePodiums}
              canGoPrevious={
                canNavigatePodiums && selectedPodiumKey !== "previous"
              }
              canGoNext={canNavigatePodiums && selectedPodiumKey !== "current"}
              onPrevious={() =>
                setPodiumSelection({ categoryId, key: "previous" })
              }
              onNext={() =>
                setPodiumSelection({ categoryId, key: "current" })
              }
            />
            {!selectedPodium.ranking.length ? (
              <p className="mt-3 text-center text-xs font-semibold leading-5 text-muted">
                Aún no hay platos publicados en esta categoría.
              </p>
            ) : null}
          </>
        ) : ranking.length ? (
          <TopThreePodium
            entries={ranking}
            categoryLabel={category.label}
            categoryImage={category.image}
            podiumSource={podiumSource}
            podiumPeriod={podiumPeriod}
          />
        ) : (
          <EmptyState
            title="Aún no hay platos publicados"
            description="Cuando un negocio publique platos en esta categoría, aparecerán aquí en el orden de su puntuación."
            action="Explorar otras categorías"
            href="/"
          />
        )}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-[24px] bg-white p-4 shadow-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-ink">¿Cómo se ordena?</p>
          <p className="mt-1 text-xs leading-5 text-muted">
            El sistema considera la puntuación del plato y la cantidad de datos
            disponibles. Las calificaciones son opcionales y no incluyen
            comentarios.
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-beige px-5 text-sm font-semibold text-ink transition hover:bg-[#ebe0d4]"
        >
          Explorar todas las categorías
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
