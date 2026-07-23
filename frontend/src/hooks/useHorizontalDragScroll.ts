"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  "button, .task-card, input, select, textarea, a, [data-no-drag-scroll]";

export function useHorizontalDragScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    let pointerDown = false;
    let startX = 0;
    let scrollStart = 0;

    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) {
        return;
      }

      const target = event.target;

      if (target instanceof Element && target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }

      pointerDown = true;
      startX = event.pageX;
      scrollStart = element!.scrollLeft;
      element!.classList.add("kanban-track-grabbing");
      element!.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: PointerEvent) {
      if (!pointerDown) {
        return;
      }

      event.preventDefault();
      element!.scrollLeft = scrollStart - (event.pageX - startX);
    }

    function endDrag(event: PointerEvent) {
      if (!pointerDown) {
        return;
      }

      pointerDown = false;
      element!.classList.remove("kanban-track-grabbing");

      if (element!.hasPointerCapture(event.pointerId)) {
        element!.releasePointerCapture(event.pointerId);
      }
    }

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", endDrag);
    element.addEventListener("pointercancel", endDrag);
    element.addEventListener("lostpointercapture", () => {
      pointerDown = false;
      element!.classList.remove("kanban-track-grabbing");
    });

    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", endDrag);
      element.removeEventListener("pointercancel", endDrag);
    };
  }, []);

  return ref;
}
