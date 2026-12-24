import type { QuestionDifficulty } from "@prisma/client";
import { buildQuestion, type BankItem } from "./build";

type ReadingItem = [QuestionDifficulty, string, ...BankItem];

/** Questions about one passage, stored in the same form as the AI question generator uses. */
function passage(text: string, items: ReadingItem[]): ReadingItem[] {
  return items.map(([difficulty, skill, question, ...rest]) => [
    difficulty,
    skill,
    `Read the passage and answer the question:\n\n"${text}"\n\n${question}`,
    ...rest,
  ]);
}

const items: ReadingItem[] = [
  ...passage(
    "From next Monday, the campus library will stay open until 10 p.m. on weekdays. Until now it has closed at 6 p.m., and many students said they had nowhere quiet to study in the evening. On Saturdays the library will still close at 4 p.m., and it will stay closed on Sundays. Students who come after 6 p.m. must show their student card at the main door, because the side entrance will be locked. The cafe inside the library will not change its hours, so evening visitors should bring their own drinks. The new hours are a trial. In June, the library will count how many people came and then decide whether to continue.",
    [
      ["EASY", "Detail", "What time will the library close on weekdays from next Monday?", "10 p.m.", ["4 p.m.", "6 p.m.", "8 p.m."], "Teks menyebutkan perpustakaan buka sampai pukul 10 malam pada hari kerja."],
      ["EASY", "Detail", "What must students show after 6 p.m.?", "Their student card", ["A library book", "A cafe receipt", "A door key"], "Setelah pukul 6 sore, mahasiswa harus menunjukkan kartu mahasiswa."],
      ["MEDIUM", "Cause and Effect", "Why were the opening hours changed?", "Students needed a quiet place in the evening.", ["The cafe wanted to attract more customers.", "The side entrance was no longer safe.", "Too many people came on Saturdays."], "Banyak mahasiswa mengatakan tidak punya tempat tenang untuk belajar di malam hari."],
      ["MEDIUM", "Inference", "What can we understand about the cafe?", "It closes before the library does.", ["It will close in June.", "It opens only on Saturdays.", "It gives free drinks to students."], "Jam kafe tidak berubah dan pengunjung malam diminta membawa minuman sendiri, jadi kafe sudah tutup saat itu."],
      ["HARD", "Inference", "What will most likely decide whether the new hours continue?", "How many people use the library in the evening", ["How much money the cafe earns each month", "How many students lose their student cards", "How many books are borrowed on Saturdays"], "Pada bulan Juni perpustakaan akan menghitung jumlah pengunjung sebelum memutuskan."],
    ],
  ),
  ...passage(
    "Dina used to take the bus to university. The journey took fifty minutes because the traffic was heavy, and she often arrived late for her first class. Last year, her uncle gave her an old bicycle. At first she was nervous about riding in the city, so she practised on quiet streets at the weekend. Now she cycles to class four days a week, and the trip takes only half an hour. On rainy days she still takes the bus. Dina says she feels healthier and spends less money, but there is one problem: the university has very few places to park a bicycle safely. She and some friends have written to the university to ask for more.",
    [
      ["EASY", "Detail", "Who gave Dina the bicycle?", "Her uncle", ["Her friend", "Her teacher", "Her father"], "Teks menyebutkan pamannya memberinya sepeda bekas."],
      ["EASY", "Detail", "How does Dina travel when it rains?", "By bus", ["By bicycle", "By car", "On foot"], "Pada hari hujan ia tetap naik bus."],
      ["MEDIUM", "Detail", "How did Dina prepare for cycling in the city?", "She rode on quiet streets first.", ["She took lessons at the university.", "She followed the bus on her bicycle.", "She studied a map with her uncle."], "Ia berlatih di jalan yang sepi pada akhir pekan."],
      ["MEDIUM", "Main Idea", "What is the passage mainly about?", "How a student changed the way she travels", ["Why buses in the city are often late", "How to repair an old bicycle cheaply", "Why students should live near campus"], "Seluruh teks menceritakan perubahan cara Dina pergi ke kampus."],
      ["HARD", "Inference", "What did Dina and her friends most likely ask the university for?", "Safer bicycle parking on campus", ["Cheaper bus tickets for students", "Later starting times for classes", "Free bicycles for new students"], "\"Ask for more\" merujuk ke tempat parkir sepeda yang aman, yang jumlahnya sangat sedikit."],
    ],
  ),
  ...passage(
    "Behind the Melati apartment building there was once an empty piece of land full of rubbish. Three years ago, a group of neighbours cleaned it and planted vegetables. Today the garden has twenty small plots, and each family looks after one. Nobody pays rent, but every member must work in the shared area for two hours a month. The families eat most of what they grow, and they give the rest to a kitchen that cooks for elderly people. The garden has changed more than the view. Before it opened, many residents did not know the names of the people next door. Now they share tools, recipes and advice. The waiting list for a plot already has thirty names.",
    [
      ["EASY", "Detail", "What was on the land before the garden?", "Rubbish", ["A kitchen", "A car park", "A playground"], "Lahan itu dulunya kosong dan penuh sampah."],
      ["EASY", "Detail", "How many plots does the garden have?", "Twenty", ["Two", "Three", "Thirty"], "Kebun itu memiliki dua puluh petak; tiga puluh adalah jumlah nama di daftar tunggu."],
      ["MEDIUM", "Detail", "What must every member do?", "Work in the shared area each month", ["Pay a small rent for the plot", "Cook meals for elderly people", "Bring tools for the other families"], "Setiap anggota wajib bekerja dua jam sebulan di area bersama."],
      ["MEDIUM", "Interpretation", "What does \"The garden has changed more than the view\" mean?", "It has also improved how neighbours get along.", ["It has made the apartments more expensive.", "It looks different from what people planned.", "It can no longer be seen from the building."], "Kalimat berikutnya menjelaskan bahwa warga kini saling mengenal dan berbagi."],
      ["HARD", "Inference", "What does the last sentence suggest?", "More families want plots than the garden can offer.", ["Many families have decided to leave the garden.", "The garden will soon be moved to a larger place.", "The members have not followed the garden's rules."], "Daftar tunggu berisi tiga puluh nama menunjukkan peminat melebihi petak yang tersedia."],
    ],
  ),
  ...passage(
    "Many students believe that studying late into the night is the best way to prepare for an exam. Research on memory suggests otherwise. While we sleep, the brain does not simply rest; it strengthens the memories formed during the day and connects them with what we already know. Students who sleep after learning new material therefore tend to remember more of it than those who stay awake. Lack of sleep also makes it harder to concentrate the next morning, so the hours gained at night are partly lost in the exam room. This does not mean that sleep can replace study. A student who has learned nothing has nothing to strengthen. The most effective approach is to spread study over several days and to protect the night before the exam.",
    [
      ["EASY", "Detail", "According to the passage, what does the brain do during sleep?", "It strengthens memories.", ["It stops working completely.", "It forgets the whole day.", "It learns new material."], "Teks menyebutkan otak memperkuat ingatan yang terbentuk sepanjang hari."],
      ["MEDIUM", "Interpretation", "What does \"suggests otherwise\" tell us about the students' belief?", "Research does not support it.", ["Research has not examined it.", "Most teachers agree with it.", "It is true only for some exams."], "\"Otherwise\" berarti sebaliknya, jadi penelitian tidak mendukung keyakinan itu."],
      ["MEDIUM", "Detail", "Why are the extra hours of night study \"partly lost\"?", "Tired students concentrate less in the exam.", ["Students usually forget to bring their notes.", "Exams test only what was learned long ago.", "Night study covers topics that are not tested."], "Kurang tidur membuat konsentrasi menurun keesokan paginya."],
      ["HARD", "Purpose", "Why does the writer say that a student who has learned nothing \"has nothing to strengthen\"?", "To show that sleep helps only if you have studied", ["To criticise students who sleep for too many hours", "To prove that memory cannot be improved by sleep", "To argue that some students are unable to learn"], "Kalimat itu mencegah salah paham bahwa tidur dapat menggantikan belajar."],
      ["HARD", "Inference", "Which plan would the writer most likely recommend for an exam on Friday?", "Study a little from Monday and sleep well on Thursday", ["Rest from Monday and study through Thursday night", "Study all day on Thursday and sleep after the exam", "Sleep early all week and read the notes on Friday"], "Penulis menyarankan belajar dicicil beberapa hari dan menjaga tidur malam sebelum ujian."],
    ],
  ),
  ...passage(
    "When the software company Lintas allowed its staff to work from home, managers expected problems. Instead, the number of completed projects rose slightly in the first six months, and fewer employees resigned. Staff said they valued the time they no longer spent travelling. A closer look, however, revealed a less comfortable picture. New employees took longer to learn their jobs, because they could not simply turn to a colleague and ask. Teams that had worked together for years continued to cooperate well, but contact between different teams almost disappeared. The company has now chosen a middle way: everyone comes to the office on Tuesdays and Wednesdays, and new staff spend their first two months there. Managers admit that it is too early to say whether the plan will work.",
    [
      ["EASY", "Detail", "On which days does everyone come to the office now?", "Tuesdays and Wednesdays", ["Mondays and Tuesdays", "Wednesdays and Fridays", "Mondays and Fridays"], "Semua karyawan datang ke kantor pada hari Selasa dan Rabu."],
      ["MEDIUM", "Detail", "What happened in the first six months of working from home?", "Slightly more projects were completed.", ["More employees left the company.", "Staff spent more time travelling.", "Managers cancelled several projects."], "Jumlah proyek yang selesai naik sedikit dan lebih sedikit karyawan yang mengundurkan diri."],
      ["MEDIUM", "Cause and Effect", "Why did new employees learn more slowly?", "They could not easily ask colleagues for help.", ["They were given more difficult projects.", "They had less experience than was required.", "They worked fewer hours than other staff."], "Mereka tidak bisa langsung menoleh dan bertanya kepada rekan kerja."],
      ["HARD", "Inference", "Which group was probably least affected by working from home?", "Teams that already knew each other well", ["Staff who had recently joined the company", "Employees who worked with several teams", "Managers who had expected some problems"], "Tim yang sudah lama bekerja bersama tetap bekerja sama dengan baik."],
      ["HARD", "Writer's Attitude", "How do the managers feel about the new plan?", "Cautious, because its results are not yet known", ["Confident, because the first results were good", "Disappointed, because staff have rejected it", "Indifferent, because it affects only new staff"], "Manajer mengakui masih terlalu dini untuk menilai apakah rencana itu berhasil."],
    ],
  ),
  ...passage(
    "City planners used to treat trees as decoration. Today they are more often described as equipment. A street lined with mature trees can be several degrees cooler on a hot afternoon than a bare one nearby, because leaves provide shade and release water into the air. Trees also slow down heavy rain before it reaches the drains, which lowers the risk of flooding. These benefits, however, are not shared equally. In many cities, wealthy districts have far more trees than poorer ones, where houses are crowded and summers feel hottest. Planting more trees is only part of the answer. A young tree needs regular water for its first few years, and many die because money was set aside for planting but not for care. Counting the trees that survive would tell us more than counting the trees that are planted.",
    [
      ["EASY", "Detail", "How do trees make a street cooler?", "They give shade and release water.", ["They block the wind from the sea.", "They stop cars from using the road.", "They store heat in their roots."], "Daun memberi keteduhan dan melepaskan uap air ke udara."],
      ["MEDIUM", "Interpretation", "Why does the writer say trees are now described as \"equipment\"?", "They are valued for the practical work they do.", ["They are produced in factories like machines.", "They need special tools to be planted properly.", "They are too expensive to be used as decoration."], "Pohon kini dihargai karena fungsinya, seperti mendinginkan jalan dan mengurangi banjir."],
      ["MEDIUM", "Detail", "According to the passage, why do many young trees die?", "There is no budget to look after them.", ["They are planted in the hottest months.", "Heavy rain washes away their roots.", "Residents remove them to build houses."], "Dana tersedia untuk menanam, tetapi tidak untuk merawat."],
      ["HARD", "Inference", "What does the writer imply about poorer districts?", "They would benefit most from trees but have fewer.", ["They prefer new houses to parks and green streets.", "They have trees that are older than in rich areas.", "They receive more rain than the wealthy districts."], "Daerah miskin paling panas, tetapi pohonnya jauh lebih sedikit."],
      ["HARD", "Writer's Attitude", "What criticism does the final sentence make?", "Cities measure the wrong thing when judging success.", ["Cities plant trees that are not suited to the climate.", "Cities spend too much money on counting their trees.", "Cities hide the real number of trees that they plant."], "Penulis menilai jumlah pohon yang bertahan lebih bermakna daripada jumlah yang ditanam."],
    ],
  ),
  ...passage(
    "Before a scientific paper is published, the journal usually sends it to two or three experts in the same field. This process is called peer review. The experts, who are rarely paid, look for mistakes in the method and decide whether the conclusions are supported by the evidence. Peer review is often described as a guarantee of quality, yet it was never designed to be one. Reviewers see only what the authors choose to report, and they seldom have time to repeat an experiment. Fraud, in particular, is difficult to detect from a written account. What the process does well is more modest: it removes obvious errors and forces authors to explain themselves clearly. The real test of a finding comes later, when other researchers try to obtain the same result and either succeed or fail.",
    [
      ["EASY", "Detail", "Who reviews a paper before it is published?", "Experts in the same field", ["Students of the authors", "Readers of the journal", "Workers at the printer"], "Jurnal mengirim naskah ke dua atau tiga ahli di bidang yang sama."],
      ["EASY", "Detail", "How many experts usually read the paper?", "Two or three", ["Only one", "Four or five", "More than ten"], "Teks menyebutkan dua atau tiga ahli."],
      ["MEDIUM", "Detail", "Why is fraud hard for reviewers to find?", "They see only what the authors report.", ["They are not experts in the subject.", "They are paid by the authors to agree.", "They read the paper after publication."], "Peninjau hanya melihat apa yang dilaporkan penulis dan jarang mengulang eksperimen."],
      ["HARD", "Interpretation", "What does the writer mean by calling the role of peer review \"more modest\"?", "It achieves less than people often claim.", ["It is done by experts who avoid attention.", "It costs journals less than it did before.", "It matters only for less important papers."], "Peninjauan sering disebut jaminan mutu, padahal manfaat nyatanya lebih terbatas."],
      ["HARD", "Main Idea", "Which statement best expresses the writer's view?", "Peer review is useful, but repeated results matter more.", ["Peer review should be replaced by paid professionals.", "Peer review is the only reliable test of a new finding.", "Peer review fails because experts rarely read carefully."], "Penulis mengakui manfaatnya, tetapi menyebut ujian sebenarnya adalah pengulangan hasil oleh peneliti lain."],
    ],
  ),
  ...passage(
    "Ten years ago, the island of Sela had one small hotel. Today it has forty, and last year it welcomed more visitors than it has residents. Tourism has brought work: young people who once left for the mainland now stay to run boats, shops and restaurants. The local school, which nearly closed, has opened two new classrooms. Yet the island is beginning to feel the cost. Hotels use most of the fresh water in the dry season, and some families have to buy water that used to be free. House prices have risen so quickly that teachers and nurses can no longer afford to live near their work. The island council does not want to turn visitors away. It proposes a small fee for each visitor, to be spent on water supply and affordable housing. Hotel owners call the fee a threat; the council calls it an investment in the thing visitors come to see.",
    [
      ["EASY", "Detail", "How many hotels does the island have today?", "Forty", ["One", "Two", "Ten"], "Sepuluh tahun lalu hanya ada satu hotel; sekarang ada empat puluh."],
      ["EASY", "Detail", "What happened to the local school?", "It opened new classrooms.", ["It moved to the mainland.", "It became a small hotel.", "It lost all its teachers."], "Sekolah yang hampir tutup kini membuka dua kelas baru."],
      ["MEDIUM", "Cause and Effect", "Why do some families have to buy water?", "Hotels use most of it in the dry season.", ["The council charges visitors a new fee.", "The island has no rain during the year.", "Farmers need the water for their fields."], "Hotel memakai sebagian besar air tawar pada musim kemarau."],
      ["HARD", "Inference", "What does the council mean by \"an investment in the thing visitors come to see\"?", "The fee protects the island that attracts tourists.", ["The fee will pay for more hotels on the coast.", "The fee will make visitors stay for longer.", "The fee gives hotel owners a share of the profit."], "Dana itu dipakai menjaga pulau, yaitu hal yang membuat wisatawan datang."],
      ["HARD", "Organisation", "How is the passage organised?", "Benefits, then problems, then a proposed solution", ["A problem, then its causes, then its history", "Two opposing opinions, then a final decision", "A prediction, then evidence, then a warning"], "Teks membahas manfaat pariwisata, lalu dampaknya, lalu usulan biaya kunjungan."],
    ],
  ),
  ...passage(
    "Automatic translation has improved so much that a traveller can now read a menu or ask for directions in almost any country. For these tasks, a small mistake rarely matters. The situation changes when the text is a contract, a medical instruction or a poem. Modern systems produce sentences that sound natural, and this is precisely what makes their errors dangerous. An older program that failed would produce obvious nonsense; a new one may produce a smooth sentence that says the opposite of the original. A reader who does not know the source language has no reason to be suspicious. Professional translators are therefore not disappearing, but their work is changing. Many now begin with a machine's draft and spend their time checking and correcting it. Some find this efficient. Others complain that repairing a poor draft takes longer than starting with an empty page.",
    [
      ["EASY", "Detail", "According to the passage, when is a small mistake usually not a problem?", "When reading a menu", ["When reading a contract", "When translating a poem", "When taking medicine"], "Untuk membaca menu atau menanyakan arah, kesalahan kecil jarang menjadi masalah."],
      ["EASY", "Detail", "What do many professional translators do now?", "They correct drafts made by machines.", ["They teach travellers new languages.", "They write menus for restaurants.", "They design translation programs."], "Banyak penerjemah kini memulai dari draf mesin lalu memeriksanya."],
      ["MEDIUM", "Comparison", "How were the errors of older programs different?", "They were easier to notice.", ["They were more dangerous.", "They were found only in poems.", "They were made less often."], "Program lama menghasilkan kalimat yang jelas-jelas kacau, sehingga kesalahannya mudah terlihat."],
      ["HARD", "Inference", "Why can a natural-sounding translation be dangerous?", "Readers may trust a sentence that is wrong.", ["Readers may find the style too informal.", "Readers may stop learning other languages.", "Readers may need more time to understand it."], "Kalimat yang mulus tidak menimbulkan kecurigaan meskipun artinya salah."],
      ["HARD", "Inference", "What can be concluded about working from a machine's draft?", "Its value depends on how good the draft is.", ["It is always faster than translating by hand.", "It has made professional translators unnecessary.", "It works better for poems than for contracts."], "Sebagian merasa efisien, sebagian mengatakan memperbaiki draf yang buruk justru lebih lama."],
    ],
  ),
];

export const readingBank = items.map(([difficulty, skill, ...item], i) =>
  buildQuestion("READING", difficulty, skill, item, i),
);
