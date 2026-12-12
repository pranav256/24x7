import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import CardHolder from './components/CardHolder';
import { shortDate } from './components/CardItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CancelIcon, SearchIcon } from '@/components/icons';
import { useFeed } from '@/hooks/useFeed';
import { categoryLabel, filterArticles, type Article } from '@/lib/feed';
import {
  MAX_SAVED,
  mergeLibrary,
  parseLibrary,
  preferences,
  readStorage,
  storageKeys,
  writeStorage,
  type SavedArticle,
} from '@/lib/library';
import { readerLocation, readerSearch, type ReaderLocation } from '@/lib/navigation';

const demo = window.location.pathname === '/demo';
const ReadingQueue = lazy(() => import('./components/ReadingQueue'));
const ArticleDialog = lazy(() => import('./components/ArticleDialog'));
const FeedDetails = lazy(() => import('./components/FeedDetails'));
const keys = {
  library: storageKeys.library + (demo ? ':demo' : ''),
  preferences: storageKeys.preferences + (demo ? ':demo' : ''),
};
export default function App() {
  const [prefs] = useState(() => preferences(readStorage(keys.preferences)));
  const [location, setLocation] = useState(() => readerLocation(window.location.search, prefs));
  const locationRef = useRef(location);
  const [theme, setTheme] = useState(prefs.theme);
  const [saved, setSaved] = useState(() => parseLibrary(readStorage(keys.library)));
  const [notice, setNotice] = useState('');
  const feed = useFeed(location.country, location.category, demo);
  const navigate = (changes: Partial<ReaderLocation>, replace = false) => {
    const next = { ...locationRef.current, ...changes };
    if (next.country !== locationRef.current.country || next.category !== locationRef.current.category) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    locationRef.current = next;
    window.history[replace ? 'replaceState' : 'pushState'](
      null,
      '',
      (demo ? '/demo' : '/') + readerSearch(next),
    );
    setLocation(next);
  };
  useEffect(() => {
    const onPop = () => {
      const next = readerLocation(window.location.search, prefs);
      locationRef.current = next;
      setLocation(next);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === keys.library) setSaved(parseLibrary(event.newValue));
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('storage', onStorage);
    };
  }, [prefs]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', theme === 'dark' ? '#101a2b' : '#f6f3ec');
    });
    if (
      !writeStorage(keys.preferences, {
        country: location.country,
        category: location.category,
        theme,
      })
    )
      setNotice('Browser storage is unavailable. Export saved stories before leaving.');
  }, [location.country, location.category, theme]);
  const updateSaved = (items: SavedArticle[]) => {
    setSaved(items);
    setNotice(
      writeStorage(keys.library, { version: 1, articles: items })
        ? ''
        : 'Browser storage is unavailable. Export saved stories before leaving.',
    );
  };
  const toggleSave = (article: Article) => {
    if (saved.some((item) => item.article.id === article.id))
      updateSaved(saved.filter((item) => item.article.id !== article.id));
    else if (saved.length >= MAX_SAVED)
      setNotice(
        'Your reading list holds ' + MAX_SAVED + ' stories. Remove a story before saving another.',
      );
    else updateSaved([{ article, savedAt: new Date().toISOString(), read: false }, ...saved]);
  };
  const markRead = (id: string, read: boolean) =>
    updateSaved(saved.map((item) => (item.article.id === id ? { ...item, read } : item)));
  const articles = useMemo(() => filterArticles(feed.feed?.articles || [], location.query, location.source, location.order),
    [feed.feed, location.query, location.source, location.order]);
  const selected = [...(feed.feed?.articles || []), ...saved.map((item) => item.article)].find(
    (article) => article.id === location.article,
  );
  const view = (value: ReaderLocation['view']) => {
    navigate({ view: value, query: '', source: '', article: '' });
    window.scrollTo({ top: 0 });
  };
  const changeCategory = (category: ReaderLocation['category']) =>
    navigate({ category, view: 'headlines', source: '', query: '', article: '' });
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to stories
      </a>
      <Navbar
        savedCount={saved.length}
        view={location.view}
        country={location.country}
        category={location.category}
        theme={theme}
        onCountry={(country) => navigate({ country, source: '', query: '', article: '' })}
        onCategory={changeCategory}
        onTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onView={view}
        onDetails={() => navigate({ details: true })}
      />
      <div className="app-layout">
        <main id="main" className="reader-main" tabIndex={-1}>
          <div className="edition-dateline">
            <time dateTime={new Date().toISOString().slice(0, 10)}>
              {new Date().toLocaleDateString('en-GB', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>
          {location.view === 'saved' && (
            <header className="reader-header">
              <h1>Your reading list.</h1>
              <p>Saved in this browser.</p>
            </header>
          )}
          {demo && (
            <p className="demo-notice" role="note">
              Demo. Fictional stories and browser-local saved reading.
            </p>
          )}
          {notice && (
            <div role="alert" className="reader-notice">
              <p>{notice}</p>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Dismiss message"
                onClick={() => setNotice('')}
              >
                <CancelIcon aria-hidden="true" />
              </Button>
            </div>
          )}
          {location.view === 'headlines' ? (
            <>
              <div className="edition-tools">
                <div className="search-controls">
                  <label className="reader-search">
                    <SearchIcon aria-hidden="true" />
                    <Input
                      type="search"
                      aria-label="Search stories"
                      placeholder="Search stories"
                      value={location.query}
                      maxLength={200}
                      onChange={(event) => navigate({ query: event.target.value }, true)}
                    />
                  </label>
                </div>
              </div>
              <div className="reader-toolbar">
                <div className="edition-context">
                  <h1>{categoryLabel(location.category)}</h1>
                  <span className="result-count" role="status">
                    {feed.loading && !feed.feed ? 'Loading edition…' : articles.length + ' stories'}
                  </span>
                </div>
              </div>
              {(location.query || location.source || location.order === 'oldest') && (
                <div className="reader-active-filters">
                  {location.query && (
                    <Button variant="ghost" onClick={() => navigate({ query: '' }, true)}>
                      Clear search <CancelIcon aria-hidden="true" />
                    </Button>
                  )}
                  {location.source && (
                    <Button variant="ghost" onClick={() => navigate({ source: '' })}>
                      Remove {location.source} <CancelIcon aria-hidden="true" />
                    </Button>
                  )}
                  {location.order === 'oldest' && (
                    <Button variant="ghost" onClick={() => navigate({ order: 'newest' })}>
                      Oldest first <CancelIcon aria-hidden="true" />
                    </Button>
                  )}
                </div>
              )}
              <CardHolder
                key={[
                  location.country,
                  location.category,
                  location.query,
                  location.source,
                  location.order,
                ].join('/')}
                articles={articles}
                loading={feed.loading}
                error={feed.error}
                cached={feed.cached}
                saved={saved}
                onSave={toggleSave}
                onRetry={feed.retry}
                onClear={() => navigate({ query: '', source: '' })}
                filtered={!!(location.query || location.source)}
              />
              <div className="edition-freshness">
                <span>
                  {feed.feed?.fetchedAt
                    ? (demo ? 'Sample edition ' : 'Edition published ') +
                      shortDate(feed.feed.fetchedAt)
                    : 'Publication time unavailable'}
                </span>
                <Button
                  variant="ghost"
                  disabled={feed.loading}
                  aria-busy={feed.loading}
                  onClick={feed.retry}
                >
                  Refresh edition{' '}
                  <span aria-hidden="true">↻</span>
                </Button>
              </div>
            </>
          ) : (
            <Suspense fallback={<p role="status">Opening saved reading…</p>}><ReadingQueue
              saved={saved}
              query={location.query}
              read={location.read}
              onQuery={(query) => navigate({ query }, true)}
              onReadFilter={(read) => navigate({ read })}
              onRead={markRead}
              onRemove={(id) => updateSaved(saved.filter((item) => item.article.id !== id))}
              onImport={(incoming) => updateSaved(mergeLibrary(saved, incoming))}
              onDiscover={() => view('headlines')}
            /></Suspense>
          )}
          <footer className="reading-footer">
            <a href="https://news-api-live.vercel.app" target="_blank" rel="noopener noreferrer">
              Powered by the open news-api ↗
            </a>
            <span>Reporting belongs to its original publishers.</span>
            <a
              href="https://github.com/pranav256/24x7"
              target="_blank"
              rel="noopener noreferrer"
            >
              Source code ↗
            </a>
          </footer>
        </main>
      </div>
      <Suspense fallback={<p className="dialog-loading" role="status">Opening reader controls…</p>}>
      {!!location.article && <ArticleDialog
        article={selected}
        requested={!!location.article}
        loading={feed.loading}
        onClose={() => navigate({ article: '' })}
        onReturnFocus={() =>
          document.getElementById('main')?.focus({ preventScroll: true })
        }
        saved={selected ? saved.find((item) => item.article.id === selected.id) : undefined}
        onSave={toggleSave}
        onRead={markRead}
      />}
      {location.details && <FeedDetails
        open={location.details}
        onClose={() => navigate({ details: false })}
        feed={feed.feed}
        country={location.country}
        category={location.category}
        onRefresh={feed.retry}
      />}
      </Suspense>
    </>
  );
}
