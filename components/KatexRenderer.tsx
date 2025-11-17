import React, { useEffect, useRef, memo } from 'react';

declare global {
  interface Window {
    katex: any;
    renderMathInElement: (element: HTMLElement, options?: any) => void;
  }
}

interface KatexRendererProps {
  content: string;
}

const KatexRenderer: React.FC<KatexRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (element) {
      element.textContent = content;
      if (window.renderMathInElement) {
        try {
          window.renderMathInElement(element, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false },
              { left: '\\(', right: '\\)', display: false },
              { left: '\\[', right: '\\]', display: true },
            ],
            throwOnError: false,
          });
        } catch (e) {
          console.error("Katex auto-rendering error:", e);
        }
      }
    }
  }, [content]);

  return <span ref={containerRef} style={{ whiteSpace: 'pre-wrap' }} />;
};

export default memo(KatexRenderer);