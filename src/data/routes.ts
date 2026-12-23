import type { TripType } from '../types';
import { unsplash } from './images';

export interface PopularRoute {
  id: string;
  title: { en: string; si: string };
  blurb: { en: string; si: string };
  from: string;
  to: string;
  tripType: TripType;
  days: number;
  km: number;
  hours: string;
  image: string;
}

/** Distances and times are typical road figures; the booking page measures the real route. */
export const popularRoutes: PopularRoute[] = [
  {
    id: 'cmb-colombo',
    title: { en: 'CMB Airport → Colombo', si: 'ගුවන්තොටුපළ → කොළඹ' },
    blurb: { en: 'Straight to your hotel by the airport expressway.', si: 'ගුවන්තොටුපළ අධිවේගී මාර්ගයෙන් කෙළින්ම ඔබේ හෝටලයට.' },
    from: 'cmb-airport', to: 'colombo', tripType: 'one_way', days: 1, km: 34, hours: '0:45',
    image: unsplash('1740812517101-fee71e001ebc', 800, 600),
  },
  {
    id: 'cmb-kandy',
    title: { en: 'CMB Airport → Kandy', si: 'ගුවන්තොටුපළ → මහනුවර' },
    blurb: { en: 'Land, meet your driver and reach the hill capital the same day.', si: 'ගුවනින් බැස, රියදුරු හමුවී, එදිනම කඳුරටට යන්න.' },
    from: 'cmb-airport', to: 'kandy', tripType: 'one_way', days: 1, km: 105, hours: '3:00',
    image: unsplash('1665849050332-8d5d7e59afb6', 800, 600),
  },
  {
    id: 'kandy-ella',
    title: { en: 'Kandy → Ella', si: 'මහනුවර → ඇල්ල' },
    blurb: { en: 'Tea estates and waterfalls all the way to Nine Arch Bridge.', si: 'තේ වතු සහ දිය ඇලි පසුකර ආරුක්කු නවයේ පාලම දක්වා.' },
    from: 'kandy', to: 'ella', tripType: 'one_way', days: 1, km: 137, hours: '4:30',
    image: unsplash('1568918223153-767f849acbab', 800, 600),
  },
  {
    id: 'colombo-galle',
    title: { en: 'Colombo → Galle Fort', si: 'කොළඹ → ගාලු කොටුව' },
    blurb: { en: 'Down the Southern Expressway to the old Dutch ramparts.', si: 'දක්ෂිණ අධිවේගී මාර්ගයෙන් පැරණි ලන්දේසි කොටුවට.' },
    from: 'colombo', to: 'galle', tripType: 'one_way', days: 1, km: 125, hours: '2:15',
    image: unsplash('1704797390682-76479a29dc9a', 800, 600),
  },
  {
    id: 'sigiriya-day',
    title: { en: 'Sigiriya & Dambulla Day Tour', si: 'සීගිරිය සහ දඹුල්ල දින චාරිකාව' },
    blurb: { en: 'Lion Rock at sunrise and the cave temple after lunch, from Kandy.', si: 'හිමිදිරියේ සීගිරියත්, දිවා ආහාරයෙන් පසු දඹුලු ලෙන් විහාරයත් මහනුවර සිට.' },
    from: 'kandy', to: 'sigiriya', tripType: 'daily', days: 1, km: 92, hours: '2:30',
    image: unsplash('1612862862126-865765df2ded', 800, 600),
  },
  {
    id: 'hill-country',
    title: { en: 'Hill Country 5-Day Loop', si: 'දින 5ක කඳුකර චාරිකාව' },
    blurb: { en: 'Kandy, Nuwara Eliya and Ella at your own pace, one driver throughout.', si: 'මහනුවර, නුවරඑළිය සහ ඇල්ල ඔබට රිසි වේගයෙන්, එකම රියදුරු සමඟ.' },
    from: 'colombo', to: 'ella', tripType: 'daily', days: 5, km: 210, hours: '5:30',
    image: unsplash('1586193804147-64d5c02ef9c1', 800, 600),
  },
];
