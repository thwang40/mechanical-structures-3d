import { MECHS, CATEGORIES } from "./i18n.js";
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
const P = (color, name, fn, facts) => ({ color, name: L(...name), fn: L(...fn), facts: facts.map((f) => L(...f)) });
const S = (title, text) => ({ title: L(...title), text: L(...text) });

// v81: Everyday Life — portable butane cassette stove (Iwatani-style with magnet lock & heat-feedback plate)
{
  const cat = CATEGORIES[0], at = cat.mechanisms.indexOf("butaneStove");
  cat.mechanisms.splice(at < 0 ? cat.mechanisms.length : at + 1, 0, "cassetteStove");
}

MECHS.cassetteStove = {
  icon: "🔥", color: "#ea580c",
  name: L(
    "Cassette Stove (Portable Butane)",
    "卡式爐（磁吸＋熱回饋）",
    "Kompor Gas Kaset Portabel",
    "カセットコンロ（マグネット式・ヒートパネル付）",
    "Réchaud à cartouche de butane"
  ),
  summary: L(
    "A portable butane cassette stove turns a horizontal canister of liquefied butane into a steady blue cooking flame inside a low enamelled steel body. You lay the canister into the side compartment with its collar notch facing up, so only gas from the top space enters the valve, never liquid. Pushing down the lock lever slides the canister mouth into the regulator seal, where a strong magnet snaps it tight. Turning the control knob opens the pressure regulator and trips a piezo igniter that fires a spark beside the burner. Pressurized butane jets from a tiny brass nozzle into a venturi mixing tube, drawing in primary air through side slots so the mixture burns cleanly as a blue flame ring under the four-arm trivet. A thin metal heat-feedback plate conducts gentle warmth from the burner back to the canister so the butane keeps vaporizing steadily even in cool weather. If an oversized pot covers the canister bay and makes the canister overheat, rising pressure pushes a safety diaphragm that pops the canister off the magnet and shuts off the gas immediately.",
    "卡式爐把橫放的液化丁烷瓦斯罐，在低矮的烤漆鋼殼裡變成穩定的藍色炊煮火焰。裝罐時要把罐口缺口朝上對準定位片，這樣流進閥門的是上方氣體，不會吸到液態瓦斯。壓下裝罐壓桿，罐口會推進調壓閥的密封圈，磁吸座會把瓦斯罐牢牢吸住。轉動旋鈕時，調壓閥打開供氣，同時帶動壓電點火器在爐頭旁打出火花。高壓丁烷從細小的黃銅噴嘴噴進文氏混氣管，順勢從側邊進氣口把空氣吸進來混合，在四爪爐架下方的爐頭燒成一圈穩定的藍色火焰。一根薄金屬熱回饋導熱片會把爐頭的些許餘溫導回瓦斯罐，天冷時丁烷也能持續氣化，火力不減弱。如果用太大的鍋子蓋住瓦斯槽導致罐體過熱，內部升高的壓力會推動安全膜片，把瓦斯罐從磁鐵上彈開並瞬間切斷瓦斯。",
    "Kompor gas kaset portabel mengubah kaleng butana cair yang diletakkan mendatar menjadi api biru yang stabil di dalam bodi baja berlapis enamel. Kaleng dimasukkan ke ruang samping dengan celah leher menghadap ke atas, supaya hanya gas dari bagian atas yang masuk ke katup, bukan cairan. Menekan tuas pengunci mendorong mulut kaleng ke segel regulator, lalu magnet kuat menahannya rapat. Memutar kenop membuka regulator tekanan sekaligus memicu pemantik piezo yang memercikkan bunga api di samping tungku. Gas butana bertekanan menyembur dari nosel kuningan kecil ke tabung pencampur venturi, menghisap udara dari celah samping sehingga campuran terbakar menjadi cincin api biru bersih di bawah tatakan empat kaki. Pelat umpan balik panas yang tipis menyalurkan sedikit hangat dari tungku kembali ke kaleng agar butana terus menguap stabil saat cuaca dingin. Jika panci terlalu besar menutupi ruang kaleng hingga kaleng terlalu panas, tekanan yang naik mendorong diafragma pengaman untuk melepas kaleng dari magnet dan langsung memutus aliran gas.",
    "カセットコンロは、横に寝かせた液化ブタンのボンベから、低いホーロー鋼板ボディの中で安定した青い調理炎を生み出します。ボンベの切り欠きを上に向けてセットすることで、液体のままではなく上部の気体だけがバルブへ流れます。レバーを押し下げるとボンベ口が調圧弁のシールに押し込まれ、マグネットがしっかり固定します。つまみを回すと調圧弁が開くと同時に圧電点火装置が火花を飛ばします。小さな真鍮ノズルから噴き出したガスはベンチュリ混合管で周囲の空気を吸い込み、四本爪の五徳の下にあるバーナーで青い炎の輪を作ります。薄い金属のヒートパネルがバーナーの熱を少しだけボンベへ戻し、寒い日でもブタンが安定して気化し続けます。大きな鍋でボンベ室を覆って過熱すると、上昇した圧力が安全ダイヤフラムを押し、マグネットからボンベを外してガスを即座に遮断します。",
    "Un réchaud à cartouche transforme une cartouche horizontale de butane liquéfié en une flamme bleue régulière dans un boîtier bas en acier émaillé. On place la cartouche dans le logement latéral avec l'encoche du col vers le haut afin que seul le gaz du haut entre dans la vanne, jamais le liquide. En abaissant le levier, le col s'emboîte dans le joint du détendeur où un aimant puissant le verrouille. Tourner le bouton ouvre le détendeur et déclenche un allumeur piézo qui produit une étincelle près du brûleur. Le butane sous pression jaillit d'une buse en laiton dans un tube venturi qui aspire l'air ambiant par des ouvertures latérales, donnant une couronne de flammes bleues sous le support à quatre bras. Une fine plaque de retour de chaleur conduit un peu de chaleur du brûleur vers la cartouche pour maintenir la vaporisation par temps frais. Si une casserole trop grande couvre la cartouche et la fait surchauffer, la pression pousse une membrane de sécurité qui éjecte la cartouche de l'aimant et coupe le gaz aussitôt."
  ),
  facts: [
    L(
      "Always align the canister collar notch straight up so the internal pickup tube draws vapor from the top space rather than liquid butane.",
      "裝罐時務必讓罐口缺口朝正上方，這樣內部吸氣管才會只抽取上方的氣態丁烷，避免液態瓦斯衝出造成爆燃。",
      "Selalu sejajarkan celah leher kaleng lurus ke atas agar pipa dalam hanya menarik uap dari bagian atas, bukan butana cair.",
      "ボンベ口金の切り欠きは必ず真上に向けてください。内部の管が上部の気体だけを吸い出し、液体の噴出を防ぎます。",
      "Orientez toujours l'encoche du col vers le haut afin que le tube interne n'aspire que du gaz et jamais de butane liquide."
    ),
    L(
      "Never place an oversized pot or griddle over the canister bay, and never set two cassette stoves side by side — trapped heat can overheat the canister and trigger the safety eject.",
      "切勿用太大的鍋子或烤盤蓋住瓦斯罐槽，也不要兩台卡式爐並排使用，以免輻射熱讓瓦斯罐過熱觸發防爆彈罐。",
      "Jangan menaruh panci terlalu besar di atas ruang kaleng dan jangan menyandingkan dua kompor kaset, karena panas berlebih dapat memicu pelepas pengaman.",
      "大きな鍋や鉄板でボンベ室を覆ったり、カセットコンロを二台並べて使ったりしないでください。過熱で安全装置が作動します。",
      "Ne posez jamais une casserole trop grande sur le logement de la cartouche et n'alignez pas deux réchauds côte à côte, sous peine de surchauffe."
    ),
    L(
      "The heat-feedback plate conducts gentle warmth from the burner back to the canister so butane continues to vaporize steadily even in cool weather.",
      "熱回饋導熱片會把爐頭的些許熱量導回瓦斯罐，抵銷丁烷氣化吸熱，天冷時火力也能維持穩定。",
      "Pelat umpan balik panas menyalurkan sedikit hangat dari tungku kembali ke kaleng agar butana tetap menguap stabil saat cuaca dingin.",
      "ヒートパネルがバーナーの熱を少しだけボンベへ戻すため、寒い日や残量が少ない時でもブタンが安定して気化します。",
      "La plaque de retour de chaleur renvoie une douce chaleur du brûleur vers la cartouche pour maintenir la vaporisation par temps frais."
    ),
  ],
  steps: [
    S(
      ["1. Insert Canister with Notch Up", "1. 缺口朝上裝入瓦斯罐", "1. Pasang Kaleng dengan Celah ke Atas", "1. 切り欠きを上にしてボンベを装填", "1. Insérer la cartouche, encoche en haut"],
      [
        "Lay the butane canister horizontally in the side bay and align the collar notch facing straight up. Inside, liquid butane pools at the bottom while gas fills the top, so only vapor enters the valve.",
        "把丁烷瓦斯罐橫放進側邊槽內，讓罐口缺口朝正上方對準定位片。液態丁烷沉在下方、氣態在上方，缺口朝上才能確保只送出氣體。",
        "Letakkan kaleng butana mendatar di ruang samping dan sejajarkan celah leher menghadap lurus ke atas. Di dalam, butana cair berada di bawah dan gas di atas, sehingga hanya uap yang masuk ke katup.",
        "ブタンボンベを横向きに収め、口金の切り欠きを真上に向けてガイドに合わせます。内部では下に液体、上に気体があるため、気体だけがバルブへ送られます。",
        "Placez la cartouche à l'horizontale dans son logement avec l'encoche du col vers le haut. Le butane liquide reste au fond et le gaz en haut, évitant toute entrée de liquide."
      ]
    ),
    S(
      ["2. Press Lever — Magnet Locks Canister", "2. 壓下壓桿，磁吸鎖定罐口", "2. Tekan Tuas — Magnet Mengunci Kaleng", "2. レバーを押してマグネット固定", "2. Abaisser le levier — verrouillage aimanté"],
      [
        "Push the front lock lever down. Its linkage slides the canister stem squarely into the regulator O-ring seal, and the magnet holder snaps the steel collar tight with no gas leak.",
        "往下壓前面裝罐壓桿，連桿把瓦斯罐口推進調壓閥的密封圈，磁吸座緊緊吸住罐口法蘭，形成不漏氣的氣密接合。",
        "Tekan tuas pengunci di depan ke bawah. Penghubungnya mendorong batang kaleng tepat ke segel cincin regulator, dan dudukan magnet menarik leher baja hingga rapat tanpa kebocoran.",
        "前面のレバーを押し下げます。リンク機構がボンベ口を調圧弁のゴムパッキンへ押し込み、マグネットが口金をしっかり吸着して密閉します。",
        "Abaissez le levier de verrouillage. Sa tringlerie pousse la tige de la cartouche dans le joint torique du détendeur et l'aimant maintient le col bien étanche."
      ]
    ),
    S(
      ["3. Turn Knob — Valve Opens & Piezo Sparks", "3. 轉動旋鈕，開閥並壓電點火", "3. Putar Kenop — Katup Buka & Percikan Piezo", "3. つまみを回して開弁と圧電点火", "3. Tourner le bouton — vanne et étincelle piézo"],
      [
        "Turn the control knob counter-clockwise past ON to IGNITE. The regulator valve opens to release gas while a cam snaps the piezo hammer, sending a high-voltage spark across the ceramic electrode at the burner.",
        "逆時針轉動旋鈕到點火位置，調壓閥打開讓瓦斯流出，同時凸輪撥動壓電點火器撞針，高壓電沿導線送到爐頭旁的陶瓷放電針跳出火花。",
        "Putar kenop berlawanan arah jarum jam melewati posisi nyala ke pemantik. Katup regulator terbuka mengalirkan gas sambil nok memukul palu piezo, mengirim percikan tegangan tinggi di elektroda keramik dekat tungku.",
        "つまみを反時計回りに点火位置まで回します。調圧弁が開いてガスが出ると同時に、カムが圧電ハンマーを弾き、バーナー横のセラミック電極から火花が飛びます。",
        "Tournez le bouton vers l'allumage. La vanne du détendeur libère le gaz tandis qu'une came déclenche le marteau piézo, produisant une étincelle à l'électrode près du brûleur."
      ]
    ),
    S(
      ["4. Nozzle Jets Gas, Venturi Mixes Air", "4. 噴嘴噴氣，文氏管吸入空氣混合", "4. Nosel Menyembur, Venturi Campur Udara", "4. ノズル噴射とベンチュリ管での空気混合", "4. Jet de la buse et mélange d'air au venturi"],
      [
        "Regulated butane jets at high speed from the tiny brass nozzle into the venturi mixing tube. The fast stream lowers local pressure and pulls fresh primary air through the side intake slots, mixing fuel and oxygen thoroughly.",
        "降壓後的丁烷從細小的黃銅噴嘴高速射進文氏混氣管，高速氣流造成負壓，把周圍的新鮮空氣從側邊進氣口一起吸進來充分混合。",
        "Gas butana yang diatur tekanannya menyembur cepat dari nosel kuningan kecil ke tabung venturi. Aliran cepat menurunkan tekanan setempat dan menghisap udara segar dari celah samping sehingga bahan bakar dan oksigen tercampur merata.",
        "調圧されたブタンが細い真鍮ノズルからベンチュリ混合管へ高速噴射されます。周囲に負圧が生まれ、側面の空気取り入れ口から新鮮な空気を吸い込んで均一に混ぜます。",
        "Le butane détendu jaillit à grande vitesse de la petite buse en laiton dans le tube venturi. Le jet crée une dépression qui aspire l'air ambiant par les fentes latérales pour bien mélanger gaz et oxygène."
      ]
    ),
    S(
      ["5. Blue Flame & Heat-Feedback Plate", "5. 爐頭藍色火焰與熱回饋穩壓", "5. Api Biru dan Pelat Umpan Balik Panas", "5. 青い炎の燃焼とヒートパネル保温", "5. Flamme bleue et plaque de retour de chaleur"],
      [
        "The air-gas mixture exits the ring of burner ports and burns as crisp blue flames. Because vaporizing butane chills the canister, the thin heat-feedback plate conducts gentle warmth back to the canister to keep the flame strong.",
        "混合氣從爐頭一圈小孔噴出，燒成穩定的藍色火焰。丁烷氣化吸熱會讓瓦斯罐變冷、壓力下降，熱回饋導熱片把一點爐頭餘溫導回罐身，讓火力保持穩定。",
        "Campuran gas dan udara keluar dari cincin lubang tungku dan menyala sebagai api biru bersih. Karena penguapan butana mendinginkan kaleng, pelat umpan balik panas menyalurkan sedikit hangat kembali ke kaleng agar api tetap kuat.",
        "混合気はバーナーの炎口から吹き出し、青い炎の輪を作ります。気化熱で冷えて圧力が落ちやすいボンベへ、薄いヒートパネルがわずかな熱を戻して火力を保ちます。",
        "Le mélange sort par la couronne d'orifices en flammes bleues nettes. Comme la vaporisation refroidit la cartouche, la fine plaque de retour de chaleur lui renvoie une douce chaleur pour garder une flamme vive."
      ]
    ),
    S(
      ["6. Overheat Safety Ejects Canister", "6. 過熱感壓彈罐，自動切斷瓦斯", "6. Pengaman Panas Melepas Kaleng Otomatis", "6. 過熱時の圧力感知でボンベを自動脱着", "6. Sécurité surchauffe : éjection et coupure"],
      [
        "If an oversized pot traps heat over the canister bay, rising canister pressure pushes the safety diaphragm against its spring, trips the release latch, pops the canister off the magnet, and shuts off the flame immediately.",
        "如果用過大的鍋具或烤盤蓋住瓦斯槽造成罐體過熱，內部壓力飆升會推動感壓膜片克服彈簧，觸發釋放連桿把瓦斯罐從磁鐵彈開，壓桿跳起並瞬間熄火防爆。",
        "Jika panci terlalu besar memerangkap panas di atas ruang kaleng, tekanan yang naik mendorong diafragma pengaman melawan pegas, memicu pengait pelepas, mendorong kaleng lepas dari magnet, dan memadamkan api seketika.",
        "大きな鍋や鉄板でボンベ室を覆って過熱すると、上昇した内圧がバネに抗して安全ダイヤフラムを押し、解除リンクがボンベをマグネットから押し出して即座にガスを遮断します。",
        "Si une casserole trop grande chauffe la cartouche, la surpression pousse la membrane de sécurité contre son ressort, déclenche le loquet, éjecte la cartouche de l'aimant et éteint aussitôt la flamme."
      ]
    ),
  ],
  bi: {
    analogy: [
      "把卡式爐想像成一座迷你瓦斯廚房：瓦斯罐是倒著裝氣球的小倉庫（缺口朝上才不會倒出液體），磁鐵是安全扣，文氏管像噴霧器一樣邊噴瓦斯邊把空氣拉進來，熱回饋片則是冬天幫瓦斯罐蓋的一條小暖巾；萬一罐子太燙，裡面的感壓膜片就像警報彈簧，立刻把瓦斯罐彈開切斷供氣。",
      "Think of a cassette stove as a miniature gas kitchen: the canister is a tiny tank whose upward notch ensures only gas escapes, the magnet is a quick-release clasp, the venturi tube acts like an atomizer that pulls air into the gas jet, and the heat-feedback plate is a small hand-warmer that keeps the canister from chilling down. If the canister ever gets too hot, the pressure diaphragm acts like a spring-loaded safety eject button that pops the canister loose and cuts the gas."
    ],
    glossary: [
      ["卡式瓦斯罐", "butane canister", "裝著液化丁烷的橫放金屬圓罐，罐口有定位缺口", "the horizontal metal cylinder of liquefied butane with an alignment notch"],
      ["定位缺口", "alignment notch", "罐口法蘭上的凹槽，朝上對準才能只抽出氣體", "the slot in the canister collar that must face up so only vapor exits"],
      ["磁吸座", "magnet holder", "用磁力把瓦斯罐穩固吸在調壓閥口上的安全固定座", "the magnetic clasp that holds the canister tightly against the regulator seal"],
      ["調壓閥", "pressure regulator", "把罐內變動的高壓降成穩定低壓的閥體與旋鈕組", "the valve assembly that drops varying canister pressure to a steady low burner pressure"],
      ["壓電點火器", "piezo igniter", "靠彈簧撞擊晶體產生高壓火花的免電池點火機構", "the battery-free striker that snaps a crystal to make a high-voltage spark"],
      ["黃銅噴嘴", "brass nozzle", "把丁烷以高速細流噴進文氏管的精密小孔噴頭", "the tiny precision brass jet that shoots gas into the mixing tube"],
      ["文氏混氣管", "venturi mixing tube", "利用高速氣流負壓從側邊吸入空氣並混勻的導管", "the tapered tube whose fast gas jet draws in and mixes primary air"],
      ["爐頭火焰孔", "burner flame ports", "爐頭周圍讓空氣瓦斯混合氣均勻燒成藍焰的一圈小孔", "the ring of narrow slots around the burner head where blue flames burn"],
      ["熱回饋導熱片", "heat-feedback plate", "把爐頭餘溫微微導回瓦斯罐、維持丁烷氣化的薄金屬片", "the thin metal strip that conducts gentle warmth from the burner back to the canister"],
      ["感壓防爆膜片", "pressure-sensing diaphragm", "罐內過熱升壓時會變形並觸發彈罐切氣的安全膜片", "the flexible safety membrane that flexes under high pressure to eject the canister"]
    ]
  },
  parts: {
    body: P("#334155",
      ["Enamelled Steel Case & Cover", "烤漆鋼殼與瓦斯槽蓋", "Bodi Baja Enamel dan Tutup", "ホーロー鋼板ボディとボンベ蓋", "Boîtier en acier émaillé et capot"],
      [
        "A low rectangular enamelled steel body holds the burner well on the left and the hinged canister compartment on the right, resting on four rubber feet with side ventilation louvers.",
        "低矮的矩形烤漆鋼製機殼左側是爐頭凹槽、右側是掀蓋式瓦斯罐槽，底部有四顆橡膠防滑腳墊，側面開有散熱通氣孔。",
        "Bodi baja berlapis enamel berbentuk persegi panjang rendah ini menampung cekungan tungku di kiri dan ruang kaleng berengsel di kanan, bertumpu pada empat kaki karet dengan celah ventilasi samping.",
        "低い長方形のホーロー鋼板ボディの左側にバーナー受け、右側に蝶番付きのボンベ室を配置し、底面のゴム足と側面の通気口で安定と放熱を保ちます。",
        "Le boîtier bas en acier émaillé abrite la cuvette du brûleur à gauche et le compartiment à cartouche articulé à droite, posé sur quatre pieds en caoutchouc avec ouïes de ventilation."
      ],
      [[
        "Never cover the right-hand canister compartment with an oversized pot or griddle, because trapped radiant heat can overheat the canister.",
        "切勿用超出爐面的大鍋或烤盤蓋住右側瓦斯槽，以免輻射熱積聚導致瓦斯罐過熱。",
        "Jangan pernah menutupi ruang kaleng di sebelah kanan dengan panci atau wajan terlalu besar agar panas tidak terperangkap.",
        "右側のボンベ室を大きな鍋や鉄板で覆わないでください。輻射熱がこもり過熱の原因になります。",
        "Ne couvrez jamais le logement droit avec une casserole trop grande afin d'éviter la surchauffe de la cartouche."
      ]]
    ),
    dripTray: P("#cbd5e1",
      ["Stainless Drip Tray", "不鏽鋼防溢托盤", "Baki Tetes Baja Tahan Karat", "ステンレス汁受け皿", "Bac récupérateur en inox"],
      [
        "A recessed brushed stainless-steel top plate catches cooking spills around the burner well and reflects upward heat away from the internal gas tubing.",
        "中央開孔的拉絲不鏽鋼凹盤承接烹煮時的湯汁溢出，同時阻隔爐火熱量向下傳到內部管路。",
        "Pelat atas baja tahan karat yang cekung menampung tumpahan masakan di sekitar tungku dan menahan panas agar tidak turun ke pipa gas di dalam.",
        "くぼんだステンレス製の汁受け皿が吹きこぼれを受け止め、バーナーの熱が内部のガス管へ伝わるのを防ぎます。",
        "Cette plaque en inox brossé récupère les débordements autour du brûleur et limite la chaleur vers la tuyauterie interne."
      ], []
    ),
    potSupport: P("#1f2937",
      ["Pot Support Trivet (4 Arms)", "四爪爐架", "Tatakan Panci Empat Kaki", "四本爪の五徳", "Support de casserole à quatre bras"],
      [
        "A stamped black enamelled steel trivet ring with four serrated radial arms supports pots steadily at the optimal height above the blue flame tips.",
        "黑色沖壓琺瑯鋼四爪爐架以鋸齒狀支臂穩穩撐住鍋底，讓鍋子剛好停在藍色焰尖最熱的高度。",
        "Cincin tatakan baja enamel hitam dengan empat lengan bergerigi menopang panci dengan stabil pada ketinggian ideal di atas ujung api biru.",
        "黒いホーロー鋼板製の五徳が四本のギザギザ爪で鍋を支え、青い炎の先端がちょうど当たる最適な高さに保ちます。",
        "La couronne en acier émaillé noir à quatre bras crantés maintient fermement la casserole à la hauteur optimale au-dessus des flammes bleues."
      ], []
    ),
    canister: P("#dc2626",
      ["Butane Cassette Canister", "卡式丁烷瓦斯罐", "Kaleng Gas Butana Kaset", "カセットガスボンベ", "Cartouche de butane"],
      [
        "A horizontal steel aerosol canister filled with liquefied butane under modest pressure. Its collar alignment notch must face straight up so the bent internal pickup tube draws only vapor from the top space.",
        "橫放的鋼製罐體內裝有低壓液化丁烷。罐口法蘭的缺口必須朝正上方，讓內部吸氣管只抽取上方的氣態丁烷，不吸進液體。",
        "Kaleng baja mendatar berisi gas butana cair bertekanan sedang. Celah penyejajar di lehernya harus menghadap lurus ke atas agar pipa dalam hanya mengambil uap dari ruang atas.",
        "液化ブタンを封入した横置きスチールボンベです。口金の切り欠きを真上に向けることで、内部の管が上部の気体だけを吸い出します。",
        "Cartouche métallique horizontale de butane liquéfié. Son encoche de col orientée vers le haut permet au tube interne de ne prélever que le gaz."
      ],
      [[
        "Liquid butane boils at about -0.5 °C, so evaporative cooling during heavy cooking can drop canister pressure unless warmed slightly.",
        "液態丁烷的沸點約在攝氏零下 0.5 度，大火連續氣化吸熱時會讓罐身冰冷、氣壓變弱。",
        "Butana cair mendidih sekitar minus 0,5 derajat Celsius, sehingga penguapan cepat saat memasak bisa mendinginkan kaleng dan menurunkan tekanan.",
        "液化ブタンの沸点は約マイナス0.5℃のため、強火で気化が続くと気化熱でボンベが冷え、圧力が下がりやすくなります。",
        "Le butane bout vers -0,5 °C : une vaporisation intense refroidit la cartouche et réduit sa pression sans apport de chaleur."
      ]]
    ),
    lockLever: P("#f97316",
      ["Lock Lever & Magnet Holder", "裝罐壓桿與磁吸座", "Tuas Pengunci dan Dudukan Magnet", "着脱レバーとマグネットホルダー", "Levier de verrouillage et support aimanté"],
      [
        "Pushing the front lever down slides the canister forward into the regulator seal, while the ring magnet holds the steel collar firmly yet lets the safety piston pop it free if pressure spikes.",
        "壓下前端壓桿會帶動連桿把瓦斯罐推進調壓閥，環形磁鐵把罐口法蘭牢牢吸住；一旦過壓，安全頂桿又能輕鬆把它推開。",
        "Menekan tuas depan mendorong kaleng maju ke segel regulator, sementara magnet cincin menahan leher baja dengan kuat namun tetap bisa dilepas piston pengaman saat tekanan melonjak.",
        "前面レバーを下げるとボンベが調圧弁へ押し込まれ、マグネットが口金をしっかり吸着します。過圧時には安全機構が押し出して外せます。",
        "Abaisser le levier pousse la cartouche dans le joint du détendeur ; l'aimant annulaire la retient fermement tout en permettant son éjection en cas de surpression."
      ], []
    ),
    regulator: P("#64748b",
      ["Pressure Regulator & Control Knob", "調壓閥與火力旋鈕", "Regulator Tekanan dan Kenop Api", "調圧弁と火力調節つまみ", "Détendeur et bouton de réglage"],
      [
        "A die-cast regulator block with an O-ring inlet drops varying canister pressure to a steady low burner pressure, and the front fluted control knob meters gas flow from OFF to full flame.",
        "壓鑄調壓閥本體透過入口 O 型環承接瓦斯，把隨溫度變化的罐壓穩定降至低壓，前方旋鈕則控制開關與火力大小。",
        "Blok regulator cor dengan cincin segel menurunkan tekanan kaleng yang berubah-ubah menjadi tekanan rendah yang stabil, dan kenop beralur di depan mengatur besar kecilnya aliran gas.",
        "ダイカスト製の調圧弁がボンベ圧の変動を一定の低圧に整え、前面のつまみで消火から強火までガス流量を調節します。",
        "Le détendeur moulé abaisse la pression variable de la cartouche en une basse pression constante, et le bouton cranté dose le débit de gaz."
      ], []
    ),
    safetyDevice: P("#ef4444",
      ["Pressure-Sensing Safety Device", "壓力感測防爆裝置", "Perangkat Pengaman Sensor Tekanan", "圧力感知安全装置", "Dispositif de sécurité surpression"],
      [
        "A spring-loaded elastomer diaphragm senses canister pressure directly. When overheating drives pressure above the safe threshold, the diaphragm pushes the release linkage to eject the canister and cut off the gas.",
        "內建彈簧與彈性膜片直接感測罐內壓力；當過熱導致壓力超過安全上限，膜片會推動釋放連桿彈開瓦斯罐並切斷供氣。",
        "Diafragma karet berpegas merasakan tekanan kaleng secara langsung. Saat panas berlebih menaikkan tekanan melewati batas aman, diafragma mendorong tuas pelepas untuk mengeluarkan kaleng dan memutus gas.",
        "バネ付きの弾性ダイヤフラムがボンベ圧を常時監視し、過熱で上限を超えると解除リンクを押してボンベを押し出し、ガスを遮断します。",
        "Une membrane élastomère à ressort mesure la pression de la cartouche. En cas de surchauffe, elle actionne le loquet qui éjecte la cartouche et coupe le gaz."
      ], []
    ),
    piezoIgniter: P("#38bdf8",
      ["Piezo Igniter & Spark Electrode", "壓電點火器與放電針", "Pemantik Piezo dan Elektroda Percik", "圧電点火装置と放電電極", "Allumeur piézo et électrode"],
      [
        "Mechanically linked to the control knob, a spring hammer strikes a piezoelectric crystal to generate a brief high-voltage pulse, carried through an insulated wire to the ceramic-sleeved spark tip beside the burner.",
        "與旋鈕聯動的彈簧撞針在轉到底時敲擊壓電晶體，產生瞬間高壓脈衝，經絕緣導線送到爐頭旁的陶瓷放電針打出火花。",
        "Terhubung secara mekanis ke kenop, palu pegas memukul kristal piezoelektrik untuk menghasilkan pulsa tegangan tinggi singkat, dialirkan lewat kabel berisolasi ke ujung percik keramik di dekat tungku.",
        "つまみに連動したハンマーが圧電素子を叩いて高電圧パルスを発生させ、絶縁リード線を通ってバーナー横のセラミック電極から火花を飛ばします。",
        "Couplé au bouton, un marteau à ressort frappe un cristal piézoélectrique pour envoyer une impulsion haute tension via un fil isolé jusqu'à l'électrode céramique près du brûleur."
      ], []
    ),
    nozzle: P("#eab308",
      ["Brass Gas Nozzle", "黃銅瓦斯噴嘴", "Nosel Gas Kuningan", "真鍮ガスノズル", "Buse à gaz en laiton"],
      [
        "A precision-machined hexagonal brass orifice screwed into the regulator outlet accelerates regulated butane into a fine, high-velocity jet aimed straight down the axis of the venturi tube.",
        "鎖在調壓閥出口的精密六角黃銅微孔噴嘴，將穩壓後的丁烷加速成一道高速細流，筆直射向文氏混氣管中心。",
        "Lubang kuningan heksagonal presisi yang terpasang di keluaran regulator mempercepat gas butana menjadi semburan halus berkecepatan tinggi lurus ke tengah tabung venturi.",
        "調圧弁の出口にねじ込まれた精密な六角真鍮ノズルが、ブタンガスを高速の細いジェット流にしてベンチュリ管の中心へ噴射します。",
        "Un orifice hexagonal en laiton usiné avec précision accélère le butane en un fin jet rapide dirigé exactement dans l'axe du tube venturi."
      ], []
    ),
    venturi: P("#94a3b8",
      ["Venturi Mixing Tube & Air Inlet", "文氏混氣管與進氣口", "Tabung Pencampur Venturi dan Lubang Udara", "ベンチュリ混合管と空気取り入れ口", "Tube venturi et entrée d'air"],
      [
        "A tapered metal mixing tube with twin side primary-air windows uses the Venturi effect: the fast gas jet creates low pressure that draws ambient air in and blends fuel with oxygen before reaching the burner.",
        "側邊開有一次空氣窗口的漸縮漸擴金屬管利用文氏效應：高速瓦斯流製造低壓，把周圍空氣吸進管內，在到達爐頭前先與丁烷充分混勻。",
        "Tabung pencampur logam meruncing dengan dua jendela udara samping memakai efek Venturi: semburan gas cepat menciptakan tekanan rendah yang menghisap udara sekitar untuk bercampur dengan bahan bakar sebelum ke tungku.",
        "側面に一次空気窓を備えたテーパー管で、高速ガス流の負圧によって周囲の空気を吸い込み、バーナーへ届く前に燃料と酸素を均一に混合します。",
        "Ce tube métallique conique à deux fenêtres latérales exploite l'effet Venturi : le jet rapide crée une dépression qui aspire l'air ambiant et le mélange au gaz avant le brûleur."
      ], []
    ),
    burnerHead: P("#2563eb",
      ["Round Burner Head & Flame Ports", "圓形爐頭與火焰孔", "Kepala Tungku Bulat dan Lubang Api", "丸型バーナーヘッドと炎口", "Tête de brûleur ronde et orifices"],
      [
        "A circular die-cast burner head distributes the air-butane mixture evenly through a ring of narrow radial flame ports, producing a quiet, hot circle of blue flames.",
        "圓形壓鑄爐頭將空氣與丁烷的混合氣均勻分流到周圍一圈細窄的火焰孔，穩定燃燒出高熱量的藍色火焰環。",
        "Kepala tungku cor berbentuk bulat membagi campuran udara dan butana secara merata ke cincin lubang api melingkar, menghasilkan lingkaran api biru yang panas dan tenang.",
        "丸型のダイカスト製バーナーヘッドが混合気を周囲の細い炎口へ均等に分配し、静かで高温な青い炎の輪を作ります。",
        "La tête de brûleur circulaire moulée répartit uniformément le mélange air-butane vers une couronne d'orifices étroits, créant un cercle de flammes bleues vives."
      ], []
    ),
    heatPlate: P("#f59e0b",
      ["Heat-Feedback Plate", "熱回饋導熱片", "Pelat Umpan Balik Panas", "ヒートパネル（熱回収板）", "Plaque de retour de chaleur"],
      [
        "A thin aluminum-brass conduction strip bolted beneath the burner reaches over to curve gently beside the butane canister, returning just enough warmth to offset evaporative cooling and keep vaporization steady.",
        "鎖在爐頭支架下的薄金屬導熱片一路延伸彎折到瓦斯罐旁，把剛好夠用的微溫導回罐體，抵銷丁烷氣化吸熱，讓天冷或接近用完時火力依然穩定。",
        "Strip penghantar panas tipis dari logam yang dibaut di bawah tungku memanjang melengkung ke samping kaleng butana, mengembalikan sedikit kehangatan untuk mengimbangi pendinginan penguapan agar aliran gas tetap stabil.",
        "バーナー下からボンベ側へ伸びる薄い金属の伝熱板で、わずかな熱をボンベへ伝えて気化熱による冷却を補い、最後まで火力を安定させます。",
        "Fine lamelle métallique fixée sous le brûleur jusqu'à la cartouche, qui lui restitue une chaleur douce pour compenser le refroidissement dû à la vaporisation."
      ], []
    ),
  },
};
