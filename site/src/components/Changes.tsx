import { useId, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Undo2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { emptyStore, LABELS, show, toText, undoPage, type Change, type Page, type Store } from '@/lib/changes';
import { DECISIONS, PAGES, TYPES, VERSION } from '@/lib/pages';

const today = () => new Date().toLocaleDateString('en-CA', { day: 'numeric', month: 'short', year: 'numeric' });
const pagesWord = (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`;

export function ChangesBar({ store, update, changes }: { store: Store; update: (f: (s: Store) => Store) => void; changes: Change[] }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'by hand'>('no');
  const box = useRef<HTMLTextAreaElement>(null);
  const text = toText(PAGES, store, VERSION, today());

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      box.current?.focus();
      box.current?.select();
      setCopied('by hand');
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur" role="region" aria-label="Your changes">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <p className="text-sm"><b>{pagesWord(changes.length)} changed.</b> <span className="text-muted-foreground">Saved in this browser only.</span></p>
        <div className="flex flex-wrap gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="outline" size="lg"><RotateCcw aria-hidden /> Reset all</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset your changes to {pagesWord(changes.length)}?</AlertDialogTitle>
                <AlertDialogDescription>The list goes back to how it was. Your edits are removed from this browser and can't be brought back.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my changes</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => update((s) => ({ ...emptyStore(), name: s.name }))}>Reset all</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Dialog onOpenChange={() => setCopied('no')}>
            <DialogTrigger asChild><Button size="lg"><Copy aria-hidden /> Copy changes</Button></DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Copy your changes</DialogTitle>
                <DialogDescription>Copy everything, then paste it in an email or chat to the project team.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-1.5">
                <Label htmlFor="by">Your name</Label>
                <Input id="by" value={store.name} autoComplete="name" onChange={(e) => { const v = e.target.value; update((s) => ({ ...s, name: v })); setCopied('no'); }} placeholder="So we know who sent it" />
              </div>
              <ul className="grid gap-2">
                {changes.map((c) => (
                  <li key={c.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0"><b className="break-words">{c.title}</b>{c.url && <span className="ml-1 text-xs break-all text-muted-foreground">{c.url}</span>}{c.isNew && <span className="ml-1 text-xs">(added)</span>}</div>
                      <Button variant="outline" size="xs" onClick={() => update((s) => undoPage(s, c.id))} aria-label={`Undo changes to ${c.title}`}><Undo2 aria-hidden /> Undo</Button>
                    </div>
                    {c.fields.map((f) => (
                      <p key={f.field} className="mt-1 text-xs break-words">
                        <span className="text-muted-foreground">{LABELS[f.field]}:</span> {!c.isNew && <><s className="text-muted-foreground">{show(f.from)}</s> → </>}{show(f.to)}
                        {f.stale && <span className="ml-1 text-destructive">The list changed here after your edit.</span>}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
              <div className="grid gap-1.5">
                <Label htmlFor="text">What gets copied</Label>
                <Textarea id="text" ref={box} readOnly value={text} rows={5} className="max-h-40 font-mono text-xs [field-sizing:fixed]" />
              </div>
              <DialogFooter className="sm:items-center">
                <p className="mr-auto text-sm" role="status">
                  {copied === 'yes' && 'Copied. Now paste it and send it.'}
                  {copied === 'by hand' && 'Your browser blocked copying. The text is selected: press Ctrl+C or ⌘C.'}
                </p>
                <Button size="lg" onClick={copy}>{copied === 'yes' ? <Check aria-hidden /> : <Copy aria-hidden />} {copied === 'yes' ? 'Copied' : 'Copy to clipboard'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

export function AddPage({ rows, onAdd, children }: { rows: Page[]; onAdd: (p: Page) => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [type, setType] = useState('Page');
  const [decision, setDecision] = useState('Not decided');
  const id = useId();

  function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    let url = get('url').replace(/^https?:\/\/(www\.)?texadasoftware\.com/i, '');
    if (url) { url = `/${url.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/'); }
    if (!get('title')) return setError('Give the page a name.');
    if (/[\s?#:]/.test(url)) return setError('The URL should look like /about/, with no spaces.');
    if (url && rows.some((r) => r.url === url)) return setError(`${url} is already in the list.`);
    onAdd({ id: `added:${Date.now()}`, url, title: get('title'), type, decision, outcome: get('outcome') || 'No decision yet.', to: '', hidden: false, source: 'Added by a reviewer', live: 'Not checked', note: get('note'), question: '' });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setError(''); setType('Page'); setDecision('Not decided'); }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Add a page</DialogTitle>
          <DialogDescription>For a page that is missing from the list.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3" noValidate>
          <div className="grid gap-1.5"><Label htmlFor={`${id}t`}>Page name</Label><Input id={`${id}t`} name="title" aria-describedby={`${id}e`} aria-invalid={!!error} /></div>
          <div className="grid gap-1.5"><Label htmlFor={`${id}u`}>URL, if it has one</Label><Input id={`${id}u`} name="url" placeholder="/example/" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label htmlFor={`${id}y`}>Type</Label>
              <Select value={type} onValueChange={setType}><SelectTrigger id={`${id}y`} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid gap-1.5"><Label htmlFor={`${id}d`}>Decision</Label>
              <Select value={decision} onValueChange={setDecision}><SelectTrigger id={`${id}d`} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{DECISIONS.map((d) => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid gap-1.5"><Label htmlFor={`${id}o`}>Final outcome</Label><Textarea id={`${id}o`} name="outcome" rows={2} /></div>
          <div className="grid gap-1.5"><Label htmlFor={`${id}n`}>Note</Label><Textarea id={`${id}n`} name="note" rows={2} /></div>
          <p id={`${id}e`} className="text-sm text-destructive" role="alert">{error}</p>
          <DialogFooter><Button type="submit" size="lg">Add page</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
