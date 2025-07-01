import React, { useEffect, useState } from "react";

import { useIsMobile } from "../hooks/useIsMobile";

interface TitleTextProps {
  className?: string;
}

const text = "touch grass";

const TitleText: React.FC<TitleTextProps> = ({ className = "" }) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    setVisibleCount(0);
    if (text.length === 0) return;
    let current = 0;
    const interval = setInterval(() => {
      current++;
      setVisibleCount(current);
      if (current >= text.length) {
        clearInterval(interval);
      }
    }, 20);
    return () => clearInterval(interval);
  }, []);

  return (
    <p
      className={`text-white text-9xl text-center [text-stroke:4px_#18320f] [-webkit-text-stroke:4px_#18320f] ${className}`}
      style={{ lineHeight: "90px" }}
    >
      {text.split("").map((char, i) =>
        char === " " ? (
          isMobile ? (
            <br />
          ) : (
            "\u00A0"
          )
        ) : (
          <span
            key={i}
            style={{
              opacity: i < visibleCount ? 1 : 0,
              transition: "opacity 0.05s",
            }}
          >
            {char}
          </span>
        )
      )}
    </p>
  );
};

export default TitleText;
