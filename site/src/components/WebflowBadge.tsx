import { ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { inWebflow } from '@/lib/webflow';
import { cn } from '@/lib/utils';

/** "In Webflow", on Webflow's own blue: the page is built there. Opens it on staging. */
export default function WebflowBadge({ url, title, className }: { url: string; title: string; className?: string }) {
  const href = inWebflow(url);
  if (!href) return null;
  return (
    <Badge asChild className={cn('bg-webflow text-white [a]:hover:bg-webflow-hover', className)}>
      <a href={href} target="_blank" rel="noopener noreferrer nofollow" title="Built in Webflow. Opens the staging page.">
        In Webflow <ExternalLink aria-hidden /><span className="sr-only">: open {title} on staging in a new tab</span>
      </a>
    </Badge>
  );
}
