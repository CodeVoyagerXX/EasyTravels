type Bi = { en: string; si: string };
export type LegalSlug = 'terms' | 'privacy' | 'cancellation';

/** Plain-language starting text. Have a lawyer review it before taking real bookings. */
export const legal: Record<LegalSlug, { h: Bi; p: Bi }[]> = {
  terms: [
    {
      h: { en: 'Your booking', si: 'ඔබේ වෙන්කිරීම' },
      p: {
        en: 'A booking is a request until we confirm it. The price is based on the route, dates and extras you choose. If the route or dates change, the price is worked out again at the same rates.',
        si: 'අප තහවුරු කරන තෙක් වෙන්කිරීම ඉල්ලීමක් පමණි. මිල තීරණය වන්නේ ඔබ තෝරන මාර්ගය, දින සහ අමතර සේවා අනුවයි. මාර්ගය හෝ දින වෙනස් වුවහොත් එම ගාස්තු අනුවම මිල නැවත ගණනය කෙරේ.',
      },
    },
    {
      h: { en: 'What is included', si: 'ඇතුළත් දේ' },
      p: {
        en: 'The van, a licensed driver and fuel are included. Highway tolls, parking and entrance tickets are not, unless listed in your price.',
        si: 'වාහනය, බලපත්‍රලාභී රියදුරෙකු සහ ඉන්ධන ඇතුළත්ය. ඔබේ මිලෙහි සඳහන් නොවේ නම් අධිවේගී ගාස්තු, නැවැත්වීමේ ගාස්තු සහ ප්‍රවේශ පත්‍ර ඇතුළත් නැත.',
      },
    },
    {
      h: { en: 'On the road', si: 'ගමන අතරතුර' },
      p: {
        en: 'Passengers must not exceed the number of seats, and seat belts must be worn where fitted. The driver may stop or change route for safety.',
        si: 'මගීන් ගණන ආසන ගණන නොඉක්මවිය යුතු අතර, ආසන පටි ඇති තැන්වල ඒවා පැළඳිය යුතුය. ආරක්ෂාව සඳහා රියදුරුට නැවතීමට හෝ මාර්ගය වෙනස් කිරීමට හැක.',
      },
    },
  ],
  privacy: [
    {
      h: { en: 'What we collect', si: 'අප එකතු කරන දේ' },
      p: {
        en: 'Your name, email, phone number and trip details, so we can run your booking and answer your messages.',
        si: 'ඔබේ වෙන්කිරීම ක්‍රියාත්මක කිරීමට සහ පණිවිඩවලට පිළිතුරු දීමට ඔබේ නම, විද්‍යුත් තැපෑල, දුරකථන අංකය සහ ගමන් විස්තර.',
      },
    },
    {
      h: { en: 'Who sees it', si: 'දකින්නේ කවුද' },
      p: {
        en: 'Our team and your assigned driver. Places you search for are sent to OpenStreetMap and OSRM to find them and measure the route. We do not sell your data.',
        si: 'අපගේ කණ්ඩායම සහ ඔබට යොදවන රියදුරු. ඔබ සොයන ස්ථාන හඳුනාගැනීමට සහ මාර්ගය මැනීමට OpenStreetMap සහ OSRM වෙත යවනු ලැබේ. අපි ඔබේ දත්ත විකුණන්නේ නැත.',
      },
    },
    {
      h: { en: 'On your device', si: 'ඔබේ උපාංගයේ' },
      p: {
        en: 'Your browser stores your sign-in, language and currency. We do not use advertising cookies.',
        si: 'ඔබේ බ්‍රවුසරය පිවිසීම, භාෂාව සහ මුදල් වර්ගය මතක තබා ගනී. අපි වෙළඳ දැන්වීම් කුකී භාවිත නොකරමු.',
      },
    },
    {
      h: { en: 'Your choices', si: 'ඔබේ අයිතිවාසිකම්' },
      p: {
        en: 'Contact us to see, correct or delete your data.',
        si: 'ඔබේ දත්ත බැලීමට, නිවැරදි කිරීමට හෝ මකා දැමීමට අප අමතන්න.',
      },
    },
  ],
  cancellation: [
    {
      h: { en: 'More than 48 hours before pickup', si: 'පිටත් වීමට පැය 48කට වඩා පෙර' },
      p: {
        en: 'Cancel free of charge from My bookings. Any deposit is returned in full.',
        si: '"මගේ වෙන්කිරීම්" පිටුවෙන් නොමිලේ අවලංගු කරන්න. ගෙවූ අත්තිකාරම සම්පූර්ණයෙන්ම ආපසු ගෙවනු ලැබේ.',
      },
    },
    {
      h: { en: 'Less than 48 hours before pickup', si: 'පිටත් වීමට පැය 48කට අඩු නම්' },
      p: {
        en: 'A confirmed booking can only be cancelled by contacting us, and the deposit may be kept to pay the driver.',
        si: 'තහවුරු කළ වෙන්කිරීමක් අවලංගු කළ හැක්කේ අප අමතා පමණි. රියදුරුට ගෙවීම සඳහා අත්තිකාරම රඳවා ගත හැක.',
      },
    },
    {
      h: { en: 'If we cancel', si: 'අප අවලංගු කළහොත්' },
      p: {
        en: 'We offer a similar van or return everything you paid.',
        si: 'සමාන වාහනයක් ලබා දෙන්නෙමු, නැතහොත් ඔබ ගෙවූ සියල්ල ආපසු දෙන්නෙමු.',
      },
    },
  ],
};
