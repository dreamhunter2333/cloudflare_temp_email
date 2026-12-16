import { expect, test } from '@playwright/test';
import { WORKER_URL } from '../../fixtures/test-helpers';

const invalidAddressMessages = {
  zh: '无效的域名',
  en: 'Invalid domain',
  es: 'Dominio no válido',
  'pt-BR': 'Domínio inválido',
  ja: 'ドメインが無効です',
  de: 'Ungültige Domain',
  ar: 'النطاق غير صالح',
  'zh-Hant': '無效的網域',
  fr: 'Domaine non valide',
  ru: 'Недопустимый домен',
  it: 'Dominio non valido',
  vi: 'Tên miền không hợp lệ',
};

test('localizes Worker errors in all interface languages', async ({ request }) => {
  for (const [locale, message] of Object.entries(invalidAddressMessages)) {
    const response = await request.post(`${WORKER_URL}/api/new_address`, {
      headers: { 'x-lang': locale },
      data: { name: 'localecheck', domain: 'not-configured.example.invalid' },
    });
    expect(response.status(), locale).toBe(400);
    expect(await response.text(), locale).toContain(message);
  }
});

test('accepts locale codes case-insensitively and falls back to English', async ({ request }) => {
  for (const [locale, message] of [['PT-br', invalidAddressMessages['pt-BR']], ['und', invalidAddressMessages.en]]) {
    const response = await request.post(`${WORKER_URL}/api/new_address`, {
      headers: { 'x-lang': locale },
      data: { name: 'localecheck', domain: 'not-configured.example.invalid' },
    });
    expect(response.status(), locale).toBe(400);
    expect(await response.text(), locale).toContain(message);
  }
});
