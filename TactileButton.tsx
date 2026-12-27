import { ButtonHTMLAttributes, PointerEvent, useRef, useState } from 'react';
import { sound } from '../utils/sound';

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  rippleColor?: string;
  sheen?: boolean;
  hapticMs?: number;
  silent?: boolean;
}

export function TactileButton({
  children,
  className = '',
  rippleColor = 'rgba(250, 246, 240, 0.55)',
  sheen = false,
  hapticMs = 10,
  silent = false,
  disabled,
  onPointerDown,
  ...rest
}: TactileButtonProps) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const nextIdRef = useRef(0);

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (!disabled) {
      if (!silent) {
        sound.tap();
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = nextIdRef.current++;

      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 540);

      if (hapticMs > 0 && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(hapticMs);
        } catch {
          // ignore unsupported vibration errors
        }
      }
    }
    onPointerDown?.(e);
  };

  return (
    <button
      {...rest}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      className={`tactile-btn ${sheen ? 'btn-sheen' : ''} ${className}`}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="ripple-dot"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            backgroundColor: rippleColor,
          }}
        />
      ))}
    </button>
  );
}
