import { expect, test } from '@playwright/test';

test('demo reader opens publishers, saves stories, and supports the reading list', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/raw\.githubusercontent\.com|\/api\//.test(request.url())) requests.push(request.url());
  });
  await page.goto('/demo');
  await expect(page.getByRole('heading', { name: 'Top stories' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Preview/ })).toHaveCount(0);
  await expect(
    page.getByText('Demo. Fictional stories and browser-local saved reading.'),
  ).toBeVisible();

  const headline = page.getByRole('link', {
    name: 'A community garden makes room for a new season',
    exact: true,
  });
  await expect(headline).toHaveAttribute('href', 'https://example.com/in/sample-story-0');
  await expect(headline).toHaveAttribute('target', '_blank');
  await page
    .getByRole('button', {
      name: 'Save story: A community garden makes room for a new season',
      exact: true,
    })
    .click();

  await page.getByRole('button', { name: 'Saved reading' }).click();
  await expect(page.getByRole('heading', { name: 'Your reading list.' })).toBeVisible();
  const savedHeadline = page.getByRole('link', {
    name: 'A community garden makes room for a new season',
    exact: true,
  });
  await expect(savedHeadline).toBeVisible();
  await expect(page.getByRole('button', { name: /^Preview/ })).toHaveCount(0);
  await expect(savedHeadline).toHaveAttribute('href', 'https://example.com/in/sample-story-0');
  await page.getByRole('button', { name: 'Mark read', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mark unread', exact: true })).toBeVisible();
  await page.getByLabel('Search saved stories').fill('[');
  await expect(page.getByRole('heading', { name: 'No matching saved stories' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear saved filters' }).click();
  await expect(page.getByText('A community garden makes room for a new season')).toBeVisible();
  expect(requests).toEqual([]);
});

test('invalid import is visible and leaves the saved queue intact', async ({ page }) => {
  await page.goto('/demo?view=saved');
  await page.getByRole('button', { name: 'Manage saved stories' }).click();
  await page
    .getByLabel('Saved stories export')
    .setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"version":1,"articles":[{"read":false}]}'),
    });
  await expect(page.getByRole('status')).toContainText('Choose a valid saved-stories export.');
});

test('country and section chips preserve selection, history, and keyboard access', async ({ page }) => {
  await page.goto('/demo');
  await expect(page.getByRole('button', { name: 'Filters', exact: true })).toHaveCount(0);
  await expect(page.locator('.publication-strip, .section-navigation')).toHaveCount(0);
  const countries = page.getByRole('group', { name: 'Country' });
  const sections = page.getByRole('group', { name: 'News section' });
  const masthead = page.locator('.site-header');
  await expect(masthead.getByRole('link', { name: '24×7 home' })).toBeVisible();
  await expect(masthead.locator('.brand-symbol')).toHaveAttribute('src', '/icon.svg');
  await expect(masthead.getByText('Country', { exact: true })).toBeVisible();
  await expect(masthead.getByText('Section', { exact: true })).toBeVisible();
  await expect(countries.getByRole('button')).toHaveCount(5);
  await expect(sections.getByRole('button')).toHaveCount(8);
  const unselectedSection = sections.getByRole('button', { name: 'Business' });
  const chipStyle = await unselectedSection.evaluate((button) => {
    const style = getComputedStyle(button);
    return {
      borderRadius: style.borderRadius,
      backgroundColor: style.backgroundColor,
      transitionDuration: style.transitionDuration,
    };
  });
  expect(chipStyle.borderRadius).toBe('3px');
  expect(chipStyle.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  expect(chipStyle.transitionDuration).toContain('0.26s');
  await expect(page.locator('.edition-dateline')).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('.edition-tools')).toHaveCSS('border-bottom-width', '0px');
  await expect(page.locator('.cover-grid')).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('.more-heading')).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('.reading-footer')).toHaveCSS('border-top-width', '0px');
  expect(await countries.evaluate((element) => element.closest('.site-header') !== null)).toBe(true);
  expect(await sections.evaluate((element) => element.closest('.site-header') !== null)).toBe(true);
  if ((page.viewportSize()?.width ?? 0) <= 720) {
    for (const group of [countries, sections]) {
      expect(await group.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return element.scrollWidth <= element.clientWidth && [...element.querySelectorAll('button')].every((button) => {
          const rect = button.getBoundingClientRect();
          return rect.left >= box.left && rect.right <= box.right && rect.top >= box.top && rect.bottom <= box.bottom;
        });
      })).toBe(true);
    }
  }
  await expect(page.locator('.publisher-count')).toHaveCount(0);
  await expect(page.getByText('Independent perspectives', { exact: false })).toHaveCount(0);
  await expect(page.locator('.edition-dateline > span')).toHaveCount(0);
  await countries.getByRole('button', { name: 'United States' }).click();
  await sections.getByRole('button', { name: 'Business' }).click();
  await expect(page).toHaveURL(/country=us&category=business/);
  await page.goBack();
  await expect(sections.getByRole('button', { name: 'Top stories' })).toHaveAttribute('aria-pressed', 'true');
  await expect(countries.getByRole('button', { name: 'United States' })).toHaveAttribute('aria-pressed', 'true');
  await countries.getByRole('button', { name: 'India' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(countries.getByRole('button', { name: 'United Kingdom' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/country=gb/);
  await sections.getByRole('button', { name: 'Top stories' }).click();
  await page.getByRole('button', { name: 'Saved reading', exact: true }).click();
  await page.getByRole('button', { name: 'Back to headlines', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Top stories' })).toBeVisible();
});

test('editorial motion animates the reader and respects reduced motion', async ({ page }) => {
  await page.goto('/demo');
  await expect(page.locator('.brand-symbol')).toHaveCSS('animation-name', 'mark-unfold');
  await expect(page.locator('.story-featured .story-image-link')).toHaveCSS('animation-name', 'photo-arrive');
  await expect(page.locator('.story-grid .story').first()).toHaveCSS('animation-name', 'story-arrive');
  await expect(page.locator('.story-grid .story').nth(1)).toHaveCSS('animation-delay', '0.7s');

  await page.getByRole('button', { name: 'About this edition', exact: true }).click();
  await expect(page.locator('.reader-dialog')).toHaveCSS('animation-name', 'dialog-arrive');
  await expect(page.locator('.reader-dialog-overlay')).toHaveCSS('animation-name', 'overlay-arrive');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.reader-dialog')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.reader-dialog-overlay')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.edition-control-group button').first()).toHaveCSS('transition-duration', '0s');
});
