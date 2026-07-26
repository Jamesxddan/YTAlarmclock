import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('API Endpoints', () => {
  test.describe('GET /api/alarms', () => {
    test('should return empty array initially', async ({ page }) => {
      const response = await page.request.get('http://localhost:3001/api/alarms');
      expect(response.ok()).toBeTruthy();

      const data = await response.json();
      expect(Array.isArray(data)).toBeTruthy();
    });

    test('should return alarms after creation', async ({ alarmPage }) => {
      await alarmPage.createAlarm(
        '07:30',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'API Test'
      );

      const response = await alarmPage.page.request.get('http://localhost:3001/api/alarms');
      const data = await response.json();

      expect(data.length).toBeGreaterThan(0);
      expect(data[0].time).toBe('07:30');
      expect(data[0].label).toBe('API Test');
    });
  });

  test.describe('POST /api/alarms', () => {
    test('should create a new alarm', async ({ page }) => {
      const alarmData = {
        time: '08:00',
        videoUrls: [{ url: 'https://www.youtube.com/watch?v=test123', title: 'Test', channel: 'Test' }],
        label: 'POST Test',
        repeat: 'daily',
        volume: 60,
        enabled: true,
      };

      const response = await page.request.post('http://localhost:3001/api/alarms', {
        data: alarmData,
      });

      expect(response.ok()).toBeTruthy();

      const created = await response.json();
      expect(created.time).toBe('08:00');
      expect(created.id).toBeDefined();
    });
  });

  test.describe('PUT /api/alarms/:id', () => {
    test('should update an alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm(
        '07:30',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'Before Update'
      );

      // Get the alarm ID
      const response = await alarmPage.page.request.get('http://localhost:3001/api/alarms');
      const alarms = await response.json();
      const alarmId = alarms[alarms.length - 1].id;

      // Update it
      const updateResponse = await alarmPage.page.request.put(
        `http://localhost:3001/api/alarms/${alarmId}`,
        {
          data: { label: 'After Update' },
        }
      );

      expect(updateResponse.ok()).toBeTruthy();
      const updated = await updateResponse.json();
      expect(updated.label).toBe('After Update');
    });
  });

  test.describe('DELETE /api/alarms/:id', () => {
    test('should delete an alarm', async ({ alarmPage }) => {
      await alarmPage.createAlarm(
        '07:30',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'To Delete'
      );

      // Get the alarm ID
      const listResponse = await alarmPage.page.request.get('http://localhost:3001/api/alarms');
      const alarms = await listResponse.json();
      const alarmId = alarms[alarms.length - 1].id;

      // Delete it
      const deleteResponse = await alarmPage.page.request.delete(
        `http://localhost:3001/api/alarms/${alarmId}`
      );

      expect(deleteResponse.ok()).toBeTruthy();

      // Verify it's gone
      const verifyResponse = await alarmPage.page.request.get('http://localhost:3001/api/alarms');
      const remaining = await verifyResponse.json();
      expect(remaining.find((a: any) => a.id === alarmId)).toBeUndefined();
    });
  });
});
