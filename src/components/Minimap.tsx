import * as React from "react";
import { cn } from "@/lib/utils";

/** Narrowest slider the minimap will draw, in px, so it stays grabbable. */
const MIN_SLIDER = 24;
/** Horizontal space per character, in px. Longer lines are clipped at the edge. */
const CHAR_PX = 0.5;
/** Left padding of the bars, in px. */
const PAD_X = 3;

export interface MinimapProps {
  /** The document text. Each line is drawn as one thin bar, as long as its text. */
  value: string;
  /** How far the editor is scrolled, from 0 (top) to 1 (bottom). */
  scrollFraction: number;
  /** Share of the document that is visible, from 0 to 1. Sets the slider's height. */
  viewFraction: number;
  /** Scrolls the editor to a position from 0 to 1. Called on click and while dragging. */
  onScrollTo: (fraction: number) => void;
  className?: string;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A narrow overview of a document. Each line is a thin bar, and the slider
 * marks the part the editor is showing. Click or drag it to scroll. Lines
 * shrink to fit the height, so long files stay in view.
 */
export function Minimap({ value, scrollFraction, viewFraction, onScrollTo, className }: MinimapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const dragging = React.useRef(false);
  const [box, setBox] = React.useState({ w: 0, h: 0 });

  const lines = React.useMemo(() => value.split("\n"), [value]);

  React.useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Each line gets an equal slice of the height, capped so short files keep a readable scale.
  const lineH = box.h > 0 ? Math.min(2, box.h / lines.length) : 2;
  const drawnH = lines.length * lineH;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || box.w <= 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(box.w * dpr);
    canvas.height = Math.max(1, Math.round(drawnH * dpr));
    canvas.style.height = `${drawnH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, box.w, drawnH);
    ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.globalAlpha = 0.45;
    const barH = Math.max(0.6, lineH * 0.7);
    const maxX = box.w - PAD_X;
    lines.forEach((line, i) => {
      const body = line.trimStart();
      if (!body) return;
      const indent = line.length - body.length;
      const x = PAD_X + indent * CHAR_PX;
      const w = Math.min(body.length * CHAR_PX, maxX - x);
      if (w > 0) ctx.fillRect(x, i * lineH, w, barH);
    });
  }, [lines, box.w, drawnH, lineH]);

  const sliderH = box.h > 0 ? Math.min(box.h, Math.max(MIN_SLIDER, clamp01(viewFraction) * box.h)) : 0;
  const sliderTop = clamp01(scrollFraction) * Math.max(0, box.h - sliderH);

  const seek = (clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const range = box.h - sliderH;
    if (range <= 0) return;
    const y = clientY - el.getBoundingClientRect().top;
    onScrollTo(clamp01((y - sliderH / 2) / range));
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Minimap"
      data-testid="minimap"
      className={cn(
        "relative w-[72px] shrink-0 cursor-pointer touch-none select-none overflow-hidden border-l bg-background",
        className,
      )}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e.clientY);
      }}
      onPointerMove={(e) => {
        if (dragging.current) seek(e.clientY);
      }}
      onPointerUp={(e) => {
        dragging.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-x-0 top-0 text-muted-foreground" aria-hidden />
      {sliderH > 0 && viewFraction < 0.999 && (
        <div
          data-testid="minimap-slider"
          className="absolute inset-x-0 border-y border-primary/40 bg-primary/15"
          style={{ top: sliderTop, height: sliderH }}
          aria-hidden
        />
      )}
    </div>
  );
}
