import kanaOceanBanner from '../assets/images/kana_ocean_banner_1797995069858.jpg';
import kanaPortraitCard from '../assets/images/kana_portrait_card_1797995070740.jpg';
import kanaJellyfishGlow from '../assets/images/kana_jellyfish_glow_1797995071404.jpg';

export interface KanaSlide {
  id: string;
  src: string;
  title: string;
  caption: string;
  isCustom?: boolean;
}

export const PROFILE_INFO = {
  name: 'Ha Van Dat',
  githubHandle: 'Baking-Soda-Chan',
  role: 'Software Engineer',
  quote: "I'll be your star",
  outputFileName: 'github-jellyfish-kana.svg',
};

export const DEFAULT_KANA_SLIDES: KanaSlide[] = [
  {
    id: 'kana-jellyfish-touch',
    src: kanaJellyfishGlow,
    title: 'Arima Kana · Jellyfish Glow',
    caption: 'Crimson Jellyfish',
  },
  {
    id: 'kana-star-portrait',
    src: kanaPortraitCard,
    title: 'Arima Kana · Starlight',
    caption: 'Starlight Idol',
  },
  {
    id: 'kana-ocean-night',
    src: kanaOceanBanner,
    title: 'Arima Kana · Midnight Sea',
    caption: 'Sea of Jellyfish',
  },
];
