import { buildQuestion, type BankItem } from "./build";

const easy: BankItem[] = [
  ["She _____ to school by bus every day.", "goes", ["go", "going", "is go"], "Kebiasaan memakai simple present; subjek \"she\" memerlukan \"goes\"."],
  ["There _____ many students in the library yesterday.", "were", ["was", "are", "is"], "\"Yesterday\" memerlukan bentuk lampau, dan \"many students\" jamak, jadi \"were\"."],
  ["I _____ my homework last night.", "did", ["do", "have done", "doing"], "\"Last night\" memerlukan simple past: \"did\"."],
  ["This exercise is _____ than the last one.", "easier", ["more easy", "easiest", "easy"], "Bentuk perbandingan \"easy\" adalah \"easier\"."],
  ["Are there _____ eggs in the fridge?", "any", ["much", "a", "an"], "\"Any\" dipakai dalam pertanyaan dengan kata benda jamak."],
  ["We are meeting _____ Monday morning.", "on", ["in", "at", "to"], "Nama hari memakai kata depan \"on\"."],
  ["He can _____ three languages.", "speak", ["speaks", "to speak", "speaking"], "Setelah \"can\" dipakai kata kerja bentuk dasar."],
  ["Look! It _____.", "is raining", ["rains", "rained", "rain"], "\"Look!\" menunjukkan kejadian yang sedang berlangsung, jadi present continuous."],
  ["How _____ sugar do you need?", "much", ["many", "lot", "few"], "\"Sugar\" tidak dapat dihitung, jadi memakai \"much\"."],
  ["My parents _____ like spicy food.", "don't", ["doesn't", "isn't", "aren't"], "Subjek jamak dalam simple present memakai \"don't\"."],
  ["I saw a film last night. _____ film was very long.", "The", ["A", "An", "Many"], "Film itu sudah disebut sebelumnya, jadi memakai \"the\"."],
  ["She is _____ tallest girl in the class.", "the", ["a", "more", "most"], "Bentuk superlatif didahului \"the\"."],
  ["_____ you like a cup of tea?", "Would", ["Do", "Are", "Have"], "Untuk menawarkan sesuatu dipakai \"Would you like ...?\"."],
  ["These books are _____.", "mine", ["my", "me", "I"], "Kata ganti kepemilikan tanpa kata benda adalah \"mine\"."],
  ["_____ are you going to visit, your uncle or your aunt?", "Who", ["What", "Where", "When"], "Pertanyaan tentang orang memakai \"who\"."],
];

const medium: BankItem[] = [
  ["If I _____ more time, I would learn another language.", "had", ["have", "will have", "would have"], "Second conditional: if + simple past, would + kata kerja dasar."],
  ["She has worked here _____ 2019.", "since", ["for", "during", "by"], "\"Since\" dipakai untuk titik awal waktu; \"for\" untuk lamanya."],
  ["The bridge _____ in 1998.", "was built", ["built", "has been built", "is building"], "Jembatan dibangun (pasif) pada waktu lampau yang jelas, jadi \"was built\"."],
  ["By the time we arrived, the film _____.", "had started", ["has started", "starts", "is starting"], "Kejadian yang lebih dulu selesai di masa lampau memakai past perfect."],
  ["He asked me _____.", "where I lived", ["where did I live", "where do I live", "where I living"], "Pertanyaan tidak langsung memakai urutan kalimat biasa: subjek lalu kata kerja."],
  ["I'm not used to _____ up so early.", "getting", ["get", "got", "gets"], "\"Be used to\" diikuti bentuk -ing."],
  ["The man _____ car was stolen called the police.", "whose", ["who", "which", "whom"], "\"Whose\" menunjukkan kepemilikan."],
  ["You _____ smoke in here; it is against the rules.", "mustn't", ["don't have to", "needn't", "might not"], "\"Mustn't\" menyatakan larangan; \"don't have to\" berarti tidak wajib."],
  ["She speaks English _____ than her brother.", "more fluently", ["more fluent", "fluently", "most fluently"], "Kata kerja \"speaks\" diterangkan oleh kata keterangan dalam bentuk perbandingan."],
  ["We _____ dinner when the phone rang.", "were having", ["have", "are having", "have had"], "Kegiatan yang sedang berlangsung lalu terpotong memakai past continuous."],
  ["_____ it was raining, they continued the match.", "Although", ["Despite", "Because", "However"], "\"Although\" diikuti klausa. \"Despite\" diikuti kata benda atau -ing."],
  ["I would rather _____ at home tonight.", "stay", ["to stay", "staying", "stays"], "\"Would rather\" diikuti kata kerja bentuk dasar."],
  ["He suggested _____ the meeting to Thursday.", "moving", ["to move", "to moving", "moved"], "\"Suggest\" diikuti bentuk -ing."],
  ["There is very _____ evidence to support this claim.", "little", ["few", "many", "several"], "\"Evidence\" tidak dapat dihitung, jadi memakai \"little\"."],
  ["The report must _____ by Friday.", "be finished", ["finish", "finishing", "been finished"], "Bentuk pasif setelah modal adalah \"be\" + past participle."],
];

const hard: BankItem[] = [
  ["Rarely _____ such a convincing performance.", "have I seen", ["I have seen", "I saw", "did I saw"], "Kata keterangan negatif di awal kalimat memerlukan inversi: \"Rarely have I seen\"."],
  ["Had we known about the delay, we _____ a later train.", "would have taken", ["would take", "will have taken", "had taken"], "Third conditional dengan inversi: \"Had we known\" sama dengan \"If we had known\"."],
  ["Not only _____ the deadline, but they also exceeded the budget.", "did they miss", ["they missed", "they did miss", "had they miss"], "\"Not only\" di awal kalimat memerlukan inversi dengan kata kerja bantu."],
  ["The manager, together with two assistants, _____ attending the conference next week.", "is", ["are", "were", "have been"], "Subjek utamanya \"the manager\" (tunggal); \"together with\" tidak mengubah jumlah subjek."],
  ["_____ finished the experiment, the team published its results.", "Having", ["Have", "Being", "To have"], "\"Having\" + past participle menunjukkan tindakan yang selesai lebih dulu."],
  ["The new regulations, _____ came into force in May, affect all importers.", "which", ["that", "what", "whose"], "Klausa tambahan yang diapit koma memakai \"which\", bukan \"that\"."],
  ["No sooner had she sat down _____ the phone rang.", "than", ["when", "then", "that"], "Pasangan yang benar adalah \"no sooner ... than\"."],
  ["He is believed _____ the country last year.", "to have left", ["to leave", "having left", "that he left"], "Kejadian lampau setelah \"is believed\" memakai perfect infinitive."],
  ["So complex _____ that even experts struggled with it.", "was the problem", ["the problem was", "the problem", "did the problem"], "\"So\" + kata sifat di awal kalimat memerlukan inversi."],
  ["She regrets _____ the offer when she had the chance.", "not accepting", ["to not accept", "not accept", "not accepted"], "\"Regret\" tentang masa lalu diikuti bentuk -ing; bentuk negatifnya \"not\" + -ing."],
  ["The more we study the climate, _____ its complexity becomes apparent.", "the more", ["more", "the most", "much more"], "Pola perbandingan ganda: \"the more ..., the more ...\"."],
  ["_____ the heavy traffic, we would have arrived on time.", "But for", ["Despite", "Because of", "Unless"], "\"But for\" berarti seandainya tidak ada."],
  ["We had the documents _____ by a professional translator.", "translated", ["translate", "to translate", "translating"], "Pola \"have something done\" memakai past participle."],
  ["There is no point _____ the decision now.", "in reversing", ["to reverse", "reverse", "for reversing"], "\"There is no point in\" diikuti bentuk -ing."],
  ["Under no circumstances _____ left unlocked.", "should the door be", ["the door should be", "the door be", "should be the door"], "\"Under no circumstances\" di awal kalimat memerlukan inversi."],
];

export const grammarBank = [
  ...easy.map((item, i) => buildQuestion("GRAMMAR", "EASY", "Basic Structures", item, i)),
  ...medium.map((item, i) => buildQuestion("GRAMMAR", "MEDIUM", "Intermediate Structures", item, i)),
  ...hard.map((item, i) => buildQuestion("GRAMMAR", "HARD", "Advanced Structures", item, i)),
];
