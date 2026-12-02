export interface SeoPageDefinition {
  path: '/' | '/online-zapis' | '/zapis-cherez-telegram' | '/dlya-mastera' | '/dlya-salona' | '/privacy' | '/terms' | '/personal-data' | '/offer' | '/cookies' | '/data-processing';
  title: string;
  description: string;
  ogImage: string;
}

export const seoPages: readonly SeoPageDefinition[] = [
  { path: '/', title: 'Slotty — онлайн-запись клиентов через Telegram', description: 'Slotty: клиенты выбирают услугу, специалиста и время в Telegram Mini App. Бизнес управляет записями и расписанием в одной панели.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/online-zapis', title: 'Сервис онлайн-записи клиентов для бизнеса | Slotty', description: 'Как организовать онлайн-запись в Slotty: услуги, графики сотрудников и свободные слоты без пересечений. Переносы, отмены и записи из Telegram в общем расписании.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/zapis-cherez-telegram', title: 'Запись клиентов через Telegram — Slotty', description: 'Клиент открывает Mini App из Telegram-бота, выбирает услугу, специалиста и время. Запись сразу появляется в расписании Slotty.', ogImage: '/og/slotty-telegram-booking.png' },
  { path: '/dlya-mastera', title: 'Онлайн-запись для частного мастера — Slotty', description: 'Онлайн-запись для частного мастера: добавьте услуги и график, поделитесь ссылкой на запись через Telegram. Для одного специалиста есть бесплатный тариф.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/dlya-salona', title: 'Онлайн-запись для салона красоты и студии — Slotty', description: 'Онлайн-запись в салон через Telegram. В одном календаре видны записи по телефону и онлайн, графики мастеров, переносы, отмены и лист ожидания.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/privacy', title: 'Политика конфиденциальности — Slotty', description: 'Какие данные обрабатывает Slotty, для чего они используются, как защищаются и как пользователь может управлять ими.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/terms', title: 'Условия использования — Slotty', description: 'Правила работы с сервисом онлайн-записи Slotty, обязанности пользователя, оплата и допустимое использование.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/personal-data', title: 'Согласие на обработку данных — Slotty', description: 'Условия обработки данных при регистрации, работе с расписанием и записи через Telegram Mini App.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/offer', title: 'Публичная оферта на подписку — Slotty', description: 'Условия оплаты, активации, автопродления, отмены и возврата подписки Slotty.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/cookies', title: 'Политика cookie — Slotty', description: 'Какие cookie использует Slotty, зачем нужна аналитика и как управлять согласием.', ogImage: '/og/slotty-online-booking.png' },
  { path: '/data-processing', title: 'Поручение на обработку данных — Slotty', description: 'Роли компании и Slotty, меры защиты и правила обработки данных клиентов.', ogImage: '/og/slotty-online-booking.png' },
] as const;

export function normalizePath(pathname: string): string {
  if (pathname === '/') return '/';
  return pathname.replace(/\/+$/, '');
}

export function seoPage(pathname: string): SeoPageDefinition | undefined {
  return seoPages.find((page) => page.path === normalizePath(pathname));
}

export function isPublicPath(pathname: string): boolean {
  return Boolean(seoPage(pathname));
}

export function structuredDataForPath(pathname: string, origin: string): object[] {
  const normalizedPath = normalizePath(pathname);
  if (normalizedPath === '/') {
    return [
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: 'Slotty', inLanguage: 'ru-RU', description: seoPages[0]!.description },
      { '@context': 'https://schema.org', '@type': 'SoftwareApplication', '@id': `${origin}/#software`, name: 'Slotty', url: `${origin}/`, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'ru-RU', description: seoPages[0]!.description },
    ];
  }
  const current = seoPage(normalizedPath);
  const breadcrumbNames: Record<string, string> = {
    '/online-zapis': 'Онлайн-запись',
    '/zapis-cherez-telegram': 'Запись через Telegram',
    '/dlya-mastera': 'Для частного мастера',
    '/dlya-salona': 'Для салона и студии',
    '/privacy': 'Политика конфиденциальности',
    '/terms': 'Условия использования',
    '/personal-data': 'Согласие на обработку данных',
    '/offer': 'Публичная оферта',
    '/cookies': 'Политика cookie',
    '/data-processing': 'Обработка данных',
  };
  return current ? [{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: breadcrumbNames[normalizedPath] ?? 'Документ', item: `${origin}${normalizedPath}` },
    ],
  }] : [];
}

function setMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.append(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element?.setAttribute(key, value));
}

function setCanonical(url: string | null) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.append(element);
  }
  element.href = url;
}

function syncStructuredData(pathname: string, origin: string | null) {
  document.head.querySelectorAll('script[type="application/ld+json"][data-slotty-seo]').forEach((element) => element.remove());
  if (!origin) return;
  const schemas = structuredDataForPath(pathname, origin);
  if (!schemas.length) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.dataset.slottySeo = 'true';
  script.textContent = JSON.stringify(schemas);
  document.head.append(script);
}

export function syncSeo(pathname: string) {
  const page = seoPage(pathname);
  const indexingEnabled = import.meta.env.VITE_SEO_INDEXING_ENABLED === 'true';
  const configuredOrigin = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, '');
  const canonical = page && indexingEnabled && configuredOrigin ? `${configuredOrigin}${page.path}` : null;
  const isPrivate = pathname.startsWith('/app') || pathname.startsWith('/companies/') || pathname.startsWith('/miniapp/') || pathname.startsWith('/company/');
  const title = page?.title ?? (isPrivate ? 'Slotty — рабочее пространство' : 'Страница не найдена — Slotty');
  const description = page?.description ?? (isPrivate ? 'Рабочее пространство Slotty.' : 'Запрошенная страница не найдена.');

  document.title = title;
  document.documentElement.lang = 'ru';
  setMeta('meta[name="description"]', { name: 'description', content: description });
  setMeta('meta[name="robots"]', { name: 'robots', content: page && indexingEnabled ? 'index,follow,max-image-preview:large' : 'noindex,nofollow' });
  setCanonical(canonical);
  syncStructuredData(pathname, canonical ? configuredOrigin : null);

  if (page && canonical) {
    const image = `${configuredOrigin}${page.ogImage}`;
    setMeta('meta[property="og:title"]', { property: 'og:title', content: page.title });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: page.description });
    setMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    setMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'ru_RU' });
    setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    setMeta('meta[property="og:image"]', { property: 'og:image', content: image });
    setMeta('meta[property="og:image:alt"]', { property: 'og:image:alt', content: 'Slotty — онлайн-запись через Telegram' });
    setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: page.title });
    setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: page.description });
    setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });
  } else {
    document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach((element) => element.remove());
  }

  document.head.querySelector('meta[name="keywords"]')?.remove();
}
