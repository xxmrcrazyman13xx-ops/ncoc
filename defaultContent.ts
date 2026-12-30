export type OccasionThemeId =
  | 'sage'
  | 'womens-month'
  | 'christmas'
  | 'anniversary'
  | 'easter'
  | 'thanksgiving';

export interface NavItemConfig {
  id: string;
  label: string;
}

export interface SimpleItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  date?: string;
  location?: string;
  image?: string;
}

export interface ProgramStep {
  id: string;
  time: string;
  title: string;
  detail: string;
}

export interface PastorItem {
  id: string;
  name: string;
  role: string;
  years: string;
  bio: string;
  image?: string;
}

export interface DailyVerseEntry {
  id: string;
  text: string;
  reference: string;
}

export interface DonationQRItem {
  id: string;
  label: string;
  accountName: string;
  accountNumber: string;
  qrImage: string;
}

export interface SiteKVContent {
  theme: OccasionThemeId;
  brand: {
    name: string;
    locationShort: string;
    tagline: string;
    logoUrl?: string;
    sidebarBgImage?: string;
  };
  nav: NavItemConfig[];
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    scripture: string;
    image: string;
  };
  background: {
    sectionTitle: string;
    visionTitle: string;
    visionParagraph1: string;
    visionParagraph2: string;
    visionImage: string;
    missionTitle: string;
    missionIntro: string;
    missionItems: string[];
    missionImage: string;
  };
  special: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: SimpleItem[];
  };
  services: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: SimpleItem[];
  };
  regularProgram: {
    sectionTitle: string;
    sectionSubtitle: string;
    scheduleNote: string;
    steps: ProgramStep[];
  };
  pastors: {
    sectionTitle: string;
    sectionSubtitle: string;
    bgImage?: string;
    items: PastorItem[];
  };
  pastEvents: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: SimpleItem[];
  };
  upcomingEvents: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: SimpleItem[];
  };
  subordinates: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: SimpleItem[];
  };
  photos: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: { id: string; src: string; caption: string }[];
  };
  dailyVerse: {
    enabled: boolean;
    label: string;
    overrideEnabled: boolean;
    overrideText: string;
    overrideRef: string;
    pool: DailyVerseEntry[];
  };
  adsense: {
    enabled: boolean;
    publisherId: string;
    midSlot: string;
    lowerSlot: string;
    showPlaceholder: boolean;
  };
  donation: {
    sectionTitle: string;
    sectionSubtitle: string;
    scripture: string;
    buttonLabel: string;
    modalTitle: string;
    modalIntro: string;
    qrCodes: DonationQRItem[];
    methods: SimpleItem[];
    facebookUrl: string;
    facebookLabel: string;
    note: string;
  };
  location: {
    sectionTitle: string;
    sectionSubtitle: string;
    address: string;
    landmark: string;
    hours: string;
    coordinates: string;
    lat: number;
    lng: number;
    zoom: number;
    googleMapsUrl: string;
    phone: string;
    email: string;
    facebookUrl: string;
    facebookLabel: string;
  };
  footer: {
    copyright: string;
    permanentVerse: string;
    permanentVerseRef: string;
    bgImage?: string;
  };
}

export const IMAGE_PATHS = {
  heroSanctuary: '/src/assets/images/church_hero_worship_1798589451635.jpg',
  chapelExterior: '/src/assets/images/church_exterior_gate_1798589452187.jpg',
  bibleStudy: '/src/assets/images/church_bible_study_1798589451253.jpg',
  worshipMusic: '/src/assets/images/church_worship_choir_1798589451094.jpg',
  youthFellowship: '/src/assets/images/church_youth_fellowship_1798589452823.jpg',
  communityOutreach: '/src/assets/images/church_community_outreach_1798589452057.jpg',
} as const;

export const DEFAULT_SITE_CONTENT: SiteKVContent = {
  theme: 'sage',
  brand: {
    name: 'Noveleta Church Of Christ',
    locationShort: 'Noveleta, Cavite',
    tagline: 'Worshiping in Spirit and in Truth',
    logoUrl: '',
    sidebarBgImage: IMAGE_PATHS.chapelExterior,
  },
  nav: [
    { id: 'hero', label: 'Home' },
    { id: 'background', label: 'Background' },
    { id: 'special', label: "What's Special" },
    { id: 'services', label: 'Services & Program' },
    { id: 'pastors', label: 'Beloved Pastors' },
    { id: 'past-events', label: 'Past Events' },
    { id: 'upcoming-events', label: 'Upcoming Events' },
    { id: 'subordinates', label: 'Sister Churches' },
    { id: 'photos', label: 'Photos' },
    { id: 'donation', label: 'Donation' },
    { id: 'location', label: 'Location & Contact' },
  ],
  hero: {
    eyebrow: 'Noveleta, Cavite',
    title: 'Noveleta Church Of Christ',
    subtitle:
      'A peaceful, Bible-centered congregation gathered around heartfelt worship, loving fellowship, and humble service across our community.',
    scripture: '“God is spirit, and his worshipers must worship in the Spirit and in truth.” — John 4:24',
    image: IMAGE_PATHS.heroSanctuary,
  },
  background: {
    sectionTitle: 'Background & Heritage',
    visionTitle: 'Vision',
    visionParagraph1:
      'To be a faithful, welcoming congregation of believers in Noveleta whose lives reflect the grace, truth, and humility of Jesus Christ—loving God wholeheartedly and building strong, prayerful families.',
    visionParagraph2:
      'Guided by the Holy Scriptures, we seek to grow in unity and compassion so every neighbor who visits encounters genuine Christian warmth and hope.',
    visionImage: IMAGE_PATHS.chapelExterior,
    missionTitle: 'Mission',
    missionIntro:
      'To proclaim the Gospel of Jesus Christ and nurture lifelong discipleship through:',
    missionItems: [
      'Reverent Lord’s Day worship, congregational singing, and communion.',
      'Faithful, practical teaching rooted directly in the Holy Bible.',
      'Caring fellowship that supports children, youth, women, parents, and seniors.',
      'Humble outreach and community benevolence across Noveleta.',
    ],
    missionImage: IMAGE_PATHS.bibleStudy,
  },
  special: {
    sectionTitle: "What's Special About Noveleta Church Of Christ",
    sectionSubtitle:
      'Simple, sincere Christian community shaped by decades of prayer, family warmth, and faithfulness to God’s Word.',
    items: [
      {
        id: 'sp-1',
        title: 'Warm Multi-Generational Family',
        description:
          'From young children and energetic youth to our beloved elderly members, everyone worships, shares meals, and grows together like one household.',
      },
      {
        id: 'sp-2',
        title: 'Straight-from-the-Bible Teaching',
        description:
          'Every sermon and Bible class centers on plain, loving Scripture study—easy to follow for first-time guests and enriching for longtime believers.',
      },
      {
        id: 'sp-3',
        title: 'Quiet, Sincere Service',
        description:
          'Our congregation cares deeply for neighbors in Noveleta through benevolence packs, home visitation, and faithful intercessory prayer.',
      },
    ],
  },
  services: {
    sectionTitle: 'Services We Offer',
    sectionSubtitle:
      'Ways our church family supports spiritual growth, life milestones, and community care.',
    items: [
      {
        id: 'srv-1',
        title: 'Sunday Worship & Lord’s Supper',
        description:
          'Weekly congregational singing, Scripture reading, sermon teaching, and communion open to every guest.',
        image: IMAGE_PATHS.worshipMusic,
      },
      {
        id: 'srv-2',
        title: 'Bible Study & Home Visitation',
        description:
          'Small-group or one-on-one Bible studies at the chapel or in welcoming neighborhood homes upon request.',
        image: IMAGE_PATHS.bibleStudy,
      },
      {
        id: 'srv-3',
        title: 'Counseling, Dedication & Family Rites',
        description:
          'Pastoral prayer, child dedication, marriage preparation, baptism instruction, and compassionate bereavement support.',
        image: IMAGE_PATHS.communityOutreach,
      },
    ],
  },
  regularProgram: {
    sectionTitle: 'How Our Regular Program Works',
    sectionSubtitle:
      'A gentle overview of our typical Lord’s Day gathering so new guests feel completely at home.',
    scheduleNote: 'You can edit these times and steps anytime from the Developer Dashboard.',
    steps: [
      {
        id: 'step-1',
        time: '8:00 AM',
        title: 'Bible School for All Ages',
        detail:
          'Warm greeting at the chapel entrance followed by age-friendly Bible classes for children, youth, and adults.',
      },
      {
        id: 'step-2',
        time: '9:00 AM',
        title: 'Opening Praise & Congregational Singing',
        detail:
          'Heartfelt hymns and worship songs preparing our hearts to focus on Christ together.',
      },
      {
        id: 'step-3',
        time: '9:30 AM',
        title: 'Scripture Reading, Prayer & Communion',
        detail:
          'Quiet reflection, lifting congregation praises and concerns, and partaking of the Lord’s Supper.',
      },
      {
        id: 'step-4',
        time: '10:00 AM',
        title: 'Sunday Message & Benediction',
        detail:
          'Practical, encouraging sermon from the Bible, closing prayer, and warm fellowship time afterward.',
      },
      {
        id: 'step-5',
        time: 'Wed · 7:00 PM',
        title: 'Midweek Bible Study & Prayer',
        detail:
          'A calm midweek pause in the Fellowship Hall to study Scripture together and pray for families.',
      },
    ],
  },
  pastors: {
    sectionTitle: 'Our Beloved Elderly Pastors',
    sectionSubtitle:
      'Honoring the faithful shepherds and elders whose years of gentle wisdom, prayer, and sacrifice continue to guide Noveleta Church Of Christ.',
    bgImage: IMAGE_PATHS.heroSanctuary,
    items: [
      {
        id: 'pastor-1',
        name: 'Pastor Sample Elder I',
        role: 'Senior Elder & Shepherd',
        years: 'Serving for 30+ years',
        bio: 'Known for his calm encouragement, steadfast prayers for every household, and lifelong devotion to teaching the Gospel plainly.',
        image: IMAGE_PATHS.chapelExterior,
      },
      {
        id: 'pastor-2',
        name: 'Pastor Sample Elder II',
        role: 'Preaching Minister & Mentor',
        years: 'Serving for 25+ years',
        bio: 'Faithfully shepherds youth, young couples, and new believers through quiet home visits and grounded biblical counsel.',
        image: IMAGE_PATHS.bibleStudy,
      },
      {
        id: 'pastor-3',
        name: 'Pastor Sample Elder III',
        role: 'Associate Elder & Care Leader',
        years: 'Serving for 20+ years',
        bio: 'Leads congregation outreach, senior member visitation, and intercessory prayer care across Noveleta.',
        image: IMAGE_PATHS.heroSanctuary,
      },
    ],
  },
  pastEvents: {
    sectionTitle: 'Past Events',
    sectionSubtitle:
      'Cherished gatherings and milestones our congregation has celebrated together.',
    items: [
      {
        id: 'pe-1',
        title: 'Kababaihan Fellowship & Women’s Month Gathering',
        date: 'March 2026',
        location: 'Main Fellowship Hall',
        description:
          'A joyful day honoring our mothers, sisters, and daughters with encouraging testimonies, shared songs, devotional reflection, and a loving community meal.',
        image: IMAGE_PATHS.youthFellowship,
      },
      {
        id: 'pe-2',
        title: 'Barangay Blessing Community Outreach',
        date: 'January 2026',
        location: 'Noveleta Neighborhoods',
        description:
          'Volunteers and families prepared grocery packs, rice shares, and handwritten Scripture encouragement cards for neighboring households.',
        image: IMAGE_PATHS.communityOutreach,
      },
      {
        id: 'pe-3',
        title: 'Acoustic Evening of Worship & Thanksgiving',
        date: 'December 2025',
        location: 'Main Sanctuary',
        description:
          'An intimate night of hymns, candlelit Scripture readings, and grateful praise celebrating God’s faithfulness throughout the year.',
        image: IMAGE_PATHS.worshipMusic,
      },
    ],
  },
  upcomingEvents: {
    sectionTitle: 'Upcoming Events',
    sectionSubtitle:
      'Mark your calendar and bring your family and friends to join our upcoming gatherings.',
    items: [
      {
        id: 'ue-1',
        title: 'Quarterly Kababaihan Fellowship',
        date: 'Coming Soon · Saturday, 9:00 AM',
        location: 'Fellowship Hall',
        description:
          'An encouraging morning of Bible reflection, prayer circles, and shared refreshments for all women in the congregation.',
        image: IMAGE_PATHS.youthFellowship,
      },
      {
        id: 'ue-2',
        title: 'Youth & Young Adults Bible Fellowship',
        date: 'Every Friday · 6:30 PM',
        location: 'Chapel Fellowship Room',
        description:
          'Open conversations around Scripture, acoustic worship, and lasting Christian friendship for teens and young adults.',
        image: IMAGE_PATHS.bibleStudy,
      },
      {
        id: 'ue-3',
        title: 'Church Anniversary Thanksgiving Service',
        date: 'Annual Celebration · Sunday, 9:00 AM',
        location: 'Main Sanctuary',
        description:
          'Giving thanks for God’s sustaining grace across the years with sister congregations, former members, and visiting guests.',
        image: IMAGE_PATHS.chapelExterior,
      },
    ],
  },
  subordinates: {
    sectionTitle: 'Other Church of Christ Subordinates',
    sectionSubtitle:
      'Partner and sister Church of Christ congregations sharing the same mission of faith, Scripture, and fellowship.',
    items: [
      {
        id: 'sub-1',
        title: 'Cavite City Church Of Christ',
        subtitle: 'Sister Congregation',
        location: 'Cavite City, Cavite',
        description:
          'Partner congregation collaborating in regional youth camps, pulpit exchanges, and shared worship gatherings.',
      },
      {
        id: 'sub-2',
        title: 'Kawit Church Of Christ',
        subtitle: 'Neighboring Outreach',
        location: 'Kawit, Cavite',
        description:
          'Serving neighboring families with weekly Sunday worship, Bible studies, and joint community benevolence.',
      },
      {
        id: 'sub-3',
        title: 'Rosario Church Of Christ',
        subtitle: 'Fellowship Mission',
        location: 'Rosario, Cavite',
        description:
          'Closely connected mission congregation partnering in evangelism, women’s fellowship, and music ministry.',
      },
      {
        id: 'sub-4',
        title: 'General Trias Church Of Christ',
        subtitle: 'Regional Partner',
        location: 'General Trias, Cavite',
        description:
          'Growing sister church supporting discipleship classes and seasonal family conventions across Cavite.',
      },
    ],
  },
  photos: {
    sectionTitle: 'Photos',
    sectionSubtitle:
      'Quiet moments of worship, fellowship, and service from our church family.',
    items: [
      {
        id: 'ph-1',
        src: IMAGE_PATHS.heroSanctuary,
        caption: 'Sunday Sanctuary Preparation',
      },
      {
        id: 'ph-2',
        src: IMAGE_PATHS.chapelExterior,
        caption: 'Chapel Exterior & Courtyard',
      },
      {
        id: 'ph-3',
        src: IMAGE_PATHS.bibleStudy,
        caption: 'Midweek Scripture Study',
      },
      {
        id: 'ph-4',
        src: IMAGE_PATHS.worshipMusic,
        caption: 'Worship & Acoustic Praise',
      },
      {
        id: 'ph-5',
        src: IMAGE_PATHS.youthFellowship,
        caption: 'Fellowship & Small Groups',
      },
      {
        id: 'ph-6',
        src: IMAGE_PATHS.communityOutreach,
        caption: 'Barangay Blessing Outreach',
      },
    ],
  },
  dailyVerse: {
    enabled: true,
    label: 'Bible Verse of the Day',
    overrideEnabled: false,
    overrideText: '',
    overrideRef: '',
    pool: [
      { id: 'dv-1', text: 'The LORD is my shepherd; I shall not want.', reference: 'Psalm 23:1' },
      { id: 'dv-2', text: 'Thy word is a lamp unto my feet, and a light unto my path.', reference: 'Psalm 119:105' },
      { id: 'dv-3', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.', reference: 'Proverbs 3:5' },
      { id: 'dv-4', text: 'I can do all things through Christ which strengtheneth me.', reference: 'Philippians 4:13' },
      { id: 'dv-5', text: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.', reference: '1 Corinthians 13:13' },
      { id: 'dv-6', text: 'Be still, and know that I am God.', reference: 'Psalm 46:10' },
      { id: 'dv-7', text: 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.', reference: 'Ephesians 2:8' },
      { id: 'dv-8', text: 'The LORD bless thee, and keep thee.', reference: 'Numbers 6:24' },
      { id: 'dv-9', text: 'Rejoice evermore. Pray without ceasing.', reference: '1 Thessalonians 5:16-17' },
      { id: 'dv-10', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', reference: 'Matthew 11:28' },
      { id: 'dv-11', text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', reference: 'Psalm 118:24' },
      { id: 'dv-12', text: 'Let all your things be done with charity.', reference: '1 Corinthians 16:14' },
      { id: 'dv-13', text: 'Fear thou not; for I am with thee.', reference: 'Isaiah 41:10' },
      { id: 'dv-14', text: 'Jesus Christ the same yesterday, and to day, and for ever.', reference: 'Hebrews 13:8' },
    ],
  },
  adsense: {
    enabled: true,
    publisherId: '',
    midSlot: '',
    lowerSlot: '',
    showPlaceholder: true,
  },
  donation: {
    sectionTitle: 'Donation & Love Offerings',
    sectionSubtitle:
      'Your cheerful generosity sustains our worship gatherings, church upkeep, and quiet benevolence for families in need.',
    scripture:
      '“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.” — 2 Corinthians 9:7',
    buttonLabel: 'Want to support?',
    modalTitle: 'Support Noveleta Church Of Christ',
    modalIntro:
      'Thank you for your generous heart. You may scan our GCash, Maya, or InstaPay QR code below, or message our official Facebook page.',
    qrCodes: [
      {
        id: 'qr-1',
        label: 'GCash',
        accountName: 'Noveleta Church Of Christ',
        accountNumber: '',
        qrImage: '',
      },
      {
        id: 'qr-2',
        label: 'Maya',
        accountName: 'Noveleta Church Of Christ',
        accountNumber: '',
        qrImage: '',
      },
      {
        id: 'qr-3',
        label: 'InstaPay',
        accountName: 'Noveleta Church Of Christ',
        accountNumber: '',
        qrImage: '',
      },
    ],
    methods: [],
    facebookUrl: 'https://www.facebook.com',
    facebookLabel: 'Message us on Facebook',
    note: 'Please verify official account details with our church treasurer before sending online transfers.',
  },
  location: {
    sectionTitle: 'Location & Contact',
    sectionSubtitle:
      'Our doors are open to everyone in Noveleta and neighboring Cavite towns.',
    address: 'Noveleta, Cavite, Philippines',
    landmark: 'Easily accessible along the main Noveleta municipal road',
    hours: 'Sunday Worship 9:00 AM · Wednesday Study 7:00 PM',
    coordinates: '14.4278° N, 120.8806° E',
    lat: 14.4278,
    lng: 120.8806,
    zoom: 16,
    googleMapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=14.4278,120.8806',
    phone: '(046) 438-0000',
    email: 'office@noveletachurchofchrist.org',
    facebookUrl: 'https://www.facebook.com',
    facebookLabel: 'Visit Our Facebook Page',
  },
  footer: {
    copyright: '© 2026 Noveleta Church Of Christ. All rights reserved.',
    permanentVerse: 'For where two or three are gathered together in my name, there am I in the midst of them.',
    permanentVerseRef: 'Matthew 18:20',
    bgImage: IMAGE_PATHS.worshipMusic,
  },
};

export const OCCASION_THEMES: Record<
  OccasionThemeId,
  {
    name: string;
    description: string;
    swatch: string;
    accentHex: string;
    softBgHex: string;
    bandBgHex: string;
  }
> = {
  sage: {
    name: 'Standard Sage Green',
    description: 'Calm light sage green default theme for regular Sunday weeks.',
    swatch: '#4E6E58',
    accentHex: '#4E6E58',
    softBgHex: '#EFF4F0',
    bandBgHex: '#354F3D',
  },
  'womens-month': {
    name: "Women's Month / Kababaihan",
    description: 'Warm blush accents with lots of drifting floating hearts.',
    swatch: '#B84A62',
    accentHex: '#A63E57',
    softBgHex: '#FAF0F3',
    bandBgHex: '#6E2538',
  },
  christmas: {
    name: 'Christmas Season',
    description: 'Evergreen pine & soft falling snowflakes with warm gold glow.',
    swatch: '#2D5A43',
    accentHex: '#2A5942',
    softBgHex: '#EDF4F0',
    bandBgHex: '#1F3E2F',
  },
  anniversary: {
    name: 'Church Anniversary',
    description: 'Celebratory sage & warm gold sparkles honoring God’s faithfulness.',
    swatch: '#9A7418',
    accentHex: '#8C6812',
    softBgHex: '#FAF6EB',
    bandBgHex: '#4B3B16',
  },
  easter: {
    name: 'Easter / Resurrection',
    description: 'Luminous morning sage & soft ivory-gold rising light.',
    swatch: '#5F7F6A',
    accentHex: '#52735D',
    softBgHex: '#F3F7F2',
    bandBgHex: '#3A5442',
  },
  thanksgiving: {
    name: 'Thanksgiving / Harvest',
    description: 'Warm autumn amber leaves gently drifting across sage tones.',
    swatch: '#9A5B2A',
    accentHex: '#8F5124',
    softBgHex: '#FAF3EC',
    bandBgHex: '#523018',
  },
};
