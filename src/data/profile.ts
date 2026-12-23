export interface FeaturedProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  repoUrl: string;
  cardAsset: string;
  tags: string[];
}

export const PROFILE_INFO = {
  name: 'Ha Van Dat',
  githubHandle: 'Baking-Soda-Chan',
  role: 'Software Engineer',
  quote: "I'll be your star.",
  email: 'haha123321as@gmail.com',
  githubUrl: 'https://github.com/Baking-Soda-Chan',
  outputFileName: 'github-jellyfish-kana.svg',
};

export const FOCUS_DOMAINS = [
  { code: '01 · FOCUS', title: 'Embedded Systems', detail: 'ESP32 · STM32 · Bare-Metal' },
  { code: '02 · ARCHITECTURE', title: 'IoT & Cloud OTA', detail: 'Edge Telemetry · Firmware' },
  { code: '03 · SYSTEMS', title: 'Firmware & C / C++', detail: 'Real-Time Control · Drivers' },
  { code: '04 · BASE', title: 'Vietnam · KMA', detail: 'Software Engineer' },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'cloud-ota',
    index: '01',
    title: 'ESP IoT Cloud OTA WebServer',
    subtitle: 'Remote firmware delivery and embedded web control via GitHub.',
    repoUrl: 'https://github.com/Baking-Soda-Chan/ESP_IOT_CLOUD_OTA_WEBSERVER_GITHUB_SERVENERGY',
    cardAsset: '/assets/project-cloud-ota.svg',
    tags: ['C', 'ESP32', 'Cloud OTA'],
  },
  {
    id: 'relay-controller',
    index: '02',
    title: 'ESP32 8-Relay Controller',
    subtitle: 'Deterministic multi-channel relay switching firmware for ESP32.',
    repoUrl: 'https://github.com/Baking-Soda-Chan/ESP_32_Controler_8_relay',
    cardAsset: '/assets/project-relay-controller.svg',
    tags: ['C', 'ESP32', 'Firmware'],
  },
  {
    id: 'bus-safety',
    index: '03',
    title: 'School Bus Safety IoT Alert',
    subtitle: 'Passenger presence detection and automated safety warning system.',
    repoUrl: 'https://github.com/Baking-Soda-Chan/IOT_CANH_BAO_TREN_XE_DUA_DON_HOC_S-NH',
    cardAsset: '/assets/project-bus-safety.svg',
    tags: ['IoT', 'Embedded', 'Sensors'],
  },
  {
    id: 'ufw-ota',
    index: '04',
    title: 'ESP32 UFW OTA Module',
    subtitle: 'Lightweight over-the-air firmware update pipeline for ESP32 targets.',
    repoUrl: 'https://github.com/Baking-Soda-Chan/ESP32_UFW_OTA',
    cardAsset: '/assets/project-ufw-ota.svg',
    tags: ['C', 'ESP32', 'OTA'],
  },
];
