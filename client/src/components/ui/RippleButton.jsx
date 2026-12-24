import React, { useCallback, useEffect, useRef, useState } from "react";

function toMilliseconds(duration) {
  const value = parseFloat(duration) || 0;
  return /[\d.]s\s*$/.test(duration) ? value * 1000 : value;
}

function ButtonRipple({ ripple, duration, rippleColor, onDone }) {
  useEffect(() => {
    const timeout = setTimeout(() => onDone(ripple.key), toMilliseconds(duration));
    return () => clearTimeout(timeout);
  }, [duration, onDone, ripple.key]);

  const tint = (percent) =>
    `color-mix(in srgb, ${rippleColor} ${percent}%, transparent)`;

  return (
    <span
      className="ripple-wave"
      style={{
        width: `${ripple.size}px`,
        height: `${ripple.size}px`,
        top: `${ripple.y}px`,
        left: `${ripple.x}px`,
        backgroundImage: `radial-gradient(closest-side, ${tint(16)}, ${tint(34)} 62%, ${tint(50)} 80%, ${tint(95)} 92%, ${tint(60)} 96%, transparent)`,
        transform: "scale(0)",
        "--duration": duration,
      }}
    />
  );
}

export const RippleButton = React.forwardRef(function RippleButton(
  { className = "", children, rippleColor = "#b8ff3c", duration = "260ms", onClick, as: Tag = "button", ...props },
  ref
) {
  const [buttonRipples, setButtonRipples] = useState([]);
  const nextKeyRef = useRef(0);

  const removeRipple = useCallback((key) => {
    setButtonRipples((prev) => prev.filter((r) => r.key !== key));
  }, []);

  const handleClick = (event) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const scale = el.offsetWidth / (rect.width || el.offsetWidth) || 1;
    const width = rect.width * scale;
    const height = rect.height * scale;
    const size = Math.hypot(width, height) * 1.05;
    const center = event.detail === 0;
    const x = (center ? width / 2 : (event.clientX - rect.left) * scale) - el.clientLeft - size / 2;
    const y = (center ? height / 2 : (event.clientY - rect.top) * scale) - el.clientTop - size / 2;
    nextKeyRef.current += 1;
    setButtonRipples((prev) => [...prev, { x, y, size, key: nextKeyRef.current }]);
    onClick?.(event);
  };

  return (
    <Tag
      className={`ripple-btn ${className}`.trim()}
      onClick={handleClick}
      ref={ref}
      {...props}
    >
      <span className="ripple-btn-label">{children}</span>
      <span className="ripple-btn-waves" aria-hidden="true">
        {buttonRipples.map((r) => (
          <ButtonRipple key={r.key} ripple={r} duration={duration} rippleColor={rippleColor} onDone={removeRipple} />
        ))}
      </span>
    </Tag>
  );
});
