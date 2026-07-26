import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Alarm Triggering', () => {
  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  test.describe('Test Alarm Button', () => {
    test('should trigger alarm when Test button clicked', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test Me');

      // Click Test button
      await alarmPage.testAlarm(0);

      // Should show alarm overlay
      await alarmPage.expectAlarmOverlayVisible();
    });

    test('should show alarm time in overlay', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      await alarmPage.testAlarm(0);

      const modalTime = alarmPage.alarmModal.locator('.alarm-modal-time');
      await expect(modalTime).toHaveText('07:30');
    });

    test('should show alarm label in overlay', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Wake Up!');

      await alarmPage.testAlarm(0);

      // Label should be visible somewhere in the modal
      await expect(alarmPage.alarmModal).toContainText('Wake Up!');
    });
  });

  test.describe('Test Alarm Now Button', () => {
    test('should trigger immediate alarm from new alarm form', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      // Need a video in form first
      await alarmPage.addVideoUrl(YOUTUBE_URL);
      await alarmPage.testNowButton.click();

      await alarmPage.expectAlarmOverlayVisible();
    });
  });

  test.describe('Dismiss Alarm', () => {
    test('should dismiss alarm when Dismiss button clicked', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      await alarmPage.testAlarm(0);
      await alarmPage.expectAlarmOverlayVisible();

      await alarmPage.dismissButton.click({ force: true });
      await expect(alarmPage.alarmOverlay).toBeHidden();
    });

    test('should reset page title after dismiss', async ({ alarmPage, page }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      await alarmPage.testAlarm(0);
      await page.waitForTimeout(500);
      const titleDuring = await page.title();
      expect(titleDuring).toContain('WAKE UP');

      await alarmPage.dismissAlarm();
      await page.waitForTimeout(500);
      const titleAfter = await page.title();
      expect(titleAfter).not.toContain('WAKE UP');
    });
  });

  test.describe('YouTube Player in Alarm', () => {
    test('should show YouTube player iframe when alarm triggers', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      await alarmPage.testAlarm(0);

      const iframe = alarmPage.youtubePlayerContainer.locator('iframe');
      await expect(iframe).toBeVisible();
    });

    test('should embed YouTube URL in iframe', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Test');

      await alarmPage.testAlarm(0);

      const iframe = alarmPage.youtubePlayerContainer.locator('iframe');
      const src = await iframe.getAttribute('src');
      expect(src).toContain('youtube.com/embed/');
      expect(src).toContain('autoplay=1');
    });
  });

  test.describe('Playlist Loop Indicator', () => {
    test('should show playlist info in now-playing bar', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Loop Test');

      await alarmPage.testAlarm(0);
      await alarmPage.expectAlarmOverlayVisible();

      await expect(alarmPage.nowPlayingBar).toContainText('Looping');
    });
  });
});
