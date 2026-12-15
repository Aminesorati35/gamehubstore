import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Gift, X } from "lucide-react";
import { fetchOffers, fetchOgadsOffers } from "../utils/offersFeed";
import { lockModalScroll } from "../utils/modalScrollLock";

function OfferIcon({ offer }) {
  const [failed, setFailed] = useState(false);
  const letter = offer.name.charAt(0).toUpperCase();

  if (!offer.icon || failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-red-900 text-lg font-black text-white">
        {letter}
      </div>
    );
  }

  return (
    <img
      src={offer.icon}
      alt=""
      className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
      onError={() => setFailed(true)}
    />
  );
}

export default function OffersModal({ isOpen, item, onClose }) {
  const [offers, setOffers] = useState([]);
  const [status, setStatus] = useState("idle");
  const [openingId, setOpeningId] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const seenImpressions = useRef(new Set());

  const title = item?.shortName || item?.title || item?.name || "your download";
  const image = item?.heroImage || item?.image || item?.icon;

  useEffect(() => {
    if (!isOpen) return undefined;
    return lockModalScroll();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setOffers([]);
      setStatus("idle");
      setOpeningId(null);
      setSelectedOffer(null);
      return undefined;
    }

    const controller = new AbortController();
    setStatus("loading");
    setOffers([]);
    setSelectedOffer(null);

    const loadOffers = item?.isAdbluemedia
      ? fetchOffers({ s1: item?.id || "" })
      : fetchOgadsOffers({
          gameId: item?.id || "",
          gameName: item?.title || item?.shortName || item?.name || "",
        });

    loadOffers
      .then((list) => {
        if (controller.signal.aborted) return;

        setOffers(list);
        setStatus("ready");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        console.error("Offer feed error:", error);
        setStatus("error");
      });

    return () => controller.abort();
  }, [isOpen, item?.id]);

  useEffect(() => {
    offers.forEach((offer) => {
      if (!offer.impressionUrl || seenImpressions.current.has(offer.id)) {
        return;
      }

      seenImpressions.current.add(offer.id);
      const pixel = new Image();
      pixel.src = offer.impressionUrl;
    });
  }, [offers]);

  useEffect(() => {
    const resetOfferNavigationState = () => {
      setOpeningId(null);
      setSelectedOffer(null);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        resetOfferNavigationState();
      }
    };

    window.addEventListener("pageshow", resetOfferNavigationState);
    window.addEventListener("pagehide", resetOfferNavigationState);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pageshow", resetOfferNavigationState);
      window.removeEventListener("pagehide", resetOfferNavigationState);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const handleContinue = (offer) => {
    if (openingId) return;

    setOpeningId(offer.id);
    window.location.assign(offer.url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offers-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[min(680px,88dvh)] w-full max-w-[440px] flex-col overflow-hidden rounded-[22px] border border-red-900/40 bg-[#120808] shadow-[0_25px_70px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-red-700 to-red-900 px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Gift size={18} className="shrink-0 text-white" />
                  <h2
                    id="offers-title"
                    className="text-base font-bold text-white"
                  >
                    Choose an offer
                  </h2>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-white/75">
                  Complete one offer to download {title}.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close offers"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3 border-b border-red-900/30 bg-red-950/20 px-5 py-4">
              <div className="flex h-25 w-25 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-red-500/30 bg-red-900/30">
                {image ? (
                  <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Gift size={22} className="text-red-400" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{title}</p>
                <p className="mt-1 text-xs text-red-300">
                  Complete one offer below to Download Your Game.
                </p>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              {status === "loading" && (
                <div className="space-y-2.5">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <div className="h-14 w-14 animate-pulse rounded-2xl bg-white/10" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/10" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-white/5" />
                      </div>
                      <div className="h-9 w-24 animate-pulse rounded-xl bg-white/10" />
                    </div>
                  ))}
                </div>
              )}

              {status === "error" && (
                <div className="px-3 py-10 text-center">
                  <p className="text-sm font-semibold text-white">
                    Offers could not be loaded
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    Check your connection and try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("loading");

                      const request = item?.isAdbluemedia
                        ? fetchOffers({ s1: item?.id || "" })
                        : fetchOgadsOffers({
                            gameId: item?.id || "",
                            gameName: item?.title || item?.shortName || item?.name || "",
                          });

                      request
                        .then((list) => {
                          setOffers(list);
                          setStatus("ready");
                        })
                        .catch((error) => {
                          console.error("Offer feed error:", error);
                          setStatus("error");
                        });
                    }}
                    className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white"
                  >
                    Retry
                  </button>
                </div>
              )}

              {status === "ready" && offers.length === 0 && (
                <div className="px-3 py-10 text-center text-sm text-white/55">
                  No offers are available right now.
                </div>
              )}

              {status === "ready" && offers.length > 0 && (
                <AnimatePresence mode="wait" initial={false}>
                  {selectedOffer ? (
                  <motion.div
                    key={`offer-${selectedOffer.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4"
                  >
                    <div className="mb-6 flex justify-start">
                      <button
                        type="button"
                        onClick={() => setSelectedOffer(null)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-950/40 px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-red-200 shadow-[0_4px_14px_rgba(127,29,29,0.18)] transition hover:border-red-300/60 hover:bg-red-900/50 hover:text-white active:scale-[0.97]"
                      >
                        <ArrowLeft size={14} />
                        Back to offers
                      </button>
                    </div>

                    <div className="flex items-start gap-3">
                      <OfferIcon offer={selectedOffer} />
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-bold leading-snug text-white">
                          {selectedOffer.name}
                        </p>
                        {selectedOffer.anchor && selectedOffer.anchor !== selectedOffer.name && (
                          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/65">
                            {selectedOffer.anchor}
                          </p>
                        )}
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      onClick={() => handleContinue(selectedOffer)}
                      disabled={openingId === selectedOffer.id}
                      animate={openingId === selectedOffer.id ? undefined : {
                        scale: [1, 1.025, 1],
                        boxShadow: [
                          "0 6px 18px rgba(220,38,38,0.30)",
                          "0 10px 28px rgba(220,38,38,0.55)",
                          "0 6px 18px rgba(220,38,38,0.30)",
                        ],
                      }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                      whileTap={{ scale: 0.96 }}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 text-sm font-black uppercase tracking-wide text-white shadow-[0_6px_18px_rgba(220,38,38,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-wait disabled:opacity-70"
                    >
                      {openingId === selectedOffer.id ? "Opening..." : "Continue"}
                      <ArrowRight size={15} />
                    </motion.button>
                  </motion.div>
                  ) : (
                  <motion.ul
                    key="offers-list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-2.5"
                  >
                    {offers.map((offer, offerIndex) => (
                      <li
                        key={offer.id}
                        onClick={() => setSelectedOffer(offer)}
                        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3 transition hover:border-red-500/25 hover:bg-white/[0.055]"
                      >
                        <OfferIcon offer={offer} />

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-bold leading-snug text-white">
                            {offer.name}
                          </p>
                          {offer.anchor && offer.anchor !== offer.name && (
                            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-white/45">
                              {offer.anchor}
                            </p>
                          )}
                        </div>

                        <motion.button
                          type="button"
                          onClick={() => setSelectedOffer(offer)}
                          animate={{
                            scale: [1, 1.06, 1],
                            boxShadow: [
                              "0 6px 18px rgba(220,38,38,0.30)",
                              "0 9px 24px rgba(220,38,38,0.55)",
                              "0 6px 18px rgba(220,38,38,0.30)",
                            ],
                          }}
                          transition={{
                            duration: 1.35,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: offerIndex * 0.12,
                          }}
                          whileTap={{ scale: 0.94 }}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-r from-red-600 to-red-700 px-3 py-2.5 text-[11px] font-black uppercase tracking-wide text-white shadow-[0_6px_18px_rgba(220,38,38,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          Continue
                          <ArrowRight size={13} />
                        </motion.button>
                      </li>
                    ))}
                  </motion.ul>
                  )}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
