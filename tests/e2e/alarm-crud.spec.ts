import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Alarm CRUD Operations', () => {
  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  test.describe('Create Alarm', () => {
    test('should open new alarm form', async ({ alarmPage }) => {
      await alarmPage.goToNewAlarm();
      await expect(alarmPage.timeInput).toBeVisible();
      await expect(alarmPage.labelInput).toBeVisible();
      await expect(alarmPage.saveButton).toBeVisible();
    });

    test('should create a new alarm with valid data', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Morning Alarm');

      // Should redirect to alarm list
      await alarmPage.expectAlarmInList('07:30');
    });

    test('should show alarm label in list', async ({ alarmPage }) => {
      await alarmPage.createAlarm('08:00', YOUTUBE_URL, 'Work Alarm');

      const label = alarmPage.alarmItems.first().locator('.alarm-label');
      await expect(label).toContainText('Work Alarm');
    });

    test('should show alarm metadata', async ({ alarmPage }) => {
      await alarmPage.createAlarm('09:00', YOUTUBE_URL, 'Test');

      const meta = alarmPage.alarmItems.first().locator('.alarm-meta');
      await expect(meta).toContainText('Once');
      await expect(meta).toContainText('Vol: 80%');
    });
  });

  test.describe('Read Alarms', () => {
    test('should display empty state when no alarms', async ({ alarmPage, page }) => {
      // Delete any existing alarms
      const count = await alarmPage.alarmItems.count();
      for (let i = count - 1; i >= 0; i--) {
        await alarmPage.deleteAlarm(i);
      }

      await alarmPage.expectEmptyState();
    });

    test('should display multiple alarms sorted by time', async ({ alarmPage }) => {
      // Create alarms in reverse order
      await alarmPage.createAlarm('09:00', YOUTUBE_URL, 'Late');
      await alarmPage.createAlarm('07:00', YOUTUBE_URL, 'Early');
      await alarmPage.createAlarm('08:00', YOUTUBE_URL, 'Middle');

      await alarmPage.expectAlarmCount(3);

      // Should be sorted: 07:00, 08:00, 09:00
      const firstTime = await alarmPage.alarmItems.first().locator('.alarm-time').textContent();
      expect(firstTime).toBe('07:00');
    });
  });

  test.describe('Update Alarm', () => {
    test('should edit alarm and save changes', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'Original');

      // Edit the alarm
      await alarmPage.editAlarm(0);
      await alarmPage.setAlarmTime('08:30');
      await alarmPage.setAlarmLabel('Updated');
      await alarmPage.saveAlarm();

      // Verify update
      await alarmPage.expectAlarmInList('08:30');
    });
  });

  test.describe('Delete Alarm', () => {
    test('should delete an alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL, 'To Delete');
      await alarmPage.expectAlarmCount(1);

      await alarmPage.deleteAlarm(0);
      await alarmPage.expectEmptyState();
    });
  });

  test.describe('Toggle Alarm', () => {
    test('should disable an alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL);

      // Toggle off
      await alarmPage.toggleAlarm(0);

      // Should have disabled class
      const alarmItem = alarmPage.alarmItems.first();
      await expect(alarmItem).toHaveClass(/disabled/);
    });

    test('should enable a disabled alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm('07:30', YOUTUBE_URL);

      // Toggle off then on
      await alarmPage.toggleAlarm(0);
      await alarmPage.toggleAlarm(0);

      const alarmItem = alarmPage.alarmItems.first();
      await expect(alarmItem).not.toHaveClass(/disabled/);
    });
  });
});
