"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

export default function ScrollForDetails() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const target = document.getElementById("course-details");
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry?.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <a
      href="#course-details"
      aria-label="Scroll for details"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 text-[#263238]"
    >
      <ChevronDown
        aria-hidden
        strokeWidth={2.25}
        className="size-8 motion-safe:animate-bounce"
      />
    </a>
  );
}
