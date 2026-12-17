import { expect, it } from 'vitest';
import { isPublicHttpUrl } from './public-url.js';

it('blocks private, loopback and local addon requests before browser networking', () => {
  for (const url of ['http://127.0.0.1:11470/local-addon/manifest.json', 'http://2130706433/',
    'http://[::1]/', 'http://[::ffff:127.0.0.1]/', 'http://192.168.1.1/', 'http://10.0.0.1/',
    'http://172.16.0.1/', 'http://169.254.169.254/', 'http://host.local/', 'http://localhost./']) {
    expect(isPublicHttpUrl(url), url).toBe(false);
  }
  expect(isPublicHttpUrl('https://addons.example.com/manifest.json')).toBe(true);
});
