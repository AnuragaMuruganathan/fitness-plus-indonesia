export type Lang = "id" | "en";
export type Text = Record<Lang, string>;

export const WHATSAPP = "6281130051777";
export const SITE = "https://fitnessplusindonesia.co.id";
export const wa = (message: string, phone = WHATSAPP) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

export const nav: { href: string; label: Text }[] = [
  { href: "#program", label: { id: "Program", en: "Programs" } },
  { href: "#kelas", label: { id: "Kelas", en: "Classes" } },
  { href: "#fasilitas", label: { id: "Fasilitas", en: "Facilities" } },
  { href: "#lokasi", label: { id: "Lokasi", en: "Locations" } },
  { href: "#kemitraan", label: { id: "Kemitraan", en: "Partnership" } },
];

export const ui = {
  tryFree: { id: "Coba Gratis", en: "Try for Free" },
  findClub: { id: "Cari Klub", en: "Find a Club" },
  menu: { id: "Menu", en: "Menu" },
  close: { id: "Tutup", en: "Close" },
  skip: { id: "Langsung ke konten", en: "Skip to content" },
} satisfies Record<string, Text>;

export const hero: Text = { id: "Mega gym 24 jam.", en: "The 24-hour mega gym." };

/** One plate is racked per stat, inside plate first. */
export const stats: { value: number; label: Text }[] = [
  { value: 29, label: { id: "klub", en: "clubs" } },
  { value: 45, label: { id: "kelas", en: "classes" } },
  { value: 42147, label: { id: "member aktif", en: "active members" } },
];

export const about = {
  title: { id: "Lahir di Bali, dibangun atlet", en: "Born in Bali, built by an athlete" },
  body: { id: "Didirikan Dith Satyawan, juara binaraga dan atlet nasional.", en: "Founded by bodybuilding champion and national athlete Dith Satyawan." },
  role: { id: "CEO & Pendiri", en: "CEO & Founder" },
};

export const programsCopy = {
  title: { id: "Pilih tujuanmu", en: "Pick your goal" },
  cta: { id: "Konsultasi", en: "Ask a Coach" },
};

export const programs: { img: number; size: [number, number]; title: Text }[] = [
  { img: 1, size: [750, 1053], title: { id: "Massa Otot", en: "Muscle Gain" } },
  { img: 2, size: [1100, 772], title: { id: "Kekuatan", en: "Strength" } },
  { img: 4, size: [1100, 649], title: { id: "Turun Lemak", en: "Fat Loss" } },
  { img: 5, size: [750, 1053], title: { id: "Mobilitas", en: "Mobility" } },
  { img: 7, size: [750, 1053], title: { id: "Lansia", en: "Senior Fitness" } },
  { img: 13, size: [1100, 648], title: { id: "Powerlifting", en: "Powerlifting" } },
];

export const classesCopy = {
  title: { id: "45 kelas, pilih ritmemu", en: "45 classes, pick your rhythm" },
  cta: { id: "Tanya Jadwal", en: "Get the Schedule" },
};

export const classes: { name: string; line: Text }[] = [
  { name: "BodyPump", line: { id: "Barbell untuk seluruh tubuh", en: "Full-body barbell" } },
  { name: "BodyCombat", line: { id: "Kardio bela diri", en: "Martial arts cardio" } },
  { name: "Hyrox", line: { id: "Siap untuk kompetisi", en: "Get race ready" } },
  { name: "Zumba", line: { id: "Dansa irama Latin", en: "Latin dance cardio" } },
  { name: "Muaythai", line: { id: "Kekuatan dan kecepatan", en: "Strength and speed" } },
  { name: "Pilates", line: { id: "Kuat dan lentur di reformer", en: "Strong and supple on the reformer" } },
  { name: "Aerial Yoga", line: { id: "Yoga di atas hammock", en: "Yoga in a hammock" } },
];

export const facilitiesCopy = {
  title: { id: "Semua siap, tinggal latihan", en: "All set, just train" },
  note: { id: "*Di klub tertentu", en: "*At selected clubs" },
};

export const facilities: { img: string; label: Text }[] = [
  { img: "fasilitas-lengkap", label: { id: "100+ Alat", en: "Machines" } },
  { img: "cardio-room", label: { id: "Cardio", en: "Cardio" } },
  { img: "sauna-gratis", label: { id: "Sauna*", en: "Sauna*" } },
  { img: "locker", label: { id: "Loker", en: "Lockers" } },
];

export const locationsCopy = {
  title: { id: "Temukan klubmu", en: "Find your club" },
  all: { id: "Semua", en: "All" },
  region: { id: "Wilayah", en: "Region" },
  club: { id: "Pilih klub", en: "Choose a club" },
  presale: { id: "Presale", en: "Presale" },
  directions: { id: "Petunjuk Arah", en: "Directions" },
  map: { id: "Peta klub Fitness Plus", en: "Map of Fitness Plus clubs" },
};

export const regionNames: Record<string, Text> = {
  Bali: { id: "Bali", en: "Bali" },
  "Jawa Timur": { id: "Jawa Timur", en: "East Java" },
  Yogyakarta: { id: "Yogyakarta", en: "Yogyakarta" },
  "Jawa Barat & Banten": { id: "Jawa Barat & Banten", en: "West Java & Banten" },
  Lombok: { id: "Lombok", en: "Lombok" },
};

export const trial = {
  title: { id: "Coba gratis 1 hari", en: "Your first day is free" },
  perks: [
    { img: "trial-1", title: { id: "Akses Penuh", en: "Full Access" } },
    { img: "trial-2", title: { id: "Shower", en: "Showers" } },
    { img: "trial-3", title: { id: "Konsultasi", en: "Coach Check" } },
  ],
  form: {
    name: { id: "Nama", en: "Name" },
    club: { id: "Klub", en: "Club" },
    clubEmpty: { id: "Pilih klub", en: "Choose a club" },
    submit: { id: "Kirim via WhatsApp", en: "Send via WhatsApp" },
    errName: { id: "Isi namamu.", en: "Enter your name." },
    errClub: { id: "Pilih klub dulu.", en: "Choose a club." },
  },
};

export const grow = {
  referral: {
    title: { id: "Ajak teman, raih reward", en: "Bring a friend, get rewarded" },
    body: { id: "Tiap teman yang bergabung, pilih satu:", en: "For every friend who joins, pick one:" },
    rewards: [
      { what: { id: "1 bulan", en: "1 month" }, note: { id: "membership gratis", en: "free membership" } },
      { what: { id: "1 sesi", en: "1 session" }, note: { id: "Personal Trainer", en: "Personal Trainer" } },
    ],
    cta: { id: "Ajak Teman", en: "Refer a Friend" },
  },
  partner: {
    title: { id: "Buka klub di kotamu", en: "Open a club in your city" },
    body: { id: "Merek kuat, pelatihan, dan dukungan.", en: "A strong brand, training and support." },
    cta: { id: "Jadi Mitra", en: "Become a Partner" },
  },
};

const same = (label: string): Text => ({ id: label, en: label });

export const footer = {
  legal: "© 2015 - 2026 PT. Fitness Plus Internasional",
  complaint: { id: "Pengaduan Konsumen, Ditjen PKTN", en: "Consumer Complaints, Ditjen PKTN" },
  groups: [
    {
      title: { id: "Ikuti", en: "Follow" },
      links: [
        { href: "https://www.instagram.com/fitnessplus.indonesia", label: same("Instagram") },
        { href: "https://www.tiktok.com/@fitnessplusindonesia", label: same("TikTok") },
        { href: "https://www.youtube.com/@fitnessplusindonesia", label: same("YouTube") },
      ],
    },
    {
      title: { id: "Aplikasi", en: "App" },
      links: [
        { href: "https://play.google.com/store/apps/details?id=com.fitart.app", label: same("Google Play") },
        { href: "https://apps.apple.com/us/app/myfitart-member/id6759449590", label: same("App Store") },
      ],
    },
    {
      title: { id: "Info", en: "Info" },
      links: [
        { href: `${SITE}/career`, label: { id: "Karier", en: "Careers" } },
        { href: `${SITE}/privacy`, label: { id: "Privasi", en: "Privacy" } },
        { href: `${SITE}/terms`, label: { id: "Ketentuan", en: "Terms" } },
      ],
    },
  ],
};
