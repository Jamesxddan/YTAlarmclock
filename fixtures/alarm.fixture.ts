import { test as base, Page, APIRequestContext } from '@playwright/test';
import { AlarmPage } from '../pages/alarm.page';

type AlarmFixtures = {
  alarmPage: AlarmPage;
};

export const test = base.extend<AlarmFixtures>({
  alarmPage: async ({ page, request }, use) => {
    // Clean up: delete all existing alarms before each test
    try {
      const res = await request.get('http://localhost:3001/api/alarms');
      const alarms = await res.json();
      for (const alarm of alarms) {
        await request.delete(`http://localhost:3001/api/alarms/${alarm.id}`);
      }
    } catch (e) {
      // Server might not be ready yet
    }

    const alarmPage = new AlarmPage(page);
    await alarmPage.goto();
    await use(alarmPage);
  },
});

export { expect } from '@playwright/test';
