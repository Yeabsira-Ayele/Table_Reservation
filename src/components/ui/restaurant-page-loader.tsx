"use client";

import { useEffect, useState } from "react";

const LOADER_ID = "restaurant-page-loader";

function isInFirstScreen(element: Element) {
  const bounds = element.getBoundingClientRect();
  return (
    bounds.width > 0 &&
    bounds.height > 0 &&
    bounds.bottom > 0 &&
    bounds.top < window.innerHeight &&
    bounds.right > 0 &&
    bounds.left < window.innerWidth
  );
}

function hasPendingFirstScreenWork() {
  const main = document.querySelector("main");
  const pendingContent = Array.from(document.querySelectorAll('[aria-busy="true"]')).some(
    (element) => element.id !== LOADER_ID && isInFirstScreen(element),
  );
  const pendingImage = Array.from(main?.querySelectorAll("img") ?? []).some(
    (image) => isInFirstScreen(image) && !image.complete,
  );
  const pendingScene = Array.from(document.querySelectorAll("[data-page-loader-scene]")).some(
    (scene) =>
      isInFirstScreen(scene) &&
      scene.getAttribute("data-page-loader-scene-ready") !== "true",
  );

  return pendingContent || pendingImage || pendingScene;
}

export function RestaurantPageLoader() {
  const [hiding, setHiding] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const loader = document.getElementById(LOADER_ID);
    if (!loader) return;

    if (getComputedStyle(loader).visibility === "hidden") {
      return;
    }

    let active = true;
    const observer = new MutationObserver(checkReadiness);

    function hide() {
      if (!active) return;
      active = false;
      observer.disconnect();
      document.removeEventListener("load", checkReadiness, true);
      document.removeEventListener("error", checkReadiness, true);
      window.removeEventListener("resize", checkReadiness);
      window.removeEventListener("scroll", checkReadiness, true);
      setHiding(true);
      window.setTimeout(() => setRemoved(true), 400);
    }

    function checkReadiness() {
      if (!hasPendingFirstScreenWork()) hide();
    }

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["aria-busy", "data-page-loader-scene-ready", "src"],
      childList: true,
      subtree: true,
    });
    document.addEventListener("load", checkReadiness, true);
    document.addEventListener("error", checkReadiness, true);
    window.addEventListener("resize", checkReadiness);
    window.addEventListener("scroll", checkReadiness, true);
    checkReadiness();

    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("load", checkReadiness, true);
      document.removeEventListener("error", checkReadiness, true);
      window.removeEventListener("resize", checkReadiness);
      window.removeEventListener("scroll", checkReadiness, true);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      id={LOADER_ID}
      className={`restaurant-page-loader${hiding ? " restaurant-page-loader--hiding" : ""}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Preparing your table and room"
      onAnimationEnd={(event) => {
        if (event.animationName === "restaurant-loader-timeout") setRemoved(true);
      }}
    >
      <div className="restaurant-page-loader__content">
        <div className="restaurant-page-loader__amenities" aria-hidden="true">
          <div className="restaurant-page-loader__amenity restaurant-page-loader__amenity--tables">
            <svg viewBox="0 0 96 72" fill="none">
              <path d="M33 24h30v20H33zM29 28h4m30 0h4M29 40h4m30 0h4M37 44v8m22-8v8" />
              <path d="M16 20h8v27h-8zM14 24h2m8 0h2m-10 5h10m-9 18v5m8-5v5M72 20h8v27h-8zM70 24h2m8 0h2m-10 5h10m-9 18v5m8-5v5" />
            </svg>
            <span>Tables</span>
          </div>
          <span className="restaurant-page-loader__divider" />
          <div className="restaurant-page-loader__amenity restaurant-page-loader__amenity--rooms">
            <svg viewBox="0 0 96 72" fill="none">
              <path d="M18 54V23h8v18m0-7h34a8 8 0 0 1 8 8v12M18 46h50m-43-5v-8h14a7 7 0 0 1 7 7v2M14 54v5m58-5v5" />
            </svg>
            <span>Rooms</span>
          </div>
        </div>
        <h1 className="restaurant-page-loader__title">Addis Gourmet Restaurant</h1>
        <p className="restaurant-page-loader__message">Preparing your table and room…</p>
      </div>
    </div>
  );
}
