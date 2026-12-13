// v11 UI strings: collapsible categories, Understood list, ID/JA vocab switcher
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
export const UI5 = {
  doneShort: L("Understood", "已看懂", "Paham", "理解した", "Compris"),
  doneAll: L("Understood list", "已看懂清單", "Daftar sudah paham", "理解済みリスト", "Liste « compris »"),
  doneEmpty: L("Nothing marked as understood yet", "還沒有標記已看懂的機構", "Belum ada yang ditandai paham", "まだ理解済みはありません", "Rien n’est encore marqué compris"),
  doneEmptyHint: L("Tap ✓ Understood on a mechanism card to hide it from the lists.", "在機構說明卡按「✓ 已看懂」，它就會從清單隱藏。", "Ketuk ✓ Paham di kartu mekanisme untuk menyembunyikannya dari daftar.", "機構カードの「✓ 理解した」を押すとリストから隠れます。", "Touchez ✓ Compris sur une fiche pour la masquer des listes."),
  doneAdded: L("Marked understood · hidden from the list", "已標記看懂，已從清單隱藏", "Ditandai paham · disembunyikan dari daftar", "理解済みにして、リストから隠しました", "Marqué compris · masqué de la liste"),
  doneRestored: L("Restored to the list", "已取消隱藏，回到清單", "Dikembalikan ke daftar", "リストに戻しました", "Remis dans la liste"),
  doneRestore: L("Restore", "取消隱藏", "Pulihkan", "戻す", "Rétablir"),
  doneReview: L("Review", "檢視", "Lihat", "見直す", "Revoir"),
  doneTipOff: L("Mark this mechanism as understood (hides it from the lists)", "標記這個機構已看懂（會從清單隱藏）", "Tandai mekanisme ini sudah paham (disembunyikan dari daftar)", "この機構を理解済みにする（リストから隠す）", "Marquer ce mécanisme comme compris (masqué des listes)"),
  doneTipOn: L("Understood — tap to restore it to the lists", "已看懂 — 按一下取消隱藏", "Sudah paham — ketuk untuk memulihkan", "理解済み — タップでリストに戻す", "Compris — touchez pour le rétablir"),
  doneNext: L("Next: {name}", "下一個：{name}", "Berikutnya: {name}", "次：{name}", "Suivant : {name}"),
  doneAllDone: L("Every mechanism is understood! 🎉", "全部機構都看懂了！🎉", "Semua mekanisme sudah paham! 🎉", "全部理解しました！🎉", "Tous les mécanismes sont compris ! 🎉"),
  doneLeft: L("{n} of {t} left", "剩 {n} / {t} 個", "Sisa {n} dari {t}", "残り {n} / {t}", "{n} sur {t} restants"),
  doneAt: L("Understood at", "看懂時間", "Dipahami pada", "理解した日時", "Compris le"),
  catToggle: L("Collapse / expand", "收合／展開", "Ciutkan / bentangkan", "折りたたむ／広げる", "Replier / déplier"),
  vocabTitleId: L("Beginner Indonesian · listening first", "初階印尼文單字 · 先聽再看", "Kosakata dasar · dengar dulu", "初級インドネシア語 · まず聞く", "Indonésien débutant · écouter d’abord"),
  vocabTitleJa: L("Japanese N5 · listening first", "日文 N5 單字 · 先聽再看", "Kosakata Jepang N5 · dengar dulu", "日本語 N5 · まず聞く", "Japonais N5 · écouter d’abord"),
  vsetLabel: L("Vocabulary language", "單字語言", "Bahasa kosakata", "単語の言語", "Langue du vocabulaire"),
};
