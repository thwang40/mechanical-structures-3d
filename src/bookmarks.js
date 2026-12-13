// v9 time bookmarks (時間註記), modelled on 人體結構 (human-anatomy-3d v9) / 撿角日語:
// { items: { [key]: { mech, part?, t: stamped-at, u: updated-at } }, tomb: { [key]: deleted-at } } in localStorage "ms3d.bookmarks".
const KEY = "ms3d.bookmarks";
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; return { items: o.items && typeof o.items === "object" ? o.items : {}, tomb: o.tomb && typeof o.tomb === "object" ? o.tomb : {} }; }
  catch (e) { return { items: {}, tomb: {} }; }
}
export const BM = load();
let onChange = null;
export function bmOnChange(fn) { onChange = fn; }
function save(quiet) { try { localStorage.setItem(KEY, JSON.stringify(BM)); } catch (e) {} if (!quiet && onChange) onChange(); }
export function bmReplace(st) { BM.items = st.items || {}; BM.tomb = st.tomb || {}; save(true); }
const nextTs = (old) => { let now = Date.now(); if (old && now <= (old.u || 0)) now = (old.u || 0) + 1; return now; };
export const bmKey = (mech, part) => (part ? "p:" + mech + ":" + part : "m:" + mech);
export function bmSet(key, data) { const old = BM.items[key], now = nextTs(old); BM.items[key] = { ...data, t: now, u: now }; delete BM.tomb[key]; save(); return !!old; }
export function bmDel(key) { const now = nextTs(BM.items[key]); delete BM.items[key]; BM.tomb[key] = now; save(); }
export function bmClear() { const now = Date.now(); for (const k of Object.keys(BM.items)) { if (k.startsWith("done:")) continue; BM.tomb[k] = now; delete BM.items[k]; } save(); }
export const bmNewest = () => Object.keys(BM.items).sort((a, b) => (BM.items[b].t || 0) - (BM.items[a].t || 0));
export const bmHasMech = (mech) => Object.keys(BM.items).some((k) => BM.items[k].mech === mech && !BM.items[k].vocab);
/** MM/DD HH:mm in Asia/Taipei (same clock as 人體結構 / 撿角日語). */
export function bmTime(ts) {
  if (!ts) return "";
  const z = (n) => String(n).padStart(2, "0");
  try {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(ts));
    const g = (t) => (p.find((x) => x.type === t) || {}).value || "";
    if (g("month") && g("hour")) return z(+g("month")) + "/" + z(+g("day")) + " " + z(+g("hour") % 24) + ":" + z(+g("minute"));
  } catch (e) {}
  const d = new Date(ts); return z(d.getMonth() + 1) + "/" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
}
export const BMT = {
  bmAll: L("Time bookmarks", "時間註記", "Penanda waktu", "タイム記録", "Repères horaires"),
  bmTotal: L("{n} total", "共 {n} 個", "total {n}", "全{n}件", "{n} au total"),
  bmEmpty: L("No time bookmarks yet", "尚未建立任何時間註記", "Belum ada penanda waktu", "まだタイム記録はありません", "Aucun repère horaire pour l’instant"),
  bmEmptyHint: L("Tap 🏷️ on a mechanism or part card to record the date and time.", "在機構或零件說明卡上按 🏷️，就會記下日期時間。", "Ketuk 🏷️ pada kartu mekanisme atau komponen untuk mencatat tanggal dan waktu.", "機構や部品のカードで 🏷️ を押すと日時を記録します。", "Touchez 🏷️ sur la fiche d’un mécanisme ou d’une pièce pour noter la date et l’heure."),
  bmClearAll: L("Clear all", "清除全部", "Hapus semua", "すべて削除", "Tout effacer"),
  bmConfirmClear: L("Clear all bookmarks?", "確定要清除全部？", "Hapus semua penanda?", "すべて削除しますか？", "Tout effacer ?"),
  bmYes: L("Yes, clear", "確定清除", "Ya, hapus", "削除する", "Oui, effacer"),
  bmCancel: L("Cancel", "取消", "Batal", "キャンセル", "Annuler"),
  bmAddMech: L("Bookmark this mechanism (records the current date & time)", "註記這個機構（記下現在的日期時間）", "Tandai mekanisme ini (catat tanggal & waktu sekarang)", "この機構を記録（今の日時を記録）", "Marquer ce mécanisme (date et heure actuelles)"),
  bmAddPart: L("Bookmark this part (records the current date & time)", "註記這個零件（記下現在的日期時間）", "Tandai komponen ini (catat tanggal & waktu sekarang)", "この部品を記録（今の日時を記録）", "Marquer cette pièce (date et heure actuelles)"),
  bmAddVocab: L("Bookmark this word (records the current date & time)", "註記這個單字（記下現在的日期時間）", "Tandai kata ini (catat tanggal & waktu sekarang)", "この単語を記録（今の日時を記録）", "Marquer ce mot (date et heure actuelles)"),
  bmEdit: L("Bookmarked — tap to remove", "已註記（再按一下取消）", "Ditandai — ketuk untuk menghapus", "記録済み（もう一度押すと削除）", "Marqué — touchez pour retirer"),
  bmStamped: L("Bookmarked", "已註記", "Ditandai", "記録済み", "Marqué"),
  bmAdded: L("🏷️ Bookmark added", "🏷️ 已加上時間註記", "🏷️ Penanda ditambahkan", "🏷️ 記録しました", "🏷️ Repère ajouté"),
  bmDeleted: L("🏷️ Bookmark removed", "🏷️ 已刪除這個註記", "🏷️ Penanda dihapus", "🏷️ 記録を削除しました", "🏷️ Repère supprimé"),
  bmCleared: L("🏷️ All bookmarks cleared", "🏷️ 已清除全部註記", "🏷️ Semua penanda dihapus", "🏷️ すべて削除しました", "🏷️ Tous les repères effacés"),
  bmRemove: L("Delete this bookmark", "刪除這個註記", "Hapus penanda ini", "この記録を削除", "Supprimer ce repère"),
  bmGoTip: L("Open this bookmark", "前往這個註記", "Buka penanda ini", "この記録を開く", "Ouvrir ce repère"),
  bmMechLevel: L("Mechanism", "整個機構", "Mekanisme", "機構全体", "Mécanisme"),
  bmClose: L("Close", "關閉", "Tutup", "閉じる", "Fermer"),
  syncSignIn: L("Sign in to sync", "登入同步", "Masuk untuk sinkron", "ログインして同期", "Connexion pour synchro"),
  synced: L("Synced", "已同步", "Tersinkron", "同期済み", "Synchronisé"),
  syncing: L("Syncing…", "同步中…", "Menyinkronkan…", "同期中…", "Synchronisation…"),
  syncErr: L("Sync problem", "同步失敗", "Gagal sinkron", "同期エラー", "Problème de synchro"),
  syncNow: L("Sync now", "立即同步", "Sinkronkan sekarang", "今すぐ同期", "Synchroniser"),
  syncOut: L("Sign out", "登出", "Keluar", "ログアウト", "Se déconnecter"),
  syncLast: L("Last sync", "上次同步", "Sinkron terakhir", "最終同期", "Dernière synchro"),
  syncStatus: L("Status", "狀態", "Status", "状態", "État"),
  syncNever: L("Not synced yet", "尚未同步", "Belum disinkronkan", "まだ同期していません", "Pas encore synchronisé"),
  tzLabel: L("Taipei time", "台北時間", "waktu Taipei", "台北時間", "heure de Taipei"),
  syncLocalOnly: L("Not signed in · saved on this device only", "未登入・僅存本機", "Belum masuk · hanya di perangkat ini", "未ログイン・この端末のみ保存", "Non connecté · enregistré sur cet appareil"),
  syncGoogle: L("Sign in with Google to sync", "用 Google 登入同步", "Masuk dengan Google untuk sinkron", "Google でログインして同期", "Se connecter avec Google"),
  syncedTo: L("Synced to {e}", "已同步至 {e}", "Tersinkron ke {e}", "{e} に同期済み", "Synchronisé avec {e}"),
  syncUnavail: L("Cloud sync unavailable · saved on this device", "雲端同步暫時無法使用・已存本機", "Sinkron cloud tidak tersedia · tersimpan di perangkat", "クラウド同期は利用できません・端末に保存済み", "Synchro indisponible · enregistré sur l’appareil"),
  syncTitle: L("Cloud sync (Google account)", "雲端同步（Google 帳號）", "Sinkron cloud (akun Google)", "クラウド同期（Google アカウント）", "Synchro cloud (compte Google)"),
  syncAccount: L("Account", "帳號", "Akun", "アカウント", "Compte"),
  syncHint: L("Sign in with the same Google account on your phone and computer and your time bookmarks stay in sync.", "手機和電腦用同一個 Google 帳號登入，時間註記就會自動同步。", "Masuk dengan akun Google yang sama di ponsel dan komputer agar penanda tetap sinkron.", "スマホとパソコンで同じ Google アカウントにログインすると、タイム記録が同期されます。", "Connectez-vous avec le même compte Google sur téléphone et ordinateur pour synchroniser vos repères."),
  syncWelcome: L("Signed in · bookmarks syncing", "已登入，時間註記開始同步", "Sudah masuk · penanda disinkronkan", "ログインしました・記録を同期します", "Connecté · repères synchronisés"),
  syncNotReady: L("Sync is loading — tap again", "同步服務準備中，請再按一次", "Sinkron sedang dimuat — ketuk lagi", "同期を準備中です。もう一度押してください", "Synchro en chargement — réessayez"),
};
