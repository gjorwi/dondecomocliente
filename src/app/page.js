import { preload } from "react-dom";
import ExploreClient from "./explore-client";

export const instant = false;

const API_URL = (process.env.API_URL || "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

async function getInitialPromotions() {
  try {
    const response = await fetch(`${API_URL}/promotions`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return Array.isArray(payload?.promotions) ? payload.promotions : null;
  } catch {
    return null;
  }
}

export default async function ExplorePage() {
  const initialPromotions = await getInitialPromotions();
  const firstPromotionImage = initialPromotions?.find(
    (promotion) => promotion.type === "business" && promotion.coverImage,
  )?.coverImage;

  if (firstPromotionImage) {
    preload(firstPromotionImage, {
      as: "image",
      fetchPriority: "high",
    });
  }

  return (
    <>
      {firstPromotionImage ? (
        <link
          rel="preload"
          as="image"
          href={firstPromotionImage}
          fetchPriority="high"
        />
      ) : null}
      <ExploreClient initialPromotions={initialPromotions} />
    </>
  );
}
