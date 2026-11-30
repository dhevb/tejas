"use client";

import { useEffect, useState } from "react";

/**
 * True while the site footer is (even partly) inside the viewport.
 * Floating call-to-action UI uses this to get out of the way of the footer.
 */
export function useFooterVisible(): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return visible;
}
