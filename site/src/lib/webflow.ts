import webflow from '../data/webflow.json';

const built = new Set(webflow.built);
/** The page on Webflow staging once it has content there; '' while it is empty or missing. */
export const inWebflow = (url: string) => (url && built.has(url) ? webflow.staging + (url.replace(/\/$/, '') || '/') : '');
