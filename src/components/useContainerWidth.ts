import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * Tracks the width of an element, not the window. Components use it to switch
 * to a compact layout when the space they are given is small, wherever they sit.
 * The width is 0 until the first measurement.
 */
export function useContainerWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}
