import { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Helper to remove hardcoded backgrounds and fonts from themes
// so they blend perfectly with our app's custom design.
const cleanStyle = (styleObj: any) => {
  const newStyle = { ...styleObj };
  Object.keys(newStyle).forEach(key => {
    newStyle[key] = { ...newStyle[key] };
    if (newStyle[key].background) delete newStyle[key].background;
    if (newStyle[key].backgroundColor) delete newStyle[key].backgroundColor;
    if (newStyle[key].fontFamily) delete newStyle[key].fontFamily;
  });
  return newStyle;
};

const lightTheme = cleanStyle(oneLight);
const darkTheme = cleanStyle(vscDarkPlus);

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = 'typescript' }: CodeBlockProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Initial check
    setIsDark(document.documentElement.classList.contains('dark'));

    // Observe class changes on html element to react to theme toggle
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    
    observer.observe(document.documentElement, { 
      attributes: true, 
      attributeFilter: ['class'] 
    });
    
    return () => observer.disconnect();
  }, []);

  return (
    <div className="border border-ink/10 rounded-sm overflow-hidden shadow-inner bg-ink/5 font-mono">
      <SyntaxHighlighter
        language={language}
        style={isDark ? darkTheme : lightTheme}
        codeTagProps={{ style: { fontFamily: 'inherit', background: 'transparent' } }}
        customStyle={{
          margin: 0,
          padding: '1.5rem',
          background: 'transparent',
          fontSize: '0.875rem',
          fontFamily: 'inherit',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
