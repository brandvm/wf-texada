// Service & Parts Management, Figma 2259:6719 (2026-12-16). The screens on
// the page's photos. Each canvas is the whole picture area (the photo is a
// separate image on the page), so each screen sits where Figma puts it.
// Parts shared with Rental come from rental-2279.mjs; a screen is drawn anew
// here when its place or content differs from Rental's.
import { INK, GREY, BLUE, YEL, GREEN, LINE, TINT, CREAM, textWidth } from './lib.mjs';
import { MUTED, BAR, LINK, RED, money, ease } from './rental-2279.mjs';
import partsA from './service-a.mjs';
import partsB from './service-b.mjs';
import partsC from './service-c.mjs';

export default function service2259(make, shared) {
  partsA(make, shared);
  partsB(make, shared);
  return partsC(make, shared);
}
