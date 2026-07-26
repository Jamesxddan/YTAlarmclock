import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class AlarmPage extends BasePage {
  // Clock display
  readonly clockTime: Locator;
  readonly clockDate: Locator;

  // Tabs
  readonly alarmsTab: Locator;
  readonly newAlarmTab: Locator;

  // Theme toggle
  readonly themeToggle: Locator;

  // Alarm form
  readonly timeInput: Locator;
  readonly labelInput: Locator;
  readonly repeatSelect: Locator;
  readonly volumeSlider: Locator;
  readonly volumeValue: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly testNowButton: Locator;

  // URL input
  readonly urlInput: Locator;
  readonly addUrlButton: Locator;

  // Video playlist
  readonly videoList: Locator;
  readonly videoCards: Locator;

  // Alarm list
  readonly alarmItems: Locator;
  readonly emptyState: Locator;

  // Alarm overlay (ringing)
  readonly alarmOverlay: Locator;
  readonly alarmModal: Locator;
  readonly dismissButton: Locator;
  readonly youtubePlayerContainer: Locator;
  readonly nowPlayingBar: Locator;

  // Custom days
  readonly daysRow: Locator;
  readonly dayBtns: Locator;

  // Templates
  readonly templateSelect: Locator;
  readonly loadTemplateButton: Locator;
  readonly saveTemplateButton: Locator;

  constructor(page: Page) {
    super(page);

    // Clock
    this.clockTime = page.locator('.clock-time');
    this.clockDate = page.locator('.clock-date');

    // Tabs
    this.alarmsTab = page.getByRole('button', { name: /Alarms/i });
    this.newAlarmTab = page.getByRole('button', { name: /New Alarm/i });

    // Theme
    this.themeToggle = page.locator('.theme-toggle');

    // Form
    this.timeInput = page.locator('input[type="time"]');
    this.labelInput = page.getByPlaceholder('Wake up!');
    this.repeatSelect = page.locator('label:has-text("Repeat") + select');
    this.volumeSlider = page.locator('input[type="range"]');
    this.volumeValue = page.locator('.volume-value');
    this.saveButton = page.getByRole('button', { name: /Set Alarm|Update Alarm/i });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.testNowButton = page.getByRole('button', { name: /Test Alarm Now/i });

    // URL input
    this.urlInput = page.getByPlaceholder('Paste YouTube link and click Add');
    this.addUrlButton = page.getByRole('button', { name: 'Add' });

    // Video playlist
    this.videoList = page.locator('.video-list');
    this.videoCards = page.locator('.video-card');

    // Alarm list
    this.alarmItems = page.locator('.alarm-item');
    this.emptyState = page.locator('.empty-state');

    // Alarm overlay
    this.alarmOverlay = page.locator('.alarm-overlay');
    this.alarmModal = page.locator('.alarm-modal');
    this.dismissButton = page.getByRole('button', { name: /Dismiss/i });
    this.youtubePlayerContainer = page.locator('#alarm-player-container');
    this.nowPlayingBar = page.locator('.now-playing-bar');

    // Days
    this.daysRow = page.locator('.days-row');
    this.dayBtns = page.locator('.day-btn');

    // Templates
    this.templateSelect = page.locator('label:has-text("Video Templates") + div select');
    this.loadTemplateButton = page.getByRole('button', { name: 'Load' });
    this.saveTemplateButton = page.getByRole('button', { name: /Save$/ });
  }

  async goto(): Promise<void> {
    await this.navigate('/');
    await this.waitForPageLoad();
  }

  // ---- Navigation ----
  async goToNewAlarm(): Promise<void> {
    await this.newAlarmTab.click();
    await expect(this.timeInput).toBeVisible();
  }

  async goToAlarmsList(): Promise<void> {
    await this.alarmsTab.click();
  }

  // ---- Form ----
  async setAlarmTime(time: string): Promise<void> {
    await this.timeInput.fill(time);
  }

  async setAlarmLabel(label: string): Promise<void> {
    await this.labelInput.fill(label);
  }

  async setRepeat(option: string): Promise<void> {
    await this.repeatSelect.selectOption(option);
  }

  async setVolume(value: number): Promise<void> {
    await this.volumeSlider.fill(String(value));
  }

  // ---- Video Playlist ----
  async addVideoUrl(url: string): Promise<void> {
    await this.urlInput.fill(url);
    await this.addUrlButton.click();
    // Wait for the video card to appear
    await this.page.waitForTimeout(1500);
  }

  async removeVideoAt(index: number): Promise<void> {
    const removeBtn = this.videoCards.nth(index).locator('.remove-btn');
    await removeBtn.click();
  }

  async saveAlarm(): Promise<void> {
    await this.saveButton.click();
    // Wait for redirect to alarm list
    await this.page.waitForTimeout(500);
  }

  // ---- Composite ----
  async createAlarm(time: string, videoUrl: string, label?: string): Promise<void> {
    await this.goToNewAlarm();
    await expect(this.timeInput).toBeVisible();
    await this.setAlarmTime(time);
    if (label) await this.setAlarmLabel(label);
    await this.addVideoUrl(videoUrl);
    await expect(this.videoCards).toHaveCount(1);
    await this.saveAlarm();
  }

  async testAlarmNow(): Promise<void> {
    await this.goToNewAlarm();
    await this.testNowButton.click();
  }

  // ---- Alarm List ----
  async toggleAlarm(index: number): Promise<void> {
    const toggleLabel = this.alarmItems.nth(index).locator('.toggle');
    await toggleLabel.click();
  }

  async editAlarm(index: number): Promise<void> {
    const editBtn = this.alarmItems.nth(index).getByRole('button', { name: /✏️/ });
    await editBtn.click();
  }

  async deleteAlarm(index: number): Promise<void> {
    const deleteBtn = this.alarmItems.nth(index).getByRole('button', { name: /🗑️/ });
    await deleteBtn.click();
    await this.page.waitForTimeout(500);
  }

  async testAlarm(index: number): Promise<void> {
    const testBtn = this.alarmItems.nth(index).getByRole('button', { name: /Test/ });
    await testBtn.click();
  }

  // ---- Theme ----
  async toggleTheme(): Promise<void> {
    await this.themeToggle.click();
  }

  // ---- Alarm Overlay ----
  async dismissAlarm(): Promise<void> {
    await this.dismissButton.click({ force: true });
    await expect(this.alarmOverlay).toBeHidden();
  }

  // ---- Assertions ----
  async expectClockVisible(): Promise<void> {
    await expect(this.clockTime).toBeVisible();
    await expect(this.clockDate).toBeVisible();
  }

  async expectAlarmInList(time: string): Promise<void> {
    await this.goToAlarmsList();
    await expect(this.alarmItems.first().locator('.alarm-time')).toHaveText(time);
  }

  async expectAlarmCount(count: number): Promise<void> {
    await expect(this.alarmItems).toHaveCount(count);
  }

  async expectEmptyState(): Promise<void> {
    await expect(this.emptyState).toBeVisible();
  }

  async expectAlarmOverlayVisible(): Promise<void> {
    await expect(this.alarmOverlay).toBeVisible();
    await expect(this.alarmModal).toBeVisible();
  }

  async expectTheme(theme: 'dark' | 'light'): Promise<void> {
    if (theme === 'light') {
      await expect(this.page.locator('html')).toHaveClass(/light/);
    } else {
      await expect(this.page.locator('html')).not.toHaveClass(/light/);
    }
  }
}
