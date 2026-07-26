import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Repeat Options', () => {
  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  test.describe('Repeat Selection', () => {
    test('should default to "No repeat"', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await expect(alarmPage.repeatSelect).toHaveValue('none');
    });

    test('should select daily repeat', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('daily');

      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Daily');
      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Daily');
    });

    test('should select weekdays repeat', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('weekdays');

      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Weekdays');
      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Weekdays');
    });

    test('should select weekends repeat', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('weekends');

      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Weekends');
      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Weekends');
    });

    test('should select custom repeat', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('custom');

      // Day buttons should appear
      await expect(alarmPage.page.locator('.days-row')).toBeVisible();
      await expect(alarmPage.page.locator('.day-btn')).toHaveCount(7);
    });
  });

  test.describe('Custom Days Selection', () => {
    test('should toggle individual days', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('custom');

      // Select Monday, Wednesday, Friday
      const dayBtns = alarmPage.page.locator('.day-btn');

      await dayBtns.nth(1).click(); // Monday
      await dayBtns.nth(3).click(); // Wednesday
      await dayBtns.nth(5).click(); // Friday

      // All should be active
      await expect(dayBtns.nth(1)).toHaveClass(/active/);
      await expect(dayBtns.nth(3)).toHaveClass(/active/);
      await expect(dayBtns.nth(5)).toHaveClass(/active/);
    });

    test('should deselect a day when clicked again', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('custom');

      const mondayBtn = alarmPage.page.locator('.day-btn').nth(1);

      await mondayBtn.click(); // Select
      await expect(mondayBtn).toHaveClass(/active/);

      await mondayBtn.click(); // Deselect
      await expect(mondayBtn).not.toHaveClass(/active/);
    });

    test('should show selected days in alarm meta', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setRepeat('custom');

      // Select Mo, We, Fr
      const dayBtns = alarmPage.page.locator('.day-btn');
      await dayBtns.nth(1).click(); // Mo
      await dayBtns.nth(3).click(); // We
      await dayBtns.nth(5).click(); // Fr

      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Custom Days');

      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Mo, We, Fr');
    });
  });

  test.describe('Once (No Repeat)', () => {
    test('should show "Once" for non-repeating alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'One Time');

      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Once');
    });
  });
});
