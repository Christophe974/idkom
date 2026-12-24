'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

interface MarkdownContentProps {
  content: string;
}

/**
 * Pre-traite le Markdown pour transformer ==texte== en <span> gradient
 * avant que react-markdown ne le parse (car == n'est pas du Markdown standard)
 */
function preprocessGradient(content: string): string {
  return content.replace(
    /==([^=]+)==/g,
    '<span class="titre-couleur" style="font-weight:600">$1</span>'
  );
}

export default function MarkdownContent({ content }: MarkdownContentProps) {
  const processed = preprocessGradient(content);

  return (
    <ReactMarkdown
      rehypePlugins={[rehypeRaw]}
      components={{
        // Liens stylisés avec souligné tomate
        a: ({ href, children }) => (
          <a
            href={href}
            target={href?.startsWith('http') ? '_blank' : undefined}
            rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="font-semibold text-encre underline decoration-tomate decoration-2 underline-offset-4 hover:decoration-4"
          >
            {children}
          </a>
        ),
        // Titres
        h1: ({ children }) => (
          <h1 className="text-3xl font-bold text-encre mt-10 mb-4">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-2xl font-bold text-encre mt-8 mb-4">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-xl font-semibold text-encre mt-6 mb-3">{children}</h3>
        ),
        // Paragraphes
        p: ({ children }) => (
          <p className="text-encre leading-relaxed mb-4">{children}</p>
        ),
        // Listes
        ul: ({ children }) => (
          <ul className="list-disc list-inside text-encre space-y-2 mb-4 ml-4">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-inside text-encre space-y-2 mb-4 ml-4">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="text-encre">{children}</li>
        ),
        // Gras et italique
        strong: ({ children }) => (
          <strong className="text-encre font-semibold">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="text-encre italic">{children}</em>
        ),
        // Citations
        blockquote: ({ children }) => (
          <blockquote className="border-l-8 border-moutarde pl-4 my-6 italic text-encre-2">
            {children}
          </blockquote>
        ),
        // Code inline
        code: ({ children }) => (
          <code className="bg-voile text-accent-3 px-1.5 py-0.5 rounded text-sm font-mono">
            {children}
          </code>
        ),
        // Séparateur
        hr: () => (
          <hr className="border-trait my-8" />
        ),
        // Span (pour le gradient et autres spans HTML)
        span: ({ className, style, children }) => (
          <span className={className} style={style}>{children}</span>
        ),
      }}
    >
      {processed}
    </ReactMarkdown>
  );
}
