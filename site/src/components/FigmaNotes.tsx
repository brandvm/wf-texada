import { ExternalLink, MessageSquareText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { figmaFor, shortDate, type FigmaComment } from '@/lib/figma';

/** Read-only Figma comments for a page. They change no decision. */
export default function FigmaNotes({ id, list = figmaFor(id), className }: { id?: string; list?: FigmaComment[]; className?: string }) {
  if (!list.length) return null;
  return (
    <details className={cn('group rounded-md border border-dashed bg-background px-2 py-1.5 text-xs', className)}>
      <summary className="flex cursor-pointer list-none items-center gap-1.5 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <MessageSquareText className="size-3.5 shrink-0" aria-hidden />
        Figma comments <span className="font-normal text-muted-foreground tabular-nums">{list.length}</span>
        <span className="ml-auto font-normal text-muted-foreground group-open:hidden">Show</span>
        <span className="ml-auto hidden font-normal text-muted-foreground group-open:inline">Hide</span>
      </summary>
      <p className="mt-1 text-muted-foreground">For reference only: these change no decision in this list.</p>
      <ul className="mt-1.5 grid gap-2">
        {list.map((c, i) => (
          <li key={i} className={cn('break-words', c.status === 'Resolved' && 'text-muted-foreground')}>
            <span className="text-muted-foreground">
              <b className="font-medium text-foreground">{c.who}</b> · {shortDate(c.date)} ·{' '}
              <span className={cn('rounded-full border px-1.5', c.status === 'Open' ? 'border-foreground/30 text-foreground' : 'border-muted-foreground/30')}>{c.status}</span>
            </span>
            <span className="mt-0.5 block">{c.text}</span>
            <a href={c.link} target="_blank" rel="noopener noreferrer nofollow" className="mt-0.5 inline-flex items-center gap-1 text-[#12537f] underline-offset-2 hover:underline">
              Open in Figma <ExternalLink className="size-3" aria-hidden /><span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
