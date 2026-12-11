// Finsweet Attributes v2, bundled from the pinned npm release, so Webflow
// needs no `<script src="…@finsweet/attributes…">` tag. The attributes this
// project uses are listed in ./finsweet-registry.ts, which `pnpm finsweet
// add <name>` writes; only those are bundled. Markup stays exactly as the
// Finsweet docs describe (fs-list-element, fs-combobox-element…).
//
// This replaces the CDN loader: it creates the same window.FinsweetAttributes
// host (modules read `scripts` and wait on each other through
// `modules.<name>.loading`), finds which registered attributes the page
// uses, and starts only those. Lessons: webflow-build › lessons/js.md
// (Finsweet Combo Box).
import { registry, FINSWEET_VERSION } from './finsweet-registry';

type Started = { result?: unknown; destroy?: () => void } | void;
export type FinsweetModule = { init: () => Promise<Started> | Started; version?: string };
type Entry = {
  loading?: Promise<unknown>;
  resolve?: (value: unknown) => void;
  version?: string;
  destroy?: () => void;
  restart?: () => Promise<unknown>;
};
type Host = {
  version: string;
  scripts: HTMLScriptElement[];
  modules: Record<string, Entry>;
  process: Set<string>;
  load: (name: string) => Promise<unknown>;
  push: (...items: [string, (result: unknown) => void][]) => void;
  destroy: () => void;
};
type FinsweetWindow = typeof window & { FinsweetAttributes?: Host | [string, (result: unknown) => void][] };

function host(): Host {
  const w = window as FinsweetWindow;
  if (w.FinsweetAttributes && !Array.isArray(w.FinsweetAttributes)) return w.FinsweetAttributes;
  const queued = Array.isArray(w.FinsweetAttributes) ? w.FinsweetAttributes : [];
  const h: Host = {
    version: FINSWEET_VERSION,
    scripts: [],
    modules: {},
    process: new Set(),
    load: loadAttribute,
    // Callbacks may come before the attribute starts (list-query runs in the
    // main bundle, this file loads later): each waits on its entry's promise.
    push(...items) {
      for (const [name, callback] of items) void pending(this, name).loading!.then(callback);
    },
    destroy() {
      for (const name in this.modules) this.modules[name]?.destroy?.();
    },
  };
  w.FinsweetAttributes = h;
  h.push(...queued);
  return h;
}

function pending(h: Host, name: string): Entry {
  const entry = (h.modules[name] ||= {});
  entry.loading ||= new Promise((resolve) => (entry.resolve = resolve));
  return entry;
}

// Start one attribute (once per page) and resolve with its result, e.g. the
// List instances. Other modules can await it: loadAttribute('list').
export function loadAttribute(name: string): Promise<unknown> {
  const h = host();
  const entry = pending(h, name);
  if (h.process.has(name)) return entry.loading!;
  h.process.add(name);
  const importer = registry[name];
  if (!importer) {
    console.warn(`[finsweet] "${name}" is not bundled: run pnpm finsweet add ${name}`);
    entry.resolve?.(undefined);
    return entry.loading!;
  }
  void importer()
    .then(async ({ init, version }) => {
      const started = ((await init()) || {}) as Exclude<Started, void>;
      entry.version = version;
      entry.destroy = () => {
        started.destroy?.();
        h.process.delete(name);
        entry.loading = undefined;
      };
      entry.restart = () => {
        entry.destroy?.();
        return loadAttribute(name);
      };
      entry.resolve?.(started.result);
    })
    .catch((error: unknown) => {
      // The page still works without the enhancement (e.g. a list in CMS order).
      console.warn(`[finsweet] ${name} unavailable`, error);
      entry.resolve?.(undefined);
    });
  return entry.loading!;
}

// Elements carrying each registered attribute this page uses (any
// fs-<name>… attribute, as the CDN loader's auto mode detects them).
function usedOnPage(): Map<string, Element[]> {
  const names = new Set(Object.keys(registry));
  const found = new Map<string, Element[]>();
  for (const el of document.querySelectorAll('*')) {
    for (const attr of el.getAttributeNames()) {
      const name = attr.match(/^fs-([^-]+)/)?.[1];
      if (!name || !names.has(name)) continue;
      const list = found.get(name) ?? [];
      if (list[list.length - 1] !== el) list.push(el);
      found.set(name, list);
    }
  }
  return found;
}

// An attribute starts once any of its elements comes within two screens of
// the viewport, or on the first scroll/pointer/key input. List nesting fetches
// every nested item's page (seven item pages, ~340 KB, on one home page), and
// at load that competed with the hero image and font.
const NEAR = '200% 0px';
const INPUTS = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;

// Attributes still waiting to start; resetFinsweet() cancels them so a page
// transition doesn't start one on the next page or keep old nodes observed.
const waiting = new Set<() => void>();

function startWhenNear(name: string, elements: Element[]) {
  let started = false;
  const cancel = () => {
    started = true;
    waiting.delete(cancel);
    observer.disconnect();
    INPUTS.forEach((type) => window.removeEventListener(type, start));
  };
  const start = () => {
    if (started) return;
    cancel();
    void loadAttribute(name);
  };
  waiting.add(cancel);
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) start();
  }, { rootMargin: NEAR });
  elements.forEach((el) => observer.observe(el));
  INPUTS.forEach((type) => window.addEventListener(type, start, { once: true, passive: true }));
}

// Finsweet List looks for its pagination (and the page buttons in it) only
// inside the Collection List Wrapper. Webflow allows nothing of ours there,
// and in a component the nav sits outside the slot that holds the list. So
// move each nav into its list's wrapper, with Webflow's own (hidden)
// pagination first inside it: Finsweet reads the native Next link and page
// count from there to load the posts past the first 100. GOTCHAS 2026-12-11.
function placeListPagination() {
  document.querySelectorAll('[fs-list-element="pagination-wrapper"]').forEach((nav) => {
    if (nav.closest('.w-dyn-list')) return;
    const instance = nav.getAttribute('fs-list-instance');
    const list = document.querySelector(
      instance ? `[fs-list-element="list"][fs-list-instance="${instance}"]` : '[fs-list-element="list"]',
    );
    const wrapper = list?.closest('.w-dyn-list');
    if (!wrapper) return;
    const native = wrapper.querySelector(':scope > .w-pagination-wrapper');
    if (native) {
      native.before(nav);
      nav.prepend(native);
    } else {
      wrapper.append(nav);
    }
  });
}

export function initFinsweet() {
  if (!Object.keys(registry).length) return;
  placeListPagination();
  // Deferred a microtask so modules that run after this one can still set
  // attributes the Finsweet init must see.
  void Promise.resolve().then(() => usedOnPage().forEach((elements, name) => startWhenNear(name, elements)));
}

// For page transitions: cancel attributes still waiting to start and destroy
// every started one, so the next page's markup gets fresh instances.
export function resetFinsweet() {
  waiting.forEach((cancel) => cancel());
  const w = window as FinsweetWindow;
  if (w.FinsweetAttributes && !Array.isArray(w.FinsweetAttributes)) {
    w.FinsweetAttributes.destroy();
    w.FinsweetAttributes.modules = {};
  }
}
