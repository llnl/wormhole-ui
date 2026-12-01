import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

type Results = Awaited<ReturnType<AxeBuilder['analyze']>>;
type Result = Results['violations'][number];
type ResultNode = Result['nodes'][number];

// WCAG 2.2 AA plus axe's best practices.
const tags = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
];

const format = (results: Result[]): string[] =>
  results.flatMap((result) =>
    result.nodes.map(
      (node) =>
        `${result.id}: ${result.help}\n  ${node.html}\n  ${node.failureSummary ?? ''}`
    )
  );

/**
 * Text in a filter tab clipped at the edge of the scrolling strip, whose
 * colors axe can't measure. Wider screens check the tabs in full.
 */
const clippedFilterTab = async (
  page: Page,
  result: Result,
  node: ResultNode
): Promise<boolean> =>
  result.id === 'color-contrast' &&
  (node.any[0]?.data as { messageKey?: unknown } | undefined)?.messageKey ===
    'elmPartiallyObscured' &&
  (await page
    .locator(node.target.join(' '))
    .evaluate((el) => el.closest('[data-testid^="filter-"]') !== null));

/** A table with no rows yet, whose headers axe can't match to cells. */
const emptyTable = async (
  page: Page,
  result: Result,
  node: ResultNode
): Promise<boolean> =>
  result.id === 'th-has-data-cells' &&
  (await page.locator(node.target.join(' ')).locator('td').count()) === 0;

/**
 * Fails the test unless the page, as it stands, passes axe in both color
 * schemes. Runs after every browser test, so the states a feature's tests end
 * in are the states it's checked in.
 */
export const checkAccessibility = async (page: Page): Promise<void> => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    // Colors mid-transition would be measured otherwise, and switching the
    // scheme starts transitions of its own. Scroll-driven and endless
    // animations never finish, so the wait is bounded.
    await page.evaluate(() =>
      Promise.race([
        Promise.allSettled(
          document
            .getAnimations()
            .filter(
              (animation) => animation.timeline instanceof DocumentTimeline
            )
            .map((animation) => animation.finished)
        ),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ])
    );
    const axe = new AxeBuilder({ page }).withTags(tags);
    // Behind an open modal the page is inert and under the backdrop. Scoping
    // also leaves out page-level rules, such as the one heading-one check.
    if ((await page.locator('dialog[open]').count()) > 0) {
      axe.include('dialog[open]');
    }
    const { violations, incomplete } = await axe.analyze();
    expect.soft(format(violations), `${colorScheme} mode`).toEqual([]);
    // Undecided results need a look too, apart from the two cases above.
    const undecided: Result[] = [];
    for (const result of incomplete) {
      const nodes: ResultNode[] = [];
      for (const node of result.nodes) {
        if (
          !(await clippedFilterTab(page, result, node)) &&
          !(await emptyTable(page, result, node))
        ) {
          nodes.push(node);
        }
      }
      undecided.push({ ...result, nodes });
    }
    expect
      .soft(format(undecided), `${colorScheme} mode, undecided`)
      .toEqual([]);
  }
};
