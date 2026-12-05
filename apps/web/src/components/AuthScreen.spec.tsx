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

  it('renders an optional surname and a hidden password with an accessible reveal control', () => {
    const html = renderAuth('/app?mode=register');
    expect(html).toContain('необязательно');
    expect(html).toContain('autoComplete="family-name"');
    expect(html).toContain('type="password"');
    expect(html).toContain('aria-label="Показать пароль"');
    expect(html).toContain('Не менее 8 символов');
    expect(html).toContain('aria-pressed="true"');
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
