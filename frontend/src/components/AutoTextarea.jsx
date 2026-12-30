import { useEffect, useRef } from 'react';

/**
 * Editable textarea that wraps text cleanly and automatically fits its height
 * so generated brief lines never get clipped horizontally.
 */
export default function AutoTextarea({
  value,
  onChange,
  placeholder,
  className = '',
  ariaLabel,
  rows = 1,
}) {
  const ref = useRef(null);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    resize();
  }, [value]);

  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <textarea
      ref={ref}
      rows={rows}
      value={value}
      onChange={(e) => {
        onChange(e);
        resize();
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`block w-full resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent focus:outline-none ${className}`}
    />
  );
}
