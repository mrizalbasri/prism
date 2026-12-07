import type {
  KeyVocabularyItem,
  ListeningCategoryValue,
  PracticeLevel,
  ReadingCategoryValue,
} from "./comprehension-practice";

export interface SeedReadingPassage {
  title: string;
  description: string;
  category: ReadingCategoryValue;
  level: PracticeLevel;
  passageText: string;
  estimatedMinutes: number;
  keyVocabulary: KeyVocabularyItem[];
  questions: Array<{
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    evidenceQuote: string;
    skillTag: string;
  }>;
}

export interface SeedListeningTrack {
  title: string;
  description: string;
  category: ListeningCategoryValue;
  level: PracticeLevel;
  audioUrl: string | null;
  transcript: string;
  speakerVoice: string;
  estimatedMinutes: number;
  questions: Array<{
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    skillTag: string;
  }>;
}

export const seedReadingPassages: SeedReadingPassage[] = [
  {
    title: "Using the University Library Effectively",
    description:
      "Panduan singkat memanfaatkan fasilitas perpustakaan kampus untuk mahasiswa baru.",
    category: "CAMPUS",
    level: "BEGINNER",
    estimatedMinutes: 4,
    keyVocabulary: [
      { term: "quiet zone", meaning: "area tenang khusus membaca tanpa suara" },
      { term: "digital catalog", meaning: "katalog daring untuk mencari lokasi buku" },
      { term: "renew", meaning: "memperpanjang masa peminjaman buku" },
    ],
    passageText: `The central university library is open from 7:30 AM to 9:00 PM on weekdays and from 9:00 AM to 5:00 PM on Saturdays. First-year students often think the library is only a place to borrow printed textbooks, but it offers much more. On the second floor, students can reserve group discussion rooms for up to two hours using their student ID card.

The third floor is designated as a quiet zone for individual reading and exam preparation. Phone calls and loud conversations are not permitted there. To locate books quickly, students should search the online digital catalog before walking through the shelves. Books may be borrowed for fourteen days and renewed once online if no other student has requested them.`,
    questions: [
      {
        questionText: "What time does the central university library close on weekdays?",
        options: ["5:00 PM", "7:30 PM", "9:00 PM", "10:00 PM"],
        correctAnswer: "9:00 PM",
        explanation:
          "Pada kalimat pertama disebutkan bahwa perpustakaan buka pukul 7:30 AM hingga 9:00 PM pada hari kerja (weekdays).",
        evidenceQuote:
          "The central university library is open from 7:30 AM to 9:00 PM on weekdays",
        skillTag: "Detail",
      },
      {
        questionText: "What do students need to reserve a group discussion room?",
        options: [
          "A letter from their lecturer",
          "Their student ID card",
          "A deposit fee",
          "A library membership coupon",
        ],
        correctAnswer: "Their student ID card",
        explanation:
          "Paragraf pertama menjelaskan mahasiswa dapat memesan ruang diskusi kelompok menggunakan kartu tanda mahasiswa (student ID card).",
        evidenceQuote:
          "students can reserve group discussion rooms for up to two hours using their student ID card.",
        skillTag: "Detail",
      },
      {
        questionText: "Why are phone calls not allowed on the third floor?",
        options: [
          "There is no mobile signal on that floor",
          "It is reserved for library staff only",
          "It is a quiet zone for individual study",
          "It stores fragile historical archives",
        ],
        correctAnswer: "It is a quiet zone for individual study",
        explanation:
          "Lantai tiga ditetapkan sebagai quiet zone untuk membaca mandiri dan persiapan ujian, sehingga panggilan telepon tidak diizinkan.",
        evidenceQuote:
          "The third floor is designated as a quiet zone for individual reading and exam preparation.",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "When can a student renew a borrowed book online?",
        options: [
          "At any time up to five times",
          "Only if no other student has requested it",
          "Only on Saturday mornings",
          "Only after paying a small renewal fee",
        ],
        correctAnswer: "Only if no other student has requested it",
        explanation:
          "Kalimat terakhir menyatakan buku dapat diperpanjang satu kali secara daring selama tidak ada mahasiswa lain yang memintanya.",
        evidenceQuote:
          "Books may be borrowed for fourteen days and renewed once online if no other student has requested them.",
        skillTag: "Detail",
      },
    ],
  },
  {
    title: "How Sleep Improves Memory and Focus",
    description:
      "Memahami hubungan antara kualitas tidur dan daya ingat mahasiswa saat belajar.",
    category: "SCIENCE",
    level: "BEGINNER",
    estimatedMinutes: 4,
    keyVocabulary: [
      { term: "consolidate", meaning: "memperkuat atau memantapkan informasi dalam memori" },
      { term: "all-nighter", meaning: "begadang semalaman tanpa tidur" },
      { term: "alertness", meaning: "tingkat kewaspadaan dan fokus" },
    ],
    passageText: `Many university students stay awake all night before an exam, believing that extra study hours will lead to better grades. However, sleep researchers consistently find that pulling an all-nighter reduces attention and makes it harder to recall facts the next morning.

During deep sleep, the brain actively organizes and consolidates new information learned during the day. Without seven to eight hours of rest, short-term memories fail to transfer smoothly into long-term storage. Taking a short twenty-minute nap in the afternoon can restore alertness, but it cannot replace a full night of regular sleep.`,
    questions: [
      {
        questionText: "What is the main idea of the passage?",
        options: [
          "Afternoon naps are better than nighttime sleep",
          "Adequate nighttime sleep is essential for memory and focus",
          "Students should study only in the morning",
          "Exams should be scheduled later in the day",
        ],
        correctAnswer: "Adequate nighttime sleep is essential for memory and focus",
        explanation:
          "Keseluruhan bacaan menekankan bahwa tidur malam yang cukup membantu otak memantapkan memori dan menjaga fokus, jauh lebih efektif daripada begadang.",
        evidenceQuote:
          "During deep sleep, the brain actively organizes and consolidates new information learned during the day.",
        skillTag: "Main Idea",
      },
      {
        questionText: "What happens when students pull an all-nighter before an exam?",
        options: [
          "Their long-term memory doubles overnight",
          "Their attention drops and recalling facts becomes harder",
          "They finish the exam faster than usual",
          "Their brain consolidates memories immediately",
        ],
        correctAnswer: "Their attention drops and recalling facts becomes harder",
        explanation:
          "Peneliti tidur menemukan bahwa begadang menurunkan perhatian dan menyulitkan mahasiswa mengingat fakta keesokan paginya.",
        evidenceQuote:
          "pulling an all-nighter reduces attention and makes it harder to recall facts the next morning.",
        skillTag: "Detail",
      },
      {
        questionText: "How many hours of sleep does the passage recommend for smooth memory transfer?",
        options: ["Four to five hours", "Five to six hours", "Seven to eight hours", "Nine to ten hours"],
        correctAnswer: "Seven to eight hours",
        explanation:
          "Paragraf kedua menyebutkan tanpa istirahat 7–8 jam, memori jangka pendek gagal berpindah dengan lancar ke memori jangka panjang.",
        evidenceQuote:
          "Without seven to eight hours of rest, short-term memories fail to transfer smoothly into long-term storage.",
        skillTag: "Detail",
      },
      {
        questionText: "What does the passage say about a twenty-minute afternoon nap?",
        options: [
          "It completely replaces nighttime sleep",
          "It can restore alertness but does not replace a full night of sleep",
          "It causes students to forget morning lectures",
          "It is harmful for university students",
        ],
        correctAnswer: "It can restore alertness but does not replace a full night of sleep",
        explanation:
          "Kalimat penutup menjelaskan tidur siang singkat 20 menit membantu memulihkan kewaspadaan, tetapi tetap tidak bisa menggantikan tidur malam penuh.",
        evidenceQuote:
          "Taking a short twenty-minute nap in the afternoon can restore alertness, but it cannot replace a full night of regular sleep.",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "The Rise of Micro-Credentials in Higher Education",
    description:
      "Peran sertifikasi kompetensi singkat di samping gelar sarjana tradisional.",
    category: "ACADEMIC",
    level: "INTERMEDIATE",
    estimatedMinutes: 5,
    keyVocabulary: [
      { term: "micro-credential", meaning: "sertifikat kompetensi singkat untuk keahlian spesifik" },
      { term: "complement", meaning: "melengkapi agar lebih utuh" },
      { term: "curriculum", meaning: "kurikulum atau susunan mata kuliah" },
    ],
    passageText: `In rapidly changing industries such as data analytics and digital marketing, traditional four-year university curricula sometimes struggle to keep pace with emerging tools. To bridge this gap, many universities now offer micro-credentials—short, focused programs that verify a specific practical skill within a few weeks.

Rather than replacing bachelor's degrees, micro-credentials are increasingly designed to complement them. A management student, for instance, might complete a micro-credential in SQL querying or visual storytelling before graduation. Employers generally welcome verified digital badges because they show concrete evidence of applied competence, although hiring managers still value the broad critical thinking developed through full degree programs.`,
    questions: [
      {
        questionText: "Why are universities introducing micro-credentials?",
        options: [
          "To permanently replace all four-year degree programs",
          "To help bridge the gap between curricula and fast-changing industry tools",
          "To reduce the number of lecturers needed on campus",
          "To eliminate final examinations for undergraduate students",
        ],
        correctAnswer:
          "To help bridge the gap between curricula and fast-changing industry tools",
        explanation:
          "Paragraf pertama menjelaskan kurikulum 4 tahun kadang tertinggal dari perubahan alat industri, sehingga micro-credential ditawarkan untuk menjembatani kesenjangan tersebut.",
        evidenceQuote:
          "To bridge this gap, many universities now offer micro-credentials—short, focused programs that verify a specific practical skill within a few weeks.",
        skillTag: "Main Idea",
      },
      {
        questionText: "In the second paragraph, the word 'complement' is closest in meaning to:",
        options: ["Eliminate", "Enhance alongside", "Delay", "Criticize"],
        correctAnswer: "Enhance alongside",
        explanation:
          "Kalimat 'Rather than replacing bachelor's degrees, micro-credentials are increasingly designed to complement them' menunjukkan makna melengkapi/memperkuat berdampingan.",
        evidenceQuote:
          "Rather than replacing bachelor's degrees, micro-credentials are increasingly designed to complement them.",
        skillTag: "Vocabulary",
      },
      {
        questionText: "Why do employers appreciate verified digital badges?",
        options: [
          "They are shorter to read than academic transcripts",
          "They guarantee that candidates will accept lower salaries",
          "They provide concrete evidence of applied competence",
          "They mean applicants no longer need a degree",
        ],
        correctAnswer: "They provide concrete evidence of applied competence",
        explanation:
          "Pihak perekrut menyambut baik digital badge terverifikasi karena menunjukkan bukti nyata kompetensi terapan.",
        evidenceQuote:
          "Employers generally welcome verified digital badges because they show concrete evidence of applied competence",
        skillTag: "Detail",
      },
      {
        questionText: "What can be inferred about hiring managers' view of full degree programs?",
        options: [
          "They consider traditional degrees completely obsolete",
          "They still value the broader critical thinking gained from full degrees",
          "They only hire applicants with micro-credentials in SQL",
          "They distrust university-issued credentials",
        ],
        correctAnswer:
          "They still value the broader critical thinking gained from full degrees",
        explanation:
          "Bagian akhir teks menegaskan bahwa manajer perekrutan tetap menghargai kemampuan berpikir kritis luas yang dibangun lewat program gelar penuh.",
        evidenceQuote:
          "although hiring managers still value the broad critical thinking developed through full degree programs.",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "Urban Vertical Farming and Local Food Security",
    description:
      "Bagaimana pertanian vertikal perkotaan menekan penggunaan air dan jarak distribusi pangan.",
    category: "TECHNOLOGY",
    level: "INTERMEDIATE",
    estimatedMinutes: 5,
    keyVocabulary: [
      { term: "hydroponic", meaning: "metode bercocok tanam tanpa tanah menggunakan larutan nutrisi" },
      { term: "supply chain", meaning: "rantai pasok distribusi barang" },
      { term: "staple crop", meaning: "tanaman pangan pokok seperti padi atau gandum" },
    ],
    passageText: `As urban populations expand across Southeast Asia, transporting fresh vegetables from distant rural farms increases both food prices and carbon emissions. Urban vertical farms address this challenge by growing leafy greens in stacked indoor layers inside repurposed warehouses using LED lighting and hydroponic systems.

Because water is recycled continuously in a closed loop, vertical farms can use up to 90 percent less water than conventional open-field agriculture while shortening the supply chain to just a few kilometers. Nevertheless, high electricity costs for artificial lighting currently limit profitability mostly to fast-growing herbs and salad greens rather than calorie-dense staple crops like rice or wheat.`,
    questions: [
      {
        questionText: "What problem does urban vertical farming primarily aim to reduce?",
        options: [
          "Shortage of warehouse space in rural areas",
          "High costs and emissions from long-distance vegetable transport",
          "Excess rainfall during harvest season",
          "Lack of consumer interest in leafy greens",
        ],
        correctAnswer: "High costs and emissions from long-distance vegetable transport",
        explanation:
          "Kalimat pertama dan kedua menyatakan pertanian vertikal menjawab mahalnya harga serta emisi karbon dari pengiriman sayuran jarak jauh ke kota.",
        evidenceQuote:
          "transporting fresh vegetables from distant rural farms increases both food prices and carbon emissions.",
        skillTag: "Main Idea",
      },
      {
        questionText: "How do vertical farms save up to 90 percent of water?",
        options: [
          "By collecting rainwater on warehouse roofs",
          "By recycling water continuously in a closed loop",
          "By planting crops that need no water at all",
          "By growing crops only during the rainy season",
        ],
        correctAnswer: "By recycling water continuously in a closed loop",
        explanation:
          "Paragraf kedua menjelaskan air didaur ulang terus-menerus dalam sistem tertutup (closed loop).",
        evidenceQuote:
          "Because water is recycled continuously in a closed loop, vertical farms can use up to 90 percent less water",
        skillTag: "Detail",
      },
      {
        questionText: "What currently prevents vertical farms from profitably growing rice or wheat?",
        options: [
          "Lack of suitable hydroponic seeds",
          "Government restrictions on urban warehouses",
          "High electricity expenses for artificial lighting",
          "Low demand for staple crops in cities",
        ],
        correctAnswer: "High electricity expenses for artificial lighting",
        explanation:
          "Biaya listrik tinggi untuk pencahayaan buatan membuat profitabilitas saat ini terbatas pada sayuran daun cepat panen, bukan tanaman pangan pokok.",
        evidenceQuote:
          "high electricity costs for artificial lighting currently limit profitability mostly to fast-growing herbs and salad greens",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "Which of the following best describes the author's tone?",
        options: [
          "Completely dismissive of modern agriculture",
          "Balanced, acknowledging both advantages and economic limits",
          "Overly optimistic without mentioning drawbacks",
          "Uncertain about whether hydroponics works",
        ],
        correctAnswer: "Balanced, acknowledging both advantages and economic limits",
        explanation:
          "Penulis memaparkan keunggulan efisiensi air & rantai pasok sekaligus mengakui batasan biaya listrik secara objektif.",
        evidenceQuote:
          "Nevertheless, high electricity costs for artificial lighting currently limit profitability",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "Algorithmic Bias in Automated Hiring Systems",
    description:
      "Analisis kritis mengenai risiko bias historis pada sistem penyaringan CV berbasis AI.",
    category: "BUSINESS",
    level: "ADVANCED",
    estimatedMinutes: 6,
    keyVocabulary: [
      { term: "proxy variable", meaning: "variabel pengganti yang secara tidak langsung mewakili atribut sensitif" },
      { term: "auditability", meaning: "kemudahan suatu sistem untuk diaudit dan diperiksa transparansinya" },
      { term: "replicate", meaning: "mengulang atau meniru pola sebelumnya" },
    ],
    passageText: `Large enterprises receiving thousands of job applications each month increasingly rely on machine-learning screening tools to rank resumes efficiently. Proponents initially assumed that replacing human reviewers with statistical models would eliminate subjective favoritism. In practice, however, models trained on historical hiring records often replicate—and occasionally amplify—the very disparities embedded in past decisions.

Even when explicit demographic labels such as gender or age are removed from training datasets, algorithms can still infer them through proxy variables like career gaps, postal codes, or extracurricular keywords. Consequently, governance scholars argue that automated recruitment cannot rely solely on technical accuracy metrics; organizations must mandate periodic independent audits, transparent scoring criteria, and meaningful human oversight for borderline candidates.`,
    questions: [
      {
        questionText: "Why did automated hiring models fail to automatically eliminate bias?",
        options: [
          "They ignored resume keywords completely",
          "They learned from historical records that already contained disparities",
          "They processed too few applications to be accurate",
          "They required human reviewers to approve every line of code",
        ],
        correctAnswer:
          "They learned from historical records that already contained disparities",
        explanation:
          "Model yang dilatih dari data perekrutan historis cenderung mengulang bahkan memperkuat ketimpangan yang ada pada keputusan masa lalu.",
        evidenceQuote:
          "models trained on historical hiring records often replicate—and occasionally amplify—the very disparities embedded in past decisions.",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "Why is removing explicit demographic labels insufficient to prevent bias?",
        options: [
          "Applicants always re-enter their demographic data manually",
          "Algorithms can still infer sensitive attributes through proxy variables",
          "Removing labels causes the software to crash",
          "Hiring managers can still view deleted database tables",
        ],
        correctAnswer:
          "Algorithms can still infer sensitive attributes through proxy variables",
        explanation:
          "Meski label demografis dihapus, algoritma tetap dapat menyimpulkannya secara tidak langsung lewat proxy variables seperti kode pos atau jeda karier.",
        evidenceQuote:
          "algorithms can still infer them through proxy variables like career gaps, postal codes, or extracurricular keywords.",
        skillTag: "Detail",
      },
      {
        questionText: "What do governance scholars recommend for organizations using AI recruitment?",
        options: [
          "Relying strictly on higher technical accuracy scores",
          "Banning all digital resumes permanently",
          "Combining independent audits, transparent criteria, and human oversight",
          "Training models exclusively on postal codes and keywords",
        ],
        correctAnswer:
          "Combining independent audits, transparent criteria, and human oversight",
        explanation:
          "Kalimat terakhir menyebutkan perlunya audit independen berkala, kriteria penilaian transparan, dan pengawasan manusia bagi kandidat di batas penilaian.",
        evidenceQuote:
          "organizations must mandate periodic independent audits, transparent scoring criteria, and meaningful human oversight for borderline candidates.",
        skillTag: "Detail",
      },
      {
        questionText: "What does the author imply about technical accuracy metrics alone?",
        options: [
          "They are sufficient to guarantee fair hiring outcomes",
          "They are necessary but inadequate for ensuring fairness and accountability",
          "They always contradict human judgment",
          "They cannot be measured in recruitment software",
        ],
        correctAnswer:
          "They are necessary but inadequate for ensuring fairness and accountability",
        explanation:
          "Frasa 'cannot rely solely on technical accuracy metrics' mengimplikasikan akurasi teknis saja belum cukup tanpa tata kelola dan audit.",
        evidenceQuote:
          "automated recruitment cannot rely solely on technical accuracy metrics;",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "The Economics of Open-Access Academic Publishing",
    description:
      "Menelaah pergeseran model bisnis publikasi ilmiah dari langganan berbayar menuju open access.",
    category: "ACADEMIC",
    level: "ADVANCED",
    estimatedMinutes: 6,
    keyVocabulary: [
      { term: "paywall", meaning: "batasan akses berbayar untuk membaca konten digital" },
      { term: "article processing charge", meaning: "biaya publikasi yang dibebankan kepada penulis" },
      { term: "equitable", meaning: "adil dan setara bagi semua pihak" },
    ],
    passageText: `For decades, scholarly journals operated primarily under a subscription model in which university libraries paid substantial annual fees to grant researchers access to peer-reviewed articles. While this arrangement funded editorial management, critics argued that placing publicly funded research behind expensive paywalls slowed scientific collaboration, particularly for institutions in developing economies.

The open-access movement sought to remove reading barriers by making articles freely available online immediately upon publication. Yet shifting costs from readers to authors through Article Processing Charges (APCs) has created a different inequality: well-funded laboratories can easily publish in prestigious open-access journals, whereas independent or underfunded scholars may be priced out of disseminating their findings. Many academic consortia now advocate diamond open access—funded collectively by universities and research agencies—to keep both reading and publishing free of direct fees.`,
    questions: [
      {
        questionText: "What was the main criticism of the traditional subscription journal model?",
        options: [
          "It eliminated peer review for scientific papers",
          "It placed publicly funded research behind paywalls that hindered access",
          "It forced all authors to pay high publishing fees",
          "It prevented universities from hiring librarians",
        ],
        correctAnswer:
          "It placed publicly funded research behind paywalls that hindered access",
        explanation:
          "Kritikus menilai riset yang didanai publik justru terkunci di balik paywall mahal sehingga memperlambat kolaborasi ilmiah.",
        evidenceQuote:
          "critics argued that placing publicly funded research behind expensive paywalls slowed scientific collaboration",
        skillTag: "Detail",
      },
      {
        questionText: "What unintended inequality emerged from APC-based open-access publishing?",
        options: [
          "Readers in developing countries lost internet access",
          "Well-funded labs can publish easily while underfunded scholars may be priced out",
          "Peer reviewers stopped volunteering for academic journals",
          "Universities refused to recognize open-access articles",
        ],
        correctAnswer:
          "Well-funded labs can publish easily while underfunded scholars may be priced out",
        explanation:
          "Menggeser biaya ke penulis lewat APC membuat peneliti yang kurang dana kesulitan membayar biaya publikasi di jurnal bergengsi.",
        evidenceQuote:
          "well-funded laboratories can easily publish in prestigious open-access journals, whereas independent or underfunded scholars may be priced out",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "How is 'diamond open access' financed according to the passage?",
        options: [
          "Through individual reader subscriptions",
          "Through mandatory author publishing fees",
          "Collectively by universities and research agencies",
          "Through commercial advertisements inside research papers",
        ],
        correctAnswer: "Collectively by universities and research agencies",
        explanation:
          "Kalimat penutup menyebutkan diamond open access didanai secara kolektif oleh universitas dan lembaga riset.",
        evidenceQuote:
          "diamond open access—funded collectively by universities and research agencies—to keep both reading and publishing free of direct fees.",
        skillTag: "Detail",
      },
      {
        questionText: "Which title best summarizes the entire passage?",
        options: [
          "Why Printed Textbooks Are Returning to Campuses",
          "Balancing Access and Fairness in Academic Publishing Models",
          "How to Write a Peer-Reviewed Scientific Paper",
          "The End of University Libraries Worldwide",
        ],
        correctAnswer: "Balancing Access and Fairness in Academic Publishing Models",
        explanation:
          "Teks membandingkan model langganan, open-access berbasis APC, dan diamond open access untuk menyeimbangkan akses pembaca serta keadilan bagi penulis.",
        evidenceQuote:
          "to keep both reading and publishing free of direct fees.",
        skillTag: "Main Idea",
      },
    ],
  },
];

export const seedListeningTracks: SeedListeningTrack[] = [
  {
    title: "Campus Library Orientation Announcement",
    description:
      "Pengumuman singkat mengenai jadwal tur perpustakaan dan aktivasi akun mahasiswa baru.",
    category: "CAMPUS_ANNOUNCEMENT",
    level: "BEGINNER",
    audioUrl: null,
    speakerVoice: "en_US-lessac-medium",
    estimatedMinutes: 4,
    transcript:
      "Good morning, new students. Welcome to the Campus Learning Resource Center. Please note that our guided library tours will begin every hour from 9 AM to 3 PM today at the main lobby desk. During the fifteen-minute tour, our staff will show you how to activate your digital library account, connect to campus Wi-Fi, and reserve study booths. Remember to bring your student registration slip so we can verify your ID immediately. Snacks and bottled water are not allowed inside the reading rooms, but lockers are available free of charge near the entrance.",
    questions: [
      {
        questionText: "Where do the guided library tours start?",
        options: [
          "At the cafeteria entrance",
          "At the main lobby desk",
          "On the third floor reading room",
          "At the computer laboratory",
        ],
        correctAnswer: "At the main lobby desk",
        explanation:
          "Pembicara menyampaikan bahwa tur perpustakaan dimulai setiap jam di meja lobi utama (main lobby desk).",
        skillTag: "Detail",
      },
      {
        questionText: "How long does each guided tour last?",
        options: ["Ten minutes", "Fifteen minutes", "Thirty minutes", "One hour"],
        correctAnswer: "Fifteen minutes",
        explanation:
          "Disebutkan secara eksplisit 'During the fifteen-minute tour', jadi durasinya 15 menit.",
        skillTag: "Detail",
      },
      {
        questionText: "What must students bring for ID verification?",
        options: [
          "A passport photo",
          "Their student registration slip",
          "A printed class timetable",
          "A laptop charger",
        ],
        correctAnswer: "Their student registration slip",
        explanation:
          "Mahasiswa diminta membawa student registration slip agar staf dapat memverifikasi identitas secara langsung.",
        skillTag: "Detail",
      },
      {
        questionText: "What should students do with snacks or bottled water?",
        options: [
          "Keep them in the free lockers near the entrance",
          "Bring them quietly into the study booths",
          "Leave them with the tour guide",
          "Throw them away outside the building",
        ],
        correctAnswer: "Keep them in the free lockers near the entrance",
        explanation:
          "Makanan ringan dan air botol tidak diperbolehkan di ruang baca, tetapi tersedia loker gratis di dekat pintu masuk.",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "Discussing Group Presentation Roles",
    description:
      "Dialog dua mahasiswa yang membagi tugas untuk presentasi mata kuliah Bahasa Inggris.",
    category: "DIALOGUE",
    level: "BEGINNER",
    audioUrl: null,
    speakerVoice: "en_US-amy-medium",
    estimatedMinutes: 4,
    transcript:
      "Rina: Hi Daniel, have you started preparing our slides for Friday's presentation on renewable energy? Daniel: Yes, I drafted the outline last night. I can present the introduction and explain how solar panels work. Could you handle the section on wind energy and the final conclusion? Rina: Sure, that works for me. How many minutes do we have in total? Daniel: Professor Malik said each pair gets ten minutes, plus three minutes for questions. Let's meet in the library on Wednesday at four o'clock to rehearse together so we don't go over time.",
    questions: [
      {
        questionText: "What is the topic of Rina and Daniel's presentation?",
        options: [
          "Campus recycling programs",
          "Renewable energy",
          "Online education platforms",
          "Modern architecture",
        ],
        correctAnswer: "Renewable energy",
        explanation:
          "Rina menanyakan persiapan slide untuk presentasi hari Jumat bertema renewable energy.",
        skillTag: "Main Idea",
      },
      {
        questionText: "Which parts will Rina present?",
        options: [
          "The introduction and solar panels",
          "Wind energy and the final conclusion",
          "Only the question-and-answer session",
          "All slides while Daniel controls the laptop",
        ],
        correctAnswer: "Wind energy and the final conclusion",
        explanation:
          "Daniel meminta Rina menangani bagian energi angin dan kesimpulan akhir, lalu Rina menyetujuinya.",
        skillTag: "Detail",
      },
      {
        questionText: "How long is the presentation itself, excluding questions?",
        options: ["Three minutes", "Seven minutes", "Ten minutes", "Thirteen minutes"],
        correctAnswer: "Ten minutes",
        explanation:
          "Profesor Malik memberikan waktu 10 menit presentasi ditambah 3 menit sesi tanya jawab.",
        skillTag: "Detail",
      },
      {
        questionText: "Why do they plan to meet on Wednesday afternoon?",
        options: [
          "To submit their slides to Professor Malik",
          "To practice together so they stay within the time limit",
          "To interview an energy engineer",
          "To borrow a projector from the library",
        ],
        correctAnswer: "To practice together so they stay within the time limit",
        explanation:
          "Daniel mengajak berlatih bersama pada Rabu pukul 4 sore agar presentasi tidak melebihi batas waktu.",
        skillTag: "Purpose",
      },
    ],
  },
  {
    title: "Academic Advising: Choosing Elective Courses",
    description:
      "Percakapan mahasiswa semester dua dengan penasihat akademik mengenai pemilihan mata kuliah pilihan.",
    category: "DIALOGUE",
    level: "INTERMEDIATE",
    audioUrl: null,
    speakerVoice: "en_US-ryan-medium",
    estimatedMinutes: 5,
    transcript:
      "Adviser: Come in, Maya. Let's review your course plan for next semester. You already have four core business subjects, which leaves room for one elective. Maya: I was hoping to take Introduction to Data Visualization, but the registration portal says it is already full. Adviser: That class fills up quickly every term. You have two good options. First, you can join the official waitlist, because several students usually switch classes during the first week. Second, you could enroll in Business Communication Workshop now as a backup so your credit load stays secure. Maya: That makes sense. If I get off the waitlist, can I drop the workshop without any penalty? Adviser: Yes, as long as you submit the change before the add-drop deadline on September twelfth.",
    questions: [
      {
        questionText: "Why is Maya meeting her academic adviser?",
        options: [
          "To request a leave of absence",
          "To plan her elective course because her first choice is full",
          "To appeal a grade from last semester",
          "To change her major from business to computer science",
        ],
        correctAnswer: "To plan her elective course because her first choice is full",
        explanation:
          "Maya membahas rencana mata kuliah pilihan karena kelas Introduction to Data Visualization sudah penuh.",
        skillTag: "Main Idea",
      },
      {
        questionText: "Why does the adviser recommend enrolling in Business Communication Workshop?",
        options: [
          "It is required for graduation this semester",
          "It acts as a backup to keep Maya's credit load secure",
          "It guarantees automatic entry into Data Visualization",
          "It has no final exams or assignments",
        ],
        correctAnswer: "It acts as a backup to keep Maya's credit load secure",
        explanation:
          "Penasihat menyarankan mengambil workshop tersebut sebagai cadangan agar jumlah SKS Maya tetap aman.",
        skillTag: "Purpose",
      },
      {
        questionText: "When is the deadline to switch classes without penalty?",
        options: ["September second", "September tenth", "September twelfth", "September twentieth"],
        correctAnswer: "September twelfth",
        explanation:
          "Penasihat menyebutkan perubahan mata kuliah tanpa penalti harus dilakukan sebelum batas add-drop tanggal 12 September.",
        skillTag: "Detail",
      },
      {
        questionText: "What does the adviser imply about the waitlist?",
        options: [
          "Almost nobody ever leaves the class once registered",
          "Seats often open up during the first week of classes",
          "Students must pay extra to join the waitlist",
          "Waitlisted students cannot attend lectures",
        ],
        correctAnswer: "Seats often open up during the first week of classes",
        explanation:
          "Penasihat menjelaskan beberapa mahasiswa biasanya berpindah kelas pada minggu pertama sehingga kursi di waitlist berpeluang terbuka.",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "Mini-Lecture: How Active Recall Works",
    description:
      "Kuliah singkat psikologi belajar mengenai perbandingan membaca ulang pasif dan active recall.",
    category: "LECTURE",
    level: "INTERMEDIATE",
    audioUrl: null,
    speakerVoice: "en_GB-alan-medium",
    estimatedMinutes: 5,
    transcript:
      "In today's study skills lecture, let's examine why simply rereading highlighted notes often creates an illusion of mastery. When you look at familiar sentences repeatedly, your brain recognizes the text quickly and mistakes recognition for deep understanding. Cognitive psychologists recommend a far more effective strategy called active recall. Instead of keeping your textbook open, close it after reading a chapter and force yourself to write down or explain the main concepts from memory. It feels harder in the moment because your brain is working to retrieve information, yet that very effort strengthens neural pathways. Pairing active recall with spaced repetition—reviewing material one day, three days, and one week later—dramatically improves long-term exam performance.",
    questions: [
      {
        questionText: "Why can rereading highlighted notes be misleading?",
        options: [
          "Highlighters make text harder to read quickly",
          "The brain mistakes quick text recognition for genuine understanding",
          "Notes usually contain too many grammatical errors",
          "Rereading takes less time than taking practice quizzes",
        ],
        correctAnswer: "The brain mistakes quick text recognition for genuine understanding",
        explanation:
          "Dosen menjelaskan membaca ulang membuat otak cepat mengenali teks sehingga keliru menganggap pengenalan itu sebagai pemahaman mendalam.",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "How do students practice active recall according to the lecture?",
        options: [
          "By copying textbook paragraphs word for word",
          "By closing the book and explaining key concepts from memory",
          "By listening to recorded lectures while sleeping",
          "By highlighting every sentence in different colors",
        ],
        correctAnswer: "By closing the book and explaining key concepts from memory",
        explanation:
          "Active recall dilakukan dengan menutup buku lalu menuliskan atau menjelaskan konsep utama dari ingatan sendiri.",
        skillTag: "Detail",
      },
      {
        questionText: "Why does active recall feel more difficult than rereading?",
        options: [
          "Because the brain must actively work to retrieve information",
          "Because textbooks are written in overly technical language",
          "Because students have to memorize exact page numbers",
          "Because it requires studying in large groups",
        ],
        correctAnswer: "Because the brain must actively work to retrieve information",
        explanation:
          "Rasa lebih sulit muncul karena otak benar-benar bekerja menarik kembali informasi, dan usaha itulah yang memperkuat jalur saraf memori.",
        skillTag: "Detail",
      },
      {
        questionText: "What schedule does the lecturer mention for spaced repetition?",
        options: [
          "Every hour on the same day",
          "One day, three days, and one week later",
          "Once a month before final exams",
          "Only on weekends",
        ],
        correctAnswer: "One day, three days, and one week later",
        explanation:
          "Dosen mencontohkan pengulangan berjarak setelah 1 hari, 3 hari, dan 1 minggu.",
        skillTag: "Detail",
      },
    ],
  },
  {
    title: "Interview: Transitioning to Internship Readiness",
    description:
      "Wawancara bersama manajer HR perusahaan teknologi mengenai kompetensi mahasiswa magang.",
    category: "INTERVIEW",
    level: "ADVANCED",
    audioUrl: null,
    speakerVoice: "en_US-amy-medium",
    estimatedMinutes: 6,
    transcript:
      "Host: Joining us today is Sarah Tan, talent acquisition lead at a regional software firm. Sarah, what distinguishes standout university interns from average applicants? Sarah: Technical fundamentals matter, of course, yet most candidates underestimate structured communication. In an English-speaking engineering team, we don't expect flawless grammar or a native accent. What truly stands out is whether an intern can summarize a blocker clearly, ask targeted questions after trying to debug independently, and document decisions concisely. Host: Any common mistake you see during interviews? Sarah: Many students list impressive group projects on their resumes but struggle to explain their personal contribution when probed. Being honest about what you specifically built—and what you would redesign next time—signals maturity far more than pretending everything went perfectly.",
    questions: [
      {
        questionText: "According to Sarah, what communication quality matters most in an English-speaking team?",
        options: [
          "Speaking with a native-like accent",
          "Using flawless, complex grammar at all times",
          "Summarizing blockers clearly and asking targeted questions",
          "Avoiding written documentation whenever possible",
        ],
        correctAnswer: "Summarizing blockers clearly and asking targeted questions",
        explanation:
          "Sarah menegaskan tim tidak menuntut aksen native atau grammar sempurna, melainkan kemampuan merangkum kendala secara jelas dan bertanya tepat sasaran.",
        skillTag: "Main Idea",
      },
      {
        questionText: "What mistake do many student applicants make during interviews?",
        options: [
          "Forgetting to list group projects on their resumes",
          "Being unable to clearly explain their individual contribution to group projects",
          "Asking too many technical questions about the company",
          "Admitting they would improve their past designs",
        ],
        correctAnswer:
          "Being unable to clearly explain their individual contribution to group projects",
        explanation:
          "Banyak mahasiswa mencantumkan proyek kelompok yang bagus, tetapi kesulitan menjelaskan kontribusi pribadinya ketika ditanya lebih dalam.",
        skillTag: "Detail",
      },
      {
        questionText: "What does Sarah say signals maturity in a candidate?",
        options: [
          "Claiming their previous project had zero flaws",
          "Honestly describing what they built and what they would redesign",
          "Memorizing textbook definitions of software terms",
          "Completing projects completely alone without teammates",
        ],
        correctAnswer:
          "Honestly describing what they built and what they would redesign",
        explanation:
          "Kejujuran menjelaskan bagian yang dikerjakan serta refleksi perbaikan ke depan menunjukkan kedewasaan profesional.",
        skillTag: "Detail",
      },
      {
        questionText: "What can be inferred about how interns should handle technical obstacles?",
        options: [
          "Wait silently until a senior engineer checks in",
          "Attempt independent debugging first before asking specific questions",
          "Immediately delegate difficult bugs to teammates",
          "Avoid mentioning blockers in team updates",
        ],
        correctAnswer:
          "Attempt independent debugging first before asking specific questions",
        explanation:
          "Frasa 'ask targeted questions after trying to debug independently' menyiratkan peserta magang sebaiknya mencoba mencari solusi dulu sebelum bertanya secara terfokus.",
        skillTag: "Inference",
      },
    ],
  },
  {
    title: "Lecture Excerpt: Behavioral Nudges in Sustainability",
    description:
      "Cuplikan kuliah ekonomi perilaku tentang penerapan 'nudge' untuk mengurangi limbah kampus.",
    category: "LECTURE",
    level: "ADVANCED",
    audioUrl: null,
    speakerVoice: "en_GB-alan-medium",
    estimatedMinutes: 6,
    transcript:
      "Behavioral economists define a nudge as a subtle change in choice architecture that steers people toward better decisions without banning alternatives or imposing heavy fines. Consider campus cafeterias trying to cut single-use plastic waste. Posting lengthy environmental posters rarely changes daily habits because hurried students operate on autopilot. However, when a university switched its default option—giving reusable trays automatically and requiring customers to explicitly request disposable containers—plastic usage fell by over sixty percent within one semester. Critics caution that nudges work best alongside structural policies, since convenience tweaks alone cannot solve large-scale industrial pollution. Still, for everyday institutional behavior, redesigning defaults often outperforms awareness campaigns alone.",
    questions: [
      {
        questionText: "How do behavioral economists define a 'nudge'?",
        options: [
          "A strict ban supported by financial penalties",
          "A subtle change in choice design that guides decisions without restricting freedom",
          "An expensive advertising campaign on social media",
          "A mandatory sustainability course for all students",
        ],
        correctAnswer:
          "A subtle change in choice design that guides decisions without restricting freedom",
        explanation:
          "Nudge didefinisikan sebagai perubahan halus pada arsitektur pilihan yang mengarahkan keputusan tanpa melarang alternatif atau memberi denda berat.",
        skillTag: "Detail",
      },
      {
        questionText: "Why do environmental posters in cafeterias often have limited impact?",
        options: [
          "Students disagree with environmental protection",
          "Hurried students make routine choices on autopilot",
          "The posters are usually printed in foreign languages",
          "Cafeteria staff remove them too early",
        ],
        correctAnswer: "Hurried students make routine choices on autopilot",
        explanation:
          "Mahasiswa yang terburu-buru bertindak secara otomatis (autopilot), sehingga poster panjang jarang mengubah kebiasaan harian.",
        skillTag: "Cause & Effect",
      },
      {
        questionText: "What change caused single-use plastic waste to drop by over sixty percent?",
        options: [
          "Charging double for cafeteria meals",
          "Making reusable trays the automatic default option",
          "Closing the cafeteria during peak hours",
          "Completely outlawing all disposable containers",
        ],
        correctAnswer: "Making reusable trays the automatic default option",
        explanation:
          "Dengan menjadikan nampan pakai ulang sebagai pilihan bawaan (default) dan wadah sekali pakai harus diminta khusus, pemakaian plastik turun lebih dari 60%.",
        skillTag: "Detail",
      },
      {
        questionText: "What limitation of nudges do critics emphasize?",
        options: [
          "Nudges are illegal in most university campuses",
          "Nudges alone cannot replace structural policies for large-scale industrial pollution",
          "Nudges always cost more than awareness campaigns",
          "Nudges increase single-use plastic consumption over time",
        ],
        correctAnswer:
          "Nudges alone cannot replace structural policies for large-scale industrial pollution",
        explanation:
          "Kritikus mengingatkan bahwa nudge perlu berjalan berdampingan dengan kebijakan struktural karena tidak cukup menyelesaikan polusi industri skala besar sendirian.",
        skillTag: "Inference",
      },
    ],
  },
];
