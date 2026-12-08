import type { KosanChallengeDef, StoryChapter } from './types';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'c1_d1_pagi',
    order: 1,
    minDay: 1,
    minHour: 6,
    speakerId: 'ibu_kos',
    speakerName: 'Ibu Kos',
    getText: () =>
      'Dek, baru pindahan ya? Kos Mawar ini emang agak aneh, tapi betah kok. Kalo ada apa-apa, bilang ibu aja ya.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Iya Bu, makasih ya, Ibu baik banget!',
        outcomeReply:
          'Alhamdulillah kalau gitu. Ibu seneng punya anak kos yang ramah kayak kamu!',
        reputationDelta: 10,
        setPathMood: 'baik',
        toast: 'Ibu Kos senyum senang, reputasimu naik!',
      },
      {
        id: 'B',
        text: 'Iya Bu, btw kosan ini aman kan?',
        outcomeReply:
          'Ibu Kos agak kaget lalu pelan berbisik: "Aman kok Dek, asal jangan keluar jam 2 pagi aja."',
        reputationDelta: 4,
        unlockMysteryDay: 2,
        toast: 'Misteri baru: Larangan keluar jam 2 pagi!',
      },
      {
        id: 'C',
        text: 'Iya.',
        outcomeReply:
          'Ibu Kos tampak sedikit kecewa mendengar jawaban singkatmu lalu pergi ke ruang depan.',
        reputationDelta: -12,
        setPathMood: 'cuek',
        toast: 'Ibu Kos kecewa dengan sikap cuekmu.',
      },
    ],
  },
  {
    id: 'c2_d1_malam',
    order: 2,
    minDay: 1,
    minHour: 19,
    speakerId: 'sebelah',
    speakerName: 'Suara Ketokan Pintu',
    getText: () =>
      'TOK TOK TOK! Ada yang ketok pintu kamu jam 23:00 malam. Di luar lorong terdengar langkah kaki pelan.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Buka Pintu',
        outcomeReply:
          'Ternyata tidak ada siapa-siapa! Hanya ada bungkusan makanan hangat + kertas kecil bertuliskan "Buat kamu."',
        reputationDelta: 6,
        fridgeFoodDelta: 1,
        closenessSebelahDelta: 8,
        unlockMysteryDay: 1,
        toast: 'Dapat 1 porsi makanan hangat misterius di depan pintu!',
      },
      {
        id: 'B',
        text: 'Intip dari jendela',
        outcomeReply:
          'Dari celah gorden, keliatan bayangan seseorang bawa piring buru-buru lari masuk ke Kamar 05!',
        reputationDelta: 4,
        closenessSebelahDelta: 10,
        unlockMysteryDay: 1,
        toast: 'Kamu melihat bayangan dari Kamar 05!',
      },
      {
        id: 'C',
        text: 'Pura-pura tidur, diemin aja',
        outcomeReply:
          'Kamu tarik selimut dan abaikan ketokan itu. Besok paginya, makanan itu sudah dingin di keset pintu.',
        reputationDelta: -4,
        overthinkDelta: 5,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c3_d2_kucing',
    order: 3,
    minDay: 2,
    minHour: 6,
    speakerId: 'kucing',
    speakerName: 'Kucing Kos',
    getText: () =>
      'Meong! Si Kucing Oren masuk ke kamar sambil bawa kertas kecil terlipat di mulutnya: "Jangan keluar jam 2 pagi."',
    getChoices: () => [
      {
        id: 'A',
        text: 'Kucing siapa sih ini, kok bisa bawa kertas?',
        outcomeReply:
          'Kucing oren cuma mengeong pelan lalu melompat pergi ke teras, seolah besok bakal balik bawa petunjuk baru.',
        reputationDelta: 4,
        unlockMysteryDay: 2,
      },
      {
        id: 'B',
        text: 'Oke, gue turutin deh, gak keluar jam 2 pagi.',
        outcomeReply:
          'Kucing oren mendengkur puas, lalu langsung meringkuk tidur nyenyak di karpet kamarmu.',
        reputationDelta: 8,
        overthinkDelta: -8,
        closenessSebelahDelta: 6,
        setPathMood: 'baik',
        toast: 'Kucing Kos merasa nyaman di kamarmu!',
      },
      {
        id: 'C',
        text: 'Ah, paling cuma bercanda. Gue keluar aja jam 2 pagi.',
        outcomeReply:
          'Malamnya pas kamu nekat keluar jam 2 pagi, lampu teras tiba-tiba kedip-kedip dan terdengar petikan musik pelan dari Kamar 05!',
        overthinkDelta: 10,
        setBroke2AmRule: true,
        unlockMysteryDay: 3,
        toast: 'Kejadian aneh terjadi tepat jam 2 pagi!',
      },
    ],
  },
  {
    id: 'c4_d3_ngaku',
    order: 4,
    minDay: 3,
    minHour: 6,
    speakerId: 'sebelah',
    speakerName: 'Nomor Tidak Dikenal (Kamar 05)',
    getText: (s) =>
      s.broke2AmRule
        ? 'Maaf ya kalau musik semalem pas jam 2 pagi bikin kaget... Oh iya, makanan kemarin enak gak? Aku gak berani ngasih langsung.'
        : 'Makanan tadi enak gak? Maaf ya, aku tidak berani ngasih langsung.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Kamu siapa? Kok tahu kamar gue?',
        outcomeReply:
          'Dia membalas pelan: "Aku Tetangga Kamar 05. Aku liat kamu sering telat makan, jadi aku kasih makanan."',
        reputationDelta: 6,
        closenessSebelahDelta: 12,
      },
      {
        id: 'B',
        text: 'Makasih ya, enak banget!',
        outcomeReply:
          'Dia langsung seneng banget: "Syukurlah cocok! Kenalin, gue Adit dari Kamar 05. Besok gue masakin lagi ya!"',
        reputationDelta: 10,
        closenessSebelahDelta: 18,
        fridgeFoodDelta: 1,
        unlockSebelahName: true,
        setPathMood: 'baik',
        toast: 'Kenal lebih dekat sama Adit di Kamar 05!',
      },
      {
        id: 'C',
        text: 'Jangan ngasih makanan lagi ya, gue takut.',
        outcomeReply:
          'Dia terlihat kecewa berat dan minta maaf. Selama 2 hari berikutnya, suasana Kamar 05 jadi hening banget.',
        reputationDelta: -8,
        closenessSebelahDelta: -10,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c5_d4_warung',
    order: 5,
    minDay: 4,
    minHour: 6,
    speakerId: 'warung',
    speakerName: 'Tante Warung',
    getText: (s) =>
      s.storyMoodScore >= 0
        ? 'Nak, Tante perhatiin kamu lumayan akrab ya sama anak Kamar 05? Tante ikut seneng liatnya.'
        : 'Dek, kamu kok kayaknya jarang keliatan ngobrol sama anak kos lain ya? Jangan terlalu nutup diri nak.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Iya Tante, mereka baik banget sama aku di sini',
        outcomeReply:
          'Tante Warung senyum lebar dan langsung ngebungkusin gorengan hangat gratis buat stok di kulkasmu!',
        reputationDelta: 8,
        fridgeFoodDelta: 1,
        closenessWarungDelta: 10,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Masih adaptasi aja kok Tante, pelan-pelan',
        outcomeReply:
          'Pelan-pelan aja nak, yang penting jangan sampai telat makan.',
        reputationDelta: 3,
        closenessWarungDelta: 6,
      },
      {
        id: 'C',
        text: 'Emang lebih enak sendiri sih Tante, gak ribet',
        outcomeReply:
          'Tante cuma mengangguk pelan sambil merapikan dagangan di rak warung.',
        reputationDelta: -6,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c6_d5_kucing_pemilik',
    order: 6,
    minDay: 5,
    minHour: 6,
    speakerId: 'ibu_kos',
    speakerName: 'Ibu Kos',
    getText: () =>
      'Dek, pemilik asli si Kucing Oren barusan datang ke kosan mau ngajak kucingnya pulang sebentar. Kamu setuju gak?',
    getChoices: () => [
      {
        id: 'A',
        text: 'Boleh dibawa pulang dulu Bu, titip salam buat si Oren',
        outcomeReply:
          'Pemiliknya berterima kasih banget dan janji bakal sering ajak si Oren main lagi ke teras kos.',
        reputationDelta: 8,
        closenessSebelahDelta: 8,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Jangan dong Bu, udah jadi temen di kamar terus...',
        outcomeReply:
          'Untung pemiliknya baik hati dan ngizinin si Oren tetep tinggal nemenin anak-anak kos di sini.',
        reputationDelta: -2,
        overthinkDelta: -5,
      },
      {
        id: 'C',
        text: 'Terserah aja Bu, bukan kucing aku juga',
        outcomeReply:
          'Ibu Kos agak kaget dengar jawabanmu yang dingin, lalu pamit ke teras.',
        reputationDelta: -8,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c7_d6_matilampu',
    order: 7,
    minDay: 6,
    minHour: 6,
    speakerId: 'sebelah',
    speakerName: 'Adit (Kamar 05)',
    getText: (s) =>
      s.storyMoodScore >= 0
        ? 'Eh, hujan deras bikin listrik kos mati nih! Aku lagi nyeduh mie panas di teras, mau gabung sambil nunggu lampu nyala?'
        : 'Listrik kos lagi padam nih gara-gara ujan gede. Kamu aman di dalem kamar?',
    getChoices: () => [
      {
        id: 'A',
        text: 'Gass ikut ngumpul di teras! Lumayan ngobrol bentar',
        outcomeReply:
          'Kalian ngobrol di bawah lampu darurat teras sambil ketawa kecil, bikin kepala jauh lebih ringan.',
        reputationDelta: 8,
        closenessSebelahDelta: 14,
        overthinkDelta: -10,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Aman kok, ini aku pinjemin senter HP buat di lorong',
        outcomeReply:
          'Makasih banyak ya, beneran ngebantu banget biar lorong gak gelap gulita.',
        reputationDelta: 6,
        closenessSebelahDelta: 8,
      },
      {
        id: 'C',
        text: 'Aman, aku mau langsung tidur aja',
        outcomeReply:
          'Kamu mengunci pintu rapat-rapat dalam gelap, sementara suara tawa kecil terdengar sepi dari teras.',
        reputationDelta: -6,
        overthinkDelta: 6,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c8_d7_bertahan_atau_pindah',
    order: 8,
    minDay: 7,
    minHour: 6,
    speakerId: 'sebelah',
    speakerName: 'Adit (Kamar 05)',
    getText: (s) =>
      s.storyMoodScore >= 0
        ? 'Jujur aku sempet kepikiran pindah kos ke luar kota minggu ini... tapi karena ada kamu yang selalu baik di sini, aku mutusin bertahan.'
        : 'Kayaknya aku gak cocok tinggal lama di sini... suasana kosan kerasa sepi banget. Aku lagi packing mau pindah.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Jangan pindah dulu dong, kan seru berjuang bareng di sini!',
        outcomeReply:
          'Dia terdiam sebentar lalu tersenyum hangat: "Iya, makasih ya udah bikin kosan ini kerasa kayak rumah."',
        reputationDelta: 10,
        closenessSebelahDelta: 16,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Semangat terus ya apapun keputusan kamu',
        outcomeReply:
          'Makasih banyak udah selalu kasih dukungan dari kamar sebelah.',
        reputationDelta: 4,
        closenessSebelahDelta: 6,
      },
      {
        id: 'C',
        text: 'Oh yaudah, hati-hati di jalan kalau pindah',
        outcomeReply:
          'Suasana berubah sedih. Jika kamu terlalu cuek terus, dia benar-benar berkemas meninggalkan Kamar 05.',
        reputationDelta: -10,
        moveOutSebelah: true,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c9_d8_overthinking',
    order: 9,
    minDay: 8,
    minHour: 6,
    speakerId: 'depan',
    speakerName: 'Temen Kamar 03',
    getText: () =>
      'Woy, umur 20-an gini kok tiap malem rasanya capek banget ya ngejar duit serabutan. Kamu pernah kepikiran pengen nyerah gak?',
    getChoices: () => [
      {
        id: 'A',
        text: 'Pernah banget, tapi pelan-pelan aja yang penting masih jalan',
        outcomeReply:
          'Setuju! Ngobrol sama kamu bikin beban hari ini serasa kebagi dua.',
        reputationDelta: 8,
        overthinkDelta: -8,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Yang penting saldo aman dulu baru mikir yang lain haha',
        outcomeReply:
          'Haha bener juga, cuan nomor satu biar gak pusing tanggal tua!',
        reputationDelta: 3,
      },
      {
        id: 'C',
        text: 'Gak usah lebay deh, semua orang juga capek',
        outcomeReply:
          'Temen Kamar 03 langsung canggung dan balik masuk ke kamarnya.',
        reputationDelta: -8,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c10_d9_kampung',
    order: 10,
    minDay: 9,
    minHour: 6,
    speakerId: 'ibu_kos',
    speakerName: 'Ibu Kos',
    getText: () =>
      'Nak, tadi Ibu bikin kue hangat. Ngomong-ngomong, orang rumah di kampung ada nelpon nanyain kabar?',
    getChoices: () => [
      {
        id: 'A',
        text: 'Ada Bu, makasih kuenya! Tadi udah kabarin mereka aku baik-baik aja',
        outcomeReply:
          'Bagus nak, sesibuk apapun di perantauan jangan lupa kasih kabar ke keluarga ya.',
        reputationDelta: 8,
        energyDelta: 12,
        overthinkDelta: -6,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Belum sempet nelpon Bu, nanti malem aku kabarin',
        outcomeReply:
          'Iya jangan lupa ya, ini kuenya makan dulu biar tambah tenaga.',
        reputationDelta: 4,
        energyDelta: 10,
      },
      {
        id: 'C',
        text: 'Males ditanya kapan sukses Bu, pusing',
        outcomeReply:
          'Ibu Kos menepuk bahumu pelan: "Pelan-pelan nak, semua ada waktunya."',
        reputationDelta: -2,
        overthinkDelta: 4,
      },
    ],
  },
  {
    id: 'c11_d10_rahasia_ibu',
    order: 11,
    minDay: 10,
    minHour: 6,
    speakerId: 'ibu_kos',
    speakerName: 'Ibu Kos',
    getText: () =>
      'Dek, jujur ibu udah tau soal kamu keluar jam 2 pagi dan makanan di depan pintu. Kamar 05 itu dulu kamar anak ibu... makanya ibu seneng liat penghuninya saling jagain.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Terharu banget Bu... makasih udah anggap kami kayak keluarga sendiri',
        outcomeReply:
          'Ibu Kos berkaca-kaca lalu tersenyum hangat: "Kos Mawar ini selalu jadi rumah kalian di kota."',
        reputationDelta: 10,
        overthinkDelta: -12,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Wah ternyata Ibu merhatiin semuanya ya, aman Bu kita saling jaga',
        outcomeReply:
          'Bagus nak, ibu selalu doain kelancaran rezeki kalian semua.',
        reputationDelta: 5,
      },
      {
        id: 'C',
        text: 'Oh gitu Bu... kirain kenapa-kenapa',
        outcomeReply:
          'Ibu Kos tersenyum tipis lalu kembali ke ruang tamu.',
        reputationDelta: -5,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c12_d10_tante_pensiun',
    order: 12,
    minDay: 10,
    minHour: 14,
    speakerId: 'warung',
    speakerName: 'Tante Warung',
    getText: () =>
      'Nak, bulan depan Tante ada rencana pengen pulang kampung istirahat. Sayang banget kalau warung 24 jam ini tutup gitu aja...',
    getChoices: () => [
      {
        id: 'A',
        text: 'Wah bakal kangen masakan Tante nih! Kabarin kalau butuh bantuan ya',
        outcomeReply:
          'Tante senyum penuh arti: "Justru Tante lagi nyari anak kos yang bisa dipercaya buat nerusin warung ini!"',
        reputationDelta: 8,
        closenessWarungDelta: 12,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Semoga sehat selalu Tante kalau nanti jadi mudik',
        outcomeReply:
          'Aamiin, makasih ya nak doanya!',
        reputationDelta: 4,
      },
      {
        id: 'C',
        text: 'Waduh kalau tutup nyari makan malem susah dong Tante',
        outcomeReply:
          'Haha tenang aja, pasti ada solusinya kok sebelum Tante berangkat.',
        reputationDelta: -2,
      },
    ],
  },
  {
    id: 'c13_d11_perasaan',
    order: 13,
    minDay: 11,
    minHour: 6,
    speakerId: 'sebelah',
    speakerName: 'Adit (Kamar 05)',
    getText: (s) =>
      s.neighbors.sebelah.movedOut
        ? 'Temen Kamar 03 mampir ke pintu: "Kamar 05 sekarang beneran sepi ya abis ditinggal pindah..."'
        : s.storyMoodScore >= 0
          ? 'Gak kerasa udah hampir 2 minggu kita bareng di lorong ini. Jujur... kamu orang pertama yang bikin aku nungguin tiap pagi di kos.'
          : 'Udah mau 2 minggu ya di kos ini. Rasanya tiap orang masih sibuk sama urusannya masing-masing.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Aku juga selalu seneng tiap ada kamu di kos, serius deh!',
        outcomeReply:
          'Pipinya sedikit memerah, lalu tersenyum pelan: "Makasih ya udah hadir di hari-hari beratku di sini."',
        reputationDelta: 10,
        closenessSebelahDelta: 18,
        overthinkDelta: -10,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Haha sama-sama berjuang, semangat terus ya kita!',
        outcomeReply:
          'Siap, pokoknya kalau ada apa-apa langsung ketok pintu aja ya.',
        reputationDelta: 5,
        closenessSebelahDelta: 10,
      },
      {
        id: 'C',
        text: 'Fokus kerja dulu aja, lagi gak mikirin hal lain',
        outcomeReply:
          'Dia mengangguk pelan mencoba mengerti, meski tatapannya sedikit murung.',
        reputationDelta: -6,
        setPathMood: 'cuek',
      },
    ],
  },
  {
    id: 'c14_d12_karir',
    order: 14,
    minDay: 12,
    minHour: 6,
    speakerId: 'bos',
    speakerName: 'Bos & Tante Warung',
    getText: () =>
      'Hari ini ada persimpangan besar buat hidupmu di kota: Bos nawarin posisi Staf Tetap Agency, sementara Tante Warung nawarin kamu pegang warungnya.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Siap pertimbangin serius tawaran kerja tetap atau usaha ini!',
        outcomeReply:
          'Langkah yang dewasa! Kamu bisa tentukan detail kontraknya langsung lewat chat dari Bos sekarang.',
        reputationDelta: 8,
        overthinkDelta: -6,
        setPathMood: 'baik',
      },
      {
        id: 'B',
        text: 'Liat peluang yang paling cuan buat nutup sewa kos',
        outcomeReply:
          'Realistis banget! Yang penting saldo M-Banking terus bertumbuh.',
        reputationDelta: 4,
      },
      {
        id: 'C',
        text: 'Jalanin aja dulu seadanya hari ini',
        outcomeReply:
          'Oke, santai dulu sambil lihat perkembangan hari ini.',
        reputationDelta: -2,
      },
    ],
  },
  {
    id: 'c15_d12_perayaan',
    order: 15,
    minDay: 12,
    minHour: 18,
    speakerId: 'ibu_kos',
    speakerName: 'Semua Penghuni Kos Mawar',
    getText: (s) =>
      s.storyMoodScore >= 0
        ? 'Malam ini Ibu Kos, Adit, dan anak-anak lorong ngajak makan bareng di teras merayakan kamu bertahan hebat di Kos Mawar!'
        : 'Malam ke-12 di Kos Mawar terasa tenang. Kamu duduk di kamar menatap perjalanan sejauh ini.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Bersyukur banget bisa kenal kalian semua di sini!',
        outcomeReply:
          'Semua bersorak kecil di teras! Perantauan masih panjang sampai Minggu 12, tapi kamu gak sendirian lagi.',
        reputationDelta: 10,
        energyDelta: 20,
        overthinkDelta: -15,
        closenessSebelahDelta: 12,
      },
      {
        id: 'B',
        text: 'Lanjut gas kejar target sampai Minggu 12 & Rumah Impian!',
        outcomeReply:
          'Semangat membara! Saatnya kumpulin tabungan dan upgrade hunianmu lebih tinggi lagi!',
        reputationDelta: 6,
        energyDelta: 15,
      },
      {
        id: 'C',
        text: 'Istirahat tenang di kamar sambil denger musik',
        outcomeReply:
          'Malam ditutup dengan damai sebelum menghadapi minggu-minggu berikutnya.',
        overthinkDelta: -8,
      },
    ],
  },
];

export const KOSAN_CHALLENGES: KosanChallengeDef[] = [
  {
    id: 'bayar_kos',
    icon: '🎯',
    title: 'Bayar Kos Minggu Ini',
    description: 'Bayar sewa kos Rp 500.000 ke Ibu Kos',
    target: 500000,
    unitLabel: 'Rp',
    rewardMoney: 50000,
    rewardSummary: 'Rp 50.000 Bonus + Reputasi Baik + Chat dari Ibu Kos',
    followUpContact: 'ibu_kos',
    followUpMessage:
      'Makasih ya Dek, udah bayar tepat waktu. Ibu kasih bonus kerupuk sama transfer balik Rp 50.000 buat uang jajan!',
  },
  {
    id: 'ngojek_3',
    icon: '🛵',
    title: 'Narik 3 Orderan Hari Ini',
    description: 'Selesaikan 3 orderan Ngojek Online di tab Kerja',
    target: 3,
    unitLabel: 'orderan',
    rewardMoney: 40000,
    rewardSummary: 'Rp 40.000 Bonus Driver + Reputasi Baik',
    followUpContact: 'depan',
    followUpMessage:
      'Gacor banget hari ini narik 3 orderan lancar! Nih ada insentif bonus Rp 40.000 masuk rekening!',
  },
  {
    id: 'chat_tetangga_3',
    icon: '💬',
    title: 'Kenalan Sama Tetangga',
    description: 'Bales chat Tetangga sebanyak 3 kali',
    target: 3,
    unitLabel: 'balasan',
    rewardMoney: 30000,
    rewardSummary: 'Rp 30.000 Bonus + Reputasi Baik + Energi +15',
    followUpContact: 'sebelah',
    followUpMessage:
      'Seneng banget makin sering ngobrol sama kamu di chat! Ini aku kirimin traktiran kopi Rp 30.000 ya.',
  },
  {
    id: 'hemat_3hari',
    icon: '🍜',
    title: 'Hemat 3 Hari',
    description: 'Jangan jajan di atas Rp 20.000 selama 3 hari',
    target: 3,
    unitLabel: 'hari',
    rewardMoney: 60000,
    rewardSummary: 'Rp 60.000 Cashback Hemat + Reputasi Baik',
    followUpContact: 'warung',
    followUpMessage:
      'Hebat banget 3 hari ini irit jajan! Tante kasih hadiah cashback anak kos Rp 60.000 nih!',
  },
  {
    id: 'dekor_2',
    icon: '🛋️',
    title: 'Beresin Kamar',
    description: 'Beli 2 barang dekorasi atau stok di Toko Kos HP',
    target: 2,
    unitLabel: 'barang',
    rewardMoney: 45000,
    rewardSummary: 'Rp 45.000 Bonus + Overthinking Turun',
    followUpContact: 'ibu_kos',
    followUpMessage:
      'Kamar kamu sekarang keliatan rapi dan estetik banget Dek! Ibu kasih potongan hadiah Rp 45.000 ya.',
  },
  {
    id: 'warung_2',
    icon: '🏪',
    title: 'Bantuin Tante Warung',
    description: 'Selesaikan shift Jaga Warung sebanyak 2 kali',
    target: 2,
    unitLabel: 'shift',
    rewardMoney: 50000,
    rewardSummary: 'Rp 50.000 Bonus Tante + Reputasi Baik',
    followUpContact: 'warung',
    followUpMessage:
      'Makasih banget udah rajin bantuin jaga warung! Nih bonus Rp 50.000 buat kamu.',
  },
  {
    id: 'jam2_2hari',
    icon: '🌙',
    title: 'Jangan Keluar Jam 2 Pagi',
    description: 'Jangan klik Pintu Keluar saat jam 02:00 selama 2 hari',
    target: 2,
    unitLabel: 'hari',
    rewardMoney: 35000,
    rewardSummary: 'Rp 35.000 Bonus + Tidur Lebih Nyenyak',
    followUpContact: 'ibu_kos',
    followUpMessage:
      'Alhamdulillah kamu patuh gak keluar jam 2 pagi. Malam di kosan jadi lebih tenang!',
  },
  {
    id: 'freelance_2',
    icon: '💻',
    title: 'Kejar Deadline Freelance',
    description: 'Selesaikan 2 project Freelance Desain/Konten',
    target: 2,
    unitLabel: 'project',
    rewardMoney: 75000,
    rewardSummary: 'Rp 75.000 Tip Klien + Reputasi Baik',
    followUpContact: 'bos',
    followUpMessage:
      'Hasil kerja kamu memuaskan klien terus! Ini ada bonus tambahan Rp 75.000 ya.',
  },
  {
    id: 'elus_kucing_3',
    icon: '🐈',
    title: 'Sayang Kucing Kos',
    description: 'Elus Kucing Kos di kamar sebanyak 3 kali',
    target: 3,
    unitLabel: 'kali',
    rewardMoney: 25000,
    rewardSummary: 'Rp 25.000 Rezeki Anak Baik + Overthinking Turun',
    followUpContact: 'sebelah',
    followUpMessage:
      'Si Oren keliatan seneng banget abis kamu elus terus! Makasih ya udah sayang sama dia.',
  },
  {
    id: 'kulkas_2',
    icon: '🧊',
    title: 'Makan Stok Kulkas',
    description: 'Hangatkan & makan makanan dari Kulkas 2 kali',
    target: 2,
    unitLabel: 'porsi',
    rewardMoney: 30000,
    rewardSummary: 'Rp 30.000 Bonus Sehat + Energi +20',
    followUpContact: 'ibu_kos',
    followUpMessage:
      'Bagus Dek rajin makan dari kulkas biar gak masuk angin. Jaga kesehatan terus ya!',
  },
];

import type { AditRandomStory, SecretAdmirerChapter } from './types';

export const ADIT_RANDOM_STORIES: AditRandomStory[] = [
  // --- ADIT (Cowok, Kamar 05) ---
  {
    id: 'adit_minjem_uang',
    characterId: 'adit',
    characterName: 'Adit',
    characterGender: 'cowok',
    characterRoom: 'Kamar 05',
    characterEmoji: '👦',
    title: 'Adit Minjem Uang',
    text: 'Bro, boleh pinjem Rp 50.000 gak? Dompet gue seret banget hari ini, besok pasti gue balikin plus bonus!',
    choices: [
      {
        id: 'A',
        text: 'Nih, Rp 50.000. Bayar besok ya Dit.',
        outcomeReply: 'Adit langsung tos: "Penyelamat! Besok gue transfer balik Rp 50.000 + bonus Rp 10.000!"',
        rewardLabel: 'Duit -Rp 50.000 (Besok balik Rp 60.000!)',
        moneyDelta: -50000,
        closenessDelta: 14,
        reputationDelta: 8,
        scheduleDelayed: { delayDays: 1, kind: 'adit_balikin_50k' },
      },
      {
        id: 'B',
        text: 'Gue juga lagi pas-pasan, sorry banget ya.',
        outcomeReply: 'Adit ngangguk maklum: "Oke gapapa bro, gue coba cari cara lain dulu."',
        rewardLabel: 'Duit Aman · Energi +5',
        energyDelta: 5,
        closenessDelta: -2,
      },
      {
        id: 'C',
        text: 'Boleh, tapi traktir kopi besok pagi ya!',
        outcomeReply: 'Adit ketawa: "Deal! Besok pagi gue beliin es kopi susu!"',
        rewardLabel: 'Kedekatan Adit +16 · Overthinking -8',
        closenessDelta: 16,
        overthinkDelta: -8,
      },
    ],
  },
  {
    id: 'adit_jam2_pagi',
    characterId: 'adit',
    characterName: 'Adit',
    characterGender: 'cowok',
    characterRoom: 'Kamar 05',
    characterEmoji: '👦',
    title: 'Adit Keluar Malem Jam 2 Pagi',
    text: 'Eh, lo belum tidur? Gue mau jalan bentar ke minimarket depan, temenin yuk daripada bosen!',
    choices: [
      {
        id: 'A',
        text: 'Gue temenin deh, sekalian cari angin malem.',
        outcomeReply: 'Adit nyengir lega: "Nah gitu dong! Nih gue beliin minuman dingin buat lo."',
        rewardLabel: 'Energi +8 · Kedekatan Adit +12',
        energyDelta: 8,
        closenessDelta: 12,
        reputationDelta: 4,
      },
      {
        id: 'B',
        text: 'Gak ah, gue ngantuk banget. Hati-hati ya.',
        outcomeReply: 'Adit ngangguk santai: "Oke bro, lanjut tidur gih biar besok fit."',
        rewardLabel: 'Energi +12',
        energyDelta: 12,
      },
      {
        id: 'C',
        text: 'Jam 2 pagi? Jangan keluar dulu deh, kata kucing kos jangan.',
        outcomeReply: 'Adit kaget: "Seriusan? Wah pantes lorong depan rada sepi malem ini."',
        rewardLabel: 'Misteri Baru Terbuka · Overthinking -6',
        overthinkDelta: -6,
        closenessDelta: 8,
        unlockMysteryDay: 2,
      },
    ],
  },
  {
    id: 'adit_lupa_kunci',
    characterId: 'adit',
    characterName: 'Adit',
    characterGender: 'cowok',
    characterRoom: 'Kamar 05',
    characterEmoji: '👦',
    title: 'Adit Lupa Bawa Kunci',
    text: 'TOK TOK! Bro, kunci kamar gue ketinggalan di dalem nih... boleh numpang duduk bentar sampe Ibu Kos bangun?',
    choices: [
      {
        id: 'A',
        text: 'Masuk aja Dit, istirahat dulu di karpet.',
        outcomeReply: 'Adit bersyukur banget dan janji besok nraktir Nasi Goreng!',
        rewardLabel: 'Besok Ditraktir Nasi Goreng · Kedekatan +15',
        closenessDelta: 15,
        reputationDelta: 8,
        scheduleDelayed: { delayDays: 1, kind: 'adit_traktir_nasgor' },
      },
      {
        id: 'B',
        text: 'Masuk aja, sekalian gue bikinin teh hangat.',
        outcomeReply: 'Adit terharu banget dan ngasih stok camilan ke kulkasmu.',
        rewardLabel: 'Stok Kulkas +1 · Kedekatan +14',
        fridgeFoodDelta: 1,
        closenessDelta: 14,
      },
      {
        id: 'C',
        text: 'Coba ketuk kamar Ibu Kos minta kunci cadangan dulu Dit.',
        outcomeReply: 'Adit garuk kepala lalu turun pelan nyari kunci cadangan.',
        rewardLabel: 'Energi +8',
        energyDelta: 8,
      },
    ],
  },

  // --- NAYA (Cewek, Kamar 02) ---
  {
    id: 'naya_kasih_makan',
    characterId: 'naya',
    characterName: 'Naya',
    characterGender: 'cewek',
    characterRoom: 'Kamar 02',
    characterEmoji: '👧',
    title: 'Naya Bagi Makanan Masakan Rumah',
    text: 'Hai! Aku baru aja dikirimin rendang sama ayam suwir dari rumah kebanyakan nih. Kamu mau makan bareng atau buat stok kulkas?',
    choices: [
      {
        id: 'A',
        text: 'Wah mau banget Nay! Makasih banyak, pas lagi laper!',
        outcomeReply: 'Naya senyum manis: "Seneng banget kalau cocok! Makan yang banyak ya biar kuat kerja."',
        rewardLabel: 'Energi +28 · Overthinking -10 · Kedekatan Naya +15',
        energyDelta: 28,
        overthinkDelta: -10,
        closenessDelta: 15,
        reputationDelta: 6,
      },
      {
        id: 'B',
        text: 'Boleh ditaruh kulkas buat bekal besok ya Nay?',
        outcomeReply: 'Naya rapihin kotak makannya: "Siap, udah aku pisahin 2 porsi buat di kulkas kamu ya!"',
        rewardLabel: 'Stok Kulkas +2 Porsi · Kedekatan Naya +12',
        fridgeFoodDelta: 2,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Aku udah makan barusan, makasih banyak niat baiknya Nay!',
        outcomeReply: 'Naya tetap ngasih kue kecil: "Buat camilan malem aja ya kalau gitu!"',
        rewardLabel: 'Energi +10 · Overthinking -6',
        energyDelta: 10,
        overthinkDelta: -6,
        closenessDelta: 8,
      },
    ],
  },
  {
    id: 'naya_curhat',
    characterId: 'naya',
    characterName: 'Naya',
    characterGender: 'cewek',
    characterRoom: 'Kamar 02',
    characterEmoji: '👧',
    title: 'Naya Curhat Soal Kerjaan',
    text: 'Boleh duduk bentar gak? Hari ini kerjaanku lagi numpuk banget sampe pengen nangis rasanya...',
    choices: [
      {
        id: 'A',
        text: 'Sini cerita aja Nay, aku dengerin kok sambil minum teh.',
        outcomeReply: 'Naya merasa jauh lebih tenang: "Makasih ya udah mau dengerin! Ini ada es kopi susu buat kamu."',
        rewardLabel: 'Energi +18 · Overthinking -12 · Kedekatan Naya +18',
        energyDelta: 18,
        overthinkDelta: -12,
        closenessDelta: 18,
        reputationDelta: 8,
      },
      {
        id: 'B',
        text: 'Semangat terus Nay! Kita semua lagi berjuang di kos ini kok.',
        outcomeReply: 'Naya ngangguk sambil senyum: "Iya bener banget, makasih ya udah nguatin!"',
        rewardLabel: 'Overthinking -10 · Kedekatan Naya +12',
        overthinkDelta: -10,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Istirahat dulu aja Nay, jangan dipaksain malem ini.',
        outcomeReply: 'Naya pamit balik ke Kamar 02 dengan perasaan lebih lega.',
        rewardLabel: 'Energi +8 · Kedekatan Naya +6',
        energyDelta: 8,
        closenessDelta: 6,
      },
    ],
  },
  {
    id: 'naya_ultah',
    characterId: 'naya',
    characterName: 'Naya',
    characterGender: 'cewek',
    characterRoom: 'Kamar 02',
    characterEmoji: '👧',
    title: 'Naya Ulang Tahun',
    text: 'Eh, hari ini aku ulang tahun lho! Aku beli bolu kecil buat dibagi-bagi ke anak kos. Ambil sepotong yuk!',
    choices: [
      {
        id: 'A',
        text: 'Selamat ulang tahun Nay! Nih aku patungan kado kecil Rp 20.000!',
        outcomeReply: 'Naya terharu banget dan ngasih kotak kue spesial + uang jajan balik!',
        rewardLabel: 'Stok Kulkas +2 · Energi +20 · Kedekatan Naya +22',
        moneyDelta: -20000,
        fridgeFoodDelta: 2,
        energyDelta: 20,
        closenessDelta: 22,
        reputationDelta: 10,
      },
      {
        id: 'B',
        text: 'Happy Birthday Naya! Semoga sehat selalu dan lancar rezekinya!',
        outcomeReply: 'Naya senyum lebar: "Aamiin, makasih banyak doanya! Makan kuenya yang banyak ya!"',
        rewardLabel: 'Energi +22 · Overthinking -10 · Kedekatan Naya +15',
        energyDelta: 22,
        overthinkDelta: -10,
        closenessDelta: 15,
      },
      {
        id: 'C',
        text: 'Wah HBD Nay! Boleh ambil dua potong buat nanti malem?',
        outcomeReply: 'Naya ketawa ramah: "Boleh banget dong, habisin aja!"',
        rewardLabel: 'Stok Kulkas +1 · Energi +14',
        fridgeFoodDelta: 1,
        energyDelta: 14,
        closenessDelta: 10,
      },
    ],
  },

  // --- SAKA (Cowok, Kamar 06) ---
  {
    id: 'saka_masak_bareng',
    characterId: 'saka',
    characterName: 'Saka',
    characterGender: 'cowok',
    characterRoom: 'Kamar 06',
    characterEmoji: '🧑',
    title: 'Saka Ngajak Masak Bareng',
    text: 'Eh, aku lagi mau masak nasi goreng kampung di dapur umum. Bahan-bahannya lengkap nih, mau masak bareng sekalian makan?',
    choices: [
      {
        id: 'A',
        text: 'Gass! Aku bantu potong bawang sama goreng telor ya Ka!',
        outcomeReply: 'Masakan kalian wangi semerbak satu kosan! Rasanya mantap banget!',
        rewardLabel: 'Energi +30 · Stok Kulkas +1 · Kedekatan Saka +16',
        energyDelta: 30,
        fridgeFoodDelta: 1,
        closenessDelta: 16,
        reputationDelta: 6,
      },
      {
        id: 'B',
        text: 'Boleh banget Ka, sisihin buat bekal kerja besok ya!',
        outcomeReply: 'Saka masukin porsi ekstra ke kotak makan rapi buat kamu.',
        rewardLabel: 'Stok Kulkas +2 Porsi · Kedekatan Saka +12',
        fridgeFoodDelta: 2,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Aku lagi beres-beres kamar nih Ka, nanti nyusul!',
        outcomeReply: 'Saka tetep nganterin sepiring hangat ke depan pintumu!',
        rewardLabel: 'Energi +18 · Overthinking -6',
        energyDelta: 18,
        overthinkDelta: -6,
        closenessDelta: 8,
      },
    ],
  },
  {
    id: 'saka_kerja_barista',
    characterId: 'saka',
    characterName: 'Saka',
    characterGender: 'cowok',
    characterRoom: 'Kamar 06',
    characterEmoji: '🧑',
    title: 'Saka Kasih Info Loker Barista',
    text: 'Eh, kafe tempatku part-time di depan gang lagi butuh Barista tambahan! Bayarannya lumayan gede. Kamu mau aku rekomendasiin?',
    choices: [
      {
        id: 'A',
        text: 'Mau banget Ka! Makasih udah inget sama aku!',
        outcomeReply: 'Saka langsung chat manajernya: "Aman, mulai sekarang kerja BARISTA udah kebuka di Tab Kerja!"',
        rewardLabel: 'Kerja Baru Terbuka: BARISTA ☕! · Kedekatan Saka +15',
        unlockBarista: true,
        closenessDelta: 15,
        reputationDelta: 6,
      },
      {
        id: 'B',
        text: 'Ajarin cara nyeduh es kopi susu dulu dong Ka!',
        outcomeReply: 'Saka ngajarin trik latte dan langsung daftarin namamu di shift Barista!',
        rewardLabel: 'Kerja Baru Terbuka: BARISTA ☕ · Energi +10',
        unlockBarista: true,
        energyDelta: 10,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Keren banget Ka, simpan aja info kontaknya buat jaga-jaga!',
        outcomeReply: 'Saka ngirim kontaknya: "Cek Tab Kerja aja ya kapanpun kamu siap!"',
        rewardLabel: 'Kerja Baru Terbuka: BARISTA ☕',
        unlockBarista: true,
        closenessDelta: 8,
      },
    ],
  },
  {
    id: 'saka_beresin_kamar',
    characterId: 'saka',
    characterName: 'Saka',
    characterGender: 'cowok',
    characterRoom: 'Kamar 06',
    characterEmoji: '🧑',
    title: 'Saka Bantuin Beresin Kamar',
    text: 'Aku liat kamu sibuk banget minggu ini. Ini ada promo voucher kuota murah & powerbank cadangan kalau HP kamu butuh dicas!',
    choices: [
      {
        id: 'A',
        text: 'Pas banget Ka, baterai & kuotaku lagi menipis! Makasih ya!',
        outcomeReply: 'Saka bantu pasang charger dan klaim promo kuota buat HP kamu.',
        rewardLabel: 'Baterai +30% · Kuota +25% · Kedekatan Saka +14',
        batteryDelta: 30,
        quotaDelta: 25,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Klaim kuotanya aja Ka, baterai masih aman kok!',
        outcomeReply: 'Kuota HP langsung nambah dan Saka kasih tips hemat baterai.',
        rewardLabel: 'Kuota +30% · Overthinking -6',
        quotaDelta: 30,
        overthinkDelta: -6,
        closenessDelta: 10,
      },
      {
        id: 'C',
        text: 'Aman Ka, simpan buat tetangga lain yang lebih butuh ya!',
        outcomeReply: 'Saka senyum kagum: "Baik banget sih kamu mikirin yang lain."',
        rewardLabel: 'Reputasi +8 · Kedekatan Saka +10',
        reputationDelta: 8,
        closenessDelta: 10,
      },
    ],
  },

  // --- RARA (Cewek, Kamar 07) ---
  {
    id: 'rara_gosip_ibu_kos',
    characterId: 'rara',
    characterName: 'Rara',
    characterGender: 'cewek',
    characterRoom: 'Kamar 07',
    characterEmoji: '👩',
    title: 'Rara Bawa Gosip Hangat',
    text: 'Eh eh denger gak?! Katanya minggu depan Ibu Kos mau bagi-bagi makanan gratis buat anak kos yang rajin jaga kebersihan teras lho!',
    choices: [
      {
        id: 'A',
        text: 'Seriusan Ra?! Yuk rapihin teras bareng biar kebagian!',
        outcomeReply: 'Rara ketawa seru: "Gass! Baru nyapu bentar eh Ibu Kos beneran ngasih uang jajan!"',
        rewardLabel: 'Duit +Rp 25.000 · Reputasi +8 · Kedekatan Rara +14',
        moneyDelta: 25000,
        reputationDelta: 8,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Haha info kamu selalu paling update ya Ra!',
        outcomeReply: 'Rara bangga banget lalu ngasih kamu sebungkus gorengan hangat.',
        rewardLabel: 'Energi +16 · Overthinking -8',
        energyDelta: 16,
        overthinkDelta: -8,
        closenessDelta: 10,
      },
      {
        id: 'C',
        text: 'Wah asik tuh, makasih infonya ya Ra!',
        outcomeReply: 'Rara ngacungin jempol sebelum lanjut keliling nyapa kamar lain.',
        rewardLabel: 'Overthinking -5 · Kedekatan Rara +6',
        overthinkDelta: -5,
        closenessDelta: 6,
      },
    ],
  },
  {
    id: 'rara_fotoin',
    characterId: 'rara',
    characterName: 'Rara',
    characterGender: 'cewek',
    characterRoom: 'Kamar 07',
    characterEmoji: '👩',
    title: 'Rara Minta Tolong Fotoin',
    text: 'Beb, tolong fotoin aku di teras dong! Cahaya sore lagi cakep banget buat update Sosmed nih!',
    choices: [
      {
        id: 'A',
        text: 'Siap Ra! Sini aku ambilin angle paling estetik!',
        outcomeReply: 'Rara seneng banget sama hasilnya dan langsung nge-tag akun kamu di Sosmed!',
        rewardLabel: 'Follower Sosmed +50 · Baterai -3 · Kedekatan Rara +14',
        followerDelta: 50,
        batteryDelta: -3,
        closenessDelta: 14,
        addSosmedPhotoPost: true,
      },
      {
        id: 'B',
        text: 'Foto bareng rame-rame aja yuk biar seru!',
        outcomeReply: 'Postingan kalian langsung rame disukai penghuni kos di Sosmed!',
        rewardLabel: 'Follower Sosmed +55 · Overthinking -10',
        followerDelta: 55,
        overthinkDelta: -10,
        closenessDelta: 16,
        addSosmedPhotoPost: true,
      },
      {
        id: 'C',
        text: 'Pake HP kamu ya Ra, bateraiku agak tipis!',
        outcomeReply: 'Rara ngangguk cepat dan langsung ngasih tips es teh manis buat kamu.',
        rewardLabel: 'Follower Sosmed +30 · Duit +Rp 10.000',
        followerDelta: 30,
        moneyDelta: 10000,
        closenessDelta: 10,
        addSosmedPhotoPost: true,
      },
    ],
  },
  {
    id: 'rara_ketinggalan_dompet',
    characterId: 'rara',
    characterName: 'Rara',
    characterGender: 'cewek',
    characterRoom: 'Kamar 07',
    characterEmoji: '👩',
    title: 'Rara Ketinggalan Dompet',
    text: 'Aduh malu banget! Dompetku ketinggalan di kamar pas lagi beli jajanan di warung. Boleh pinjem Rp 20.000 dulu gak?',
    choices: [
      {
        id: 'A',
        text: 'Nih pake dulu Rp 20.000 Ra, santai aja!',
        outcomeReply: 'Rara langsung lari ke kamar terus balikin Rp 25.000 plus kue manis!',
        rewardLabel: 'Duit +Rp 5.000 · Energi +10 · Kedekatan Rara +14',
        moneyDelta: 5000,
        energyDelta: 10,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Udah aku bayarin sekalian jajananmu Ra!',
        outcomeReply: 'Rara terharu banget dan bagiin separuh jajanan hangatnya buat kamu!',
        rewardLabel: 'Duit -Rp 20.000 · Energi +25 · Reputasi +10',
        moneyDelta: -20000,
        energyDelta: 25,
        reputationDelta: 10,
        closenessDelta: 18,
      },
      {
        id: 'C',
        text: 'Aku juga gak bawa cash Ra, coba transfer QRIS ke Tante Warung!',
        outcomeReply: 'Rara tepok jidat: "Eh iya ya bisa QRIS! Makasih udah ngingetin!"',
        rewardLabel: 'Overthinking -5 · Kedekatan Rara +8',
        overthinkDelta: -5,
        closenessDelta: 8,
      },
    ],
  },

  // --- DITO (Cowok, Kamar 03) ---
  {
    id: 'dito_mabar',
    characterId: 'dito',
    characterName: 'Dito',
    characterGender: 'cowok',
    characterRoom: 'Kamar 03',
    characterEmoji: '👦',
    title: 'Dito Ngajak Mabar Seru',
    text: 'Woy! Tim kita kurang satu orang nih buat turnamen santai. Login bentar yuk, kalau menang hadiahnya dibagi rata!',
    choices: [
      {
        id: 'A',
        text: 'Gass login Dit! Jangan jadi beban tim ya haha!',
        outcomeReply: 'Tim kalian juara 1! Dito langsung transfer bagian hadiahnya ke M-Banking kamu!',
        rewardLabel: 'Duit +Rp 35.000 · Kuota -10% · Kedekatan Dito +14',
        moneyDelta: 35000,
        quotaDelta: -10,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Main santai aja buat ngilangin penat!',
        outcomeReply: 'Ketawa ngakak bareng bikin stres kerjaan seharian langsung hilang!',
        rewardLabel: 'Overthinking -18 · Baterai -5 · Kedekatan Dito +12',
        overthinkDelta: -18,
        batteryDelta: -5,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Skip dulu Dit, lagi hemat kuota & baterai.',
        outcomeReply: 'Dito paham: "Siap bos, semangat ngejar cuan besok!"',
        rewardLabel: 'Energi +8',
        energyDelta: 8,
      },
    ],
  },
  {
    id: 'dito_teras',
    characterId: 'dito',
    characterName: 'Dito',
    characterGender: 'cowok',
    characterRoom: 'Kamar 03',
    characterEmoji: '👦',
    title: 'Dito Nongkrong di Teras',
    text: 'Nongkrong di teras yuk! Angin malem lagi seger banget nih, sekalian ngemil keripik bareng.',
    choices: [
      {
        id: 'A',
        text: 'Ayok! Bawa es teh sekalian biar makin santai.',
        outcomeReply: 'Kalian ngobrol seru di teras sampe lupa sama overthinking!',
        rewardLabel: 'Overthinking -20 · Energi +12 · Kedekatan Dito +12',
        overthinkDelta: -20,
        energyDelta: 12,
        closenessDelta: 12,
      },
      {
        id: 'B',
        text: 'Sekalian fotoin langit sore dong Dit, lagi bagus!',
        outcomeReply: 'Hasil jepretan Dito keren banget dan bikin followers Sosmedmu naik!',
        rewardLabel: 'Follower Sosmed +40 · Overthinking -12',
        followerDelta: 40,
        overthinkDelta: -12,
        closenessDelta: 12,
        addSosmedPhotoPost: true,
      },
      {
        id: 'C',
        text: 'Bentar aja ya Dit, abis itu mau lanjut istirahat.',
        outcomeReply: 'Duduk 15 menit di teras bikin pikiran lebih adem.',
        rewardLabel: 'Overthinking -10',
        overthinkDelta: -10,
      },
    ],
  },
  {
    id: 'dito_pindah_atau_stay',
    characterId: 'dito',
    characterName: 'Dito',
    characterGender: 'cowok',
    characterRoom: 'Kamar 03',
    characterEmoji: '👦',
    title: 'Dito Dapet Job Foto',
    text: 'Eh, aku dapet tawaran foto produk kafe deket sini tapi butuh asisten pegang lampu 30 menit. Mau ikut? Bayarannya lumayan!',
    choices: [
      {
        id: 'A',
        text: 'Mau banget Dit! Lumayan buat nambah uang kos!',
        outcomeReply: 'Kerjaan beres cepet banget! Dito langsung bagi fee asisten Rp 40.000 ke kamu.',
        rewardLabel: 'Duit +Rp 40.000 · Energi -10 · Kedekatan Dito +14',
        moneyDelta: 40000,
        energyDelta: -10,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Gas ikut sambil belajar teknik foto juga!',
        outcomeReply: 'Dapet bayaran plus ilmu foto keren buat update Sosmed!',
        rewardLabel: 'Duit +Rp 30.000 · Follower Sosmed +30',
        moneyDelta: 30000,
        followerDelta: 30,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Lain kali ajak lagi ya Dit, hari ini aku lagi capek.',
        outcomeReply: 'Dito ngangguk santai: "Oke siap, istirahat yang cukup ya!"',
        rewardLabel: 'Energi +10',
        energyDelta: 10,
      },
    ],
  },

  // --- KIRANA (Cewek, Kamar 01) ---
  {
    id: 'kirana_kucing',
    characterId: 'kirana',
    characterName: 'Kirana',
    characterGender: 'cewek',
    characterRoom: 'Kamar 01',
    characterEmoji: '👧',
    title: 'Kirana Nemuin Kucing Kos',
    text: 'Permisi... tadi si Kucing Oren duduk di depan pintuku sambil bawa lipatan kertas kecil di kalungnya. Kamu mau lihat bareng?',
    choices: [
      {
        id: 'A',
        text: 'Buka bareng yuk Kir, isinya tulisan apa tuh?',
        outcomeReply: 'Kertasnya berisi catatan hangat lama penghuni kos yang bikin kalian berdua senyum.',
        rewardLabel: 'Misteri Baru Terbuka · Overthinking -12 · Kedekatan Kirana +14',
        overthinkDelta: -12,
        unlockMysteryDay: 3,
        closenessDelta: 14,
      },
      {
        id: 'B',
        text: 'Kita kasih makan si Oren dulu yuk biar betah!',
        outcomeReply: 'Si Oren mendengkur manis banget dan Kirana ngasih kamu teh chamomile hangat.',
        rewardLabel: 'Overthinking -16 · Energi +12 · Reputasi +8',
        overthinkDelta: -16,
        energyDelta: 12,
        reputationDelta: 8,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Lucu banget si Oren! Aku elus sebentar ya.',
        outcomeReply: 'Kirana ikut senyum tenang melihat si Oren manja.',
        rewardLabel: 'Overthinking -10 · Kedekatan Kirana +8',
        overthinkDelta: -10,
        closenessDelta: 8,
      },
    ],
  },
  {
    id: 'kirana_baca_buku',
    characterId: 'kirana',
    characterName: 'Kirana',
    characterGender: 'cewek',
    characterRoom: 'Kamar 01',
    characterEmoji: '👧',
    title: 'Kirana Ajak Baca Buku Santai',
    text: 'Suasana teras lagi tenang banget. Aku bawa buku cerita ringan sama dua gelas teh hangat, mau duduk santai sebentar?',
    choices: [
      {
        id: 'A',
        text: 'Mau banget Kir, kepalaku lagi butuh suasana tenang.',
        outcomeReply: 'Baca santai ditemani teh hangat bikin pikiranmu langsung jernih lagi.',
        rewardLabel: 'Overthinking -22 · Energi +14 · Kedekatan Kirana +15',
        overthinkDelta: -22,
        energyDelta: 14,
        closenessDelta: 15,
      },
      {
        id: 'B',
        text: 'Boleh pinjem bukunya buat dibaca sebelum tidur nanti?',
        outcomeReply: 'Kirana langsung minjemin bukunya dengan senang hati.',
        rewardLabel: 'Overthinking -15 · Kedekatan Kirana +12',
        overthinkDelta: -15,
        closenessDelta: 12,
      },
      {
        id: 'C',
        text: 'Minum tehnya aja boleh ya Kir, lagi mau lanjut kerja.',
        outcomeReply: 'Kirana ngangguk lembut: "Tentu, semangat terus ya kerjanya."',
        rewardLabel: 'Energi +12 · Overthinking -6',
        energyDelta: 12,
        overthinkDelta: -6,
      },
    ],
  },
  {
    id: 'kirana_sakit',
    characterId: 'kirana',
    characterName: 'Kirana',
    characterGender: 'cewek',
    characterRoom: 'Kamar 01',
    characterEmoji: '👧',
    title: 'Kirana Minta Tolong Beliin Obat',
    text: 'Maaf ganggu... badanku agak meriang gak kuat ke warung depan. Boleh nitip beliin obat demam sama air hangat?',
    choices: [
      {
        id: 'A',
        text: 'Tunggu bentar Kir, aku langsung beliin ke depan sekarang!',
        outcomeReply: 'Kirana bersyukur banget dan langsung ganti biaya obat plus bonus Rp 30.000!',
        rewardLabel: 'Duit +Rp 30.000 · Reputasi +12 · Kedekatan Kirana +20',
        moneyDelta: 30000,
        reputationDelta: 12,
        closenessDelta: 20,
      },
      {
        id: 'B',
        text: 'Aku ada stok obat cadangan di kamar, ini buat kamu dulu.',
        outcomeReply: 'Kirana langsung lega dan ngasih buah segar buat stok kulkasmu.',
        rewardLabel: 'Stok Kulkas +2 · Reputasi +10 · Kedekatan Kirana +16',
        fridgeFoodDelta: 2,
        reputationDelta: 10,
        closenessDelta: 16,
      },
      {
        id: 'C',
        text: 'Aku bantu pesenin lewat ojek online aja biar cepet sampai ya.',
        outcomeReply: 'Kirana senyum maklum: "Makasih banyak udah bantuin pesenin ya."',
        rewardLabel: 'Reputasi +6 · Kedekatan Kirana +10',
        reputationDelta: 6,
        closenessDelta: 10,
      },
    ],
  },
];

// --- CERITA PENGAGUM RAHASIA (5 TAHAP, SELALU BERLAWANAN GENDER PLAYER) ---
export const SECRET_ADMIRER_CHAPTERS: SecretAdmirerChapter[] = [
  {
    stage: 1,
    minDay: 2,
    title: 'Bingkisan Misterius di Depan Pintu',
    giftBanner: 'Makanan Hangat x1 dari Pengagum Rahasiamu',
    getText: () =>
      'Pas kamu buka pintu kamar, ada kotak makanan hangat rapi di keset + kertas kecil: "Buat kamu, semangat ya hari ini! - Dari Pengagum Rahasiamu".',
    getChoices: () => [
      {
        id: 'A',
        text: 'Makan makanannya',
        outcomeReply:
          'Rasanya enak dan masih hangat banget! Perut kenyang, hati juga ikut adem.',
        rewardLabel: 'Makanan Hangat x1 · Energi +25 · Overthinking -8',
        energyDelta: 25,
        overthinkDelta: -8,
        closenessDelta: 15,
      },
      {
        id: 'B',
        text: 'Cari tahu siapa yang ngasih',
        outcomeReply:
          'Kamu ngintip ke lorong tapi udah sepi. Makanannya kamu simpan di kulkas sambil nyatet petunjuk ini.',
        rewardLabel: 'Makanan Hangat x1 (Stok Kulkas +1) · Catatan Misteri',
        fridgeFoodDelta: 1,
        closenessDelta: 10,
        unlockMysteryDay: 1,
      },
      {
        id: 'C',
        text: 'Diemin aja dulu',
        outcomeReply:
          'Kamu masukin makanannya ke kulkas buat jaga-jaga kalau nanti lapar malem.',
        rewardLabel: 'Makanan Hangat x1 (Stok Kulkas +1)',
        fridgeFoodDelta: 1,
        closenessDelta: 4,
      },
    ],
  },
  {
    stage: 2,
    minDay: 4,
    title: 'Pesan Dari Nomor Tidak Dikenal',
    giftBanner: 'Semangat & Teh Hangat (Energi +15 · Baterai +10%) dari Pengagum Rahasiamu',
    isUnknownChat: true,
    getText: () =>
      'Ada pesan masuk dari nomor tidak dikenal di HP kamu: "Halo, aku liat kamu tadi di teras, kamu keliatan capek ya. Jangan lupa istirahat."',
    getChoices: () => [
      {
        id: 'A',
        text: 'Balas: "Kamu siapa?"',
        outcomeReply:
          'Balasannya cepat muncul: "Rahasia dulu ya, nanti juga ketahuan kok. Jaga kesehatan selalu!"',
        rewardLabel: 'Energi +15 · Baterai +10% · Kedekatan +10',
        energyDelta: 15,
        batteryDelta: 10,
        closenessDelta: 10,
      },
      {
        id: 'B',
        text: 'Balas: "Makasih ya, kamu baik banget"',
        outcomeReply:
          'Dia membalas hangat: "Sama-sama! Seneng liat kamu tetep semangat tiap hari di kos ini."',
        rewardLabel: 'Energi +15 · Overthinking -12 · Kedekatan +16',
        energyDelta: 15,
        batteryDelta: 10,
        overthinkDelta: -12,
        closenessDelta: 16,
      },
      {
        id: 'C',
        text: 'Tidak dibalas',
        outcomeReply:
          'Kamu baca pesannya pelan lalu taruh HP di meja untuk lanjut istirahat.',
        rewardLabel: 'Energi +12 · Baterai +10%',
        energyDelta: 12,
        batteryDelta: 10,
        closenessDelta: 3,
      },
    ],
  },
  {
    stage: 3,
    minDay: 6,
    title: 'Es Kopi Susu & Foto Polaroid Blur',
    giftBanner: 'Kopi Susu x1 (Energi +20) dari Pengagum Rahasiamu',
    isPolaroidBlur: true,
    getText: () =>
      'Di depan pintu ada segelas Kopi Susu + kertas: "Kopi buat kamu yang lagi lembur. Semangat!" + ada foto polaroid yang blur banget, belum kelihatan jelas wajahnya.',
    getChoices: () => [
      {
        id: 'A',
        text: 'Simpan foto-nya',
        outcomeReply:
          'Kamu simpan foto polaroid itu di laci meja dan minum kopinya sampai melek lagi!',
        rewardLabel: 'Kopi Susu x1 (Energi +20) · Foto Disimpan · Kedekatan +15',
        energyDelta: 20,
        overthinkDelta: -8,
        closenessDelta: 15,
        savePolaroid: true,
      },
      {
        id: 'B',
        text: 'Tanya ke tetangga siapa yang ngasih',
        outcomeReply:
          'Semua tetangga cuma senyum-senyum penuh rahasia. Kopi susunya bikin tenagamu balik!',
        rewardLabel: 'Kopi Susu x1 (Energi +20) · Catatan Baru',
        energyDelta: 20,
        closenessDelta: 10,
        unlockMysteryDay: 4,
      },
      {
        id: 'C',
        text: 'Buang aja fotonya, minum kopinya',
        outcomeReply:
          'Kamu minum kopinya biar melek kerja, lalu merapikan meja.',
        rewardLabel: 'Kopi Susu x1 (Energi +20)',
        energyDelta: 20,
        closenessDelta: -4,
      },
    ],
  },
  {
    stage: 4,
    minDay: 8,
    title: 'Amplop Bantuan Di Saat Susah',
    giftBanner: 'Duit Rp 30.000 dari Pengagum Rahasiamu',
    getText: () =>
      'Pas lagi mikirin pengeluaran kos, tiba-tiba ada amplop rapi di depan pintu berisi uang Rp 30.000 + kertas: "Jangan bilang siapa-siapa ya, ini buat kamu."',
    getChoices: () => [
      {
        id: 'A',
        text: 'Terima dan pakai',
        outcomeReply:
          'Bantuan kecil di saat tepat ini bikin beban terasa jauh lebih ringan. Kamu bertekad membalas kebaikannya nanti.',
        rewardLabel: 'Duit +Rp 30.000 · Overthinking -10 · Kedekatan +15',
        moneyDelta: 30000,
        overthinkDelta: -10,
        closenessDelta: 15,
      },
      {
        id: 'B',
        text: 'Balikin ke Ibu Kos',
        outcomeReply:
          'Ibu Kos tersenyum tulus: "Bukan dari Ibu nak, tapi kalau itu buat kamu, simpan aja buat makan ya!"',
        rewardLabel: 'Duit +Rp 30.000 · Reputasi +12 · Kedekatan +10',
        moneyDelta: 30000,
        reputationDelta: 12,
        closenessDelta: 10,
      },
      {
        id: 'C',
        text: 'Cari tahu siapa yang ngasih dengan tanya ke semua tetangga',
        outcomeReply:
          'Belum ada yang ngaku, tapi salah satu tetangga terlihat salah tingkah pas ditanya!',
        rewardLabel: 'Duit +Rp 30.000 · Kedekatan +12',
        moneyDelta: 30000,
        closenessDelta: 12,
      },
    ],
  },
  {
    stage: 5,
    minDay: 11,
    title: 'Pengagum Rahasia Akhirnya Ngaku!',
    giftBanner: 'Paket Camilan Spesial (Stok Kulkas +2 & Energi +20) dari Pengagum Rahasiamu',
    getText: () =>
      'Sebenernya yang ngasih makanan, kopi, dan amplop itu aku. Aku suka liat kamu semangat terus di kos ini. Maaf ya kalau ganggu.',
    getChoices: (admirerName) => [
      {
        id: 'A',
        text: 'Balas: "Makasih ya, kamu baik banget!"',
        outcomeReply: `${admirerName} tersenyum lega banget: "Syukurlah kalau kamu gak keganggu! Mulai sekarang aku bakal sering nyapa langsung ya!"`,
        rewardLabel: `Kedekatan +++++ (${admirerName} jadi Pengagum Rahasia!) · Stok Kulkas +2 · Energi +20`,
        fridgeFoodDelta: 2,
        energyDelta: 20,
        overthinkDelta: -15,
        closenessDelta: 35,
        reputationDelta: 10,
      },
      {
        id: 'B',
        text: 'Balas: "Oh, jadi kamu ya. Makasih ya!"',
        outcomeReply: `${admirerName} tertawa pelan lega: "Hehe iya, makasih juga udah selalu nerima hadiahnya dengan baik!"`,
        rewardLabel: `Kedekatan +++ (${admirerName} jadi Pengagum Rahasia!) · Stok Kulkas +2 · Energi +20`,
        fridgeFoodDelta: 2,
        energyDelta: 20,
        overthinkDelta: -10,
        closenessDelta: 20,
        reputationDelta: 6,
      },
      {
        id: 'C',
        text: 'Balas: "Oh, oke. Makasih."',
        outcomeReply: `${admirerName} mengangguk sopan: "Sama-sama, semangat terus ya ngekos di sini!"`,
        rewardLabel: `Kedekatan + (${admirerName} tetap sopan) · Stok Kulkas +2 · Energi +20`,
        fridgeFoodDelta: 2,
        energyDelta: 20,
        closenessDelta: 8,
      },
    ],
  },
];


