import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Theme Toggle', () => {
  test('should start in dark mode by default', async ({ alarmPage }) => {
    await alarmPage.expectTheme('dark');
  });

  test('should toggle to light mode', async ({ alarmPage, page }) => {
    await alarmPage.toggleTheme();
    // Light mode shows moon icon
    const icon = await alarmPage.themeToggle.textContent();
    expect(icon).toContain('🌙');
    // localStorage should be updated
    const theme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(theme).toBe('light');
  });

  test('should toggle back to dark mode', async ({ alarmPage }) => {
    await alarmPage.toggleTheme(); // dark -> light
    await alarmPage.toggleTheme(); // light -> dark
    await alarmPage.expectTheme('dark');
  });

  test('should show sun icon in dark mode', async ({ alarmPage }) => {
    const icon = await alarmPage.themeToggle.textContent();
    expect(icon).toContain('☀️');
  });

  test('should show moon icon in light mode', async ({ alarmPage }) => {
    await alarmPage.toggleTheme();
    const icon = await alarmPage.themeToggle.textContent();
    expect(icon).toContain('🌙');
  });

  test('should persist theme in localStorage', async ({ alarmPage, page }) => {
    await alarmPage.toggleTheme();
    const theme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(theme).toBe('light');
  });
});
