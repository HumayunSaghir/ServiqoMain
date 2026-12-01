import { expect, test } from '@playwright/test';

test('Sana books Arif, agrees to his offer, and reviews the finished job', async ({ browser, baseURL }) => {
  const customerContext = await browser.newContext({ baseURL });
  const workerContext = await browser.newContext({ baseURL });
  try {
    const customer = await customerContext.newPage();
    const worker = await workerContext.newPage();

    await customer.goto('/login');
    await customer.getByRole('button', { name: /Sana Khan/ }).click();
    await expect(customer).toHaveURL(/when=tomorrow/);
    await customer.getByRole('button', { name: 'Muhammad Arif', exact: true }).click();
    const workerProfile = customer.url();
    await customer.getByRole('button', { name: 'Chat', exact: true }).click();
    await expect(customer).toHaveURL(/\/messages\?b=/);

    await worker.goto('/login');
    await worker.getByRole('button', { name: /Muhammad Arif/ }).click();
    const request = worker.getByRole('region', { name: 'Request detail' });
    await expect(request.getByText('Sana Khan', { exact: true })).toBeVisible();
    await request.getByRole('button', { name: 'Counter by voice' }).click();
    await request.getByRole('button', { name: 'Increase' }).click();
    await request.getByRole('button', { name: 'Send', exact: true }).click();

    await customer.getByRole('button', { name: 'Agree', exact: true }).click();
    await customer.getByRole('button', { name: 'Confirm booking', exact: true }).click();
    await expect(customer).toHaveURL(/\/bookings\/[a-f0-9]+$/);

    await worker.reload();
    const [completed] = await Promise.all([
      worker.waitForResponse((response) => response.url().endsWith('/status') && response.request().method() === 'POST'),
      worker.getByRole('button', { name: 'Mark job complete' }).click(),
    ]);
    expect(completed.ok()).toBeTruthy();
    await customer.reload();
    await customer.getByRole('radio', { name: '5 stars' }).click();
    await customer.getByRole('button', { name: 'Submit review' }).click();
    await expect(customer.getByText('Thank you! Your review was saved.')).toBeVisible();
    await customer.reload();
    await expect(customer.getByText('Thank you! Your review was saved.')).toBeVisible();
    await customer.goto(workerProfile);
    await expect(customer.getByRole('button', { name: 'Chat', exact: true })).toBeEnabled();
  } finally {
    await Promise.all([customerContext.close(), workerContext.close()]);
  }
});
