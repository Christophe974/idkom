import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { preparer, rehypeArticle } from '@/lib/article';

/** Le corps d'un article de blog. La mise en page vit dans src/app/article.css. */
export default function ArticleContent({ contenu }: { contenu: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeArticle]}
      components={{
        a: ({ href = '', children }) =>
          href.startsWith('/') ? (
            <Link prefetch={false} href={href}>{children}</Link>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
          ),
        table: ({ children }) => (
          <div className="tableau carte rounded-2xl" role="region" aria-label="Tableau comparatif" tabIndex={0}>
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {preparer(contenu)}
    </ReactMarkdown>
  );
}
