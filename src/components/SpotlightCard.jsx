import { useRef } from 'react';
import { motion } from 'framer-motion';

export default function SpotlightCard({
  as = 'div',
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const Tag = as === 'motion' ? motion.div : as;

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <Tag
      ref={ref}
      onPointerMove={onMove}
      className={`spotlight-card ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
