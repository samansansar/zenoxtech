import { useState, useEffect } from "react";

const CONTENT = "a,button,input,select,textarea,label,h1,h2,h3,h4,p,td,[role=button]";

/**
 * True while a floating element would sit on top of text or a control, so it can step aside.
 */
export function useAvoidContent(ref) {
  const [covering, setCovering] = useState(false);

  useEffect(() => {
    let frame = 0;

    const check = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;

      const { left, right, top, bottom, width } = el.getBoundingClientRect();
      if (!width) return;

      const xs = [left + 2, (left + right) / 2, right - 2];
      const ys = [top + 2, (top + bottom) / 2, bottom - 2];

      setCovering(
        xs.some((x) =>
          ys.some((y) => {
            const under = document.elementsFromPoint(x, y).find((node) => !el.contains(node));
            return Boolean(under?.closest(CONTENT));
          })
        )
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // content also moves without a scroll: data arriving, carousels, accordions
    const timer = setInterval(schedule, 300);
    schedule();

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, [ref]);

  return covering;
}
