import { NextResponse, type NextRequest } from 'next/server';
import { hasMarkdown, htmlPathOf, markdownPathOf, prefersMarkdown } from './lib/negotiate.ts';

/** HTTP Content Negotiation: dieselbe Adresse liefert HTML oder Markdown. Entschieden wird nach Accept, nie nach User-Agent. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const explicit = pathname.endsWith('.md');
  const path = explicit ? htmlPathOf(pathname) : pathname;
  if (!hasMarkdown(path)) return NextResponse.next();
  if (explicit || prefersMarkdown(req.headers.get('accept'))) {
    const url = req.nextUrl.clone(); url.pathname = `/md${path === '/' ? '' : path}`;
    return NextResponse.rewrite(url);
  }
  const res = NextResponse.next();
  res.headers.append('Vary', 'Accept');
  res.headers.append('Link', `<${markdownPathOf(path)}>; rel="alternate"; type="text/markdown"`);
  if (path === '/') res.headers.append('Link', '</.well-known/api-catalog>; rel="api-catalog"');
  return res;
}

export const config = { matcher: ['/((?!_next/|api/|admin|marke/|md/|\\.well-known/).*)'] };
