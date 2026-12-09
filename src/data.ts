import type {
  CastCharacterId,
  CastCharacterMeta,
  ChatChoice,
  ContactId,
  DecorItem,
  FeedPost,
  Gender,
  HousingLevel,
  MysteryNote,
  NeighborId,
  WarungItem,
} from './types';

export const CAST_NEIGHBORS: Record<CastCharacterId, CastCharacterMeta> = {
  adit: {
    id: 'adit',
    name: 'Adit',
    gender: 'cowok',
    room: 'Kamar 05',
    emoji: '👦',
    badgeColor: 'bg-sky-100 text-sky-800',
    personality: 'Suka minjem uang, suka mabar, dan suka keluar malem.',
  },
  saka: {
    id: 'saka',
    name: 'Saka',
    gender: 'cowok',
    room: 'Kamar 06',
    emoji: '🧑',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    personality: 'Rajin, suka masak, dan paling gercep bantuin tetangga kos.',
  },
  dito: {
    id: 'dito',
    name: 'Dito',
    gender: 'cowok',
    room: 'Kamar 03',
    emoji: '👦',
    badgeColor: 'bg-indigo-100 text-indigo-800',
    personality: 'Kocak, suka nongkrong di teras, dan hobi foto-foto.',
  },
  naya: {
    id: 'naya',
    name: 'Naya',
    gender: 'cewek',
    room: 'Kamar 02',
    emoji: '👧',
    badgeColor: 'bg-pink-100 text-pink-800',
    personality: 'Baik, suka kasih makanan masakan rumah, dan suka curhat.',
  },
  rara: {
    id: 'rara',
    name: 'Rara',
    gender: 'cewek',
    room: 'Kamar 07',
    emoji: '👩',
    badgeColor: 'bg-rose-100 text-rose-800',
    personality: 'Cerewet, suka gosip seputar kosan, tapi hatinya baik banget.',
  },
  kirana: {
    id: 'kirana',
    name: 'Kirana',
    gender: 'cewek',
    room: 'Kamar 01',
    emoji: '👧',
    badgeColor: 'bg-purple-100 text-purple-800',
    personality: 'Pendiam, suka baca buku di teras, dan sayang banget sama kucing kos.',
  },
};

export const AVATARS = {
  ibuKos: '/src/assets/images/avatar_ibu_kos_1796722599013.jpg',
  bos: '/src/assets/images/avatar_bos_1796722600345.jpg',
  cewekSebelah: '/src/assets/images/avatar_nara_1796722599339.jpg',
  cowokSebelah: '/src/assets/images/avatar_nara_cowok_1796723550047.jpg',
  cewekWarung: '/src/assets/images/avatar_warung_cewek_1796724185987.jpg',
  cowokWarung: '/src/assets/images/avatar_dimas_1796722600472.jpg',
  cewekDepan: '/src/assets/images/avatar_rekan_cewek_1796724187142.jpg',
  cowokDepan: '/src/assets/images/avatar_raka_1796722601626.jpg',
};

export const CONTACT_META: Record<
  ContactId,
  { name: string; avatar: string; role: string }
> = {
  sebelah: {
    name: 'Adit (Kamar 05)',
    avatar: AVATARS.cowokSebelah,
    role: 'Kamar 05',
  },
  warung: {
    name: 'Penjaga Warung Depan',
    avatar: AVATARS.cowokWarung,
    role: 'Warung 24 Jam',
  },
  depan: {
    name: 'Dito (Kamar 03)',
    avatar: AVATARS.cowokDepan,
    role: 'Kamar 03',
  },
  ibu_kos: {
    name: 'Ibu Kos',
    avatar: AVATARS.ibuKos,
    role: 'Pemilik Kos Mawar',
  },
  bos: {
    name: 'Bos Freelance',
    avatar: AVATARS.bos,
    role: 'Klien Desain & Konten',
  },
};

export const HOUSING_LEVELS: HousingLevel[] = [
  {
    level: 1,
    title: 'LEVEL 1 - KOSAN (AWAL)',
    placeName: 'Kos Mawar Kamar 04',
    monthlyRent: 500000,
    upgradeCost: 0,
    minDay: 1,
    minWeek: 1,
    energyBonusOnSleep: 0,
    overthinkReliefOnSleep: 0,
    changesSummary: 'Kamar kos 3x3m sederhana: kasur single, meja laptop, nakas, rak buku kecil, kulkas mini.',
    description:
      'Kamar awal sederhana berlantai kayu hangat dengan kasur single, meja belajar, rak barang, kulkas mini, keset pintu, dan jendela kayu.',
  },
  {
    level: 2,
    title: 'LEVEL 2 - KOSAN PREMIUM',
    placeName: 'Kos Mawar Kamar 10 (Lebih Gede)',
    monthlyRent: 750000,
    upgradeCost: 350000,
    minDay: 7,
    minWeek: 1,
    energyBonusOnSleep: 12,
    overthinkReliefOnSleep: 10,
    changesSummary: 'Kamar 1.5x lebih luas + Kasur double & lemari pakaian + Kursi putar + AC + Sofa santai + Kulkas 2 pintu',
    description:
      'Kamar studio jauh lebih lega berdinding sage estetik: kasur double + guling, lemari pakaian 2 pintu, kursi kerja putar, rak buku tinggi, AC dingin, sofa baca, dan kulkas 2 pintu.',
  },
  {
    level: 3,
    title: 'LEVEL 3 - APARTEMEN STUDIO',
    placeName: 'Apartemen Mawar Lantai 5',
    monthlyRent: 1250000,
    upgradeCost: 1500000,
    minDay: 18,
    minWeek: 3,
    energyBonusOnSleep: 18,
    overthinkReliefOnSleep: 15,
    changesSummary: 'Apartemen marmer modern + Ruang tamu Sofa & Smart TV + Dapur L lengkap + Setup dual monitor + Balkon kota',
    description:
      'Apartemen modern berlantai marmer mengkilap dengan jendela panoramic view kota, ruang tidur queen, ruang tamu dengan sofa & Smart TV, dapur lengkap berwastafel & kompor, meja dual-monitor, serta balkon.',
  },
  {
    level: 4,
    title: 'LEVEL 4 - APARTEMEN 1BR MEWAH',
    placeName: 'Apartemen 1BR · Tower Melati',
    monthlyRent: 2100000,
    upgradeCost: 3200000,
    minDay: 35,
    minWeek: 5,
    energyBonusOnSleep: 24,
    overthinkReliefOnSleep: 20,
    changesSummary: 'Apartemen 2 ruangan terpisah + Kamar tidur privat & pintu KM + Ruang keluarga Sofa L + Kitchen set & meja makan',
    description:
      'Unit 1 kamar tidur bersekat kayu kaca modern: kamar tidur king privat lengkap lemari & kamar mandi dalam, ruang keluarga mewah dengan sofa L & TV 65", dapur lengkap dengan bar makan, serta ruang kerja eksekutif.',
  },
  {
    level: 5,
    title: 'LEVEL 5 - RUMAH IMPIAN',
    placeName: 'Rumah Impian 2 Lantai',
    monthlyRent: 3500000,
    upgradeCost: 6500000,
    minDay: 60,
    minWeek: 9,
    energyBonusOnSleep: 32,
    overthinkReliefOnSleep: 28,
    changesSummary: 'Rumah megah 2 lantai + Tangga kaca & ruang tamu besar + Dapur island & meja makan + Garasi mobil + Taman berpagar',
    description:
      'Rumah 2 lantai penuh: Lantai 1 berisi foyer pintu ganda, ruang tamu mewah, ruang makan keluarga, dapur island modern, tangga kayu kaca & garasi berpagar; Lantai 2 kamar master loft luas menghadap taman.',
  },
];

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'kipas_silent',
    name: 'Kipas Angin Silent',
    price: 120000,
    category: 'nyaman',
    desc: 'Biar kamar gak pengap pas siang terik.',
    icon: '🌀',
  },
  {
    id: 'lampu_warm',
    name: 'Lampu Tidur Warm',
    price: 85000,
    category: 'estetik',
    desc: 'Bikin kamar lebih tenang pas jam 2 pagi.',
    icon: '💡',
  },
  {
    id: 'kasur_tebal',
    name: 'Topper Kasur Empuk',
    price: 260000,
    category: 'nyaman',
    desc: 'Bangun tidur gak pegel-pegel lagi.',
    icon: '🛏️',
  },
  {
    id: 'kulkas_mini',
    name: 'Stok Kulkas Mini',
    price: 190000,
    category: 'nyaman',
    desc: 'Isi 4 porsi makanan siap santap di kulkas.',
    icon: '🧊',
  },
  {
    id: 'tanaman_monstera',
    name: 'Tanaman Hias Sudut',
    price: 75000,
    category: 'estetik',
    desc: 'Bikin sudut kamar terasa hidup dan adem.',
    icon: '🪴',
  },
  {
    id: 'poster_vinyl',
    name: 'Poster & Rak Dinding',
    price: 95000,
    category: 'estetik',
    desc: 'Sentuhan personal biar kosan gak kaku.',
    icon: '🖼️',
  },
  {
    id: 'meja_setup',
    name: 'Stand Laptop & Lampu Meja',
    price: 210000,
    category: 'kerja',
    desc: 'Nge-freelance tengah malem jadi lebih fokus.',
    icon: '💻',
  },
  {
    id: 'powerbank_pro',
    name: 'Powerbank Fast Charge',
    price: 165000,
    category: 'kerja',
    desc: 'HP aman pas narik ojek seharian di luar.',
    icon: '🔋',
  },
];

export const WARUNG_MENU: WarungItem[] = [
  {
    id: 'indomie_telor',
    name: 'Indomie Goreng Telor',
    price: 14000,
    icon: '🍜',
    desc: 'Penyelamat akhir bulan paling setia.',
    energyGain: 24,
    overthinkGain: -5,
  },
  {
    id: 'nasi_warteg',
    name: 'Nasi Ayam Suwir + Tempe',
    price: 20000,
    icon: '🍛',
    desc: 'Porsi ngenyangin sampai malem.',
    energyGain: 34,
    overthinkGain: -8,
  },
  {
    id: 'ayam_geprek',
    name: 'Nasi Ayam Geprek Sambel Ijo',
    price: 25000,
    icon: '🍗',
    desc: 'Pedesnya bikin lupa sejenak sama cicilan.',
    energyGain: 40,
    overthinkGain: -10,
  },
  {
    id: 'kopi_sachet',
    name: 'Es Kopi Susu Gula Aren',
    price: 12000,
    icon: '☕',
    desc: 'Melek lagi buat lanjut kerja atau nge-chat.',
    energyGain: 18,
    overthinkGain: 2,
  },
  {
    id: 'es_teh',
    name: 'Es Teh Manis Jumbo',
    price: 6000,
    icon: '🥤',
    desc: 'Segar murah meriah abis panas-panasan.',
    energyGain: 10,
    overthinkGain: -4,
  },
  {
    id: 'gorengan',
    name: 'Paket Gorengan Hangat (5 pcs)',
    price: 10000,
    icon: '🥟',
    desc: 'Tahu isi, bakwan, sama cabe rawit.',
    energyGain: 16,
    overthinkGain: -3,
  },
];

export const NEIGHBOR_SECRET_POOLS: Record<
  Gender,
  Record<NeighborId, { names: string[]; personality: string; avatar: string }>
> = {
  cewek: {
    sebelah: {
      names: ['Adit'],
      personality: 'Anak kos cowok yang suka mabar, kadang minjem uang, dan suka keluar malem.',
      avatar: AVATARS.cowokSebelah,
    },
    warung: {
      names: ['Dimas', 'Fajar'],
      personality: 'Santai, humoris, hafal jam makan kamu tiap hari.',
      avatar: AVATARS.cowokWarung,
    },
    depan: {
      names: ['Dito'],
      personality: 'Tetangga cowok Kamar 03 yang kocak, suka nongkrong di teras, dan hobi foto-foto.',
      avatar: AVATARS.cowokDepan,
    },
  },
  cowok: {
    sebelah: {
      names: ['Adit'],
      personality: 'Tetangga cowok Kamar 05 yang santai, suka mabar, dan kadang minjem uang pas kepepet.',
      avatar: AVATARS.cowokSebelah,
    },
    warung: {
      names: ['Sasa', 'Melati'],
      personality: 'Ramah, gercep, selalu nyisihin gorengan hangat buat kamu.',
      avatar: AVATARS.cewekWarung,
    },
    depan: {
      names: ['Dito'],
      personality: 'Tetangga cowok Kamar 03 yang kocak, suka nongkrong di teras, dan solid pas butuh bantuan.',
      avatar: AVATARS.cowokDepan,
    },
  },
};

export const DAILY_MYSTERIES: MysteryNote[] = [
  {
    day: 1,
    title: 'Kotak Makanan di Depan Pintu',
    body: 'Pas buka pintu, ada bungkusan nasi hangat di keset. Gak ada nama pengirimnya. Tetangga sebelah pas ditanya cuma geleng-geleng.',
    source: 'pintu',
  },
  {
    day: 2,
    title: 'Catatan Kecil Dibawa Kucing Kos',
    body: 'Kucing oren ngeong di teras sambil bawa kertas terlipat di kalungnya: "jangan keluar jam 2 pagi".',
    source: 'kucing',
  },
  {
    day: 3,
    title: 'Suara Musik dari Kamar Sebelah',
    body: 'Dari balik jendela terdengar petikan gitar akustik pelan dari Kamar 05. Padahal Ibu Kos bilang kamar itu kosong dua minggu lalu.',
    source: 'jendela',
  },
  {
    day: 4,
    title: 'Sticky Note di Pintu Kulkas',
    body: 'Ada sticky note kuning nempel di kulkas: "buat kamu, jangan bilang siapa-siapa." Padahal kunci kamarmu selalu kamu bawa.',
    source: 'kulkas',
  },
];

export interface ChatTriggerScript {
  contactId: ContactId;
  message: string;
  choices: ChatChoice[];
}

export const CHAT_SCRIPTS: Record<ContactId, { message: string; choices: ChatChoice[] }[]> = {
  sebelah: [
    {
      message: 'Eh sorry banget kalau tadi kedengeran suara wajan dari sebelah, lagi laper jam segini.',
      choices: [
        {
          id: 's1a',
          text: 'Santai aja kak, malah jadi ikutan laper nih',
          replyFromNpc: 'Haha kebetulan masak agak banyak nih, entar kalau keluar kamar ambil aja ya di meja teras.',
          closenessDelta: 14,
          overthinkDelta: -5,
          toast: 'Kamar sebelah ternyata ramah banget.',
        },
        {
          id: 's1b',
          text: 'Gak papa kok, kamar aku juga belum tidur',
          replyFromNpc: 'Oh kirain udah istirahat. Baru pindah hari ini ya? Selamat datang di Kos Mawar.',
          closenessDelta: 10,
        },
        {
          id: 's1c',
          text: 'Iya lumayan kedengeran sih tadi',
          replyFromNpc: 'Maaf ya, besok-besok aku pelanin lagi deh biar gak ganggu.',
          closenessDelta: 3,
          overthinkDelta: 3,
        },
      ],
    },
    {
      message: 'Boleh minta tolong gak? Paketku nyangkut di pagar depan, aku lagi nanggung kerjaan.',
      choices: [
        {
          id: 's2a',
          text: 'Boleh, bentar aku ambilin sekalian mau keluar',
          replyFromNpc: 'Wah makasih banyak ya! Beneran kebantu banget, nanti aku traktir kopi deh.',
          closenessDelta: 16,
          energyDelta: -4,
          overthinkDelta: -6,
        },
        {
          id: 's2b',
          text: 'Taruh depan pintu kamu aja ya?',
          replyFromNpc: 'Iya taruh situ aja gapapa, makasih banget udah mau bantuin.',
          closenessDelta: 11,
          energyDelta: -4,
        },
        {
          id: 's2c',
          text: 'Waduh aku lagi capek banget nih baru rebahan',
          replyFromNpc: 'Oh oke gapapa, nanti aku turun sendiri pas beres.',
          closenessDelta: -4,
        },
      ],
    },
    {
      message: 'Eh, kamu lagi denger suara musik pelan gitu gak sih? Kok vibes kosan malem ini adem banget.',
      choices: [
        {
          id: 's3a',
          text: 'Iya kedengeran, itu kamu yang muter ya?',
          replyFromNpc: 'Hehe ketahuan ya. Kapan-kapan ngobrol di teras yuk kalau lagi gak sibuk.',
          closenessDelta: 15,
          overthinkDelta: -8,
        },
        {
          id: 's3b',
          text: 'Bikin tenang sih lagunya, judulnya apa?',
          replyFromNpc: 'Nanti aku kirim playlist-nya deh, cocok buat nemenin nugas atau kerja malem.',
          closenessDelta: 13,
          overthinkDelta: -6,
        },
        {
          id: 's3c',
          text: 'Kurang merhatiin sih, lagi fokus ngejar kerjaan',
          replyFromNpc: 'Semangat ya kerjanya, jangan lupa minum air putih.',
          closenessDelta: 5,
        },
      ],
    },
  ],
  warung: [
    {
      message: 'Hari ini warung baru mateng ayam suwir sama tahu crispy nih, mampir gak?',
      choices: [
        {
          id: 'w1a',
          text: 'Sisihin 1 porsi dong, bentar lagi aku ke situ!',
          replyFromNpc: 'Siap aman! Udah aku bungkusin paling banyak sambelnya biar gak keabisan.',
          closenessDelta: 14,
          overthinkDelta: -5,
        },
        {
          id: 'w1b',
          text: 'Nanti maleman ya, lagi nunggu kerjaan kelar',
          replyFromNpc: 'Oke kabarin aja, warung kan buka 24 jam buat anak kos sini.',
          closenessDelta: 9,
        },
        {
          id: 'w1c',
          text: 'Lagi ngirit dulu hari ini hehe',
          replyFromNpc: 'Yaelah santai, kalau laper mampir aja ngopi-ngopi dulu di bangku depan.',
          closenessDelta: 8,
        },
      ],
    },
    {
      message: 'Tadi ada orang nanyain penghuni Kamar 04 udah makan apa belum. Kamu kenal?',
      choices: [
        {
          id: 'w2a',
          text: 'Hah serius? Ciri-cirinya gimana?',
          replyFromNpc: 'Anaknya kalem, sering lewat malem bawa laptop. Kayaknya tetangga kos kamu deh.',
          closenessDelta: 12,
          overthinkDelta: 2,
        },
        {
          id: 'w2b',
          text: 'Palingan kurir atau temen kos, makasih infonya ya',
          replyFromNpc: 'Siap, pokoknya kalau butuh apa-apa di depan bilang aja.',
          closenessDelta: 10,
        },
        {
          id: 'w2c',
          text: 'Gak tau deh, cuekin aja',
          replyFromNpc: 'Haha oke sip, kabarin kalau mau pesen makan.',
          closenessDelta: 2,
        },
      ],
    },
  ],
  depan: [
    {
      message: 'Woy kamar 04! Udah bangun belum? Bareng yuk ke depan, sekalian cari sarapan.',
      choices: [
        {
          id: 'd1a',
          text: 'Gass! Tunggu 5 menit depan teras ya',
          replyFromNpc: 'Mantap, cepetan ya keburu tukang bubur pindah mangkal!',
          closenessDelta: 15,
          energyDelta: -3,
          overthinkDelta: -7,
        },
        {
          id: 'd1b',
          text: 'Titip es kopi satu dong, nanti aku transfer',
          replyFromNpc: 'Beres, gampang lah urusan segitu mah. Bentar aku anter depan pintu.',
          closenessDelta: 12,
          moneyDelta: -12000,
          energyDelta: 12,
        },
        {
          id: 'd1c',
          text: 'Duluan aja, aku masih mau tidur bentar',
          replyFromNpc: 'Oke siap bos, hati-hati kesiangan narik orderan.',
          closenessDelta: 3,
        },
      ],
    },
    {
      message: 'Eh barusan ada kerjaan dadakan butuh orang nge-handle data kecil-kecilan, mau aku lempar ke kamu?',
      choices: [
        {
          id: 'd2a',
          text: 'Mau banget! Lumayan banget buat tambah-tambah',
          replyFromNpc: 'Nah gitu dong sat-set! Nih beres langsung cair ya.',
          closenessDelta: 14,
          moneyDelta: 75000,
          energyDelta: -12,
          toast: 'Dapat tambahan transfer dari kerjaan dadakan!',
        },
        {
          id: 'd2b',
          text: 'Boleh kalau gak terlalu ribet deadline-nya',
          replyFromNpc: 'Santai gak ribet kok, lumayan buat makan dua hari.',
          closenessDelta: 11,
          moneyDelta: 55000,
          energyDelta: -8,
        },
        {
          id: 'd2c',
          text: 'Skip dulu deh, takut gak kepegang',
          replyFromNpc: 'Yaudah aku lempar ke anak kamar ujung dulu ya.',
          closenessDelta: 2,
        },
      ],
    },
  ],
  ibu_kos: [
    {
      message: 'Dek, jangan lupa pintu pagar depan digembok ya kalau pulang di atas jam 10 malem.',
      choices: [
        {
          id: 'i1a',
          text: 'Siap Bu, nanti selalu aku pastiin kekunci',
          replyFromNpc: 'Alhamdulillah, makasih ya nak. Betah-betah di Kos Mawar.',
          overthinkDelta: -2,
        },
        {
          id: 'i1b',
          text: 'Baik Bu, oh iya kunci cadangan aman kan?',
          replyFromNpc: 'Aman kok, kalau kenapa-kenapa langsung WA Ibu aja ya.',
          overthinkDelta: -3,
        },
        {
          id: 'i1c',
          text: 'Oke Bu',
          replyFromNpc: 'Iya dek, jangan begadang terus.',
        },
      ],
    },
  ],
  bos: [
    {
      message: 'Halo, slot project freelance minggu ini udah kebuka di dashboard Kerja ya. Cek kalau sempet.',
      choices: [
        {
          id: 'b1a',
          text: 'Siap Mas, langsung aku cek sekarang',
          replyFromNpc: 'Oke mantap, ditunggu hasilnya biar langsung cair ke M-Banking.',
        },
        {
          id: 'b1b',
          text: 'Siap, nanti sore aku kerjain ya',
          replyFromNpc: 'Oke kabarin aja lewat tab Kerja pas udah siap.',
        },
        {
          id: 'b1c',
          text: 'Rate-nya aman kan Mas kali ini?',
          replyFromNpc: 'Aman, bahkan bisa dinego tipis kalau hasilnya rapi.',
        },
      ],
    },
  ],
};

export const SOSMED_TEMPLATES: Omit<FeedPost, 'id' | 'likes' | 'liked'>[] = [
  {
    authorId: 'komunitas',
    fallbackLabel: 'Naya (Kamar 02) 👧',
    timeAgo: '12m lalu',
    content: 'Abis bikin ayam suwir kemangi kebanyakan, nanti sore yang di lorong mampir aja ambil ya!',
    tag: '#AnakKosChronicles',
    comments: [{ author: 'Saka (Kamar 06) 🧑', text: 'Mantap Nay, aku titip satu porsi ya!' }],
  },
  {
    authorId: 'warung',
    fallbackLabel: 'Penjaga Warung Depan',
    timeAgo: '45m lalu',
    content: 'Gorengan baru diangkat masih ngebul. Anak kos yang cuma modal niat tapi dompet tipis tetep boleh mampir.',
    tag: '#Warung24Jam',
    comments: [{ author: 'Dito (Kamar 03) 👦', text: 'Otw! Sisihin bakwan 3!' }],
  },
  {
    authorId: 'depan',
    fallbackLabel: 'Dito (Kamar 03) 👦',
    timeAgo: '2j lalu',
    content: 'Baru tanggal segini saldo M-Banking udah kayak nomor antrian puskesmas. Semangat pejuang kosan!',
    tag: '#TanggalTua',
    comments: [{ author: 'Adit (Kamar 05) 👦', text: 'Relate banget bro, pinjem 50rb dulu lah haha' }],
  },
  {
    authorId: 'komunitas',
    fallbackLabel: 'Rara (Kamar 07) 👩',
    timeAgo: '3j lalu',
    content: 'Katanya malam ini ada potensi hujan deras plus ada info gosip baru dari teras depan. Siapin payung sama teh hangat ya!',
    tag: '#InfoCuaca',
    comments: [{ author: 'Kirana (Kamar 01) 👧', text: 'Pantesan anginnya adem banget dari sore.' }],
  },
  {
    authorId: 'komunitas',
    fallbackLabel: 'Saka (Kamar 06) 🧑',
    timeAgo: '5j lalu',
    content: 'Baru belajar racik es kopi susu di kafe depan gang. Yang mau nyobain mampir aja ke tab Kerja bagian Barista!',
    tag: '#GenZLife',
    comments: [{ author: 'Ibu Kos', text: 'Semangat terus ya anak-anak kos!' }],
  },
  {
    authorId: 'ibu_kos',
    fallbackLabel: 'Ibu Kos',
    timeAgo: '6j lalu',
    content: 'Kucing oren teras lagi seneng banget hari ini abis ditemenin Kirana dan anak kamar 04. Yang keluar masuk jangan lupa tutup pagar ya.',
    tag: '#KosMawar',
    comments: [],
  },
  {
    authorId: 'komunitas',
    fallbackLabel: 'Freelancer Indonesia',
    timeAgo: '7j lalu',
    content: 'Klien bilang "revisi dikit doang kak" tapi yang diubah warna, font, layout, sama konsep hidup.',
    tag: '#FreelanceLife',
    comments: [{ author: 'Bos Freelance', text: 'Haha yang penting invoice cair kan?' }],
  },
  {
    authorId: 'komunitas',
    fallbackLabel: 'Kirana (Kamar 01) 👧',
    timeAgo: '9j lalu',
    content: 'Duduk tenang di teras baca buku ditemenin si Oren tuh cara paling ampuh ngusir capek seharian.',
    tag: '#CeritaJalanan',
    comments: [],
  },
  {
    authorId: 'sebelah',
    fallbackLabel: 'Adit (Kamar 05) 👦',
    timeAgo: '14j lalu',
    content: 'Kadang tembok kosan setipis itu ya, sampe suara mabar atau notif HP sebelah bisa bikin gak kesepian.',
    tag: '#MalamKos',
    comments: [],
  },
];

export const UJIAN_SCENARIOS: Record<
  number,
  { title: string; story: string; cost: number; optA: string; optB: string }
> = {
  3: {
    title: 'Ujian Minggu ke-3: Laptop / HP Error Mendadak',
    story: 'Baru aja mau ngejar kerjaan, layar HP ngedip dan butuh servis ringan biar bisa tetep narik & chat.',
    cost: 150000,
    optA: 'Servis langsung biar lancar',
    optB: 'Akali sendiri dulu seadanya',
  },
  6: {
    title: 'Ujian Minggu ke-6: Iuran Lingkungan & Tagihan Kos',
    story: 'Ada iuran kebersihan gang kos plus tagihan air mendadak dari Ibu Kos.',
    cost: 180000,
    optA: 'Bayar lunas sekarang',
    optB: 'Minta kelonggaran bayar minggu depan',
  },
  9: {
    title: 'Ujian Minggu ke-9: Dilema Perantauan',
    story: 'Keluarga di rumah nanyain kabar dan nawarin pulang aja kalau di kota berat. Kamu udah sejauh ini bertahan.',
    cost: 0,
    optA: 'Yakinkan mereka kamu kuat & lanjut!',
    optB: 'Jujur lagi berat, minta dukungan doa',
  },
};
