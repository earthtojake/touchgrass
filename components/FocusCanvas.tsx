"use client";

import { useRef, useEffect, useState } from "react";

interface CanvasLine {
  id: string;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  createdAt: number;
  finishedAt: number | null;
  isFading: boolean;
}

interface FocusCanvasProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function FocusCanvas({ containerRef }: FocusCanvasProps) {
  const [canvasLines, setCanvasLines] = useState<CanvasLine[]>([]);
  const [currentLine, setCurrentLine] = useState<CanvasLine | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [lastY, setLastY] = useState(0);
  const hasMovedRef = useRef(false);

  // Create a new canvas for drawing
  const createNewCanvas = (): CanvasLine => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get canvas context");

    // Set canvas size to match container
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    // Set drawing style
    ctx.strokeStyle = "#1f2937"; // text-gray-800 equivalent
    ctx.fillStyle = "#1f2937"; // text-gray-800 equivalent
    ctx.lineWidth = 46; // Much thicker, like a fingertip
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const canvasLine: CanvasLine = {
      id: Date.now().toString(),
      canvas,
      ctx,
      createdAt: Date.now(),
      finishedAt: null,
      isFading: false,
    };

    return canvasLine;
  };

  // Handle canvas fade out and removal
  useEffect(() => {
    const fadeOutInterval = setInterval(() => {
      const now = Date.now();
      setCanvasLines((prevLines) => {
        return prevLines.map((line) => {
          // Only start fade countdown if line has finished being drawn
          if (line.finishedAt) {
            const age = now - line.finishedAt;

            // Start fading after 20 seconds from when drawing finished
            if (age >= 10000 && !line.isFading) {
              line.isFading = true;
              line.canvas.style.transition = "opacity 5s ease-out";
              line.canvas.style.opacity = "0";

              // Remove from DOM after fade completes (5 seconds)
              setTimeout(() => {
                setCanvasLines((current) =>
                  current.filter((l) => l.id !== line.id)
                );
              }, 5000);
            }
          }

          return line;
        });
      });
    }, 100); // Check every 100ms

    return () => clearInterval(fadeOutInterval);
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();

      // Resize all canvases
      setCanvasLines((prevLines) =>
        prevLines.map((line) => {
          line.canvas.width = rect.width;
          line.canvas.height = rect.height;

          // Re-apply drawing style after resize
          line.ctx.strokeStyle = "#1f2937";
          line.ctx.fillStyle = "#1f2937";
          line.ctx.lineWidth = 46;
          line.ctx.lineCap = "round";
          line.ctx.lineJoin = "round";

          return line;
        })
      );
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [containerRef]);

  // Callback ref to attach canvas to container
  const setCanvasRef =
    (canvasLine: CanvasLine) => (element: HTMLDivElement | null) => {
      if (element && !element.hasChildNodes()) {
        element.appendChild(canvasLine.canvas);
      }
    };

  const startDrawing = (e: React.TouchEvent | React.MouseEvent) => {
    // Only prevent default for mouse events, not touch events
    if ("touches" in e) {
      // For touch events, don't call preventDefault to avoid passive listener error
    } else {
      e.preventDefault();
    }

    // Create new canvas for this line
    const newCanvasLine = createNewCanvas();
    setCurrentLine(newCanvasLine);
    setCanvasLines((prev) => [...prev, newCanvasLine]);

    const rect = newCanvasLine.canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setLastX(x);
    setLastY(y);
    setIsDrawing(true);
    hasMovedRef.current = false; // Reset movement flag
  };

  const draw = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDrawing || !currentLine) return;

    // Only prevent default for mouse events, not touch events
    if ("touches" in e) {
      // For touch events, don't call preventDefault to avoid passive listener error
    } else {
      e.preventDefault();
    }

    const rect = currentLine.canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const currentX = clientX - rect.left;
    const currentY = clientY - rect.top;

    // Mark that we've moved
    hasMovedRef.current = true;

    // Draw line from last position to current position
    currentLine.ctx.beginPath();
    currentLine.ctx.moveTo(lastX, lastY);
    currentLine.ctx.lineTo(currentX, currentY);
    currentLine.ctx.stroke();

    setLastX(currentX);
    setLastY(currentY);
  };

  const stopDrawing = () => {
    // If it hasn't moved, draw a dot
    if (!hasMovedRef.current && currentLine) {
      currentLine.ctx.beginPath();
      currentLine.ctx.arc(
        lastX,
        lastY,
        currentLine.ctx.lineWidth / 2,
        0,
        2 * Math.PI
      );
      currentLine.ctx.fill();
    }

    setIsDrawing(false);

    // Mark the current line as finished
    if (currentLine) {
      setCanvasLines((prev) =>
        prev.map((line) =>
          line.id === currentLine.id
            ? { ...line, finishedAt: Date.now() }
            : line
        )
      );
    }

    setCurrentLine(null);
  };

  return (
    <>
      {/* Render all canvas lines */}
      {canvasLines.map((line) => (
        <div
          key={line.id}
          ref={setCanvasRef(line)}
          className="absolute inset-0 w-full h-full touch-none"
          style={{ pointerEvents: "none" }}
        />
      ))}

      {/* Invisible overlay for touch events */}
      <div
        className="absolute inset-0 w-full h-full touch-none"
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
    </>
  );
}
