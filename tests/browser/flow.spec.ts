import { test, expect } from '@playwright/test';

test('a new guest can follow the numbered steps, save once, and clear history', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.setFixedTime(new Date('2026-12-03T04:00:00Z'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Try Decido as a Guest' }).click();
  await expect(page.getByRole('list', { name: 'Your progress' })).toContainText('1Choose2Budget3Craving');
  await page.getByRole('button', { name: 'Next: Set a Budget' }).click();
  await page.getByLabel('Budget in RM', { exact: true }).fill('1');
  await page.getByRole('button', { name: 'Next: Pick a Craving' }).click();
  await page.getByRole('button', { name: 'Find a Suggestion' }).click();
  const alert = page.getByRole('alertdialog', { name: 'Check Your Choices' });
  await expect(alert).toContainText('No listed options match');
  await alert.getByRole('button', { name: 'OK' }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByLabel('Budget in RM', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Next: Pick a Craving' }).click();
  await page.getByRole('button', { name: 'Find a Suggestion' }).click();
  await expect(page.getByRole('button', { name: 'Save This Choice' })).toBeVisible();
  await page.screenshot({ path: '../../outputs/decido-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Save This Choice' }).click();
  await expect(page.getByRole('heading', { name: 'That’s Decided' })).toBeVisible();
  await page.getByRole('button', { name: 'View History' }).click();
  await expect(page.getByText('1 saved choice', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear History', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByText('1 saved choice', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear History', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Clear History' }).click();
  await expect(page.getByRole('heading', { name: 'No Choices Saved Yet' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Try Decido as a Guest' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await expect(page.getByRole('heading', { name: 'No Choices Saved Yet' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a network failure cannot create a pretend signed-in account', async ({ page }) => {
  await page.route('https://identitytoolkit.googleapis.com/**', route => route.abort('internetdisconnected'));
  await page.goto('/');
  await page.getByText('Sign In to Sync Your History', {exact:true}).click();
  await page.getByLabel('Email', {exact:true}).fill('student@example.com');
  await page.getByLabel('Password', {exact:true}).fill('some-password');
  await page.getByRole('button', {name:'Sign In',exact:true}).last().click();
  await expect(page.getByRole('alert')).toContainText('Could not connect');
  await expect(page.getByRole('button', {name:'Try Decido as a Guest'})).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
});

test('mobile layout, reduced motion, dietary settings and denied sign-in', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://identitytoolkit.googleapis.com/**', route => route.fulfill({
    status: 400, contentType: 'application/json', body: JSON.stringify({error:{code:400,message:'INVALID_LOGIN_CREDENTIALS'}}),
  }));
  await page.goto('/');
  await page.getByText('Sign In to Sync Your History', { exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill('student@example.com');
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign In', exact: true }).last().click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try Decido as a Guest' })).toBeVisible();
  await page.getByRole('button', { name: 'Try Decido as a Guest' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
  await page.getByLabel('Vegetarian', { exact: true }).check();
  await page.getByRole('navigation').getByRole('button', { name: 'Decide', exact: true }).click();
  await page.getByRole('button', { name: 'Next: Set a Budget' }).click();
  await expect(page.getByRole('heading', { name: 'What’s Your Budget?' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: '../../outputs/decido-mobile.png', fullPage: true });
});
