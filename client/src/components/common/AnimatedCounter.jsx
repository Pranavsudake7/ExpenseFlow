import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
import { formatCurrency } from '../../utils/helpers';

/**
 * Smoothly animates numeric values (with Indian Rupee formatting by default).
 */
export default function AnimatedCounter({
  value = 0,
  duration = 0.85,
  isCurrency = true,
  prefix = '',
  suffix = '',
}) {
  const target = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
    });
    return () => controls.stop();
  }, [target, duration]);

  if (isCurrency) {
    return (
      <span>
        {prefix}
        {formatCurrency(displayValue)}
        {suffix}
      </span>
    );
  }

  return (
    <span>
      {prefix}
      {Math.round(displayValue).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
