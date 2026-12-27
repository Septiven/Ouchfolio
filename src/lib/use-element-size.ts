import { useEffect, useState, type RefObject } from "react";

interface Size {
  width: number;
  height: number;
}

/** Follows the size of an element. It is undefined until the browser has measured it. */
export function useElementSize(ref: RefObject<Element | null>): Size | undefined {
  const [size, setSize] = useState<Size>();

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize({ width: contentRect.width, height: contentRect.height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
