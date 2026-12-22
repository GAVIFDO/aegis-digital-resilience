import { useEffect, useState } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

export default function AnimatedNumber({ value, decimals = 0, suffix = '' }) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 130, damping: 24, mass: 0.7 });
  const [display, setDisplay] = useState(
    decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value))
  );

  useEffect(() => {
    mv.set(Number(value) || 0);
  }, [value, mv]);

  useEffect(() => {
    return spring.on('change', (latest) => {
      const next =
        decimals > 0 ? Number(latest).toFixed(decimals) : String(Math.round(latest));
      setDisplay(next);
    });
  }, [spring, decimals]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
