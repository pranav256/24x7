import { categories, categoryLabel, countries, type Category, type Country } from '@/lib/feed';

const countryLabels: Record<Country, string> = {
  in: 'India',
  us: 'US',
  gb: 'UK',
  ca: 'Canada',
  au: 'Australia',
};

export default function EditionControls({ country, category, onCountry, onCategory }: {
  country: Country;
  category: Category;
  onCountry: (value: Country) => void;
  onCategory: (value: Category) => void;
}) {
  return <div className="edition-controls">
    <div className="edition-control-block">
      <span className="edition-control-label" aria-hidden="true">Country</span>
      <div className="edition-control-group country-switch" role="group" aria-label="Country">
        {Object.entries(countries).map(([code, name]) => <button
          type="button"
          key={code}
          aria-label={name}
          title={name}
          aria-pressed={country === code}
          onClick={() => onCountry(code as Country)}
        >{countryLabels[code as Country]}</button>)}
      </div>
    </div>
    <div className="edition-control-block">
      <span className="edition-control-label" aria-hidden="true">Section</span>
      <div className="edition-control-group category-tabs" role="group" aria-label="News section">
        {categories.map((value) => <button
          type="button"
          key={value}
          aria-pressed={category === value}
          onClick={() => onCategory(value)}
        >{categoryLabel(value)}</button>)}
      </div>
    </div>
  </div>;
}
