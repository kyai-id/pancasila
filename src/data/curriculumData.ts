export type MeshSymbolType =
  | 'star'
  | 'pray'
  | 'chain'
  | 'heart'
  | 'tree'
  | 'handshake'
  | 'bull'
  | 'mic'
  | 'rice'
  | 'scales'
  | 'scroll'
  | 'book'
  | 'flag'
  | 'batik'
  | 'gift'
  | 'coin'
  | 'home'
  | 'rulebook'
  | 'clock'
  | 'school'
  | 'bow'
  | 'stop'
  | 'broom';

export interface ObstacleDef {
  rx: number;
  ry: number;
  rw: number;
  rh: number;
  label: string;
}

export interface PairDef {
  pairId: string;
  sourceMesh: MeshSymbolType;
  targetMesh: MeshSymbolType;
  color: string;
  sourceTitle: string;
  sourceInfo: string;
  targetTitle: string;
  targetInfo: string;
  connectSummary: string;
}

export interface ValveQuestionDef {
  levelTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  recommendation: string;
}

export interface LayoutDef {
  id: string;
  doorId: number;
  num: number;
  title: string;
  clue: string;
  difficulty: string;
  obstacles: ObstacleDef[];
  pairs: PairDef[];
  valveQuestion: ValveQuestionDef;
}

export interface DoorDef {
  doorId: number;
  cleanTitle: string;
  subtitle: string;
  themeColor: string;
  badgeText: string;
  emblemImage: string;
  layouts: LayoutDef[];
}

export interface LeaderboardRecord {
  name: string;
  className: '4A' | '4B' | '4C';
  score: number;
  door1Done: number;
  door2Done: number;
  projectDone: boolean;
  accuracy: number;
  completedAt: string;
  isDemo?: boolean;
  lastActivity?: string;
}

const ASSET_BASE = import.meta.env.BASE_URL || './';

export const GENERATED_ASSETS = {
  heroBackdrop: `${ASSET_BASE}src/assets/images/hero_backdrop_nusantara_1796120577662.jpg`,
  pancasilaEmblem: `${ASSET_BASE}src/assets/images/portal_pancasila_emblem_1796120576378.jpg`,
  aturanEmblem: `${ASSET_BASE}src/assets/images/portal_aturan_emblem_1796120585001.jpg`,
  proyekEmblem: `${ASSET_BASE}src/assets/images/portal_proyek_emblem_1796120583749.jpg`,
  gatePancasila: `${ASSET_BASE}src/assets/images/gate_nusantara_pancasila_1796123545049.jpg`,
  gateAturan: `${ASSET_BASE}src/assets/images/gate_nusantara_aturan_1796123545962.jpg`,
  gateProyek: `${ASSET_BASE}src/assets/images/gate_nusantara_proyek_1796123547606.jpg`,
};

export const DOORS_DATA: DoorDef[] = [
  {
    doorId: 1,
    cleanTitle: 'PANCASILA',
    subtitle: 'Lambang Sila, Tokoh Perumus & Sikap Baik',
    themeColor: '#F59E0B',
    badgeText: '6 Level',
    emblemImage: GENERATED_ASSETS.pancasilaEmblem,
    layouts: [
      {
        id: 'd1_l1',
        doorId: 1,
        num: 1,
        title: 'Lambang Sila 1 & 2',
        clue: 'Pasangkan Bintang & Rantai dengan sikap berdoa dan kasih sayang!',
        difficulty: 'Level 1',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l1_1',
            sourceMesh: 'star',
            targetMesh: 'pray',
            color: '#F59E0B',
            sourceTitle: 'Bintang Emas (Sila 1)',
            sourceInfo: 'Lambang Sila ke-1 tentang rajin beribadah kepada Tuhan.',
            targetTitle: 'Tangan Berdoa',
            targetInfo: 'Berdoa dengan tertib sesuai agama sebelum mulai belajar.',
            connectSummary: 'Sila 1 (Bintang Emas): Anak hebat rajin berdoa kepada Tuhan dan menghormati teman beribadah!'
          },
          {
            pairId: 'd1l1_2',
            sourceMesh: 'chain',
            targetMesh: 'heart',
            color: '#EC4899',
            sourceTitle: 'Rantai Emas (Sila 2)',
            sourceInfo: 'Lambang Sila ke-2 tentang saling menyayangi sesama teman.',
            targetTitle: 'Kasih Sayang Teman',
            targetInfo: 'Menjenguk dan mendoakan teman sekelas yang sedang sakit.',
            connectSummary: 'Sila 2 (Rantai Emas): Mata rantai bulat dan kotak artinya kita saling menyayangi dan menolong teman!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 1 · Sila 1 & 2',
          question: 'Apa arti mata rantai bulat dan kotak yang saling menyambung pada Sila ke-2?',
          options: [
            'Laki-laki dan perempuan saling tolong-menolong dengan rukun',
            'Laki-laki dan perempuan wajib berlomba mencari hadiah',
            'Semua warga harus berkumpul setiap hari Minggu',
            'Setiap siswa wajib membawa rantai ke sekolah'
          ],
          correctIndex: 0,
          recommendation: 'Ingat kembali makna lambang Rantai Emas tentang persaudaraan manusia.'
        }
      },
      {
        id: 'd1_l2',
        doorId: 1,
        num: 2,
        title: 'Lambang Sila 3, 4 & 5',
        clue: 'Pasangkan Beringin, Banteng, dan Padi Kapas dengan sikapnya!',
        difficulty: 'Level 2',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l2_1',
            sourceMesh: 'tree',
            targetMesh: 'handshake',
            color: '#10B981',
            sourceTitle: 'Pohon Beringin (Sila 3)',
            sourceInfo: 'Lambang Sila ke-3 tentang hidup rukun dan bersatu.',
            targetTitle: 'Jabat Tangan Rukun',
            targetInfo: 'Bergotong royong membersihkan halaman bersama teman dengan kompak.',
            connectSummary: 'Sila 3 (Pohon Beringin): Seperti pohon rindang, kita harus kompak bersatu dan gotong royong!'
          },
          {
            pairId: 'd1l2_2',
            sourceMesh: 'bull',
            targetMesh: 'mic',
            color: '#EF4444',
            sourceTitle: 'Kepala Banteng (Sila 4)',
            sourceInfo: 'Lambang Sila ke-4 tentang musyawarah atau diskusi bersama.',
            targetTitle: 'Mimbar Musyawarah',
            targetInfo: 'Berdiskusi memilih ketua kelas dengan tertib dan santun.',
            connectSummary: 'Sila 4 (Kepala Banteng): Masalah bersama diselesaikan lewat musyawarah dengan santun!'
          },
          {
            pairId: 'd1l2_3',
            sourceMesh: 'rice',
            targetMesh: 'scales',
            color: '#0EA5E9',
            sourceTitle: 'Padi & Kapas (Sila 5)',
            sourceInfo: 'Lambang Sila ke-5 tentang bersikap adil kepada semua.',
            targetTitle: 'Timbangan Adil',
            targetInfo: 'Membagi tugas piket secara adil kepada semua anggota.',
            connectSummary: 'Sila 5 (Padi & Kapas): Pangan dan sandang melambangkan keadilan bagi seluruh rakyat!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 2 · Sila 4',
          question: 'Bagaimana sikapmu saat usulmu tidak terpilih dalam musyawarah kelas?',
          options: [
            'Memaksa ketua kelas mengulang kembali pemungutan suara',
            'Menerima hasil keputusan bersama dengan hati ikhlas',
            'Meninggalkan ruang kelas karena merasa sangat kecewa',
            'Menolak ikut bekerja dalam kegiatan kelompok kelas'
          ],
          correctIndex: 1,
          recommendation: 'Pilih sikap yang menghargai hasil keputusan bersama dalam musyawarah.'
        }
      },
      {
        id: 'd1_l3',
        doorId: 1,
        num: 3,
        title: 'Tokoh Perumus Pancasila',
        clue: 'Hubungkan gagasan tokoh perumus Pancasila dengan perannya!',
        difficulty: 'Level 3',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l3_1',
            sourceMesh: 'scroll',
            targetMesh: 'mic',
            color: '#F97316',
            sourceTitle: 'Naskah Ir. Soekarno',
            sourceInfo: 'Tokoh yang mengusulkan nama Pancasila pada 1 Juni 1945.',
            targetTitle: 'Pidato 1 Juni 1945',
            targetInfo: 'Menyampaikan pidato lima dasar negara di sidang BPUPKI.',
            connectSummary: 'Ir. Soekarno berpidato pada 1 Juni 1945 dan memperkenalkan nama Pancasila!'
          },
          {
            pairId: 'd1l3_2',
            sourceMesh: 'scales',
            targetMesh: 'handshake',
            color: '#38BDF8',
            sourceTitle: 'Teladan Drs. Moh. Hatta',
            sourceInfo: 'Tokoh yang menjaga persatuan bangsa lewat musyawarah.',
            targetTitle: 'Rukun Menyatu Bangsa',
            targetInfo: 'Mengajak para tokoh berdiskusi demi keutuhan bangsa Indonesia.',
            connectSummary: 'Drs. Moh. Hatta mengutamakan persatuan seluruh rakyat Indonesia lewat musyawarah!'
          },
          {
            pairId: 'd1l3_3',
            sourceMesh: 'book',
            targetMesh: 'flag',
            color: '#A855F7',
            sourceTitle: 'Catatan Mr. Moh. Yamin',
            sourceInfo: 'Tokoh yang mengusulkan lima dasar negara pada 29 Mei 1945.',
            targetTitle: 'Dasar Indonesia Merdeka',
            targetInfo: 'Menulis gagasan dasar negara untuk kemerdekaan Indonesia.',
            connectSummary: 'Mr. Moh. Yamin menyampaikan usulan lima dasar negara secara lisan dan tertulis pada 29 Mei 1945!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 3 · Tokoh Perumus',
          question: 'Sikap apa yang patut kita contoh dari para tokoh perumus Pancasila?',
          options: [
            'Hanya mau berteman dengan teman satu daerah',
            'Memaksakan pendapat pribadi agar selalu menang sendiri',
            'Mengutamakan persatuan bangsa di atas kepentingan pribadi',
            'Menghindari diskusi kelompok saat mengerjakan tugas sekolah'
          ],
          correctIndex: 2,
          recommendation: 'Ingat teladan para tokoh yang selalu mendahulukan persatuan bangsa.'
        }
      },
      {
        id: 'd1_l4',
        doorId: 1,
        num: 4,
        title: 'Persatuan & Toleransi',
        clue: 'Sambungkan simbol bahasa, doa, batik, dan bantuan sesama!',
        difficulty: 'Level 4',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l4_1',
            sourceMesh: 'flag',
            targetMesh: 'mic',
            color: '#F43F5E',
            sourceTitle: 'Bendera & Bahasa',
            sourceInfo: 'Bahasa Indonesia memudahkan kita bicara dengan teman beda daerah.',
            targetTitle: 'Sapa Bahasa Indonesia',
            targetInfo: 'Memakai Bahasa Indonesia saat menyapa teman dari luar kota.',
            connectSummary: 'Bahasa Indonesia menyatukan kita semua saat mengobrol dengan teman dari berbagai daerah!'
          },
          {
            pairId: 'd1l4_2',
            sourceMesh: 'pray',
            targetMesh: 'heart',
            color: '#F59E0B',
            sourceTitle: 'Tangan Berdoa (Sila 1)',
            sourceInfo: 'Menghormati teman yang sedang beribadah sesuai agamanya.',
            targetTitle: 'Hati Toleransi',
            targetInfo: 'Tidak berisik ketika teman sedang berdoa atau beribadah.',
            connectSummary: 'Toleransi Beragama: Kita menjaga ketenangan dan menghormati teman yang sedang beribadah!'
          },
          {
            pairId: 'd1l4_3',
            sourceMesh: 'batik',
            targetMesh: 'tree',
            color: '#8B5CF6',
            sourceTitle: 'Batik Nusantara',
            sourceInfo: 'Bangga memakai dan melestarikan budaya asli Indonesia.',
            targetTitle: 'Pohon Persatuan',
            targetInfo: 'Memakai seragam batik daerah dengan rapi dan bangga.',
            connectSummary: 'Cinta Budaya: Memakai batik daerah dengan bangga memperkuat persatuan Indonesia (Sila 3)!'
          },
          {
            pairId: 'd1l4_4',
            sourceMesh: 'gift',
            targetMesh: 'chain',
            color: '#10B981',
            sourceTitle: 'Kotak Peduli Sesama',
            sourceInfo: 'Suka menolong warga yang sedang mengalami kesulitan.',
            targetTitle: 'Rantai Kemanusiaan',
            targetInfo: 'Menyisihkan uang saku untuk membantu korban bencana alam.',
            connectSummary: 'Kemanusiaan (Sila 2): Berbagi bantuan untuk korban bencana mempererat persaudaraan kita!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 4 · Sila 3',
          question: 'Ada murid baru dari luar pulau yang belum bisa bahasa daerahmu. Apa sikap terbaikmu?',
          options: [
            'Menertawakan cara bicaranya bersama teman di kelas',
            'Membiarkannya bermain sendirian di taman halaman sekolah',
            'Memaksanya langsung lancar berbicara bahasa daerah kita',
            'Mengajaknya mengobrol ramah dengan menggunakan Bahasa Indonesia'
          ],
          correctIndex: 3,
          recommendation: 'Gunakan bahasa pemersatu bangsa agar teman baru merasa diterima.'
        }
      },
      {
        id: 'd1_l5',
        doorId: 1,
        num: 5,
        title: 'Pancasila di Kehidupan',
        clue: 'Hubungkan simbol sila dengan kebiasaan jujur, hemat, dan rukun!',
        difficulty: 'Level 5',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l5_1',
            sourceMesh: 'star',
            targetMesh: 'pray',
            color: '#F59E0B',
            sourceTitle: 'Bintang Ketuhanan',
            sourceInfo: 'Berkata jujur dan berdoa karena Tuhan Maha Melihat.',
            targetTitle: 'Doa & Jujur',
            targetInfo: 'Berdoa dan jujur membayar jajanan meskipun tidak diawasi.',
            connectSummary: 'Sila 1: Anak yang beriman kepada Tuhan selalu rajin berdoa dan bersikap jujur di mana saja!'
          },
          {
            pairId: 'd1l5_2',
            sourceMesh: 'rice',
            targetMesh: 'coin',
            color: '#38BDF8',
            sourceTitle: 'Padi Kapas (Hemat)',
            sourceInfo: 'Tidak boros dan rajin menabung sejak masih kecil.',
            targetTitle: 'Koin Tabungan',
            targetInfo: 'Menyimpan sisa uang jajan ke dalam celengan rumah.',
            connectSummary: 'Sila 5: Hidup hemat dan rajin menabung uang saku adalah pengamalan sila kelima!'
          },
          {
            pairId: 'd1l5_3',
            sourceMesh: 'bull',
            targetMesh: 'handshake',
            color: '#EF4444',
            sourceTitle: 'Banteng Musyawarah',
            sourceInfo: 'Menyelesaikan urusan lingkungan lewat diskusi warga.',
            targetTitle: 'Sepakat Kerja Bakti',
            targetInfo: 'Berdiskusi menentukan jadwal bersih-bersih kampung bersama warga.',
            connectSummary: 'Sila 4: Berdiskusi menentukan jadwal kerja bakti membuat warga rukun dan kompak!'
          },
          {
            pairId: 'd1l5_4',
            sourceMesh: 'chain',
            targetMesh: 'gift',
            color: '#EC4899',
            sourceTitle: 'Rantai Kasih Sayang',
            sourceInfo: 'Melindungi teman dan gemar berbagi kepada sesama.',
            targetTitle: 'Berbagi Kebaikan',
            targetInfo: 'Menolong dan menghibur teman agar tidak saling mengejek.',
            connectSummary: 'Sila 2: Menyayangi, membela, dan berbagi dengan teman mencerminkan kemanusiaan yang adil!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 5 · Sila 5',
          question: 'Mengapa menghabiskan makan siang dan rajin menabung sesuai dengan Sila ke-5?',
          options: [
            'Karena sikap hemat menghargai kerja keras pembuat makanan',
            'Karena anak sekolah dilarang membeli makanan di kantin',
            'Karena semua uang tabungan wajib diserahkan kepada ketua',
            'Karena orang hemat tidak perlu membantu teman kesulitan'
          ],
          correctIndex: 0,
          recommendation: 'Ingat bahwa Sila ke-5 mengajarkan hidup hemat dan tidak boros.'
        }
      },
      {
        id: 'd1_l6',
        doorId: 1,
        num: 6,
        title: 'Pengamalan 5 Sila',
        clue: 'Tantangan Puncak! Pasangkan 5 lambang sila dengan simbolnya!',
        difficulty: 'Level 6',
        obstacles: [],
        pairs: [
          {
            pairId: 'd1l6_1',
            sourceMesh: 'star',
            targetMesh: 'pray',
            color: '#F59E0B',
            sourceTitle: 'Sila 1 · Bintang Emas',
            sourceInfo: 'Ketuhanan Yang Maha Esa: taat beribadah dan jujur.',
            targetTitle: 'Tangan Berdoa Khusyuk',
            targetInfo: 'Berdoa dengan khusyuk dan bersyukur kepada Tuhan.',
            connectSummary: 'Sila 1 (Bintang ↔ Tangan Berdoa): Rajin berdoa dan bersyukur adalah wujud iman kepada Tuhan!'
          },
          {
            pairId: 'd1l6_2',
            sourceMesh: 'chain',
            targetMesh: 'heart',
            color: '#EC4899',
            sourceTitle: 'Sila 2 · Rantai Emas',
            sourceInfo: 'Kemanusiaan yang Adil dan Beradab: peduli sesama.',
            targetTitle: 'Hati Peduli Lansia',
            targetInfo: 'Memberikan tempat duduk kepada nenek di ruang tunggu.',
            connectSummary: 'Sila 2 (Rantai ↔ Hati Peduli): Menghormati dan menolong orang tua/lansia adalah adab mulia!'
          },
          {
            pairId: 'd1l6_3',
            sourceMesh: 'tree',
            targetMesh: 'batik',
            color: '#10B981',
            sourceTitle: 'Sila 3 · Pohon Beringin',
            sourceInfo: 'Persatuan Indonesia: cinta budaya Nusantara.',
            targetTitle: 'Batik Budaya Bangsa',
            targetInfo: 'Menampilkan kesenian daerah bersama teman dengan kompak.',
            connectSummary: 'Sila 3 (Pohon Beringin ↔ Batik): Melestarikan budaya daerah menjaga persatuan Indonesia!'
          },
          {
            pairId: 'd1l6_4',
            sourceMesh: 'bull',
            targetMesh: 'mic',
            color: '#EF4444',
            sourceTitle: 'Sila 4 · Kepala Banteng',
            sourceInfo: 'Kerakyatan: membuat kesepakatan lewat musyawarah.',
            targetTitle: 'Mimbar Diskusi Kelas',
            targetInfo: 'Menyusun aturan piket bersama seluruh teman sekelas.',
            connectSummary: 'Sila 4 (Kepala Banteng ↔ Mimbar): Aturan bersama dibuat lewat diskusi yang demokratis!'
          },
          {
            pairId: 'd1l6_5',
            sourceMesh: 'rice',
            targetMesh: 'scales',
            color: '#38BDF8',
            sourceTitle: 'Sila 5 · Padi & Kapas',
            sourceInfo: 'Keadilan Sosial: adil dan menjaga fasilitas bersama.',
            targetTitle: 'Timbangan Keadilan',
            targetInfo: 'Bersikap adil dan ikut merawat fasilitas umum kota.',
            connectSummary: 'Sila 5 (Padi Kapas ↔ Timbangan): Bersikap adil dan menjaga milik umum membawa kesejahteraan!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 6 · Integrasi Pancasila',
          question: 'Zaura mengajak teman berdiskusi rukun lalu membagi tugas kelompok secara adil. Sila berapa itu?',
          options: [
            'Hanya menerapkan nilai sila pertama di dalam kelas',
            'Menerapkan nilai sila ketiga, keempat, dan kelima sekaligus',
            'Hanya menerapkan nilai sila kedua tanpa sila lainnya',
            'Tidak menerapkan nilai sila Pancasila di dalam kelas'
          ],
          correctIndex: 1,
          recommendation: 'Perhatikan gabungan sikap rukun (Sila 3), diskusi (Sila 4), dan adil (Sila 5).'
        }
      }
    ]
  },
  {
    doorId: 2,
    cleanTitle: 'ATURAN, HAK & KEWAJIBAN',
    subtitle: 'Tata Tertib, Norma Sopan Santun & Peran Anak',
    themeColor: '#38BDF8',
    badgeText: '9 Level',
    emblemImage: GENERATED_ASSETS.aturanEmblem,
    layouts: [
      {
        id: 'd2_l1',
        doorId: 2,
        num: 1,
        title: 'Aturan Tertulis Sekolah',
        clue: 'Sambungkan tata tertib dan sekolah dengan jam serta seragam!',
        difficulty: 'Level 1',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l1_1',
            sourceMesh: 'rulebook',
            targetMesh: 'clock',
            color: '#38BDF8',
            sourceTitle: 'Buku Tata Tertib',
            sourceInfo: 'Siswa wajib tiba di sekolah sebelum bel berbunyi.',
            targetTitle: 'Jam Tepat Waktu',
            targetInfo: 'Tiba di sekolah pukul 06.45 pagi sebelum upacara.',
            connectSummary: 'Disiplin Waktu: Mematuhi tata tertib dengan datang tepat waktu membuat belajar lebih tenang!'
          },
          {
            pairId: 'd2l1_2',
            sourceMesh: 'school',
            targetMesh: 'batik',
            color: '#10B981',
            sourceTitle: 'Sekolah Tertib',
            sourceInfo: 'Memakai seragam sekolah sesuai jadwal hari.',
            targetTitle: 'Seragam Batik Rapi',
            targetInfo: 'Memakai seragam lengkap dan rapi sesuai aturan sekolah.',
            connectSummary: 'Aturan Seragam: Memakai seragam sekolah dengan rapi menunjukkan kerapian dan kedisiplinan siswa!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 1 · Aturan Sekolah',
          question: 'Mengapa sekolah membuat aturan tata tertib tertulis untuk seluruh siswa?',
          options: [
            'Supaya siswa tidak boleh bermain bersama teman sekelas',
            'Supaya guru bisa memberi hukuman setiap pagi hari',
            'Supaya suasana belajar menjadi tertib, aman, dan nyaman',
            'Supaya siswa pulang sekolah pada waktu malam hari'
          ],
          correctIndex: 2,
          recommendation: 'Pikirkan manfaat aturan agar kegiatan belajar di sekolah berjalan lancar.'
        }
      },
      {
        id: 'd2_l2',
        doorId: 2,
        num: 2,
        title: 'Sopan Santun (Norma)',
        clue: 'Pasangkan sikap hormat, sayang ortu, dan adab bertanya!',
        difficulty: 'Level 2',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l2_1',
            sourceMesh: 'bow',
            targetMesh: 'handshake',
            color: '#A855F7',
            sourceTitle: 'Sikap Membungkuk Santun',
            sourceInfo: 'Membungkukkan badan sedikit saat lewat di depan guru.',
            targetTitle: 'Salam & Sapa Hormat',
            targetInfo: 'Menyapa dan mengucapkan permisi saat berpapasan dengan guru.',
            connectSummary: 'Norma Kesopanan: Membungkuk sopan dan menyapa saat lewat di depan guru adalah adab terpuji!'
          },
          {
            pairId: 'd2l2_2',
            sourceMesh: 'heart',
            targetMesh: 'home',
            color: '#F59E0B',
            sourceTitle: 'Sayang Ayah & Ibu',
            sourceInfo: 'Menghormati ayah dan ibu sebelum keluar rumah.',
            targetTitle: 'Pamit dari Rumah',
            targetInfo: 'Berpamitan dan mencium tangan orang tua sebelum berangkat.',
            connectSummary: 'Adab di Rumah: Berpamitan dan mencium tangan orang tua membuat perjalanan kita diberkahi!'
          },
          {
            pairId: 'd2l2_3',
            sourceMesh: 'mic',
            targetMesh: 'book',
            color: '#EC4899',
            sourceTitle: 'Santun Saat Bertanya',
            sourceInfo: 'Tidak memotong pembicaraan guru di dalam kelas.',
            targetTitle: 'Belajar Tertib di Kelas',
            targetInfo: 'Mengangkat tangan dengan sopan sebelum bertanya pelajaran.',
            connectSummary: 'Adab di Kelas: Mengangkat tangan sebelum bertanya menjaga suasana belajar tetap kondusif!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 2 · Norma Kesopanan',
          question: 'Apa yang harus kamu lakukan sebelum masuk ke dalam ruang guru?',
          options: [
            'Langsung membuka pintu ruang guru sambil berlari kencang',
            'Berteriak memanggil nama guru dari luar jendela kelas',
            'Mengetuk pintu dengan sopan lalu mengucapkan salam hangat',
            'Masuk diam-diam tanpa menyapa guru yang sedang duduk'
          ],
          correctIndex: 2,
          recommendation: 'Pilih sikap yang menunjukkan norma sopan santun kepada bapak/ibu guru.'
        }
      },
      {
        id: 'd2_l3',
        doorId: 2,
        num: 3,
        title: 'Aturan di Lingkungan',
        clue: 'Hubungkan rambu malam, sapu bersih, dan aturan warga RT!',
        difficulty: 'Level 3',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l3_1',
            sourceMesh: 'stop',
            targetMesh: 'clock',
            color: '#EF4444',
            sourceTitle: 'Rambu Batas Suara',
            sourceInfo: 'Menjaga ketenangan kampung pada jam istirahat malam.',
            targetTitle: 'Jam Tenang Malam',
            targetInfo: 'Tidak menyalakan televisi terlalu keras pada malam hari.',
            connectSummary: 'Tertib Lingkungan: Menjaga ketenangan pada jam malam menghormati tetangga yang beristirahat!'
          },
          {
            pairId: 'd2l3_2',
            sourceMesh: 'broom',
            targetMesh: 'tree',
            color: '#10B981',
            sourceTitle: 'Sapu Kebersihan',
            sourceInfo: 'Menyapu halaman dan tidak membuang sampah ke selokan.',
            targetTitle: 'Lingkungan Hijau Asri',
            targetInfo: 'Membuang sampah di tong agar taman kampung bersih.',
            connectSummary: 'Lingkungan Bersih: Membuang sampah di tempatnya menjaga kampung bebas banjir dan tetap asri!'
          },
          {
            pairId: 'd2l3_3',
            sourceMesh: 'home',
            targetMesh: 'rulebook',
            color: '#38BDF8',
            sourceTitle: 'Rumah Warga RT',
            sourceInfo: 'Tamu yang menginap wajib melapor kepada Ketua RT.',
            targetTitle: 'Buku Tamu RT',
            targetInfo: 'Mencatat tamu menginap pada buku laporan Ketua RT.',
            connectSummary: 'Keamanan Kampung: Melaporkan tamu yang menginap ke Ketua RT menjaga keamanan lingkungan!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 3 · Aturan Warga',
          question: 'Apa akibatnya jika warga sering membuang sampah plastik ke selokan kampung?',
          options: [
            'Air selokan menjadi semakin jernih dan bebas penyakit',
            'Ikan di sungai tumbuh semakin sehat dan banyak',
            'Warga kampung mendapat piala penghargaan kebersihan dari bupati',
            'Aliran air tersumbat dan menyebabkan banjir saat hujan'
          ],
          correctIndex: 3,
          recommendation: 'Bayangkan apa yang terjadi pada aliran air jika selokan penuh sampah.'
        }
      },
      {
        id: 'd2_l4',
        doorId: 2,
        num: 4,
        title: 'Hak Anak di Sekolah',
        clue: 'Sambungkan buku ilmu, nilai adil, dan rasa aman di sekolah!',
        difficulty: 'Level 4',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l4_1',
            sourceMesh: 'book',
            targetMesh: 'school',
            color: '#38BDF8',
            sourceTitle: 'Buku Ilmu Pengetahuan',
            sourceInfo: 'Setiap siswa berhak dibimbing belajar oleh guru.',
            targetTitle: 'Belajar di Sekolah',
            targetInfo: 'Mendapat pengajaran dan bimbingan guru di sekolah.',
            connectSummary: 'Hak Pendidikan: Setiap siswa berhak mendapatkan ilmu dan bertanya materi kepada guru!'
          },
          {
            pairId: 'd2l4_2',
            sourceMesh: 'scales',
            targetMesh: 'star',
            color: '#F59E0B',
            sourceTitle: 'Penilaian Adil',
            sourceInfo: 'Setiap siswa berhak mendapat nilai sesuai hasil usahanya.',
            targetTitle: 'Bintang Prestasi',
            targetInfo: 'Menerima apresiasi dan nilai ujian secara adil.',
            connectSummary: 'Hak Penilaian Adil: Guru menilai hasil belajar setiap siswa secara objektif dan adil!'
          },
          {
            pairId: 'd2l4_3',
            sourceMesh: 'heart',
            targetMesh: 'handshake',
            color: '#EC4899',
            sourceTitle: 'Hak Rasa Aman',
            sourceInfo: 'Setiap siswa berhak belajar dengan aman tanpa gangguan.',
            targetTitle: 'Persahabatan Rukun',
            targetInfo: 'Bermain gembira di halaman sekolah bersama semua teman.',
            connectSummary: 'Hak Keamanan: Semua anak berhak bermain dan belajar dengan aman serta bebas dari perundungan!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 4 · Hak Siswa',
          question: 'Apa hak setiap siswa saat berkunjung ke ruang perpustakaan sekolah?',
          options: [
            'Meminjam dan membaca buku cerita dengan tenang nyaman',
            'Merobek halaman buku bergambar untuk dibawa pulang sendiri',
            'Berlari dan berteriak keras di ruang baca perpustakaan',
            'Mengambil semua buku tanpa izin petugas perpustakaan sekolah'
          ],
          correctIndex: 0,
          recommendation: 'Ingat bahwa hak adalah sesuatu yang layak kita terima dengan tertib.'
        }
      },
      {
        id: 'd2_l5',
        doorId: 2,
        num: 5,
        title: 'Kewajiban di Sekolah',
        clue: 'Pasangkan sapu piket, buku PR, hormat guru, dan rawat taman!',
        difficulty: 'Level 5',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l5_1',
            sourceMesh: 'broom',
            targetMesh: 'school',
            color: '#10B981',
            sourceTitle: 'Sapu Regu Piket',
            sourceInfo: 'Menjaga kebersihan kelas sesuai jadwal regu piket.',
            targetTitle: 'Kelas Bersih Nyaman',
            targetInfo: 'Menyapu lantai dan merapikan meja sebelum belajar.',
            connectSummary: 'Kewajiban Piket: Membersihkan ruang kelas bersama regu piket membuat kelas sehat dan nyaman!'
          },
          {
            pairId: 'd2l5_2',
            sourceMesh: 'book',
            targetMesh: 'clock',
            color: '#38BDF8',
            sourceTitle: 'Buku Tugas & PR',
            sourceInfo: 'Menyelesaikan tugas sekolah dengan jujur dan tepat waktu.',
            targetTitle: 'Tepat Waktu Kumpul PR',
            targetInfo: 'Menyerahkan tugas pekerjaan rumah sesuai jadwal guru.',
            connectSummary: 'Kewajiban Belajar: Mengerjakan dan mengumpulkan PR tepat waktu melatih tanggung jawab kita!'
          },
          {
            pairId: 'd2l5_3',
            sourceMesh: 'bow',
            targetMesh: 'rulebook',
            color: '#A855F7',
            sourceTitle: 'Hormat kepada Guru',
            sourceInfo: 'Mendengarkan guru saat menjelaskan pelajaran di depan kelas.',
            targetTitle: 'Patuh Tata Tertib',
            targetInfo: 'Memperhatikan guru mengajar dengan tertib dan santun.',
            connectSummary: 'Kewajiban Menghormati Guru: Menyimak guru saat mengajar membantu kita cepat memahami ilmu!'
          },
          {
            pairId: 'd2l5_4',
            sourceMesh: 'tree',
            targetMesh: 'heart',
            color: '#F59E0B',
            sourceTitle: 'Taman Hijau Sekolah',
            sourceInfo: 'Menjaga tanaman sekolah agar tetap segar dan hijau.',
            targetTitle: 'Sayangi Tanaman',
            targetInfo: 'Menyiram pot tanaman di depan teras ruang kelas.',
            connectSummary: 'Kewajiban Merawat Lingkungan: Menyiram bunga membuat udara sekolah sejuk dan segar!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 5 · Kewajiban Siswa',
          question: 'Hari ini jadwal piketmu, tetapi teman mengajak langsung pulang bermain. Apa sikapmu?',
          options: [
            'Langsung berlari pulang tanpa pamit kepada regu piket',
            'Menyelesaikan tugas piket kelas dahulu sebelum pulang bermain',
            'Menyuruh teman lain membersihkan kelas menggantikan tugas kita',
            'Menyembunyikan sapu kelas di belakang lemari buku sekolah'
          ],
          correctIndex: 1,
          recommendation: 'Dahulukan tanggung jawab kewajibanmu sebelum bermain bersama teman.'
        }
      },
      {
        id: 'd2_l6',
        doorId: 2,
        num: 6,
        title: 'Hak & Kewajiban Rumah',
        clue: 'Hubungkan kasih sayang, gizi, rapi kamar, dan izin di rumah!',
        difficulty: 'Level 6',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l6_1',
            sourceMesh: 'heart',
            targetMesh: 'home',
            color: '#EC4899',
            sourceTitle: 'Kasih Sayang Keluarga',
            sourceInfo: 'Anak berhak mendapat kasih sayang ayah dan ibu.',
            targetTitle: 'Rumah Hangat Nyaman',
            targetInfo: 'Didengarkan dan disayangi oleh ayah serta ibu di rumah.',
            connectSummary: 'Hak di Rumah: Setiap anak berhak mendapatkan kasih sayang dan perlindungan keluarga!'
          },
          {
            pairId: 'd2l6_2',
            sourceMesh: 'rice',
            targetMesh: 'gift',
            color: '#F59E0B',
            sourceTitle: 'Pangan Bergizi',
            sourceInfo: 'Anak berhak mendapat makanan sehat setiap hari.',
            targetTitle: 'Bekal Sarapan Sehat',
            targetInfo: 'Menikmati sarapan bergizi sebelum berangkat ke sekolah.',
            connectSummary: 'Hak Tumbuh Sehat: Anak berhak memperoleh makanan bergizi agar tumbuh sehat dan cerdas!'
          },
          {
            pairId: 'd2l6_3',
            sourceMesh: 'broom',
            targetMesh: 'clock',
            color: '#10B981',
            sourceTitle: 'Wajib Rapikan Kamar',
            sourceInfo: 'Anak wajib menjaga kerapian tempat tidurnya sendiri.',
            targetTitle: 'Disiplin Bangun Pagi',
            targetInfo: 'Merapikan bantal dan melipat selimut setiap bangun pagi.',
            connectSummary: 'Kewajiban di Rumah: Merapikan tempat tidur sendiri setelah bangun pagi meringankan tugas ibu!'
          },
          {
            pairId: 'd2l6_4',
            sourceMesh: 'bow',
            targetMesh: 'mic',
            color: '#38BDF8',
            sourceTitle: 'Patuh Nasihat Ortu',
            sourceInfo: 'Mendengarkan nasihat orang tua dan meminta izin.',
            targetTitle: 'Bicara Sopan & Izin',
            targetInfo: 'Meminta izin dengan sopan kepada ibu sebelum bermain.',
            connectSummary: 'Kewajiban Anak Santun: Selalu meminta izin kepada orang tua sebelum pergi bermain ke luar!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 6 · Di Rumah',
          question: 'Orang tua sudah membelikan alat tulis lengkap. Apa kewajibanmu terhadap barang itu?',
          options: [
            'Meminta dibelikan tas baru lagi setiap minggu pagi',
            'Membiarkan buku dan pensil berserakan di lantai rumah',
            'Merawat alat tulis dengan rapi dan rajin belajar',
            'Membuang pensil yang masih panjang ke tempat sampah'
          ],
          correctIndex: 2,
          recommendation: 'Pilih tindakan yang menunjukkan rasa syukur dan tanggung jawab di rumah.'
        }
      },
      {
        id: 'd2_l7',
        doorId: 2,
        num: 7,
        title: 'Seimbang Hak & Kewajiban',
        clue: 'Seimbangkan setiap hak dengan kewajiban pasangannya!',
        difficulty: 'Level 7',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l7_1',
            sourceMesh: 'scales',
            targetMesh: 'broom',
            color: '#38BDF8',
            sourceTitle: 'Hak Kelas Nyaman',
            sourceInfo: 'Agar kelas nyaman, kita wajib menjaga kebersihannya.',
            targetTitle: 'Wajib Jaga Kebersihan',
            targetInfo: 'Membuang sampah kertas ke tong sampah, bukan laci.',
            connectSummary: 'Seimbang! Jika ingin menikmati hak ruang kelas yang bersih, kita wajib membuang sampah di tong!'
          },
          {
            pairId: 'd2l7_2',
            sourceMesh: 'mic',
            targetMesh: 'bow',
            color: '#A855F7',
            sourceTitle: 'Hak Usul Didengar',
            sourceInfo: 'Agar dihargai, kita wajib menghargai teman yang bicara.',
            targetTitle: 'Wajib Simak Teman',
            targetInfo: 'Menyimak pendapat teman sampai selesai dengan sopan.',
            connectSummary: 'Seimbang! Jika ingin pendapat kita didengar, kita wajib menyimak saat teman berbicara!'
          },
          {
            pairId: 'd2l7_3',
            sourceMesh: 'clock',
            targetMesh: 'book',
            color: '#F59E0B',
            sourceTitle: 'Hak Waktu Bermain',
            sourceInfo: 'Hak bermain dilakukan setelah tugas belajar selesai.',
            targetTitle: 'Wajib Tuntaskan PR',
            targetInfo: 'Menyelesaikan PR sekolah sebelum bermain bersama teman.',
            connectSummary: 'Seimbang! Selesaikan kewajiban belajar dan PR terlebih dahulu sebelum menikmati waktu bermain!'
          },
          {
            pairId: 'd2l7_4',
            sourceMesh: 'home',
            targetMesh: 'coin',
            color: '#10B981',
            sourceTitle: 'Hak Pakai Listrik & Air',
            sourceInfo: 'Menggunakan air dan listrik harus diimbangi sikap hemat.',
            targetTitle: 'Wajib Hemat Energi',
            targetInfo: 'Menutup keran air dan mematikan lampu jika selesai dipakai.',
            connectSummary: 'Seimbang! Kita berhak memakai air dan listrik di rumah, namun wajib menghemat penggunaannya!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 7 · Keseimbangan',
          question: 'Mengapa kita harus menjalankan kewajiban terlebih dahulu sebelum menuntut hak kita?',
          options: [
            'Karena anak kecil belum memiliki hak apa pun',
            'Karena kewajiban hanya berlaku saat berada di sekolah',
            'Supaya kita mendapat hadiah uang dari ketua kelas',
            'Supaya ketertiban terjaga dan hak semua orang terpenuhi'
          ],
          correctIndex: 3,
          recommendation: 'Ingat bahwa hak dan kewajiban harus seimbang agar semua orang rukun.'
        }
      },
      {
        id: 'd2_l8',
        doorId: 2,
        num: 8,
        title: 'Akibat Melanggar Aturan',
        clue: 'Hubungkan pelanggaran aturan dengan akibat yang timbul!',
        difficulty: 'Level 8',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l8_1',
            sourceMesh: 'stop',
            targetMesh: 'scales',
            color: '#EF4444',
            sourceTitle: 'Larangan Menyontek',
            sourceInfo: 'Perbuatan tidak jujur yang melanggar aturan ujian sekolah.',
            targetTitle: 'Sanksi & Hilang Percaya',
            targetInfo: 'Mendapat teguran dan tidak dipercaya lagi oleh teman.',
            connectSummary: 'Ingat! Menyontek saat ujian merugikan diri sendiri dan membuat orang lain tidak percaya lagi.'
          },
          {
            pairId: 'd2l8_2',
            sourceMesh: 'clock',
            targetMesh: 'school',
            color: '#F97316',
            sourceTitle: 'Jam Bangun Terlambat',
            sourceInfo: 'Tidur terlalu malam sehingga terlambat bangun pagi.',
            targetTitle: 'Tertinggal Pelajaran',
            targetInfo: 'Terlambat masuk sekolah dan tertinggal penjelasan guru.',
            connectSummary: 'Ingat! Tidur tepat waktu membuat kita bangun segar dan tidak pernah terlambat ke sekolah.'
          },
          {
            pairId: 'd2l8_3',
            sourceMesh: 'broom',
            targetMesh: 'heart',
            color: '#38BDF8',
            sourceTitle: 'Lalai Menyapu Kelas',
            sourceInfo: 'Melalaikan kewajiban membersihkan ruang belajar bersama.',
            targetTitle: 'Kurang Nyaman Belajar',
            targetInfo: 'Ruang kelas menjadi kotor dan mengganggu kesehatan teman.',
            connectSummary: 'Ingat! Jika malas piket, kelas menjadi kotor dan membuat seluruh teman tidak nyaman belajar.'
          },
          {
            pairId: 'd2l8_4',
            sourceMesh: 'bow',
            targetMesh: 'handshake',
            color: '#A855F7',
            sourceTitle: 'Lupa Sikap Santun',
            sourceInfo: 'Melanggar norma kesopanan saat berbicara dengan teman.',
            targetTitle: 'Rusaknya Kerukunan',
            targetInfo: 'Menyakiti hati teman dan memicu pertengkaran di kelas.',
            connectSummary: 'Ingat! Berkata kasar melanggar norma kesopanan dan dapat merusak persahabatan.'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 8 · Konsekuensi Aturan',
          question: 'Apa bahaya menyeberang jalan raya sambil berlari tanpa melihat kanan kiri?',
          options: [
            'Membahayakan keselamatan diri sendiri dan pengendara jalan raya',
            'Membuat perjalanan pulang sekolah menjadi jauh lebih aman',
            'Mendapatkan pujian dari petugas polisi lalu lintas kota',
            'Membuat sepatu sekolah menjadi tampak lebih bersih berkilau'
          ],
          correctIndex: 0,
          recommendation: 'Pikirkan fungsi aturan lalu lintas untuk menjaga keselamatan nyawa kita.'
        }
      },
      {
        id: 'd2_l9',
        doorId: 2,
        num: 9,
        title: 'Anak Tertib & Harmoni',
        clue: 'Tantangan Puncak! Pasangkan 5 prinsip aturan, hak & kewajiban!',
        difficulty: 'Level 9',
        obstacles: [],
        pairs: [
          {
            pairId: 'd2l9_1',
            sourceMesh: 'rulebook',
            targetMesh: 'school',
            color: '#38BDF8',
            sourceTitle: 'Tata Tertib Sekolah',
            sourceInfo: 'Mematuhi seluruh tata tertib sekolah setiap hari.',
            targetTitle: 'Disiplin di Sekolah',
            targetInfo: 'Berbaris rapi dan khidmat saat upacara bendera Senin.',
            connectSummary: 'Aturan Tertulis: Mematuhi tata tertib sekolah membentuk karakter siswa yang disiplin!'
          },
          {
            pairId: 'd2l9_2',
            sourceMesh: 'bow',
            targetMesh: 'home',
            color: '#A855F7',
            sourceTitle: 'Norma Sopan Santun',
            sourceInfo: 'Berperilaku santun kepada orang tua, guru, dan teman.',
            targetTitle: 'Keluarga & Warga Santun',
            targetInfo: 'Membiasakan kata maaf, tolong, dan terima kasih.',
            connectSummary: 'Norma Kesopanan: Tiga kata ajaib (Maaf, Tolong, Terima Kasih) membuat hidup penuh hormat!'
          },
          {
            pairId: 'd2l9_3',
            sourceMesh: 'book',
            targetMesh: 'star',
            color: '#F59E0B',
            sourceTitle: 'Hak Belajar Maksimal',
            sourceInfo: 'Memanfaatkan kesempatan sekolah untuk meraih cita-cita.',
            targetTitle: 'Bintang Cita-Cita',
            targetInfo: 'Rajin membaca buku dan aktif bertanya meraih prestasi.',
            connectSummary: 'Hak Anak: Gunakan hak belajar dengan sungguh-sungguh untuk meraih bintang cita-citamu!'
          },
          {
            pairId: 'd2l9_4',
            sourceMesh: 'broom',
            targetMesh: 'tree',
            color: '#10B981',
            sourceTitle: 'Kewajiban Jaga Alam',
            sourceInfo: 'Menjalankan kewajiban merawat kebersihan alam sekitar.',
            targetTitle: 'Bumi Hijau Lestari',
            targetInfo: 'Merawat tanaman dan membuang sampah pada tempatnya.',
            connectSummary: 'Kewajiban Lingkungan: Menjaga kebersihan dan menanam pohon membuat lingkungan tetap lestari!'
          },
          {
            pairId: 'd2l9_5',
            sourceMesh: 'scales',
            targetMesh: 'handshake',
            color: '#EC4899',
            sourceTitle: 'Keseimbangan Adil',
            sourceInfo: 'Menyeimbangkan hak pribadi dengan kewajiban bersama.',
            targetTitle: 'Harmoni Persaudaraan',
            targetInfo: 'Hidup rukun karena bertanggung jawab dan suka menolong.',
            connectSummary: 'Harmoni PPKn: Saat hak dan kewajiban berjalan seimbang, tercipta kerukunan dan kedamaian!'
          }
        ],
        valveQuestion: {
          levelTag: 'Level 9 · Master Konstitusi',
          question: 'Siapa yang wajib mematuhi aturan piket yang sudah disepakati bersama di kelas?',
          options: [
            'Hanya ketua kelas dan wakil ketua kelas saja',
            'Seluruh siswa kelas empat dengan penuh tanggung jawab',
            'Hanya siswa yang duduk di meja barisan depan',
            'Hanya siswa yang mendapat nilai ujian paling tinggi'
          ],
          correctIndex: 1,
          recommendation: 'Ingat bahwa aturan yang disepakati bersama berlaku untuk seluruh anggota kelas.'
        }
      }
    ]
  }
];

export const DEFAULT_LEADERBOARD_RECORDS: LeaderboardRecord[] = [
  {
    name: 'Aisyah Putri Ramadhani',
    className: '4A',
    score: 5450,
    door1Done: 6,
    door2Done: 9,
    projectDone: true,
    accuracy: 96,
    completedAt: '02/12/2026 07:42'
  },
  {
    name: 'M. Rayyan Al-Fatih',
    className: '4B',
    score: 5120,
    door1Done: 6,
    door2Done: 9,
    projectDone: true,
    accuracy: 92,
    completedAt: '02/12/2026 07:48'
  },
  {
    name: 'Nabila Zahra Oktaviani',
    className: '4C',
    score: 3890,
    door1Done: 6,
    door2Done: 5,
    projectDone: false,
    accuracy: 89,
    completedAt: '02/12/2026 07:53'
  },
  {
    name: 'Keenan Bagas Pratama',
    className: '4A',
    score: 2150,
    door1Done: 6,
    door2Done: 0,
    projectDone: false,
    accuracy: 86,
    completedAt: '02/12/2026 07:58'
  }
];
