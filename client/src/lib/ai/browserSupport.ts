import type { InferenceModeValue } from '../../../../shared/schemas';

export function supportsChromeDeviceInference(
  userAgent: string,
  brands?: ReadonlyArray<{ brand: string }>,
): boolean {
  // Unbranded/headless Chromium may expose an echo-only Prompt API. Its
  // availability() result is not proof that a real model is installed.
  if (/Android|iPhone|iPad|Mobile|HeadlessChrome|Chromium|Edg\/|OPR\/|SamsungBrowser/i.test(userAgent)) return false;
  if (Number(userAgent.match(/Chrome\/(\d+)/)?.[1]) < 139 || !/Chrome\//.test(userAgent)) return false;
  return !brands?.length || brands.some(({ brand }) => brand === 'Google Chrome');
}

export function inferenceModeForBrowser(mode: InferenceModeValue, supported: boolean): InferenceModeValue {
  if (supported || mode === 'only_in_cloud') return mode;
  if (mode === 'only_on_device') throw new Error('On-device model is not available in this browser.');
  return 'only_in_cloud';
}
