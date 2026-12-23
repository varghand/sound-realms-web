import { ref } from "vue";
import { pageview, useState } from "vue-gtag-next";

export const GA_ID = "G-J9XKGMD9SC";
const STORAGE_KEY = "sr-analytics-consent";

// Account and checkout URLs identify what a person is doing (and, for the
// checkout, what they are buying), so they are never sent to Google Analytics,
// even after consent.
const UNTRACKED_PREFIXES = ["/account", "/checkout", "/shop/success", "/shop/cancel"];

export function isTrackableRoute(path) {
  return !UNTRACKED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function readConsent() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function storeConsent(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage unavailable: the choice only lasts for this page view.
  }
}

// null = not asked yet, so the banner shows and nothing is loaded.
export const consent = ref(readConsent());
export const settingsOpen = ref(false);

export function analyticsEnabled() {
  return consent.value === "granted";
}

function clearGoogleCookies() {
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_")) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
}

export function setConsent(value) {
  consent.value = value;
  settingsOpen.value = false;
  storeConsent(value);
  // vue-gtag-next injects the Google script when isEnabled becomes true.
  useState().isEnabled.value = value === "granted";
  if (value === "granted") {
    window[`ga-disable-${GA_ID}`] = false;
  } else {
    window[`ga-disable-${GA_ID}`] = true;
    clearGoogleCookies();
  }
}

export function openConsentSettings() {
  settingsOpen.value = true;
}

export function trackRoute(route) {
  if (!analyticsEnabled() || !isTrackableRoute(route.path)) return;
  pageview({ page_path: route.path, page_title: document.title });
}

// Replaces vue-gtag-next's trackRouter, which cannot skip routes.
export function trackRouter(router) {
  router.afterEach((to) => {
    trackRoute(to);
  });
  router.isReady().then(() => trackRoute(router.currentRoute.value));
}
