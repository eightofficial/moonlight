"use client";

import { useEffect, useRef, useState } from "react";
import "./navigation-loader.scss";

const NAVIGATION_START_EVENT = "moonlight:navigation-start";

export function startNavigation(href) {
  window.dispatchEvent(
    new CustomEvent(NAVIGATION_START_EVENT, {
      detail: { href },
    }),
  );
}

function isNewRoute(href) {
  const target = new URL(href, window.location.href);
  const current = new URL(window.location.href);

  return (
    target.origin === current.origin &&
    `${target.pathname}${target.search}` !==
      `${current.pathname}${current.search}`
  );
}

export default function NavigationLoader() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const startedHrefRef = useRef("");
  const finishTimerRef = useRef(null);
  const watchTimerRef = useRef(null);

  useEffect(() => {
    function clearTimers() {
      window.clearTimeout(finishTimerRef.current);
      window.clearInterval(watchTimerRef.current);
    }

    function finishNavigation() {
      clearTimers();
      finishTimerRef.current = window.setTimeout(() => {
        visibleRef.current = false;
        setVisible(false);
      }, 220);
    }

    function showNavigation(href) {
      clearTimers();
      startedHrefRef.current = window.location.href;

      if (href && !isNewRoute(href)) {
        return;
      }

      setVisible(true);
      visibleRef.current = true;

      watchTimerRef.current = window.setInterval(() => {
        if (window.location.href !== startedHrefRef.current) {
          finishNavigation();
        }
      }, 100);

      finishTimerRef.current = window.setTimeout(() => {
        setVisible(false);
      }, 10000);
    }

    function handleClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target.closest("a[href]");
      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-navigation-loader")
      ) {
        return;
      }

      const href = anchor.href;
      if (
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        return;
      }

      showNavigation(href);
    }

    function handleCustomNavigation(event) {
      showNavigation(event.detail?.href);
    }

    function handlePopState() {
      if (visibleRef.current) {
        finishNavigation();
      }
    }

    document.addEventListener("click", handleClick, true);
    window.addEventListener(NAVIGATION_START_EVENT, handleCustomNavigation);
    window.addEventListener("popstate", handlePopState);

    return () => {
      clearTimers();
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(
        NAVIGATION_START_EVENT,
        handleCustomNavigation,
      );
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="nl-overlay" role="status" aria-live="polite" aria-busy="true">
      <div className="nl-panel">
        <div className="nl-spinner" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {/* <strong>Moonlight Machinery</strong>
        <p>Opening your requested page...</p> */}
      </div>
    </div>
  );
}
