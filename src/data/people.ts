/**
 * SAMPLE CONTENT. These people and reviews are invented to show the layout, and the site labels them
 * as samples. Replace them with real, consented profiles and reviews, then set `isSample` to false.
 */
export const isSample = true;

export const chauffeurs = [
  { name: 'Nimal P.', languages: { en: 'Sinhala, English', si: 'සිංහල, ඉංග්‍රීසි' }, years: 14, trips: 820, rating: 4.9 },
  { name: 'Suresh K.', languages: { en: 'Tamil, Sinhala, English', si: 'දෙමළ, සිංහල, ඉංග්‍රීසි' }, years: 9, trips: 540, rating: 4.8 },
  { name: 'Ruwan F.', languages: { en: 'Sinhala, English, German', si: 'සිංහල, ඉංග්‍රීසි, ජර්මන්' }, years: 18, trips: 1130, rating: 4.9 },
];

export const reviews = [
  {
    name: 'Hannah, UK', rating: 5,
    trip: { en: 'Hill country, 5 days', si: 'කඳුකරය, දින 5' },
    text: {
      en: 'The price we saw was the price we paid. Our driver knew where to stop for the best views before the tour buses arrived.',
      si: 'දුටු මිලම ගෙව්වා. සංචාරක බස් රථ එන්න කලින් ලස්සනම තැන්වල නවත්වන්න අපේ රියදුරු දැනගෙන හිටියා.',
    },
  },
  {
    name: 'Dilani, Colombo', rating: 5,
    trip: { en: 'Family trip to Kandy', si: 'මහනුවරට පවුලේ ගමනක්' },
    text: {
      en: 'Eight of us, two grandparents and a baby. The van was clean and nobody felt rushed.',
      si: 'අපි අට දෙනෙක්, ආච්චියි සීයයි පොඩි එකෙකුයි එක්ක. වෑන් එක පිරිසිදුයි, කිසිම හදිස්සියක් දැනුණේ නෑ.',
    },
  },
  {
    name: 'Marco, Italy', rating: 4,
    trip: { en: 'Airport to Mirissa', si: 'ගුවන්තොටුපළ සිට මිරිස්සට' },
    text: {
      en: 'Flight was two hours late and the driver was still there with my name on a board. Surfboards fitted on the roof.',
      si: 'ගුවන් යානය පැය දෙකක් පරක්කු වුණත් මගේ නම තියෙන බෝඩ් එකත් එක්ක රියදුරු හිටියා. සර්ෆ් පුවරු වහලයේ තිබ්බා.',
    },
  },
];
