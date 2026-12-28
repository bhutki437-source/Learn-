import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({ latex, displayMode = false, className = '' }: MathFormulaProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      katex.render(latex, el, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      el.textContent = latex;
    }
  }, [latex, displayMode]);

  return <span ref={containerRef} className={className} />;
}

/**
 * Safely renders prose that may contain inline $...$ LaTeX expressions
 * without injecting arbitrary HTML.
 */
export function RichScienceText({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
          return (
            <span key={idx} className="block my-2 overflow-x-auto">
              <MathFormula latex={part.slice(2, -2).trim()} displayMode />
            </span>
          );
        }
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return (
            <MathFormula
              key={idx}
              latex={part.slice(1, -1).trim()}
              className="mx-0.5 inline-block"
            />
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
