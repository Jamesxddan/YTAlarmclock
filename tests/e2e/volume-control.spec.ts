import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Volume Control', () => {
  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  test.describe('Volume Slider', () => {
    test('should show volume slider with default value', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await expect(alarmPage.volumeSlider).toBeVisible();
      await expect(alarmPage.volumeValue).toHaveText('80%');
    });

    test('should update volume value when slider moves', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();

      await alarmPage.setVolume(50);
      await expect(alarmPage.volumeValue).toHaveText('50%');
    });

    test('should set volume to 0%', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();

      await alarmPage.setVolume(0);
      await expect(alarmPage.volumeValue).toHaveText('0%');
    });

    test('should set volume to 100%', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();

      await alarmPage.setVolume(100);
      await expect(alarmPage.volumeValue).toHaveText('100%');
    });
  });

  test.describe('Volume in Alarm', () => {
    test('should save alarm with custom volume', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.setVolume(50);
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Quiet');

      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Vol: 50%');
    });

    test('should show volume in alarm list', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Vol: 80%');
    });
  });

  test.describe('Volume Range', () => {
    test('should have min value of 0', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      const min = await alarmPage.volumeSlider.getAttribute('min');
      expect(min).toBe('0');
    });

    test('should have max value of 100', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      const max = await alarmPage.volumeSlider.getAttribute('max');
      expect(max).toBe('100');
    });
  });
});
