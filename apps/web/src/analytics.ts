import { isPublicPath } from './seo';

type AnalyticsEventParams = Record<string, string | number | boolean>;
type YandexCommand = [counterId: number, action: string, ...args: unknown[]];
type YandexTag = ((...args: YandexCommand) => void) & { a?: YandexCommand[]; l?: number };

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
    ym?: YandexTag;
  }
}

const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim();
const ymId = Number.parseInt((import.meta.env.VITE_YM_COUNTER_ID ?? '').trim(), 10);
const consentKey = 'slotty-analytics-consent';
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
let initialized = false;
let lastPageView: string | null = null;

export const hasAnalyticsConfiguration = Boolean(/^G-[A-Z0-9]+$/i.test(gaId) || Number.isInteger(ymId));

export function analyticsConsent(): 'granted' | 'denied' | null {
  const value = localStorage.getItem(consentKey);
  return value === 'granted' || value === 'denied' ? value : null;
}

export function setAnalyticsConsent(value: 'granted' | 'denied') {
  localStorage.setItem(consentKey, value);
  window.dispatchEvent(new Event('slotty:analytics-consent'));
}

function appendScript(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
}

export function initializeAnalytics() {
  if (initialized || analyticsConsent() !== 'granted' || navigator.doNotTrack === '1') return;
  initialized = true;

  if (/^G-[A-Z0-9]+$/i.test(gaId)) {
    appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = (...args) => { window.dataLayer?.push(args); };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true, send_page_view: false });
  }

  if (Number.isInteger(ymId)) {
    if (!window.ym) {
      const queue: YandexTag = (...args) => { (queue.a ??= []).push(args); };
      queue.l = Date.now();
      window.ym = queue;
    }
    appendScript('https://mc.yandex.ru/metrika/tag.js');
    // SPA сама отправляет просмотры через trackPageView. Без defer Метрика
    // дополнительно засчитает автоматический первый просмотр при инициализации.
    window.ym(ymId, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false, defer: true });
  }
}

export function trackPageView(pathname: string) {
  const [unhashed = ''] = pathname.split('#', 1);
  const queryStart = unhashed.indexOf('?');
  const pagePath = (queryStart < 0 ? unhashed : unhashed.slice(0, queryStart)) || '/';
  if (!isPublicPath(pagePath)) return;
  if (analyticsConsent() !== 'granted' || navigator.doNotTrack === '1') return;
  initializeAnalytics();
  if (pagePath === lastPageView) return;
  const referer = lastPageView ?? externalReferrerOrigin();
  lastPageView = pagePath;

  const incoming = new URLSearchParams(queryStart < 0 ? '' : unhashed.slice(queryStart + 1));
  const campaign = new URLSearchParams();
  for (const key of campaignKeys) {
    const value = incoming.get(key);
    // Keep conventional campaign labels, not arbitrary URL data or form values.
    if (value && /^[\p{L}\p{N}_. -]{1,80}$/u.test(value)) campaign.set(key, value);
  }
  const query = campaign.toString();
  const measuredPath = query ? `${pagePath}?${query}` : pagePath;
  if (/^G-[A-Z0-9]+$/i.test(gaId)) {
    window.gtag?.('event', 'page_view', {
      page_path: pagePath,
      page_location: new URL(measuredPath, window.location.origin).href,
      page_referrer: referer ? new URL(referer, window.location.origin).href : '',
    });
  }
  if (Number.isInteger(ymId)) {
    if (referer) window.ym?.(ymId, 'hit', measuredPath, { referer });
    else window.ym?.(ymId, 'hit', measuredPath);
  }
}

function externalReferrerOrigin(): string | null {
  if (!document.referrer) return null;
  try {
    const url = new URL(document.referrer);
    return /^https?:$/.test(url.protocol) && url.origin !== window.location.origin ? url.origin : null;
  } catch {
    return null;
  }
}

export function trackEvent(name: string, params: AnalyticsEventParams = {}) {
  if (!hasAnalyticsConfiguration || analyticsConsent() !== 'granted' || navigator.doNotTrack === '1') return false;
  initializeAnalytics();
  if (/^G-[A-Z0-9]+$/i.test(gaId)) window.gtag?.('event', name, params);
  if (Number.isInteger(ymId)) window.ym?.(ymId, 'reachGoal', name, params);
  return true;
}
