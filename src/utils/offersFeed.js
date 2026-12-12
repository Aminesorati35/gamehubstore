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
