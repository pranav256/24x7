import { BookmarkIcon, HalfMoonIcon, InfoCircleIcon, SunLightIcon } from '@/components/icons';
import type { Category, Country } from '@/lib/feed';
import { Button } from '@/components/ui/button';
import EditionControls from './EditionControls';

type Props = {
  view: 'headlines' | 'saved';
  country: Country;
  category: Category;
  savedCount: number;
  theme: 'light' | 'dark';
  onCountry: (country: Country) => void;
  onCategory: (category: Category) => void;
  onTheme: () => void;
  onView: (view: 'headlines' | 'saved') => void;
  onDetails: () => void;
};
export default function Navbar({
  view,
  country,
  category,
  savedCount,
  theme,
  onCountry,
  onCategory,
  onTheme,
  onView,
  onDetails,
}: Props) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          href={window.location.pathname === '/demo' ? '/demo' : '/'}
          className="brand-lockup"
          aria-label="24×7 home"
        >
          <img className="brand-symbol" src="/icon.svg" alt="" aria-hidden="true" />
          <span className="wordmark">24<span>×</span>7</span>
        </a>
        <nav className="header-actions" aria-label="Reader navigation">
          <Button
            size="icon"
            variant="ghost"
            aria-label={view === 'saved' ? 'Back to headlines' : 'Saved reading'}
            title={view === 'saved' ? 'Back to headlines' : 'Saved reading'}
            aria-current={view === 'saved' ? 'page' : undefined}
            onClick={() => onView(view === 'saved' ? 'headlines' : 'saved')}
          >
            <BookmarkIcon aria-hidden="true" />
            {savedCount > 0 && <span className="saved-count" aria-hidden="true">{savedCount}</span>}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="About this edition"
            title="About this edition"
            onClick={onDetails}
          >
            <InfoCircleIcon aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            onClick={onTheme}
          >
            {theme === 'light' ? (
              <HalfMoonIcon aria-hidden="true" />
            ) : (
              <SunLightIcon aria-hidden="true" />
            )}
          </Button>
        </nav>
        {view === 'headlines' && <div className="masthead-controls">
          <EditionControls
            country={country}
            category={category}
            onCountry={onCountry}
            onCategory={onCategory}
          />
        </div>}
      </div>
    </header>
  );
}
