"use client";

/* Rail progres section: garis 1px yang terisi seiring bagian ini digulir.
   Dipakai di Anatomi (section 150vh) supaya ruang kosongnya punya penanda. */

import { useEffect, useRef } from "react";

export default function ProgressRail({ target = "#anatomi" }) {
  const fillRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const section = document.querySelector(target);
    if (!section) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const progress = span <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / span));
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${progress.toFixed(3)})`;
      if (textRef.current) textRef.current.textContent = `${String(Math.round(progress * 100)).padStart(3, "0")}%`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [target]);

  return (
    <div className="sticky top-1/2 flex -translate-y-1/2 flex-col items-end gap-3">
      <span ref={textRef} className="label !text-vermilion">000%</span>
      <span className="relative block h-36 w-px overflow-hidden bg-ink/15">
        <span
          ref={fillRef}
          className="absolute inset-0 origin-top bg-vermilion transition-transform duration-500 ease-out"
          style={{ transform: "scaleY(0)" }}
        />
      </span>
      <span className="label rotate-180 [writing-mode:vertical-rl]">Terpisah</span>
    </div>
  );
}
