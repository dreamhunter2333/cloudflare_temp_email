import { test, expect } from '@playwright/test';
import { WORKER_URL, createTestAddress, deleteAddress } from '../../fixtures/test-helpers';

test('lists S3 attachments from an XML response in the Worker', async ({ request }) => {
  const { jwt } = await createTestAddress(request, 's3attachment');

  try {
    const response = await request.get(`${WORKER_URL}/api/attachment/list`, {
      headers: { Authorization: `Bearer ${jwt}`, 'x-test-s3': 'true' },
    });
    await expect(response).toBeOK();
    expect(await response.json()).toEqual({ results: [{ key: 'attachment.txt' }] });
  } finally {
    await deleteAddress(request, jwt);
  }
});
