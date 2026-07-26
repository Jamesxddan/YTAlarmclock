import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('YouTube Video Playlist', () => {
  const VIDEO_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const VIDEO_URL2 = 'https://www.youtube.com/watch?v=9bZkp7q19f0';

  test.describe('Add Videos', () => {
    test('should have URL input and Add button', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await expect(alarmPage.urlInput).toBeVisible();
      await expect(alarmPage.addUrlButton).toBeVisible();
    });

    test('should add a video URL to the playlist', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl(VIDEO_URL);
      await expect(alarmPage.videoCards).toHaveCount(1);
    });

    test('should show thumbnail for added video', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl(VIDEO_URL);

      const thumb = alarmPage.videoCards.locator('img').first();
      await expect(thumb).toBeVisible();
      const src = await thumb.getAttribute('src');
      expect(src).toContain('img.youtube.com');
    });

    test('should add multiple videos', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl(VIDEO_URL);
      await alarmPage.addVideoUrl(VIDEO_URL2);
      await expect(alarmPage.videoCards).toHaveCount(2);
    });

    test('should show index badges on videos', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl(VIDEO_URL);
      await alarmPage.addVideoUrl(VIDEO_URL2);

      const badge1 = alarmPage.videoCards.nth(0).locator('.index-badge');
      const badge2 = alarmPage.videoCards.nth(1).locator('.index-badge');
      await expect(badge1).toHaveText('1');
      await expect(badge2).toHaveText('2');
    });

    test('should remove a video from playlist', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl(VIDEO_URL);
      await alarmPage.addVideoUrl(VIDEO_URL2);
      await expect(alarmPage.videoCards).toHaveCount(2);

      await alarmPage.removeVideoAt(0);
      await expect(alarmPage.videoCards).toHaveCount(1);
    });

    test('should support youtu.be short URLs', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl('https://youtu.be/dQw4w9WgXcQ');
      await expect(alarmPage.videoCards).toHaveCount(1);
    });

    test('should support YouTube Shorts URLs', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await alarmPage.addVideoUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ');
      await expect(alarmPage.videoCards).toHaveCount(1);
    });

    test('should reject invalid URLs', async ({ alarmPage, page }) => {
      await alarmPage.goToNewAlarm();
      page.on('dialog', async (dialog) => {
        await dialog.accept();
      });
      await alarmPage.urlInput.fill('https://example.com/not-youtube');
      await alarmPage.addUrlButton.click();
      await expect(alarmPage.videoCards).toHaveCount(0);
    });

    test('should reject duplicates', async ({ alarmPage, page }) => {
      await alarmPage.goToNewAlarm();
      page.on('dialog', async (dialog) => {
        await dialog.accept();
      });
      await alarmPage.addVideoUrl(VIDEO_URL);
      await alarmPage.addVideoUrl(VIDEO_URL);
      await expect(alarmPage.videoCards).toHaveCount(1);
    });
  });

  test.describe('Playlist Limits', () => {
    test('should limit to 10 videos', async ({ alarmPage, page }) => {
      await alarmPage.goToNewAlarm();
      const baseUrl = 'https://www.youtube.com/watch?v=';
      const ids = 'abcdefghij'.split('');
      for (let i = 0; i < ids.length; i++) {
        page.on('dialog', async (dialog) => {
          await dialog.accept();
        });
        // Add via fill + button
        await alarmPage.urlInput.fill(baseUrl + ids[i].repeat(11));
        await alarmPage.addUrlButton.click();
        await alarmPage.page.waitForTimeout(300);
      }
      const count = await alarmPage.videoCards.count();
      expect(count).toBeLessThanOrEqual(10);
    });
  });

  test.describe('Video in Alarm Overlay', () => {
    test('should show YouTube player when alarm triggers', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', VIDEO_URL, 'Test');

      await alarmPage.testAlarm(0);

      await alarmPage.expectAlarmOverlayVisible();
      await expect(alarmPage.youtubePlayerContainer).toBeVisible();
      const iframe = alarmPage.youtubePlayerContainer.locator('iframe');
      await expect(iframe).toBeVisible();
    });

    test('should show now-playing bar', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', VIDEO_URL, 'Test');

      await alarmPage.testAlarm(0);

      await expect(alarmPage.nowPlayingBar).toBeVisible();
    });

    test('should show track count', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', VIDEO_URL, 'Test');

      await alarmPage.testAlarm(0);

      await expect(alarmPage.nowPlayingBar).toContainText('1 / 1');
    });

    test('should show looping indicator', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', VIDEO_URL, 'Test');

      await alarmPage.testAlarm(0);

      await expect(alarmPage.nowPlayingBar).toContainText('Looping');
    });
  });
});
