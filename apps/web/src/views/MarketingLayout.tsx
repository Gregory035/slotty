import { useRef, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { trackEvent } from '../analytics';
import { Brand } from '../components/Brand';

export function MarketingLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const closeMenu = () => { if (menu.current) menu.current.open = false; };
  const links = [['/online-zapis', 'Возможности'], ['/dlya-mastera', 'Для мастера'], ['/dlya-salona', 'Для салона'], ['/zapis-cherez-telegram', 'Telegram']] as const;
  const navigation = <>
    {links.map(([to, label]) => <Link key={to} to={to} onClick={closeMenu} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>)}
    <a href="/#pricing" onClick={closeMenu}>Тарифы</a>
  </>;
  return <div className="landing-page">
    <a className="skip-link" href="#marketing-content">К содержанию</a>
    <header className="landing-nav">
      <Link className="brand-home" to="/" aria-label="Slotty — главная"><Brand /></Link>
      <nav className="landing-links" aria-label="Основная навигация">{navigation}</nav>
      <details className="landing-mobile-menu" ref={menu} onKeyDown={(event) => {
        if (event.key === 'Escape' && menu.current?.open) {
          closeMenu();
          trigger.current?.focus();
        }
      }}>
        <summary className="secondary-button" ref={trigger}>Меню <ChevronDown size={14} aria-hidden="true" /></summary>
        <nav className="landing-mobile-links" aria-label="Основная навигация">{navigation}</nav>
      </details>
      <Link className="secondary-button landing-login" to="/app" onClick={() => trackEvent('landing_login')}>Войти</Link>
    </header>
    <main id="marketing-content" tabIndex={-1}>{children}</main>
    <footer className="landing-footer"><Link className="brand-home" to="/" aria-label="Slotty — главная"><Brand /></Link><span>© {new Date().getFullYear()} Slotty</span><Link to="/online-zapis">Онлайн-запись</Link><Link to="/privacy">Конфиденциальность</Link><Link to="/cookies">Cookie</Link><Link to="/terms">Условия</Link><Link to="/offer">Оферта</Link><Link to="/data-processing">Обработка данных</Link><Link to="/app" onClick={() => trackEvent('landing_login')}>Войти</Link></footer>
  </div>;
}
