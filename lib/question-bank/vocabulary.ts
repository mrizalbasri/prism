import { buildQuestion, type BankItem } from "./build";

const easy: BankItem[] = [
  ["I need to _____ this book from the library for two weeks.", "borrow", ["lend", "sell", "forget"], "\"Borrow\" berarti meminjam dari orang lain, sedangkan \"lend\" berarti meminjamkan."],
  ["The bus was late, so we _____ at the stop for half an hour.", "waited", ["arrived", "hurried", "left"], "Karena bus terlambat, mereka menunggu (waited) di halte."],
  ["She is very _____. She always says \"please\" and \"thank you\".", "polite", ["hungry", "angry", "tall"], "Orang yang selalu berkata \"please\" dan \"thank you\" adalah orang yang sopan (polite)."],
  ["It is raining. Don't forget your _____.", "umbrella", ["sunglasses", "pillow", "fork"], "Saat hujan, benda yang dibutuhkan adalah payung (umbrella)."],
  ["My brother looks after patients in a hospital. He is a _____.", "nurse", ["farmer", "pilot", "waiter"], "Orang yang merawat pasien di rumah sakit adalah perawat (nurse)."],
  ["This bag is too _____ for me to carry.", "heavy", ["early", "quiet", "thirsty"], "Tas yang sulit dibawa berarti terlalu berat (heavy)."],
  ["What is the opposite of \"expensive\"?", "cheap", ["rich", "large", "new"], "Lawan kata mahal (expensive) adalah murah (cheap)."],
  ["We usually have _____ at one o'clock in the afternoon.", "lunch", ["breakfast", "midnight", "sunrise"], "Makan pada pukul satu siang adalah makan siang (lunch)."],
  ["Can you _____ me the way to the station?", "tell", ["say", "speak", "talk"], "Pola yang benar adalah \"tell someone something\". \"Say\", \"speak\", dan \"talk\" tidak diikuti langsung oleh orang."],
  ["He _____ a lot of photos on his holiday.", "took", ["did", "went", "spoke"], "Pasangan kata yang benar adalah \"take photos\"; bentuk lampaunya \"took\"."],
  ["I'm really _____. Can I have a glass of water?", "thirsty", ["hungry", "cold", "late"], "Orang yang meminta air sedang haus (thirsty)."],
  ["The train _____ at 9 a.m. and arrives in Bandung at noon.", "leaves", ["stays", "sleeps", "closes"], "Kereta berangkat (leaves) lalu tiba (arrives)."],
  ["My grandmother is 85 and my mother is 60. My grandmother is _____ than my mother.", "older", ["younger", "newer", "earlier"], "Umur 85 lebih tua (older) daripada 60. \"Newer\" tidak dipakai untuk umur orang."],
  ["Please _____ the lights when you leave the room to save electricity.", "turn off", ["turn on", "turn up", "turn into"], "Untuk menghemat listrik, lampu harus dimatikan (turn off)."],
  ["A place where you can see old and interesting objects is a _____.", "museum", ["bakery", "stadium", "garage"], "Benda bersejarah dipamerkan di museum."],
];

const medium: BankItem[] = [
  ["The company plans to _____ its new product in March.", "launch", ["throw", "borrow", "arrive"], "\"Launch a product\" berarti meluncurkan produk."],
  ["Regular exercise can _____ the risk of heart disease.", "reduce", ["refuse", "repair", "deny"], "Olahraga teratur mengurangi (reduce) risiko penyakit jantung."],
  ["The shop apologised for the _____ caused by the late delivery.", "inconvenience", ["achievement", "permission", "advantage"], "\"Inconvenience\" berarti ketidaknyamanan, hal yang wajar dimintakan maaf."],
  ["Which word is closest in meaning to \"reliable\"?", "dependable", ["flexible", "expensive", "popular"], "\"Reliable\" dan \"dependable\" sama-sama berarti dapat diandalkan."],
  ["Students must _____ their assignments before Friday.", "submit", ["admit", "permit", "commit"], "\"Submit an assignment\" berarti mengumpulkan tugas."],
  ["The city has grown _____ over the last ten years; its population has doubled.", "rapidly", ["slightly", "barely", "rarely"], "Penduduk yang menjadi dua kali lipat menunjukkan pertumbuhan yang cepat (rapidly)."],
  ["He was _____ to accept the job because the salary was very low.", "reluctant", ["eager", "delighted", "keen"], "Gaji yang rendah membuatnya enggan (reluctant). Pilihan lain bermakna senang atau ingin."],
  ["We need to take the cost into _____ before we decide.", "account", ["mind", "thought", "attention"], "Ungkapan yang benar adalah \"take something into account\", artinya mempertimbangkan."],
  ["The meeting was put _____ until next week because the manager was ill.", "off", ["on", "out", "up"], "\"Put off\" berarti menunda."],
  ["Solar power is a _____ source of energy because it never runs out.", "renewable", ["temporary", "limited", "harmful"], "Sumber energi yang tidak pernah habis disebut terbarukan (renewable)."],
  ["The lecturer gave several examples to _____ her point.", "illustrate", ["imitate", "interrupt", "ignore"], "Contoh dipakai untuk memperjelas (illustrate) suatu gagasan."],
  ["There has been a _____ increase in online shopping; sales have tripled.", "significant", ["minor", "silent", "polite"], "Penjualan yang naik tiga kali lipat adalah kenaikan yang besar (significant)."],
  ["If you work hard, you will eventually _____ your goals.", "achieve", ["succeed", "arrive", "happen"], "\"Achieve\" diikuti langsung oleh objek. \"Succeed\" memerlukan \"in\"."],
  ["The old factory was _____ into modern apartments.", "converted", ["reversed", "replaced", "removed"], "\"Convert something into something\" berarti mengubah menjadi."],
  ["\"Although she had little experience, she dealt with the problem well.\" What does \"dealt with\" mean?", "handled", ["avoided", "caused", "described"], "\"Deal with\" berarti menangani (handle)."],
];

const hard: BankItem[] = [
  ["The minister's answer was deliberately _____; nobody could tell whether he supported the plan.", "ambiguous", ["explicit", "concise", "fluent"], "Jawaban yang bisa ditafsirkan lebih dari satu cara disebut ambigu (ambiguous)."],
  ["The new evidence _____ the theory, which most researchers have now abandoned.", "undermined", ["reinforced", "preceded", "summarised"], "Teori itu ditinggalkan karena bukti baru melemahkannya (undermined)."],
  ["Which phrase is closest in meaning to \"ubiquitous\"?", "found everywhere", ["extremely rare", "highly valuable", "hard to explain"], "\"Ubiquitous\" berarti ada di mana-mana."],
  ["The negotiations reached a _____ when neither side was willing to compromise.", "deadlock", ["milestone", "consensus", "breakthrough"], "Ketika tidak ada yang mau mengalah, perundingan menemui jalan buntu (deadlock)."],
  ["Her argument is _____; each point follows logically from the last.", "coherent", ["redundant", "tentative", "superficial"], "Argumen yang tersusun logis disebut koheren (coherent)."],
  ["The drug may _____ the symptoms, but it does not cure the disease.", "alleviate", ["aggravate", "diagnose", "contract"], "\"Alleviate\" berarti meringankan gejala."],
  ["The study's small sample makes it difficult to _____ the findings to the wider population.", "generalise", ["specialise", "compensate", "contradict"], "\"Generalise findings to a population\" berarti memberlakukan temuan untuk populasi yang lebih luas."],
  ["Which phrase is closest in meaning to \"meticulous\"?", "careful and precise", ["quick and careless", "proud and confident", "calm and patient"], "\"Meticulous\" berarti sangat teliti."],
  ["Critics argue that the policy will _____ existing inequalities, making the poor even poorer.", "exacerbate", ["mitigate", "eradicate", "conceal"], "\"Exacerbate\" berarti memperburuk."],
  ["He has a _____ for finishing other people's sentences.", "penchant", ["reluctance", "reliance", "aversion"], "\"Penchant for\" berarti kegemaran. \"Reluctance\" dan \"aversion\" diikuti \"to\", sedangkan \"reliance\" diikuti \"on\"."],
  ["The two reports are broadly _____; they disagree only on minor details.", "consistent", ["contradictory", "irrelevant", "obsolete"], "Laporan yang hanya berbeda pada hal kecil berarti selaras (consistent)."],
  ["The research was _____ by a government grant; without it, the project would have ended.", "sustained", ["hindered", "disrupted", "prohibited"], "Dana itu membuat penelitian tetap berjalan (sustained)."],
  ["Scientists remain _____ about the claim, as the experiment has never been replicated.", "sceptical", ["enthusiastic", "nostalgic", "complacent"], "Hasil yang belum pernah direplikasi membuat ilmuwan ragu (sceptical)."],
  ["\"The findings should be interpreted with caution.\" What does the writer suggest about the findings?", "They may not be certain.", ["They are clearly wrong.", "They are already proven.", "They are not important."], "\"With caution\" menandakan bahwa hasilnya belum pasti, bukan bahwa hasilnya salah."],
  ["Parliament voted to _____ the law, which had not been used for decades.", "repeal", ["enact", "uphold", "draft"], "\"Repeal a law\" berarti mencabut undang-undang."],
];

export const vocabularyBank = [
  ...easy.map((item, i) => buildQuestion("VOCABULARY", "EASY", "Everyday Vocabulary", item, i)),
  ...medium.map((item, i) => buildQuestion("VOCABULARY", "MEDIUM", "General Academic Vocabulary", item, i)),
  ...hard.map((item, i) => buildQuestion("VOCABULARY", "HARD", "Advanced Academic Vocabulary", item, i)),
];
