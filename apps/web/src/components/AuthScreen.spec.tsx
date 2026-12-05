import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthScreen } from './AuthScreen';

function renderAuth(url: string) {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[url]}><AuthScreen /></MemoryRouter>);
}

describe('FREE registration copy', () => {
  const copy = 'Бесплатный тариф: до 30 записей в месяц. Карта не нужна.';

  it.each(['/app?mode=register', '/app?mode=register&plan=FREE'])('explains FREE at %s', (url) => {
    expect(renderAuth(url)).toContain(copy);
  });

  it.each([
    '/app?mode=register&plan=TEAM',
    '/app?mode=register&plan=unexpected',
    '/app?mode=register&invite=test-invitation',
    '/app?plan=FREE',
  ])('does not advertise FREE at %s', (url) => {
    expect(renderAuth(url)).not.toContain(copy);
  });
});
