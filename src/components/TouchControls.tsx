import React, { useRef, useState } from 'react';

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
  onNova: () => void;
  novaCooldown: number;
}

const RADIUS = 44;

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMove,
  onEnd,
  onNova,
  novaCooldown,
}) => {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pointerIdRef = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerIdRef.current = event.pointerId;
    originRef.current = { x: event.clientX, y: event.clientY };
    setKnob({ x: 0, y: 0 });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    const dx = event.clientX - originRef.current.x;
    const dy = event.clientY - originRef.current.y;
    const length = Math.hypot(dx, dy);
    const scale = length > RADIUS ? RADIUS / length : 1;
    const x = dx * scale;
    const y = dy * scale;
    setKnob({ x, y });
    onMove(x / RADIUS, y / RADIUS);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    event.stopPropagation();
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onEnd();
  };

  const stopTouch = (event: React.TouchEvent) => {
    event.stopPropagation();
  };

  return (
    <div className="touch-controls">
      <div
        className="touch-joystick"
        role="group"
        aria-label="Déplacement tactile"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onTouchStart={stopTouch}
        onTouchMove={stopTouch}
        onTouchEnd={stopTouch}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="touch-joystick-ring" />
        <div
          className="touch-joystick-knob"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
        <span className="touch-joystick-label">Déplacer</span>
      </div>

      <button
        type="button"
        className="touch-nova"
        onClick={onNova}
        disabled={novaCooldown > 0}
        aria-label={
          novaCooldown > 0
            ? `Nova en recharge, ${novaCooldown.toFixed(1)} secondes`
            : 'Déclencher la Nova'
        }
        onTouchStart={stopTouch}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span>NOVA</span>
        {novaCooldown > 0 && <small>{novaCooldown.toFixed(1)} s</small>}
      </button>

      <div className="touch-fire-hint" aria-hidden="true">
        <span>Viser</span>
        <strong>Tirer</strong>
      </div>
    </div>
  );
};
