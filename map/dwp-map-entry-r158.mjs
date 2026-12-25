import {mountDwpMap} from './dwp-renderer-compact-r1/dwp-map-embed-compact-r158.mjs';

const chapter = '/democracy-without-politicians/chapter-01.html';
const from = new URLSearchParams(location.search).get('from');
let fromChapter = from === 'book';
if (from === null && document.referrer) {
  const referrer = new URL(document.referrer);
  fromChapter = referrer.origin === location.origin && referrer.pathname === chapter;
}
const root = document.querySelector('[data-dwp-map]');
const pageTitle = document.title;
mountDwpMap(root, {
  title: 'Citizens’ Assemblies Around the World',
  manifestURL: '/map/dwp-feed/manifest.json',
  home: fromChapter ? chapter + '#assembly-map' : '/',
  homeLabel: fromChapter ? '← Chapter 1' : '← DWP home',
  showPhotos: true,
  whenAll: true,
  defaultWhen: 'past',
  collapsedCards: true,
  countPills: true,
  filterChips: true,
  infoTabs: { suggest: 'Suggest' },
  menuLabels: { power: 'Impact', comparison: 'Other' },
  placeOutlinesURL: '/map/assets/place-outlines.json?v=2',
  countryOutlinesURL: '/map/assets/country-outlines.json?v=1',
  shareBaseURL: '/map/',
  revalidateStories: true,
  onBreadcrumb: (event, key, info) => window.dwpMapBreadcrumb?.(event, key, info),
}, {standalone: true}).then(() => {
  document.title = pageTitle;
}).catch(error => console.error('Could not start the sortition map:', error));
