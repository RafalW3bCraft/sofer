import { describe, expect, it } from 'vitest';
import { supportsChromeDeviceInference, inferenceModeForBrowser } from '../../client/src/lib/ai/browserSupport';
const chrome = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/150.0.0.0 Safari/537.36';
describe('supported Google Chrome device inference',()=>{
 it('never sends a device-only request to cloud on unsupported browsers',()=>expect(()=>inferenceModeForBrowser('only_on_device',false)).toThrow(/not available/));
 it('uses cloud for hybrid modes on unsupported browsers and preserves supported modes',()=>{for(const mode of ['prefer_on_device','prefer_in_cloud','only_in_cloud'] as const){expect(inferenceModeForBrowser(mode,false)).toBe('only_in_cloud');expect(inferenceModeForBrowser(mode,true)).toBe(mode)}});
 it('allows supported branded desktop Chrome',()=>expect(supportsChromeDeviceInference(chrome,[{brand:'Google Chrome'}])).toBe(true));
 it('rejects headless Chromium echo implementations',()=>expect(supportsChromeDeviceInference(chrome.replace('Chrome/','HeadlessChrome/'))).toBe(false));
 it('rejects unbranded Chromium when brand hints are available',()=>expect(supportsChromeDeviceInference(chrome,[{brand:'Chromium'},{brand:'Not A Brand'}])).toBe(false));
 it('rejects mobile, old Chrome and other Chromium browsers',()=>{for(const ua of [chrome+' Mobile',chrome+' Edg/150',chrome.replace('150.0','138.0')])expect(supportsChromeDeviceInference(ua)).toBe(false)});
 it('supports older Chrome clients without brand hints',()=>expect(supportsChromeDeviceInference(chrome)).toBe(true));
});
