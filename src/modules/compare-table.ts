// Comparison Table ([data-compare-table]): on phones each row stands as a card
// and every cell carries its column's name. The names are typed once, in the
// table's head; this copies them into the rows' labels, which are only seen
// on phones (data-compare-label="1" is the second column, and so on).
export function initCompareTable() {
  document.querySelectorAll<HTMLElement>('[data-compare-table]').forEach((table) => {
    const heads = table.querySelectorAll('[role=columnheader]');
    table.querySelectorAll<HTMLElement>('[data-compare-label]').forEach((label) => {
      const name = heads[Number(label.dataset.compareLabel)]?.textContent?.trim();
      if (name) label.textContent = name;
    });
  });
}
