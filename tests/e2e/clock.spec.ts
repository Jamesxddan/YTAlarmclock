import { test, expect } from '../../fixtures/alarm.fixture';

test.describe('Clock Display', () => {
  test('should display current time in HH:MM:SS AM/PM format', async ({ alarmPage }) => {
    await alarmPage.expectClockVisible();

    const timeText = await alarmPage.clockTime.textContent();
    // Should match format like "07:30:15 AM"
    expect(timeText).toMatch(/\d{2}:\d{2}:\d{2}\s?(AM|PM)/i);
  });

  test('should display current date with weekday', async ({ alarmPage }) => {
    await alarmPage.expectClockVisible();

    const dateText = await alarmPage.clockDate.textContent();
    // Should contain a day of the week
    expect(dateText).toMatch(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
  });

  test('should update time every second', async ({ alarmPage }) => {
    await alarmPage.expectClockVisible();

    const time1 = await alarmPage.clockTime.textContent();
    // Wait 2 seconds for the clock to update
    await alarmPage.page.waitForTimeout(2000);
    const time2 = await alarmPage.clockTime.textContent();

    // Times should be different (unless we're right at the boundary)
    // At minimum, the seconds should have changed
    expect(time1).not.toBe(time2);
  });
});
