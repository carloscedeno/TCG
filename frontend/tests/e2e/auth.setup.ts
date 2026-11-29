import { test as setup, expect } from '@playwright/test';

setup('authenticate as admin', async ({ page }) => {
    await page.goto('/admin/inventory');
    await page.waitForLoadState('networkidle');

    // Acceso Restringido was removed from UI, just click the login button
    await page.getByRole('button', { name: /Ingresar al Sistema/i }).click();

    const adminEmail = process.env.PLAYWRIGHT_ADMIN_EMAIL;
    const adminPassword = process.env.PLAYWRIGHT_ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
        throw new Error('PLAYWRIGHT_ADMIN_EMAIL and PLAYWRIGHT_ADMIN_PASSWORD must be set in the environment.');
    }

    await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 5000 });
    await page.locator('input[type="email"]').fill(adminEmail);
    await page.locator('input[type="password"]').fill(adminPassword);
    await page.getByRole('button', { name: /Identificarse/i }).click();

    await expect(page.locator('h1')).toContainText(/GEEKOSYSTEM/i, { timeout: 15000 });

    await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
