const FEED_URL =
  "https://dtvpp42hfuyb2.cloudfront.net/public/offers/feed.php";
  

const USER_ID = "781108";   
const API_KEY = "c976b3a5519cc16abd24a47d298156b3";

export function isSafeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function fetchOffers({ s1 = "", s2 = "" } = {}) {
  const url = new URL(FEED_URL);
  url.searchParams.set("user_id", USER_ID);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("s1", s1);
  url.searchParams.set("s2", s2);

  const response = await fetch(url.href);

  if (!response.ok) {
    throw new Error("Offer feed request failed");
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Offer feed returned an unexpected response");
  }

  return data
    .filter(
      (offer) =>
        offer &&
        typeof offer.name === "string" &&
        offer.name.trim() &&
        isSafeHttpUrl(offer.url)
    )
    .map((offer) => ({
      id: String(offer.id || offer.url),
      name: offer.name.trim(),
      anchor: typeof offer.anchor === "string" ? offer.anchor.trim() : "",
      icon: isSafeHttpUrl(offer.network_icon) ? offer.network_icon : "",
      url: offer.url,
      impressionUrl: isSafeHttpUrl(offer.impression_url)
        ? offer.impression_url
        : "",
    })).slice(0,4);
}
export async function fetchOgadsOffers({ gameId = "", gameName = "" } = {}) {
  const url = new URL("/api/ogads-offers", window.location.origin);

  if (gameId) url.searchParams.set("gameId", String(gameId));
  if (gameName) url.searchParams.set("gameName", String(gameName));

  const response = await fetch(url.pathname + url.search, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message ||
      data.error ||
      "Failed to fetch OGAds offers"
    );
  }

  const rawOffers = Array.isArray(data.offers)
    ? data.offers
    : [];

  return rawOffers.map((offer, index) => ({
    id: String(
      offer.id ||
      offer.offerid ||
      offer.offer_id ||
      index
    ),

    name:
      offer.name ||
      offer.title ||
      offer.offer_name ||
      "Special Offer",

    anchor:
      typeof offer.adcopy === "string" && offer.adcopy.trim()
        ? offer.adcopy.trim()
        : typeof offer.ad_copy === "string" && offer.ad_copy.trim()
          ? offer.ad_copy.trim()
          : typeof offer.adCopy === "string" && offer.adCopy.trim()
            ? offer.adCopy.trim()
            : typeof offer.description === "string"
              ? offer.description.trim()
              : "",

    icon:
      offer.image ||
      offer.icon ||
      offer.thumbnail ||
      offer.image_url ||
      offer.picture ||
      offer.wide_image ||
      "",

    url:
      offer.url ||
      offer.link ||
      offer.offer_url ||
      offer.tracking_url ||
      "",

    impressionUrl: null,

    payout: offer.payout || offer.amount || null,

    network: "ogads",
  })).filter((offer) => offer.url);
}
