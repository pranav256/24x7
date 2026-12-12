import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { categoryLabel, countries, type Country, type Category, type Feed } from '@/lib/feed';
import { dateLabel } from './CardItem';

type Props = { open: boolean; onClose: () => void; feed: Feed | null; country: Country; category: Category; onRefresh: () => void };
export default function FeedDetails({open,onClose,feed,country,category,onRefresh}: Props) {
  return <Dialog open={open} onOpenChange={value => {if (!value) onClose();}}><DialogContent className="reader-dialog" onCloseAutoFocus={event => {event.preventDefault();document.querySelector<HTMLButtonElement>('[aria-label="About this edition"]')?.focus();}}><DialogHeader><DialogTitle>About this edition</DialogTitle><DialogDescription>Original reporting from independent publishers.</DialogDescription></DialogHeader>
    <dl className="feed-facts">
      <div><dt>Edition</dt><dd>{countries[country]} · {categoryLabel(category)}</dd></div>
      <div><dt>Last published</dt><dd>{dateLabel(feed?.fetchedAt || null)}</dd></div>
      <div><dt>Available stories</dt><dd>{feed?.articles.length ?? 'Unavailable'}</dd></div>
      <div><dt>Providers</dt><dd>{feed?.providers.join(', ') || 'Unavailable'}</dd></div>
    </dl>
    <p className="reader-prose">The collection targets an hourly refresh; publication can be delayed. This editorial view omits stories matching AI-related topics. The public JSON feed remains complete. Stories and photography belong to their publishers.</p>
    <p className="reader-prose">Light paper combines Subtle Patterns’ Beige Paper with creases photographed by Pink Sherbet Photography. Dark paper uses James Puckett’s photograph. <a className="text-link" href="/ASSET-LICENSES.txt" target="_blank" rel="noopener noreferrer">Image credits and licenses ↗</a></p>
    <div className="reader-actions"><Button onClick={() => {onRefresh();onClose();}}>Refresh edition</Button><a className="text-link" href="https://news-api-live.vercel.app/#status" target="_blank" rel="noopener noreferrer">View feed health ↗</a></div>
  </DialogContent></Dialog>;
}
