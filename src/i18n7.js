import { MECHS, CATEGORIES, UI } from "./i18n.js";
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
const P = (color, name, fn, facts) => ({ color, name: L(...name), fn: L(...fn), facts: facts.map((f) => L(...f)) });
const S = (title, text) => ({ title: L(...title), text: L(...text) });

UI.light = L("Light", "白底", "Terang", "白背景", "Clair");
UI.dark = L("Dark", "黑底", "Gelap", "黒背景", "Sombre");

CATEGORIES[0].mechanisms.push("airConditioner", "refrigerator", "thermosFlask", "electricKettle", "gasStove", "dehumidifier");

MECHS.airConditioner = { icon: "❄️", color: "#38d8ff",
  name: L("Split Air Conditioner", "分離式冷氣機", "AC Split", "セパレート式エアコン", "Climatiseur split"),
  summary: L(
    "A split air conditioner is a refrigerant conveyor belt that hauls indoor heat outdoors—squeezing to dump heat outside, expanding to soak up heat inside. An outdoor compressor squeezes cool low-pressure refrigerant gas into hot high-pressure gas (~80 °C), and the outdoor condenser coil and fan blow that heat outside so it condenses into warm high-pressure liquid. A capillary tube or expansion valve then drops pressure suddenly so the refrigerant flashes into icy cold mist (~5 °C); flowing through the indoor evaporator coil, it absorbs room heat as it boils back into gas while the blower circulates chilled, dehumidified air and condensed water drains out before cool gas returns to the compressor.",
    "分離式冷氣機就像「一條不斷把室內熱氣搬到室外丟掉的冷媒循環輸送帶：壓縮升溫在室外散熱，減壓變冰在室內吸熱」。室外機壓縮機先把低壓冷媒氣體擠成約 80 °C 的高壓熱氣，經室外冷凝器與風扇把熱吹到戶外並凝結成高壓暖液；接著經過細長毛細管或膨脹閥瞬間降壓，冷媒霧化暴冷成約 5 °C 冰霧！冰冷冷媒流進室內蒸發器大口吸收房間熱氣重新沸騰成氣體，室內貫流風扇吹出涼爽乾爽的冷風、凝結水從排水管排出，最後低壓冷媒回到室外壓縮機日夜不停循環搬熱！",
    "AC split bekerja seperti sabuk konveyor refrigeran yang terus memindahkan panas dari dalam ruangan ke luar—ditekan untuk membuang panas di luar, lalu diekspansi agar dingin dan menyerap panas di dalam. Kompresor luar menekan gas refrigeran bertekanan rendah menjadi gas panas bertekanan tinggi (~80 °C), lalu koil kondensor dan kipas luar membuang panasnya hingga mencair. Pipa kapiler atau katup ekspansi menjatuhkan tekanan secara mendadak sehingga berubah menjadi kabut dingin (~5 °C) yang menyerap panas ruang di evaporator dalam, sementara blower menghembuskan udara sejuk kering dan air kondensasi mengalir keluar sebelum gas kembali ke kompresor.",
    "セパレート式エアコンは「室内の熱を室外へ運び続ける冷媒のベルトコンベヤー：外で圧縮昇温して放熱し、内で減圧冷却して吸熱する」仕組みです。室外機の圧縮機が低圧の冷媒ガスを約80℃の高圧高温ガスへ圧縮し、室外凝縮器とファンが外気へ放熱して高圧液体に変えます。続く毛細管や膨張弁で一気に減圧すると冷媒は約5℃の冷たい霧になり、室内蒸発器で部屋の熱を奪いながら気化。室内ファンが冷たく除湿された風を送り、結露水を排出した後、低圧ガスは再び圧縮機へ戻って循環します。",
    "Un climatiseur split est un tapis roulant de fluide frigorigène qui évacue sans cesse la chaleur intérieure vers l’extérieur : il comprime pour rejeter la chaleur dehors et détend pour l’absorber dedans. Le compresseur extérieur comprime le gaz froid en gaz chaud haute pression (~80 °C), que le condenseur et son ventilateur liquéfient en rejetant la chaleur. Le capillaire ou détendeur chute brusquement la pression pour créer un brouillard glacé (~5 °C) qui absorbe la chaleur de la pièce dans l’évaporateur, tandis que la soufflerie diffuse un air frais déshumidifié avant le retour du gaz au compresseur."
  ),
  facts: [
    L("An air conditioner does not 'manufacture cold'—it is a heat pump that hauls heat energy from inside your room and dumps it outdoors using phase-changing refrigerant.", "冷氣其實「不會製造冷空氣」，它是搬運熱量的熱泵——靠冷媒反覆液化與氣化，把房間裡的熱能搬到室外丟掉！", "AC tidak 'membuat dingin'—ia adalah pompa panas yang mengangkut energi panas dari ruangan lalu membuangnya ke luar lewat perubahan fase refrigeran.", "エアコンは「冷気を作る」のではなく、冷媒の気化と液化を使って部屋の熱を外へ運び出すヒートポンプです。", "Un climatiseur ne fabrique pas du froid : c’est une pompe à chaleur qui transporte l’énergie thermique de la pièce vers l’extérieur."),
    L("Because warm indoor air hits ~5 °C evaporator fins, water vapor condenses out just like droplets on an iced drink—that is why air conditioners dehumidify rooms and need a drain pipe.", "當潮濕的室內暖空氣撞上約 5 °C 的冰冷蒸發器鰭片，水氣會像冰飲料杯壁一樣凝結成水滴排走，所以開冷氣同時能大幅除濕！", "Saat udara ruang hangat menyentuh sirip evaporator ~5 °C, uap air mengembun seperti gelas es—itulah mengapa AC ikut mengurangi kelembapan dan butuh pipa pembuangan.", "室内の湿った空気が約 5 °C の蒸発器フィンに触れると冷たいグラスのように結露するため、冷房と同時に除湿が行われドレン排水が出ます。", "Au contact des ailettes à ~5 °C, la vapeur d’eau de la pièce se condense comme sur un verre glacé, ce qui déshumidifie l’air via le tuyau d’évacuation.")
  ],
  bi: {
    analogy: [
      "把冷氣機想像成「一條不斷把室內熱氣搬到室外丟掉的冷媒循環輸送帶：壓縮升溫在室外散熱，減壓變冰在室內吸熱」：壓縮、冷凝、節流、蒸發四站接力不停歇！",
      "Picture a split air conditioner as a refrigerant conveyor belt that hauls indoor heat outdoors—squeezing to dump heat outside, expanding to soak up heat inside: compress, condense, expand, evaporate on loop!"
    ],
    glossary: [
      ["壓縮機", "compressor", "裝在室外機裡的心臟元件，將低壓冷媒氣體強力擠壓成高壓約 80 °C 熱氣", "the outdoor pump squeezing cool low-pressure refrigerant gas into hot ~80 °C high-pressure gas"],
      ["冷媒", "refrigerant", "低沸點、善於在液態與氣態間反覆切換來大量搬運熱量的循環工作流體", "the low-boiling working fluid that absorbs and releases heat as it changes phase"],
      ["室外冷凝器", "outdoor condenser coil", "佈滿鋁鰭片的室外散熱銅管，讓高壓熱冷媒把熱丟給戶外空氣並液化", "the finned outdoor coil shedding heat to outside air so hot gas condenses into liquid"],
      ["毛細管／膨脹閥", "capillary tube / expansion valve", "把高壓暖液冷媒瞬間節流降壓、讓它暴冷成約 5 °C 冰霧的細窄關卡", "the narrow restriction dropping pressure suddenly so liquid flashes into icy ~5 °C mist"],
      ["室內蒸發器", "indoor evaporator coil", "室內機裡冰冷的雙斜鰭片銅管，讓 5 °C 冷媒吸收室溫沸騰回氣體", "the cold indoor finned coil where ~5 °C refrigerant boils by absorbing room heat"],
      ["貫流風扇", "cross-flow blower", "室內機下方細長圓筒狀風輪，安靜把穿過蒸發器的乾爽冷風均勻吹向房間", "the quiet cylindrical indoor fan pushing chilled, dehumidified air across the room"],
      ["除濕凝結水", "condensed dehumidification water", "室內水氣碰到 5 °C 冰冷蒸發器表面凝結出的水珠，集中由排水管流走", "room moisture condensing on cold evaporator fins and draining outside"],
      ["高壓側／低壓側", "high-pressure / low-pressure side", "壓縮機到膨脹閥為高壓散熱區（約 18 bar），膨脹閥回壓縮機為低壓吸熱區（約 4.5 bar）", "the ~18 bar heat-dumping half vs the ~4.5 bar heat-absorbing half of the loop"],
      ["室外軸流風扇", "outdoor axial fan", "室外機正面大扇葉，強制抽風掃過冷凝器加速把熱氣排向戶外", "the large outdoor propeller fan blowing air across the condenser to dump heat"],
      ["四段冷凍循環", "four-stage refrigeration cycle", "壓縮 → 冷凝 → 節流膨脹 → 蒸發吸熱首尾相連的熱泵搬運迴路", "the continuous Compress → Condense → Expand → Evaporate heat-pumping loop"]
    ]
  },
  steps: [
    S(["Outdoor compressor squeezes cool low-pressure gas into hot high-pressure gas (~80 °C)", "室外壓縮機把低壓冷媒氣體強力擠壓成約 80 °C 高壓熱氣", "Kompresor luar menekan gas refrigeran bertekanan rendah menjadi gas panas ~80 °C", "室外圧縮機が低圧の冷媒ガスを約80℃の高圧高温ガスへ圧縮", "Le compresseur extérieur comprime le gaz froid en gaz chaud (~80 °C)"],
      ["Inside the outdoor unit, the compressor pumps cool low-pressure refrigerant gas and squeezes it tightly to ~18 bar. Compressing the gas packs its thermal energy into a smaller volume, shooting its temperature up to ~80 °C.",
       "旅程從室外機壓縮機開始：它把回到室外的低壓冷媒氣體用力壓縮到約 18 bar！氣體一被擠緊，熱量全集中起來，溫度立刻飆高到約 80 °C，比盛夏戶外空氣還燙得多。",
       "Di unit luar, kompresor memeras gas refrigeran bertekanan rendah hingga ~18 bar sehingga suhunya melonjak menjadi sekitar 80 °C—jauh lebih panas daripada udara luar.",
       "室外機の圧縮機が低圧冷媒ガスを約 18 bar まで一気に圧縮します。気体が押し縮められることで温度は約 80 °C の高温ガスへ急上昇します。",
       "Dans l’unité extérieure, le compresseur comprime le gaz basse pression à ~18 bars, faisant grimper sa température autour de 80 °C."]),
    S(["Outdoor condenser coil & fan blow heat outside, turning hot gas into warm liquid", "室外冷凝器與大風扇把高熱吹向戶外，讓熱氣冷卻液化成高壓暖液", "Koil kondensor dan kipas luar membuang panas hingga gas panas mengembun cair", "室外凝縮器とファンが熱を外へ放出し、高温ガスが高圧の液体に凝縮", "Le condenseur et son ventilateur rejettent la chaleur et liquéfient le gaz"],
      ["The ~80 °C gas rushes through the finned outdoor condenser coil while the large axial fan pulls outside air across it. Because the coil is much hotter than outdoor air, heat pours outside and the gas condenses into warm high-pressure liquid.",
       "80 °C 高壓熱氣衝進佈滿鋁鰭片的室外冷凝器，正面大風扇拼命吹風散熱！因為管子比戶外氣溫熱得多，熱量順利丟向屋外，冷媒也在管內凝結成約 42 °C 的高壓液體。",
       "Gas ~80 °C mengalir melewati koil kondensor bersirip sambil ditiup kipas luar. Panas terbuang ke udara luar dan gas pun mengembun menjadi cairan bertekanan tinggi.",
       "約 80 °C の高温ガスが室外の凝縮器フィンを通過し、大型ファンが外気を当てて冷却。熱を外へ捨てながら冷媒は高圧の液体へと姿を変えます。",
       "Le gaz à ~80 °C traverse le condenseur ventilé : plus chaud que l’air extérieur, il cède sa chaleur dehors et se condense en liquide haute pression."]),
    S(["Expansion valve drops pressure suddenly so refrigerant flashes into icy ~5 °C mist", "毛細管／膨脹閥瞬間大幅降壓，冷媒霧化暴冷成約 5 °C 冰冷霧氣", "Katup ekspansi menjatuhkan tekanan mendadak hingga refrigeran berubah jadi kabut ~5 °C", "毛細管・膨張弁で一気に減圧され、冷媒は約5℃の冷たい霧へ急冷", "Le détendeur chute brusquement la pression : le fluide devient un brouillard à ~5 °C"],
      ["Next, the warm high-pressure liquid squeezes through a tiny capillary tube or expansion valve into the low-pressure line (~4.5 bar). The sudden pressure drop makes part of the liquid flash-evaporate, plunging its temperature to an icy ~5 °C mist.",
       "高壓暖液接著擠過極細的毛細管或膨脹閥，壓力從 18 bar 瞬間跌到 4.5 bar！驟然減壓讓冷媒瞬間閃蒸吸熱，溫度暴跌成約 5 °C 的冰冷霧狀液氣混合物。",
       "Cairan bertekanan tinggi melewati pipa kapiler atau katup ekspansi ke sisi tekanan rendah (~4,5 bar), langsung mengembang dingin menjadi kabut es sekitar 5 °C.",
       "高圧液体が細い毛細管や膨張弁を通り約 4.5 bar へ急減圧されると、冷媒の一部が一気に気化して熱を奪い、約 5 °C の冷たい霧状に急冷されます。",
       "Le liquide traverse ensuite le capillaire ou détendeur vers la basse pression (~4,5 bars) : la détente brutale le refroidit aussitôt en brouillard glacé à ~5 °C."]),
    S(["Indoor evaporator coil absorbs room heat as cold liquid boils back into gas", "冰冷冷媒流過室內蒸發器大口吸收房間熱氣，重新沸騰變回氣體", "Koil evaporator dalam menyerap panas ruang saat cairan dingin mendidih jadi gas", "室内蒸発器で冷たい冷媒が部屋の熱を吸収しながら気体へ沸騰", "L’évaporateur intérieur absorbe la chaleur de la pièce en vaporisant le fluide"],
      ["Piped into the indoor unit’s finned evaporator coil, the ~5 °C refrigerant soaks up heat from warm room air passing over the fins, boiling cleanly back into low-pressure gas while chilling the metal fins.",
       "冰冷的 5 °C 冷媒經銅管流進室內機蒸發器鰭片，一遇上溫暖的房間空氣就大口吸收熱量、重新沸騰氣化成低壓氣體，把整排金屬鰭片變成像冰庫一樣涼！",
       "Mengalir di koil evaporator unit dalam, refrigeran ~5 °C menyerap panas dari udara ruangan yang melewatinya sambil mendidih kembali menjadi gas bertekanan rendah.",
       "室内機の蒸発器へ届いた約 5 °C の冷媒は、フィンを通過する暖かい室内空気から熱をぐんぐん吸収し、低圧の気体へ沸騰しながらフィンを冷やします。",
       "Dans l’évaporateur intérieur, le fluide à ~5 °C absorbe la chaleur de l’air ambiant qui traverse les ailettes et bout de nouveau en gaz basse pression."]),
    S(["Indoor blower pushes chilled, dehumidified air across room while water drains out", "室內貫流風扇吹出涼爽除濕的冷風，水氣凝結成水珠從排水管流走", "Blower dalam meniupkan udara sejuk kering ke ruangan sambil air kondensasi keluar", "室内ファンが冷たく除湿された風を部屋へ送り、結露水をドレン排出", "La soufflerie diffuse un air frais déshumidifié tandis que l’eau s’évacue"],
      ["The quiet cylindrical cross-flow blower draws warm room air over the icy evaporator and sweeps chilled, dehumidified air out through the louver, while moisture that condensed on the 5 °C fins drips down the drain pipe.",
       "安靜的圓筒貫流風扇把熱空氣抽過冰冷蒸發器，再從出風葉片送出涼爽乾爽的冷風；空氣中多餘的水氣撞上 5 °C 鰭片凝結成水滴，乖乖沿排水管排到屋外。",
       "Blower silinder mendorong udara ruangan yang sudah dingin dan kering keluar melalui kisi-kisi, sementara uap air yang mengembun di sirip 5 °C mengalir lewat pipa pembuangan.",
       "静かなクロスフローファンが冷えて除湿された空気をルーバーから室内へ送り出し、5 °C のフィンで結露した水滴はドレン管から外へ流れ出ます。",
       "La soufflerie cylindrique diffuse cet air frais et déshumidifié dans la pièce, tandis que l’humidité condensée sur les ailettes à 5 °C s’écoule par le drain."]),
    S(["Cool low-pressure gas returns to compressor to repeat continuous heat-pumping loop", "吸飽室內熱氣的低壓冷媒回到室外壓縮機，展開下一輪無休止搬熱循環", "Gas bertekanan rendah kembali ke kompresor untuk mengulang siklus pompa panas", "熱を運んだ低圧ガスが圧縮機へ戻り、連続ヒートポンプ循環を繰り返す", "Le gaz basse pression revient au compresseur pour boucler le cycle"],
      ["Carrying the room’s absorbed heat through the insulated return line, the cool low-pressure gas flows back to the outdoor compressor to be squeezed to 80 °C again—repeating the continuous heat-pumping loop.",
       "吸飽房間熱能的低壓冷媒氣體沿著包覆黑色保溫棉的回氣管流回室外壓縮機，再次被壓縮到 80 °C 排向戶外——這條熱量輸送帶就這樣循環不息地守住室內涼爽！",
       "Membawa panas ruangan lewat pipa balik berisolasi, gas bertekanan rendah kembali ke kompresor luar untuk ditekan lagi ke 80 °C dalam siklus tanpa henti.",
       "部屋の熱を抱えた低圧ガスは断熱された戻り配管を通って再び室外圧縮機へ戻り、80 °C へ圧縮されて放熱する連続サイクルを繰り返します。",
       "Chargé de la chaleur captée, le gaz basse pression regagne le compresseur par la conduite isolée pour être recomprimé à 80 °C en boucle continue."])
  ],
  parts: {
    indoor: P("#e6edf5", ["Indoor unit casing", "室內機外殼", "Casing unit dalam", "室内機ケース", "Unité intérieure"], ["The wall-mounted case with a top intake grille and front outlet.", "壁掛式外殼，上方進風格柵、前下方出風。", "Casing dinding dengan kisi masuk atas dan keluaran depan.", "上に吸込口、下に吹出口がある壁掛けケース。", "Le boîtier mural avec grille d’entrée et sortie d’air."], [["A washable dust filter sits under the grille.", "格柵下方有可清洗的濾網。", "Ada filter debu yang bisa dicuci di bawah kisi.", "グリルの下に洗えるフィルターがあります。", "Un filtre lavable se trouve sous la grille."]]),
    evaporator: P("#b8d4f0", ["Evaporator coil", "蒸發器", "Koil evaporator", "蒸発器", "Évaporateur"], ["Angled aluminium fins on copper tubes where cold refrigerant absorbs room heat.", "銅管上的斜置鋁鰭片，冷媒在此吸收室內熱量。", "Sirip aluminium miring pada pipa tembaga tempat refrigeran menyerap panas.", "銅管に付いた斜めのアルミフィンで、冷媒が部屋の熱を吸います。", "Des ailettes sur tubes de cuivre où le fluide absorbe la chaleur."], [["Its cold fins also pull moisture out of the air.", "冰冷鰭片也會除去空氣中的水氣。", "Sirip dingin juga menarik uap air.", "冷たいフィンは除湿もします。", "Les ailettes froides déshumidifient aussi l’air."]]),
    blower: P("#f2efe8", ["Cross-flow fan", "橫流風扇", "Kipas cross-flow", "クロスフローファン", "Ventilateur tangentiel"], ["A long cylindrical squirrel-cage fan that pushes air evenly across the whole width.", "細長圓筒形風扇，能沿整個寬度均勻送風。", "Kipas silinder panjang yang meniup udara merata sepanjang lebar.", "横長の円筒ファンで、幅いっぱいに均一に送風します。", "Un long rotor cylindrique qui souffle sur toute la largeur."], [["It is quiet because it spins slowly.", "轉速慢，所以很安靜。", "Tenang karena berputar pelan.", "ゆっくり回るので静かです。", "Il est silencieux car il tourne lentement."]]),
    louver: P("#f2efe8", ["Swing louver", "導風板", "Kisi ayun", "ルーバー", "Volet orientable"], ["A motorised flap that swings to spread the airflow up and down.", "馬達驅動擺動的板子，上下調整出風方向。", "Kisi bermotor yang berayun menyebarkan aliran udara.", "モーターで上下に動き、風向を変える板。", "Un volet motorisé qui oriente le flux."], [["Cold air sinks, so aim it upward for even cooling.", "冷空氣會下沉，往上吹冷得更均勻。", "Udara dingin turun, arahkan ke atas.", "冷気は下がるので上向きが効率的です。", "L’air froid descend : orientez-le vers le haut."]]),
    lines: P("#d27a45", ["Refrigerant lines", "冷媒管", "Pipa refrigeran", "冷媒配管", "Liaisons frigorifiques"], ["A thin liquid line and a thick insulated suction line connecting the two units.", "連接室內外機的細液管與包保溫的粗氣管。", "Pipa cair tipis dan pipa hisap tebal berinsulasi yang menghubungkan kedua unit.", "細い液管と断熱材を巻いた太いガス管で両機をつなぎます。", "Une ligne liquide fine et une ligne gaz isolée."], [["Insulation stops the cold line from sweating.", "保溫層防止冷管結露滴水。", "Insulasi mencegah pipa dingin berembun.", "断熱材で結露を防ぎます。", "L’isolant évite la condensation."]]),
    outdoor: P("#d8dde6", ["Outdoor unit casing", "室外機外殼", "Casing unit luar", "室外機ケース", "Unité extérieure"], ["The weatherproof box with a fan grille that holds the noisy, hot components.", "防水外箱，有風扇護網，裝著會發熱又吵的元件。", "Kotak tahan cuaca dengan kisi kipas berisi komponen panas.", "ファンガード付きの防水ケースで、音と熱の出る部品を収めます。", "Le caisson étanche qui abrite les éléments bruyants et chauds."], [["Leave space around it so hot air can escape.", "四周要留空間讓熱風排出。", "Beri ruang agar udara panas keluar.", "周りに空間を空けて熱を逃がしましょう。", "Laissez de l’espace autour."]]),
    compressor: P("#1d1f24", ["Rotary compressor", "旋轉式壓縮機", "Kompresor rotari", "ロータリー圧縮機", "Compresseur rotatif"], ["A sealed motor-driven pump that compresses refrigerant gas; the small can is the accumulator.", "密封的馬達壓縮泵，壓縮冷媒氣體；旁邊小罐是儲液器。", "Pompa bermotor tertutup yang memampatkan gas; tabung kecil adalah akumulator.", "冷媒ガスを圧縮する密閉型ポンプで、小さな缶はアキュムレーター。", "Une pompe hermétique qui comprime le gaz ; le petit réservoir est l’accumulateur."], [["It uses most of the air conditioner's power.", "冷氣大部分的電都用在它身上。", "Ia memakai sebagian besar daya AC.", "エアコンの電力の大半を使います。", "Il consomme l’essentiel de l’énergie."]]),
    condenser: P("#d8c2a8", ["Condenser coil", "冷凝器", "Koil kondensor", "凝縮器", "Condenseur"], ["L-shaped finned coil where hot refrigerant releases heat to the outside air.", "L 形鰭片盤管，高溫冷媒在此把熱排到室外。", "Koil bersirip bentuk L tempat refrigeran panas melepas panas.", "L 字のフィン付きコイルで、熱い冷媒が外気に熱を放ちます。", "Une batterie en L où le fluide chaud cède sa chaleur."], [["Clean fins keep efficiency high.", "鰭片乾淨效率才高。", "Sirip bersih menjaga efisiensi.", "フィンをきれいに保つと効率が上がります。", "Des ailettes propres gardent un bon rendement."]]),
    fan: P("#5b6270", ["Axial fan", "軸流風扇", "Kipas aksial", "プロペラファン", "Ventilateur hélicoïde"], ["A large propeller fan that pulls air through the condenser and blows it out the front.", "大型螺旋槳風扇，把空氣吸過冷凝器再從前方吹出。", "Kipas baling-baling yang menarik udara melewati kondensor.", "大きなプロペラで凝縮器に風を通して前へ吹き出します。", "Une grande hélice qui tire l’air à travers le condenseur."], [["The warm air you feel outside is the heat removed from your room.", "室外吹出的熱風就是從室內搬出的熱。", "Udara hangat di luar adalah panas dari ruangan Anda.", "外の温風は部屋から運び出した熱です。", "L’air chaud dehors est la chaleur de votre pièce."]]),
    valve: P("#d6a94e", ["Expansion valve / capillary", "膨脹閥／毛細管", "Katup ekspansi / kapiler", "膨張弁／毛細管", "Détendeur / capillaire"], ["A narrow restriction that drops refrigerant pressure so it gets very cold.", "狹窄的節流元件，讓冷媒壓力下降而變得非常冷。", "Penyempitan yang menurunkan tekanan sehingga refrigeran sangat dingin.", "細い絞りで冷媒の圧力を下げ、とても冷たくします。", "Un étranglement qui fait chuter la pression et refroidit le fluide."], [["Electronic valves adjust the flow precisely.", "電子膨脹閥可精確調整流量。", "Katup elektronik mengatur aliran dengan tepat.", "電子膨張弁は流量を細かく調整します。", "Les détendeurs électroniques dosent le débit."]]),
  } };

MECHS.refrigerator = { icon: "🧊", color: "#5fb8ff",
  name: L("Refrigerator", "電冰箱", "Kulkas", "冷蔵庫", "Réfrigérateur"),
  summary: L(
    "A refrigerator is a miniature heat-pumping box that chills the freezer to −18 °C first, then meters a gentle stream of cold air down into the fridge. A sealed bottom compressor squeezes cool refrigerant gas into hot high-pressure vapor, and rear or side condenser coils dump that heat into the kitchen air so it condenses into liquid. A thin capillary tube drops pressure abruptly, flashing liquid into freezing cold mist (~−20 °C) that boils inside the freezer evaporator coils to absorb food heat. Cold dense air then flows down through a damper duct into the fresh-food fridge (~4 °C), while a thermostat stops the compressor at target coldness and thick foam walls plus a magnetic door gasket lock the cold inside.",
    "電冰箱就像「一台把冷氣塞進厚隔熱箱裡的小型搬熱機，先把冷凍庫吸到零下 18 度，再開小風門把冷風分一點到下方冷藏室」。底部密閉壓縮機先把低壓冷媒氣體擠成高壓熱蒸氣，流經背面或側邊冷凝管把熱氣排向廚房空氣並液化；接著通過極細毛細管驟然降壓，冷媒瞬間閃蒸成約 −20 °C 的極凍冰霧！冰冷冷媒在冷凍室蒸發器裡沸騰大口吸走食材熱量，再透過內部風門導管把沉重的冷空氣往下送進約 4 °C 的冷藏室；達溫後溫控器自動停機省電，靠厚發泡隔熱牆與磁吸門條牢牢鎖冷！",
    "Kulkas adalah kotak pompa panas mini yang mendinginkan freezer hingga −18 °C dulu, lalu mengalirkan sedikit udara dingin ke ruang kulkas di bawah. Kompresor tertutup di bawah menekan gas refrigeran menjadi uap panas bertekanan tinggi; koil kondensor di belakang/samping membuang panas ke dapur hingga mencair. Pipa kapiler tipis menjatuhkan tekanan secara mendadak menjadi kabut beku (~−20 °C) yang menyerap panas makanan di evaporator freezer. Udara dingin padat lalu turun lewat saluran damper ke ruang kulkas (~4 °C), sementara termostat menghentikan kompresor saat suhu tercapai dan dinding busa serta karet pintu magnetik menjaga dingin tetap terkunci.",
    "冷蔵庫は「厚い断熱箱に小さなヒートポンプを詰め込み、まず冷凍室を−18℃まで冷やしてからダンパーで冷蔵室へ冷気を分ける」仕組みです。底部の密閉圧縮機が冷媒を高温高圧ガスに圧縮し、背面や側面の凝縮器がキッチンへ放熱して液体に変えます。細い毛細管で急減圧すると約−20℃の冷たい霧となり、冷凍室の蒸発器で食品の熱を奪いながら気化。重く冷たい空気がダンパーダクトから下の冷蔵室（約4℃）へ流れ、目標温度に達するとサーモスタットが圧縮機を止め、発泡断熱壁と磁石パッキンが冷気を閉じ込めます。",
    "Un réfrigérateur est une mini pompe à chaleur dans un caisson isolé qui refroidit d’abord le congélateur à −18 °C, puis dose un flux d’air froid vers le bas. Le compresseur hermétique comprime le fluide en vapeur chaude haute pression que le condenseur liquéfie en rejetant la chaleur dans la cuisine. Le fin capillaire fait chuter brusquement la pression en un brouillard glacé (~−20 °C) qui bout dans l’évaporateur du congélateur. L’air froid descend alors par un volet vers la zone fraîche (~4 °C), tandis que le thermostat coupe le compresseur et que la mousse isolante et le joint magnétique gardent le froid."
  ),
  facts: [
    L("Why do the sides or back of a refrigerator feel warm? That is the condenser coil dumping all the heat it just hauled out of your groceries into the kitchen air—always leave a few centimeters of breathing room!", "為什麼冰箱背面或兩側摸起來溫溫熱熱的？那是冷凝管正在把剛從食物裡搬出來的熱量排到廚房裡——所以冰箱四周一定要留幾公分縫隙散熱！", "Mengapa sisi atau belakang kulkas terasa hangat? Itulah koil kondensor yang membuang panas makanan ke udara dapur—sisakan ruang beberapa sentimeter di sekitarnya!", "冷蔵庫の側面や背面が温かいのは、食品から奪った熱を凝縮器が外へ捨てている証拠です。放熱のため数センチの隙間を空けましょう。", "Si l’arrière ou les flancs du frigo sont tièdes, c’est le condenseur qui rejette la chaleur retirée des aliments : laissez toujours un espace d’aération."),
    L("A magnetic rubber gasket runs all the way around the door frame, pulling itself tightly shut so warm, humid kitchen air cannot sneak in and build frost.", "冰箱門周圍藏了一整圈柔性磁吸橡膠門條，一關上就自動緊密貼合門框，阻擋潮濕熱空氣溜進去結霜耗電。", "Karet pintu bermagnet mengelilingi bingkai pintu agar menutup rapat sehingga udara dapur yang hangat dan lembap tidak masuk membentuk bunga es.", "扉の周囲に内蔵された磁石付きゴムパッキンが隙間なく密着し、湿った暖かい外気の侵入と霜の発生を防ぎます。", "Un joint magnétique souple plaque la porte tout autour du cadre pour empêcher l’air chaud et humide d’entrer et de former du givre.")
  ],
  bi: {
    analogy: [
      "把電冰箱想像成「一台把冷氣塞進厚隔熱箱裡的小型搬熱機，先把冷凍庫吸到零下 18 度，再開小風門把冷風分一點到下方冷藏室」：壓縮散熱、毛細管暴冷、雙溫區分配、厚牆鎖冷一次到位！",
      "Picture a refrigerator as a miniature heat-pumping box that chills the freezer to −18 °C first, then meters a gentle stream of cold air down into the fridge: compress, dump heat, flash-chill, split airflow, and seal tight!"
    ],
    glossary: [
      ["密閉壓縮機", "sealed bottom compressor", "藏在冰箱底部後方、把低壓冷媒氣體擠成高壓熱氣的黑色圓筒心臟", "the hermetically sealed pump at the bottom squeezing cool gas into hot high-pressure vapor"],
      ["冷凝散熱管", "condenser coils", "佈設在冰箱背面或側壁內的蛇形散熱管，負責把高壓熱冷媒散熱液化", "the serpentine rear or side tubes shedding heat into the kitchen to liquefy refrigerant"],
      ["毛細管", "capillary tube", "極細長的螺旋銅管，靠管阻讓高壓液態冷媒驟然降壓閃蒸成 −20 °C 冰霧", "the hair-thin copper tube whose restriction drops pressure abruptly into freezing mist"],
      ["冷凍室蒸發器", "freezer evaporator coils", "藏在冷凍室背板後的冰冷鰭片銅管，讓冷媒沸騰吸收箱內食材熱量", "the frosty finned coil behind the freezer wall where cold liquid boils to absorb heat"],
      ["導冷風門", "damper duct", "連接冷凍室與下方冷藏室的可調式小風門，精準控制多少冷空氣下沉到冷藏室", "the adjustable air gate metering cold dense air from the freezer down to the fridge"],
      ["雙溫區設計", "dual-zone cooling", "同一套製冷系統同時維持 −18 °C 冷凍與 +4 °C 冷藏的巧妙分流架構", "maintaining both −18 °C freezer and +4 °C fresh-food zones from one cooling loop"],
      ["溫控感測器", "thermostat sensor", "量測箱內溫度、達標就自動讓壓縮機停機休息的省電大腦", "the temperature probe cycling the compressor off once target coldness is reached"],
      ["聚氨酯發泡隔熱牆", "polyurethane foam walls", "填充在箱體夾層的厚實隔熱層，大幅阻擋廚房室溫滲入冰箱", "the thick rigid insulating foam injected inside the walls to block kitchen heat"],
      ["磁吸門條", "magnetic door gasket", "門框四周內嵌軟磁鐵的氣密膠條，確保關門瞬間緊密鎖冷不漏氣", "the flexible magnetic perimeter seal snapping the door airtight"],
      ["冷熱對流回風", "cold-down / warm-up convection", "沉重冷空氣往下沉、吸熱變暖的空氣沿回風道升回蒸發器再冷卻的自然循環", "dense cold air sinking while warmed air returns up to the evaporator to be rechilled"]
    ]
  },
  steps: [
    S(["Sealed bottom compressor squeezes cool refrigerant gas into hot high-pressure vapor", "底部密閉壓縮機把低壓冷媒氣體強力擠成高壓高溫熱蒸氣", "Kompresor bawah menekan gas refrigeran dingin menjadi uap panas bertekanan tinggi", "底部の密閉圧縮機が低圧冷媒を高温高圧ガスへ圧縮", "Le compresseur inférieur comprime le gaz froid en vapeur chaude haute pression"],
      ["Down in the rear base, the sealed compressor draws in cool low-pressure refrigerant gas and squeezes it tightly into hot, high-pressure vapor ready to shed its heat outside the cabinet.",
       "在冰箱底部後方，黑色密閉壓縮機吸入低壓冷媒氣體並強力壓縮，讓冷媒變成滾燙的高壓熱蒸氣，準備把剛從箱內搬出來的熱量丟到屋外。",
       "Di bagian bawah belakang, kompresor tertutup menghisap gas refrigeran bertekanan rendah dan menekannya menjadi uap panas bertekanan tinggi.",
       "背面下部の密閉圧縮機が低圧の冷媒ガスを吸い込み、外へ熱を捨てられる高温高圧ガスへと一気に圧縮します。",
       "En bas à l’arrière, le compresseur hermétique aspire le gaz basse pression et le comprime en vapeur chaude haute pression."]),
    S(["Rear/side condenser coils dump heat into kitchen air, condensing vapor into liquid", "背面／側邊冷凝管把熱排向廚房空氣，讓熱蒸氣冷卻凝結成高壓液體", "Koil kondensor belakang membuang panas ke dapur hingga uap mengembun cair", "背面・側面の凝縮器がキッチンへ放熱し、ガスが高圧の液体へ凝縮", "Le condenseur rejette la chaleur dans la cuisine et liquéfie la vapeur"],
      ["The hot vapor snakes through the black condenser coils on the back or inside the side walls. As heat radiates into the cooler kitchen air, the vapor condenses into warm high-pressure liquid.",
       "高壓熱蒸氣流進背面或側壁內的蛇形冷凝管，把熱量散進比較涼的廚房空氣裡，蒸氣隨之在管內冷卻凝結成高壓暖液。",
       "Uap panas mengalir melewati koil kondensor di belakang atau dinding samping; saat panas lepas ke udara dapur, uap mengembun menjadi cairan bertekanan tinggi.",
       "高温ガスが背面や側面の凝縮器コイルを巡りながらキッチンへ放熱し、高圧の液体へと凝縮します。",
       "La vapeur chaude parcourt le condenseur au dos ou dans les parois, cède sa chaleur à la cuisine et se condense en liquide haute pression."]),
    S(["Thin capillary tube drops pressure abruptly, flashing liquid into freezing ~−20 °C mist", "極細毛細管驟然大幅降壓，高壓液體瞬間閃蒸成約 −20 °C 極凍冰霧", "Pipa kapiler tipis menjatuhkan tekanan mendadak menjadi kabut beku ~−20 °C", "細い毛細管で急減圧され、冷媒は約−20℃の極寒の霧へ急冷", "Le fin capillaire chute brusquement la pression en un brouillard glacé à ~−20 °C"],
      ["The pressurized liquid then squeezes through a hair-thin coiled capillary tube. Exiting into the low-pressure side drops its pressure abruptly, flashing the liquid into a freezing cold mist around −20 °C.",
       "高壓液態冷媒接著擠進極細的螺旋毛細管，一離開細管壓力驟然暴跌！瞬間閃蒸吸熱讓冷媒暴冷成約 −20 °C 的極凍冰霧。",
       "Cairan bertekanan mengalir melewati pipa kapiler yang sangat tipis; penurunan tekanan secara mendadak mengubahnya menjadi kabut sangat dingin sekitar −20 °C.",
       "高圧液体が極めて細い毛細管を通過して急減圧されると、冷媒が一気に気化し始めて約 −20 °C の極寒の霧になります。",
       "Le liquide traverse ensuite un capillaire très fin : la chute brutale de pression le transforme aussitôt en brouillard glacé à ~−20 °C."]),
    S(["Freezer evaporator coils absorb food heat as refrigerant boils back into gas", "冷凍室蒸發器吸收食材熱量，冰冷冷媒沸騰回氣體將冷凍庫降至 −18 °C", "Koil evaporator freezer menyerap panas makanan saat refrigeran mendidih jadi gas", "冷凍室の蒸発器が食品の熱を吸収しながら気化し、庫内を−18℃へ冷却", "L’évaporateur du congélateur absorbe la chaleur des aliments en se vaporisant"],
      ["Inside the freezer’s hidden evaporator coils, the −20 °C mist soaks up heat from frozen food and boils back into low-pressure gas, while an internal fan circulates icy −18 °C air around the freezer.",
       "約 −20 °C 的冰霧進入冷凍室背板後的蒸發器銅管，大口吸收食材熱量重新沸騰成低壓氣體，同時小風扇把零下 18 °C 的超冷空氣吹遍整個冷凍庫！",
       "Di dalam koil evaporator freezer, kabut −20 °C menyerap panas makanan sambil mendidih kembali menjadi gas, sementara kipas mengedarkan udara −18 °C.",
       "冷凍室奥の蒸発器コイルで −20 °C の霧が食品の熱を奪いながら気体へ戻り、庫内ファンが −18 °C の冷気を循環させます。",
       "Dans l’évaporateur du congélateur, le brouillard à −20 °C absorbe la chaleur des aliments en bouillant, pendant qu’un ventilateur brasse l’air à −18 °C."]),
    S(["Cold dense air flows through damper duct from freezer down into ~4 °C fridge", "沉重冷空氣穿過導冷風門從冷凍室流向下層，維持冷藏室約 +4 °C 鮮度", "Udara dingin padat mengalir lewat saluran damper dari freezer turun ke kulkas (~4 °C)", "重く冷たい空気がダンパーダクトから下の冷蔵室（約4℃）へ降りて循環", "L’air froid dense descend par le volet du congélateur vers le frigo (~4 °C)"],
      ["When the lower fresh-food compartment needs cooling, a motorized damper opens a rear duct so cold, dense freezer air cascades gently down to hold the fridge around +4 °C while warmer air returns upward.",
       "下方冷藏室需要降溫時，後方導冷風門會自動開一條小縫，讓沉重的冷凍室冷風優雅下沉，把冷藏室穩穩維持在約 +4 °C，吸熱後的暖空氣再升回上方再冷卻。",
       "Saat ruang bawah butuh dingin, damper membuka saluran belakang agar udara dingin padat dari freezer turun menjaga ruang kulkas di sekitar +4 °C.",
       "下の冷蔵室を冷やすときは背面のダンパーが開き、重い冷気が静かに降りて冷蔵室を約 +4 °C に保ち、温まった空気は上へ戻ります。",
       "Lorsque la zone fraîche demande du froid, le volet ouvre le conduit arrière : l’air froid dense descend maintenir +4 °C pendant que l’air tiède remonte."]),
    S(["Thermostat stops compressor at target coldness; foam walls & magnetic gasket lock cold in", "達溫後溫控器自動停機省電，厚發泡牆與磁吸門條牢牢鎖住冷氣", "Termostat menghentikan kompresor di suhu target; busa dan karet magnet mengunci dingin", "目標温度でサーモスタットが圧縮機を止め、断熱壁と磁石パッキンが冷気を密閉", "Le thermostat coupe le compresseur ; mousse et joint magnétique verrouillent le froid"],
      ["Once sensors confirm −18 °C and +4 °C are reached, the thermostat turns the compressor off to save power. Thick polyurethane foam walls and the magnetic door gasket lock the cold tightly inside.",
       "一旦感測器確認冷凍 −18 °C、冷藏 +4 °C 都達標，溫控器立刻讓壓縮機停機休息省電！厚實的聚氨酯發泡隔熱牆與一整圈磁吸門條把冷氣牢牢鎖在裡面。",
       "Begitu −18 °C dan +4 °C tercapai, termostat mematikan kompresor agar hemat listrik, sementara dinding busa tebal dan karet pintu magnetik menjaga suhu tetap dingin.",
       "−18 °C と +4 °C に達するとサーモスタットが圧縮機を止めて省エネ待機。厚いウレタン断熱壁と磁石パッキンが冷気を逃がしません。",
       "Dès −18 °C et +4 °C atteints, le thermostat arrête le compresseur ; les parois en mousse et le joint magnétique conservent durablement le froid."])
  ],
  parts: {
    cabinet: P("#e6edf5", ["Insulated cabinet", "隔熱箱體", "Kabinet berinsulasi", "断熱キャビネット", "Caisson isolé"], ["Steel shell and plastic liner with thick polyurethane foam between them.", "鋼板外殼與塑膠內膽，中間填厚聚氨酯發泡。", "Cangkang baja dan pelapis plastik dengan busa poliuretan tebal.", "鋼板の外箱と樹脂の内箱の間に厚いウレタン断熱材。", "Coque acier et cuve plastique avec mousse polyuréthane."], [["The foam is the yellow layer you see in the walls.", "牆中黃色層就是發泡隔熱材。", "Busa adalah lapisan kuning di dinding.", "壁の黄色い層が断熱材です。", "La mousse est la couche jaune."]]),
    gasket: P("#6a6f78", ["Magnetic door gaskets", "磁性門封條", "Karet pintu magnetis", "マグネットパッキン", "Joints magnétiques"], ["Rubber seals with magnetic strips that pull the doors shut airtight.", "內含磁條的橡膠封條，讓門緊密吸合。", "Karet dengan strip magnet yang menutup pintu rapat.", "磁石入りのゴムでドアをぴったり閉めます。", "Des joints aimantés qui ferment hermétiquement."], [["A paper slip should not slide out of a closed door.", "關門後夾住的紙條不應被輕易抽出。", "Selembar kertas tidak boleh mudah ditarik.", "紙をはさんで抜けなければ密閉は良好です。", "Une feuille coincée ne doit pas glisser."]]),
    evaporator: P("#e8f4ff", ["Evaporator & fan", "蒸發器與風扇", "Evaporator & kipas", "蒸発器とファン", "Évaporateur et ventilateur"], ["Frosty finned coil behind the freezer wall with a fan that circulates cold air.", "冷凍室後方的結霜鰭片盤管，搭配循環冷氣的風扇。", "Koil bersirip berembun di belakang freezer dengan kipas sirkulasi.", "冷凍室奥の霜付きコイルと冷気を回すファン。", "Batterie givrée derrière le congélateur et ventilateur."], [["No-frost models heat it briefly to melt the ice.", "無霜機種會短暫加熱除霜。", "Model no-frost memanaskannya sebentar untuk mencairkan es.", "霜取り機能で時々温めて氷を溶かします。", "Les modèles no-frost le chauffent pour dégivrer."]]),
    shelves: P("#cfe8ff", ["Glass shelves & crisper", "玻璃層架與蔬果盒", "Rak kaca & laci sayur", "ガラス棚と野菜室", "Clayettes et bac"], ["Tempered glass shelves and a humidity-keeping drawer.", "強化玻璃層架與保濕蔬果抽屜。", "Rak kaca tempered dan laci penjaga kelembapan.", "強化ガラスの棚と保湿の引き出し。", "Des clayettes en verre trempé et un bac à légumes."], [["The top fresh shelf is usually the coldest.", "冷藏室最上層通常最冷。", "Rak teratas biasanya paling dingin.", "冷蔵室では上段が冷えやすいです。", "La clayette du haut est souvent la plus froide."]]),
    duct: P("#d8e2ee", ["Cold-air duct & damper", "冷氣風道與風門", "Saluran & damper", "冷気ダクトとダンパー", "Conduit et volet"], ["A channel with a flap that meters cold air from the freezer into the fresh section.", "帶風門的風道，控制從冷凍室送入冷藏室的冷氣量。", "Saluran dengan katup yang mengatur udara dingin ke ruang segar.", "ダンパーで冷凍室から冷蔵室への冷気量を調整します。", "Un conduit à volet qui dose l’air froid."], [["The fridge thermostat controls this damper.", "冷藏溫控就是控制這個風門。", "Termostat mengatur damper ini.", "冷蔵の温度調節はこのダンパーで行います。", "Le thermostat commande ce volet."]]),
    compressor: P("#1d1f24", ["Hermetic compressor", "密封式壓縮機", "Kompresor hermetik", "密閉型圧縮機", "Compresseur hermétique"], ["The sealed pump at the bottom rear that drives the refrigerant around.", "底部後方的密封泵，推動冷媒循環。", "Pompa tertutup di bawah belakang yang mengalirkan refrigeran.", "冷媒を循環させる下部後方の密閉ポンプ。", "La pompe scellée en bas qui fait circuler le fluide."], [["The hum you hear is the compressor running.", "冰箱的嗡嗡聲就是壓縮機在運轉。", "Dengungan yang terdengar adalah kompresor.", "ブーンという音は圧縮機の運転音です。", "Le ronronnement vient du compresseur."]]),
    condenser: P("#5b6270", ["Condenser coils", "冷凝管", "Koil kondensor", "凝縮器", "Condenseur"], ["A black serpentine tube with wire rods on the back that releases heat.", "背面帶鋼線的黑色蛇形管，負責散熱。", "Pipa berliku hitam dengan kawat di belakang untuk membuang panas.", "背面の黒い蛇行管とワイヤーで熱を放ちます。", "Un serpentin noir à grilles au dos qui évacue la chaleur."], [["That's why the back of a fridge feels warm.", "所以冰箱背後摸起來是熱的。", "Itu sebabnya belakang kulkas terasa hangat.", "だから冷蔵庫の裏は温かいのです。", "C’est pourquoi l’arrière est tiède."]]),
    capillary: P("#d27a45", ["Capillary tube", "毛細管", "Pipa kapiler", "毛細管", "Capillaire"], ["A very thin copper tube that restricts flow and drops refrigerant pressure.", "非常細的銅管，限制流量並降低冷媒壓力。", "Pipa tembaga sangat tipis yang menurunkan tekanan.", "とても細い銅管で、流れを絞って圧力を下げます。", "Un tube très fin qui fait chuter la pression."], [["It is often soldered along the suction line to swap heat.", "常與回氣管焊在一起交換熱量。", "Sering disolder ke pipa hisap untuk bertukar panas.", "吸入管に沿わせて熱交換させることが多いです。", "Souvent soudé à la ligne d’aspiration."]]),
  } };

MECHS.thermosFlask = { icon: "🫖", color: "#e8a24a",
  name: L("Vacuum Thermos Flask", "真空保溫瓶", "Termos Vakum", "真空断熱魔法瓶", "Bouteille isotherme"),
  summary: L(
    "A vacuum thermos flask wraps your drink in three-layer heat armor: an airless vacuum gap, a mirror wall that bounces heat rays back, and an airtight silicone lid. Nearly all air is pumped out between its double stainless steel walls, leaving almost no molecules to carry heat by conduction or convection. A mirror-like copper or silver coating reflects thermal infrared radiation right back into the drink, while a narrow neck and airtight silicone O-ring screw stopper minimize heat escape—keeping coffee piping hot or iced water frosty for 12+ hours.",
    "真空保溫瓶就像「替飲料穿上三層防熱盔甲：中間抽成真空讓熱量沒空氣可傳、內壁鍍成鏡子把熱光反射回去、瓶口再加矽膠塞封緊」。雙層不鏽鋼內外膽之間的空氣幾乎被抽成真空，沒有空氣分子就徹底截斷熱傳導與熱對流；內膽外壁再鍍上一層像鏡子般的銅或銀膜，把紅外線熱輻射直接彈回飲料裡。再加上刻意做窄的瓶口縮減散熱面積，配合矽膠 O 型環與隔熱旋蓋氣密鎖緊，不管滾燙咖啡還是冰塊水都能穩穩保溫保冰超過 12 小時！",
    "Termos vakum membalut minuman dengan tiga lapis pelindung panas: celah hampa udara, dinding cermin pemantul sinar panas, dan tutup silikon kedap udara. Hampir semua udara disedot dari antara dinding baja ganda sehingga konduksi dan konveksi terblokir total. Lapisan tembaga/perak bak cermin memantulkan radiasi inframerah kembali ke minuman, sementara leher sempit dan sumbat ber-O-ring silikon menjaga kopi tetap panas mengepul atau air es tetap dingin segar lebih dari 12 jam.",
    "真空断熱魔法瓶は「飲み物に3層の断熱アーマーを着せる」構造です。二重ステンレス壁の間の空気をほぼ完全に抜いた真空層が熱伝導と対流を遮断し、鏡のような銅・銀コーティングが赤外線熱放射を飲み物側へ跳ね返します。さらに細い飲み口で放熱面積を最小限に抑え、シリコン O リング付きの断熱栓で密閉することで、熱いコーヒーも氷水も 12 時間以上おいしくキープします。",
    "Une bouteille isotherme enveloppe votre boisson d’une armure thermique à trois couches : un vide sans air, une paroi miroir qui renvoie les rayons infrarouges et un bouchon étanche en silicone. Le vide entre les deux parois en acier bloque conduction et convection, le revêtement cuivre/argent réfléchit le rayonnement thermique, et le col étroit scellé garde le café brûlant ou l’eau glacée pendant plus de 12 heures."
  ),
  facts: [
    L("A vacuum flask works identically for iced drinks and hot coffee—blocking heat from sneaking IN just as effectively as stopping heat from leaking OUT.", "保溫瓶其實「保冰跟保熱用的是同一套物理」：阻擋外面熱氣鑽進冰水，跟阻擋滾燙咖啡熱氣跑出去完全一模一樣！", "Termos vakum bekerja sama persis untuk minuman es maupun kopi panas—menahan panas luar masuk sama efektifnya dengan menahan panas dalam keluar.", "真空魔法瓶は保冷も保温もまったく同じ原理で、外の熱が氷水へ入り込むのを防ぐ力は熱いお茶の熱を逃がさない力とまったく同じです。", "Une bouteille isotherme fonctionne aussi bien pour le froid que pour le chaud : elle empêche la chaleur d’entrer comme de sortir."),
    L("Why does a dented thermos suddenly lose its insulation? If a hard drop cracks the weld and lets air leak into the vacuum gap, conduction and convection immediately return.", "為什麼保溫瓶重摔凹陷後突然不保溫了？只要焊縫微裂讓空氣漏進真空夾層，熱傳導與對流立刻復活，瞬間變回普通水壺！", "Mengapa termos yang penyok parah tiba-tiba tidak hangat lagi? Bila benturan meretakkan las dan udara masuk ke ruang vakum, konduksi dan konveksi langsung kembali.", "強く落としてへこんだ魔法瓶が急に冷めやすくなるのは、溶接部の微小な亀裂から空気が入り真空層が失われるためです。", "Si une bouteille fortement cabossée n’isole plus, c’est qu’une microfissure a laissé entrer l’air dans le vide, rétablissant conduction et convection.")
  ],
  bi: {
    analogy: [
      "把真空保溫瓶想像成「替飲料穿上三層防熱盔甲：中間抽成真空讓熱量沒空氣可傳、內壁鍍成鏡子把熱光反射回去、瓶口再加矽膠塞封緊」：傳導、對流、輻射三大散熱管道一次封死！",
      "Picture a vacuum thermos flask as three-layer heat armor for your drink: an airless vacuum gap, a mirror wall that bounces heat rays back, and an airtight silicone lid—blocking conduction, convection, and radiation all at once!"
    ],
    glossary: [
      ["雙層不鏽鋼內外膽", "double-walled stainless steel", "由內膽與外殼僅在瓶口焊接相連、中間留出密閉夾層的堅固瓶身結構", "inner and outer stainless shells welded only at the rim with a sealed gap between"],
      ["真空隔熱層", "vacuum gap", "抽除幾乎所有空氣分子的夾層空間，讓熱傳導與對流徹底失去傳遞介質", "the evacuated space between walls with almost no air molecules left to move heat"],
      ["熱傳導", "heat conduction", "熱量靠物質分子直接碰撞接觸一步步傳遞的散熱方式", "heat transfer through direct contact and collisions between neighboring molecules"],
      ["熱對流", "heat convection", "受熱流體或空氣上升、冷空氣下沉循環帶走熱量的散熱方式", "heat carried away by circulating currents of warm and cool air or liquid"],
      ["鍍銅／鍍銀鏡面層", "mirror-like copper/silver coating", "鍍在內膽真空側的反光金屬薄膜，像鏡子一樣把紅外線熱輻射彈回瓶內", "the reflective metallic layer on the inner liner bouncing infrared heat rays back"],
      ["紅外線熱輻射", "thermal infrared radiation", "不需要空氣、連在真空中也能像光線一樣直線傳播的無形熱能", "invisible heat waves able to travel straight across empty space unless reflected"],
      ["窄口縮頸設計", "narrow neck opening", "刻意縮小瓶口直徑以減小內外膽連接處與蒸氣散逸的截面積", "the slimmed-down mouth minimizing the area where heat can escape"],
      ["矽膠氣密 O 型環", "silicone O-ring", "套在瓶塞周圍的彈性食品級矽膠圈，旋緊時壓扁填滿縫隙防漏又防散熱", "the compressible silicone seal around the stopper blocking steam and leaks"],
      ["隔熱旋緊瓶塞", "insulated screw stopper", "內部填充隔熱材並帶按壓倒水機構的鎖溫上蓋", "the insulated lid assembly sealing the flask airtight until pressed to pour"],
      ["12 小時鎖溫曲線", "12-hour retention curve", "保溫瓶 12 小時後仍維持約 72 °C，遠勝普通馬克杯很快掉到 25 °C 室溫的對比", "temperature staying ~72 °C after 12 hours versus a regular mug dropping quickly to 25 °C"]
    ]
  },
  steps: [
    S(["Double-walled stainless steel flask has nearly all air pumped out between walls", "雙層不鏽鋼瓶身在內外膽之間抽出幾乎所有空氣，形成密閉夾層", "Botol baja tahan karat berdinding ganda disedot hampir seluruh udara di celahnya", "二重ステンレス壁の間から空気をほぼ完全に抜き、密閉真空構造を形成", "La double paroi en acier inoxydable est vidée de presque tout son air"],
      ["A thermos is really a bottle nested inside a second bottle: two stainless steel walls joined only at the top rim, with nearly every air molecule pumped out of the hidden gap and sealed permanently at the base.",
       "保溫瓶其實是「大瓶包小瓶」：內膽與外殼只在瓶口薄薄焊在一起，製程中把夾層裡幾乎所有空氣全數抽乾，再從底部永久焊死封存真空！",
       "Termos sebenarnya adalah botol di dalam botol: dua dinding baja tahan karat yang hanya menyatu di bibir atas, dengan hampir semua udara di celahnya disedot habis.",
       "魔法瓶は二重のステンレス容器で、口元だけで接合されています。製造時に壁の間の空気をほぼすべて吸い出し、底を密封して真空を閉じ込めます。",
       "Une bouteille isotherme est un flacon dans un autre : deux parois d’acier soudées uniquement au col, dont on a pompé presque tout l’air."]),
    S(["Vacuum gap contains almost no molecules, blocking heat conduction & convection", "真空夾層幾乎沒有空氣分子，徹底阻斷熱傳導與熱對流外洩", "Ruang vakum hampir tanpa molekul udara, memblokir konduksi dan konveksi panas", "真空層には空気分子がほとんどなく、熱伝導と熱対流を完全に遮断", "Le vide sans molécules d’air bloque conduction et convection thermiques"],
      ["Because heat conduction and convection both need molecules to bump into each other or circulate, the airless vacuum gap acts like an invisible moat—blocking ~99% of conductive and convective heat loss.",
       "無論熱傳導或熱對流，都需要空氣分子互相碰撞或流動才能把熱搬走！中間抽成真空就像挖了一條沒有橋的護城河，一口氣擋下約 99% 的傳導與對流散熱。",
       "Karena konduksi dan konveksi memerlukan molekul untuk bertumbukan atau mengalir, celah vakum bekerja bagai parit tak kasatmata yang memblokir ~99% kehilangan panas.",
       "熱伝導も対流も空気分子がぶつかり運ぶ現象です。分子のない真空層は目に見えないお堀のように働き、伝導・対流による熱逃げを約 99% 遮断します。",
       "Conduction et convection ayant besoin de molécules, le vide agit comme un fossé invisible qui bloque environ 99 % des pertes thermiques."]),
    S(["Mirror-like inner copper/silver coating reflects infrared radiation back into drink", "內膽真空側鍍上鏡面銅／銀膜，把紅外線熱輻射直接反射回飲料中", "Lapisan tembaga/perak bak cermin memantulkan radiasi inframerah kembali ke minuman", "内壁の鏡面銅・銀コーティングが赤外線熱放射を飲み物側へ反射", "Le revêtement miroir cuivre/argent renvoie le rayonnement infrarouge"],
      ["Even across empty space, heat can still travel as invisible infrared light—just like sunlight reaching Earth. A shiny mirror-like copper or silver coating on the inner wall bounces ~95% of those heat rays straight back into the drink.",
       "不過有一種熱不用空氣也能穿越真空——就是紅外線熱輻射（就像太陽熱光穿越太空）！所以內膽表面再鍍一層鏡面銅或銀膜，把約 95% 的熱光直接彈回飲料裡。",
       "Panas masih bisa melintasi ruang hampa sebagai sinar inframerah. Lapisan tembaga atau perak mengilap di dinding dalam memantulkan ~95% sinar panas itu kembali ke minuman.",
       "真空中でも太陽の光と同じように赤外線放射熱だけは伝わります。そこで内壁に鏡のような銅・銀層を設け、約 95% の熱線を飲み物へ跳ね返します。",
       "Dans le vide, la chaleur voyage encore par rayonnement infrarouge : le revêtement miroir cuivre ou argent renvoie ~95 % de ces rayons vers la boisson."]),
    S(["Narrow neck opening minimizes surface area where heat can escape", "刻意縮窄的瓶口設計把內外膽相連與蒸氣散熱面積壓到最小", "Leher botol yang sempit meminimalkan luas permukaan tempat panas bisa kabur", "細いボトルネックが内壁と外壁の接合部・放熱面積を最小限に抑制", "Le col étroit réduit au minimum la surface par où la chaleur peut fuir"],
      ["The only spot where the inner and outer metal walls physically touch is at the top rim. Shaping the flask with a narrow neck dramatically shrinks that contact bridge and cuts steam heat loss at the mouth.",
       "整支保溫瓶裡，內膽和外殼唯一相連的地方就是瓶口！把瓶口設計得偏窄，就能把金屬導熱橋與熱蒸氣散逸的面積壓到最小。",
       "Satu-satunya titik pertemuan dinding dalam dan luar adalah di bibir atas. Leher yang sempit memperkecil jembatan logam itu sehingga panas yang bocor sangat sedikit.",
       "内壁と外壁がつながるのは口元だけです。ネックを細く設計することで金属を伝うわずかな熱逃げと蒸気の放出面積をぐっと抑えます。",
       "Le col est le seul point de contact entre les deux parois : sa forme étroite réduit drastiquement ce pont thermique et la fuite de vapeur."]),
    S(["Silicone O-ring & insulated screw stopper seal mouth airtight against steam & leaks", "矽膠 O 型環與隔熱旋蓋緊密氣密封口，鎖住熱蒸氣又滴水不漏", "O-ring silikon dan tutup ulir berinsulasi menyegel mulut kedap udara dan antibocor", "シリコン O リングと断熱スクリュー栓が口元を気密に封じ、蒸気と漏れを防止", "Le joint torique en silicone et le bouchon isolé rendent le col totalement étanche"],
      ["Twisting down the insulated screw stopper compresses a soft silicone O-ring against the narrow neck, creating an airtight barrier that traps rising steam and prevents leaks inside your bag.",
       "旋緊隔熱瓶塞時，柔軟的矽膠 O 型環被壓扁緊貼瓶口內壁，形成完全氣密的防線——既不讓熱蒸氣帶走熱量，放進包包也滴水不漏。",
       "Memutar tutup berinsulasi menekan O-ring silikon lembut ke leher botol, membentuk segel kedap udara yang menahan uap panas sekaligus mencegah bocor.",
       "断熱栓を締め込むとシリコン O リングが密着して完全密閉。蒸気の逃散とバッグ内での液漏れをしっかり防ぎます。",
       "En vissant le bouchon isolé, le joint en silicone se comprime contre le col pour bloquer la vapeur et garantir une étanchéité parfaite."]),
    S(["Three heat-blocking barriers keep coffee piping hot or iced water frosty for 12+ hours", "三層防熱盔甲聯手把關，讓咖啡滾燙、冰水冰涼持續超過 12 小時", "Tiga penghalang panas menjaga kopi tetap panas mengepul atau air es tetap dingin 12+ jam", "3つの断熱バリアが連携し、熱いコーヒーも冷たい氷水も12時間以上キープ", "Ces trois barrières gardent le café brûlant ou l’eau glacée plus de 12 heures"],
      ["Working together, the airless vacuum gap, reflective mirror coating, and airtight silicone stopper choke off all three modes of heat transfer—keeping coffee piping hot (~72 °C) or iced water frosty for 12+ hours.",
       "真空夾層（阻導熱與對流）、鏡面鍍層（反射輻射）、氣密矽膠塞（鎖住瓶口）三層盔甲聯手，讓滾燙咖啡 12 小時後仍暖呼呼、冰塊水一整天依舊冰涼透心！",
       "Bersama-sama, celah vakum, lapisan cermin, dan tutup silikon kedap udara menahan ketiga jalur panas sehingga kopi tetap panas atau air es tetap dingin lebih dari 12 jam.",
       "真空層・鏡面反射層・気密栓の3つのバリアが揃うことで、熱いコーヒーは12時間後も温かく、氷水も冷たさを長く保ち続けます。",
       "Vide, paroi miroir et bouchon étanche bloquent ensemble les trois modes de transfert : votre café reste brûlant ou votre eau glacée plus de 12 heures."])
  ],
  parts: {
    outer: P("#c9ced6", ["Outer wall", "外層瓶身", "Dinding luar", "外びん", "Paroi extérieure"], ["The stainless-steel outer shell that stays at room temperature.", "不鏽鋼外殼，摸起來維持常溫。", "Cangkang baja luar yang tetap suhu ruang.", "常温のままのステンレス外びん。", "La coque inox qui reste à température ambiante."], [["If the outside gets hot, the vacuum has failed.", "外殼變燙代表真空失效了。", "Jika luar panas, vakum rusak.", "外が熱くなったら真空が壊れています。", "Si l’extérieur chauffe, le vide est perdu."]]),
    liner: P("#dfe3ea", ["Inner liner", "內膽", "Wadah dalam", "内びん", "Paroi intérieure"], ["The inner stainless-steel vessel holding the drink.", "盛裝飲料的不鏽鋼內膽。", "Wadah baja dalam berisi minuman.", "飲み物を入れるステンレスの内びん。", "La cuve inox qui contient la boisson."], [["It hangs from the neck, touching the outer wall only there.", "內膽只在瓶口與外層相連。", "Hanya terhubung ke dinding luar di leher.", "口の部分だけで外びんとつながっています。", "Elle n’est reliée à l’extérieur qu’au goulot."]]),
    coating: P("#d8884a", ["Reflective coating", "反射鍍層", "Lapisan reflektif", "反射めっき", "Revêtement réfléchissant"], ["Copper or silver plating on the liner that reflects infrared radiation.", "內膽外的鍍銅或鍍銀層，反射紅外線輻射。", "Lapisan tembaga/perak yang memantulkan inframerah.", "赤外線を反射する銅や銀のめっき。", "Un placage cuivre ou argent qui réfléchit l’infrarouge."], [["It cuts radiant heat loss dramatically.", "大幅減少輻射散熱。", "Sangat mengurangi kehilangan panas radiasi.", "放射による熱損失を大きく減らします。", "Il réduit fortement les pertes par rayonnement."]]),
    vacuum: P("#9fd6ff", ["Vacuum gap", "真空層", "Celah vakum", "真空層", "Espace sous vide"], ["The airless space between the walls that stops conduction and convection.", "兩層壁間沒有空氣的空間，阻斷傳導與對流。", "Ruang hampa yang menghentikan konduksi dan konveksi.", "伝導と対流を止める空気のない空間。", "L’espace sans air qui bloque conduction et convection."], [["It is only a few millimetres wide.", "只有幾毫米寬。", "Lebarnya hanya beberapa milimeter.", "幅はわずか数ミリです。", "Il ne fait que quelques millimètres."]]),
    seal: P("#e8925a", ["Silicone seal", "矽膠密封圈", "Segel silikon", "シリコンパッキン", "Joint silicone"], ["A soft ring that makes the stopper airtight and leakproof.", "讓瓶塞氣密不漏的軟矽膠圈。", "Cincin lembut yang membuat tutup kedap.", "栓を気密・防漏にする柔らかいリング。", "Un anneau souple qui rend le bouchon étanche."], [["Remove and wash it to avoid odours.", "記得拆下清洗避免異味。", "Lepas dan cuci agar tidak bau.", "外して洗うとにおいを防げます。", "Lavez-le pour éviter les odeurs."]]),
    stopper: P("#3a4150", ["Push-button stopper", "按壓式瓶塞", "Tutup tombol", "プッシュ式栓", "Bouchon à bouton"], ["An insulated plug with a spring valve that opens a pour channel when pressed.", "隔熱塞子內有彈簧閥，按下即打開倒水通道。", "Sumbat berinsulasi dengan katup pegas yang membuka saluran.", "押すと注ぎ口が開くばね弁付きの断熱栓。", "Un bouchon isolé avec valve à ressort."], [["The plug is foam-filled to reduce heat loss.", "瓶塞內填發泡材減少散熱。", "Sumbat diisi busa agar panas tak hilang.", "栓の中に断熱材が入っています。", "Il est rempli de mousse isolante."]]),
    cap: P("#c0392b", ["Cup cap", "杯蓋", "Tutup cangkir", "コップ兼用キャップ", "Gobelet-couvercle"], ["The outer screw cap that doubles as a drinking cup.", "外層旋蓋，也可以當杯子用。", "Tutup ulir luar yang juga jadi cangkir.", "コップとしても使える外ふた。", "Le couvercle vissé qui sert de gobelet."], [["It protects the stopper button from being pressed in a bag.", "也保護按鈕不會在包包裡被誤按。", "Melindungi tombol agar tak tertekan di tas.", "カバンの中でボタンが押されるのを防ぎます。", "Il protège le bouton dans un sac."]]),
  } };

MECHS.electricKettle = { icon: "♨️", color: "#ff8a3d",
  name: L("Electric Kettle", "電熱水壺", "Ketel Listrik", "電気ケトル", "Bouilloire électrique"),
  summary: L(
    "An electric kettle heats water fast at the base, then uses a hidden handle chimney to shoot steam onto a snap-action metal disc that pops inside-out with a click to cut the power. A 360° cordless power base feeds household AC through concentric copper rings into a concealed ~1500 W bottom heating element, driving rising convection currents until the water hits a rolling 100 °C boil. Hot steam travels down the internal steam tube inside the handle and blasts a bimetallic disc past its flip temperature; the disc snaps inside-out with an audible click to trip the switch open automatically, while a separate dry-boil cut-out guards an empty kettle.",
    "電熱水壺就像「壺底快速把水燒滾後，沿著把手裡的小煙囪送一股熱蒸氣去燙一下底部的金屬小彈片，彈片『啪』一聲翻面就自動跳掉斷電」。360 度無線分離底座透過同心銅環將家用交流電送入壺底隱藏式 1500 W 電熱環，快速加熱壺底並帶動水中強烈的上升對流，幾分鐘內從 25 °C 燒到 100 °C 劇烈滾沸！熱蒸氣隨即鑽進把手內部隱藏的蒸氣導管直衝底座，吹向一片雙金屬圓盤彈片；達溫瞬間彈片「啪」一聲清脆反折翻面、頂開電源開關自動斷電，底下還另有一組防乾燒保護器守住空壺安全！",
    "Ketel listrik memanaskan air cepat di dasar, lalu mengirim uap lewat cerobong tersembunyi di gagang ke cakram logam bimetal yang berbalik dengan bunyi klik untuk memutus listrik. Dudukan nirkabel 360° mengalirkan listrik AC lewat cincin tembaga konsentris ke elemen pemanas ~1500 W tersembunyi hingga air mendidih 100 °C. Uap panas mengalir turun melalui pipa uap gagang menuju cakram bimetal yang langsung melengkung balik dengan klik otomatis memutus sakelar, sementara pengaman anti-kering melindungi ketel kosong.",
    "電気ケトルは「底のヒーターで素早く沸騰させ、取っ手の中の小さな煙突から蒸気を底のバイメタル円板へ当て、『パチン』と反転させて自動電源オフにする」仕組みです。360°コードレス電源ベースが同心銅リングから底部の約1500W内蔵ヒーターへ通電し、対流で一気に100℃へ沸騰させます。すると熱い蒸気が取っ手内の蒸気パイプを下ってバイメタル円板を熱し、設定温度で瞬時に反転してスイッチを遮断。空焚き防止安全装置も別に備えています。",
    "Une bouilloire électrique chauffe l’eau rapidement par le fond, puis guide la vapeur par une cheminée cachée dans la poignée vers un disque métallique qui claque pour couper le courant. Le socle sans fil 360° alimente par anneaux concentriques la résistance dissimulée (~1500 W) jusqu’à l’ébullition à 100 °C. La vapeur descend alors frapper un disque bilame qui s’inverse d’un clic audible pour ouvrir l’interrupteur, tandis qu’une sécurité anti-marche à sec protège la bouilloire vide."
  ),
  facts: [
    L("Leave the lid open while boiling and an electric kettle may keep boiling nonstop—closing the lid is what forces 100 °C steam down the hidden handle tube to trip the bimetallic disc!", "如果開著蓋子燒水，電熱水壺可能會一直滾不停！因為蓋上壺蓋才能逼著 100 °C 蒸氣往下鑽進把手蒸氣管去觸發雙金屬彈片斷電。", "Jika tutup dibiarkan terbuka, ketel bisa terus mendidih—menutup tutup itulah yang memaksa uap 100 °C turun ke pipa gagang untuk memicu cakram bimetal!", "フタを開けたまま沸かすと自動停止しないことがあります。フタを閉めて初めて 100 °C の蒸気が取っ手パイプを下り、バイメタルを反転させるからです。", "Si le couvercle reste ouvert, la bouilloire ne s’arrête pas : le couvercle fermé force la vapeur à descendre dans la poignée pour déclencher le bilame."),
    L("A kettle’s concentric 360° base connector has live, neutral, and ground rings arranged like a bullseye so you can set the cordless jug down facing any direction.", "360 度無線底座中心像標靶一樣排了火線、中性線與接地同心圓環，所以不管從哪個角度隨手放回壺身都能瞬間完美接電。", "Konektor dasar 360° memakai cincin konsentris seperti papan panah sehingga ketel nirkabel bisa diletakkan menghadap arah mana saja.", "360°ベースの同心円リングは的のように配置されているため、どの向きでケトルを置いても安全に通電します。", "Les anneaux concentriques du socle 360° permettent de reposer la bouilloire sans fil dans n’importe quelle orientation.")
  ],
  bi: {
    analogy: [
      "把電熱水壺想像成「壺底快速把水燒滾後，沿著把手裡的小煙囪送一股熱蒸氣去燙一下底部的金屬小彈片，彈片『啪』一聲翻面就自動跳掉斷電」：大功率速煮＋蒸氣小煙囪＋清脆反折彈片！",
      "Picture an electric kettle as a fast bottom heater with a hidden handle chimney that shoots steam onto a snap-action metal disc—popping it inside-out with a click to cut the power automatically!"
    ],
    glossary: [
      ["360° 無線分離底座", "360° cordless power base", "壺身可隨意旋轉放置、不拖著電線倒水的分離式供電底座", "the detachable base letting you lift the cordless jug and set it back at any angle"],
      ["同心圓銅環接點", "concentric copper rings", "底座中央像標靶般排列的圓形導電環，確保 360 度都能穩定通電", "bullseye-shaped circular electrical contacts allowing power connection at any rotation"],
      ["隱藏式發熱環", "concealed heating element", "緊貼壺底不鏽鋼板下方、約 1500 W 的大功率環狀加熱管，不沾水垢好清洗", "the high-wattage ~1500 W heating ring bonded beneath the flat stainless floor"],
      ["自然熱對流", "rising convection currents", "壺底熱水變輕上升、上方冷水下沉補位，讓整壺水均勻快速升溫的循環", "warm bottom water rising and cool top water sinking to heat the entire jug evenly"],
      ["劇烈滾沸", "rolling boil", "整壺水達到 100 °C、大量氣泡從底部劇烈翻湧並釋放濃密蒸氣的狀態", "vigorous 100 °C boiling with rising vapor bubbles and dense steam"],
      ["把手隱藏蒸氣管", "internal steam tube", "像小煙囪般藏在把手內側、專把壺頂 100 °C 蒸氣導向底部感溫處的細管", "the hidden chimney inside the handle channeling hot steam down to the base switch"],
      ["快動雙金屬圓盤", "snap-action bimetallic disc", "兩種熱膨脹率不同金屬壓合而成的微拱圓盤，達溫瞬間俐落翻面不拖泥帶水", "a curved two-metal disc that pops cleanly inside-out at its trigger temperature"],
      ["清脆跳脫開關", "audible snap-click switch", "被翻面的雙金屬彈片頂開、發出「啪」一聲並瞬間切斷電源的蹺板開關", "the rocker switch tripped open with a crisp click when the disc flips"],
      ["防乾燒保護器", "dry-boil cut-out", "緊貼發熱盤的第二片高溫雙金屬片，萬一空壺誤開能立刻斷電防燒毀", "a second high-temp thermal disc underneath that cuts power if switched on empty"],
      ["壺嘴濾網", "spout mesh filter", "攔截水垢細片、讓倒水俐落集中不噴濺的細網過濾片", "the fine screen inside the spout catching scale flakes for a clean pour"]
    ]
  },
  steps: [
    S(["360° cordless power base feeds AC through concentric copper rings into bottom element", "360° 無線底座透過同心銅環將交流電送入壺底隱藏式發熱環", "Dudukan nirkabel 360° menyalurkan listrik AC lewat cincin tembaga ke elemen bawah", "360°コードレスベースが同心銅リング経由で底部の内蔵ヒーターへ通電", "Le socle sans fil 360° alimente par anneaux concentriques la résistance inférieure"],
      ["Press the rocker switch down and household AC travels from the 360° cordless power base up through concentric copper rings directly into the concealed stainless heating element under the kettle floor.",
       "按下電源開關，家用交流電從 360 度無線底座中央的同心圓銅環接點，直接送進貼在壺底不鏽鋼板下方的隱藏式大功率發熱環，指示燈瞬間亮起！",
       "Tekan sakelar dan listrik AC mengalir dari dudukan nirkabel 360° melalui cincin tembaga konsentris langsung ke elemen pemanas tersembunyi di dasar ketel.",
       "スイッチを押し下げると、360°コードレスベースの同心銅リングから底面の内蔵ステンレスヒーターへ家庭用交流電力が流れ込みます。",
       "Abaissez l’interrupteur : le courant passe du socle sans fil 360° par les anneaux concentriques jusqu’à la résistance dissimulée sous le fond."]),
    S(["High-wattage (~1500 W) ring heats stainless base fast, creating rising convection currents", "約 1500 W 大功率加熱環急速加熱壺底，帶動水中強烈的上升熱對流", "Cincin pemanas ~1500 W memanaskan dasar cepat, memicu arus konveksi naik", "約1500Wの強力ヒーターが底を急速加熱し、水中に強い上昇対流を発生", "La résistance ~1500 W chauffe vite le fond et crée de forts courants de convection"],
      ["Pumping ~1500 W into the thin stainless base heats the bottom layer of water rapidly. Warm water expands and rises up the center while cooler water sinks along the walls, stirring lively convection currents.",
       "約 1500 W 強大火力迅速把薄不鏽鋼壺底加熱，底層熱水受熱變輕從中央往上衝、上方冷水沿壺壁下沉補位，形成劇烈的熱對流循環！",
       "Daya ~1500 W memanaskan dasar baja dengan cepat; air hangat naik di tengah sementara air lebih dingin turun di tepi membentuk arus konveksi kuat.",
       "約 1500 W の高出力が底面を一気に熱し、温まった水が中央を上昇、冷たい水が壁沿いに沈む活発な対流が起きて全体を素早く温めます。",
       "Les ~1500 W chauffent rapidement le fond : l’eau chaude monte au centre tandis que l’eau plus fraîche redescend sur les bords par convection."]),
    S(["Water heats steadily from 25 °C until rapid rolling boil at 100 °C", "水溫從 25 °C 一路直線飆升，直到 100 °C 氣泡翻湧的劇烈滾沸", "Air memanas stabil dari 25 °C hingga mendidih bergolak kencang di 100 °C", "水温は 25 °C からぐんぐん上昇し、100 °C の激しい沸騰へ到達", "L’eau monte régulièrement de 25 °C jusqu’à une vive ébullition à 100 °C"],
      ["Within two minutes, water climbs smoothly from 25 °C to 100 °C. Vapor bubbles nucleate across the hot floor and burst at the surface in a rapid rolling boil, filling the closed headspace with thick steam.",
       "短短一兩分鐘內，水溫從 25 °C 衝上 100 °C！壺底冒出成千上萬顆氣泡劇烈翻滾，滾燙水蒸氣迅速灌滿密閉的壺蓋下方空間。",
       "Dalam hitungan menit, suhu air naik dari 25 °C ke 100 °C hingga gelembung uap bergolak kencang memenuhi ruang di bawah tutup yang tertutup rapat.",
       "数分で水温は 25 °C から 100 °C へ到達。底から次々と気泡が湧き上がる激しい沸騰になり、閉じたフタの下に熱い蒸気が充満します。",
       "En quelques minutes, l’eau passe de 25 °C à 100 °C : une vive ébullition remplit l’espace sous le couvercle fermé d’une vapeur dense."]),
    S(["Hot steam rises into internal steam tube inside handle and rushes down to base", "100 °C 熱蒸氣鑽進把手內部的隱藏蒸氣小煙囪，一路向下衝往底座", "Uap panas masuk ke pipa uap tersembunyi di dalam gagang dan mengalir turun ke dasar", "熱い蒸気が取っ手内の蒸気パイプに入り、一気に底部スイッチへ向かって下降", "La vapeur s’engouffre dans le conduit interne de la poignée vers la base"],
      ["With the lid closed, pressurized 100 °C steam has one escape path: it enters a port near the top of the handle and rushes down the hidden internal steam tube—like an upside-down chimney—straight to the base.",
       "因為壺蓋緊閉，100 °C 熱蒸氣只能鑽進把手頂端的小孔，沿著把手內部隱藏的蒸氣導管（像倒過來的煙囪！）一路高速衝向壺底開關區。",
       "Karena tutup tertutup, uap panas 100 °C masuk lewat lubang atas gagang dan meluncur turun melalui pipa uap internal langsung menuju bagian dasar.",
       "フタが閉まっているため、100 °C の蒸気は取っ手上部の穴から内部の蒸気パイプ（隠れた煙突）へ入り込み、底部の機構めがけて駆け下ります。",
       "Couvercle fermé, la vapeur à 100 °C s’engouffre par le haut de la poignée et descend par le conduit interne droit vers la base."]),
    S(["Steam blasts snap-action bimetallic disc, heating it past its flip temperature", "熱蒸氣直噴快動雙金屬圓盤，將其加熱突破臨界翻轉溫度", "Uap menyembur cakram bimetal hingga melampaui suhu loncatannya", "蒸気がバイメタル円板を直撃し、反転温度を超えて一気に加熱", "La vapeur frappe le disque bilame et le porte au-delà de sa température de bascule"],
      ["At the bottom of the tube, the hot steam blasts a curved snap-action bimetallic disc made of two bonded metals that expand at different rates. Within seconds it heats past its engineered flip temperature.",
       "蒸氣管出口正對著一片微拱的快動雙金屬圓盤——由兩層熱膨脹速度不同的金屬緊密壓合而成！滾燙蒸氣一吹，幾秒內就把它燙過設計好的翻轉臨界溫度。",
       "Di ujung bawah pipa, uap panas menyembur cakram bimetal melengkung dari dua logam berbeda muai hingga dalam hitungan detik melewati suhu baliknya.",
       "パイプの出口で蒸気がバイメタル円板を直撃。膨張率の異なる2枚の金属が張り合わされた円板は、数秒で設定の反転温度を超えます。",
       "Au bas du conduit, la vapeur chauffe un disque bilame bombé : deux métaux aux dilatations différentes qui dépassent vite leur seuil de bascule."]),
    S(["Bimetallic disc snaps inside-out with audible click, tripping switch open automatically", "雙金屬彈片「啪」一聲翻面頂開開關自動斷電，另有防乾燒獨立守護", "Cakram bimetal berbalik dengan bunyi klik, memutus sakelar otomatis; anti-kering menjaga", "バイメタル円板が「パチン」と反転して自動電源オフ、空焚き防止も独立作動", "Le disque s’inverse d’un clic audible et coupe le courant ; la sécurité anti-sec veille"],
      ["The bimetallic disc snaps inside-out in a millisecond with an audible click, shoving a push-rod that flips the power switch off automatically. A separate dry-boil cut-out underneath also protects an empty kettle.",
       "達溫瞬間，雙金屬圓盤毫秒內「啪」一聲清脆翻面，推動小頂桿把電源開關自動彈回斷電！壺底還獨立備有一組防乾燒保護器，就算忘了加水誤按開關也能立刻斷電保平安。",
       "Cakram bimetal langsung membalik dengan bunyi klik tegas, mendorong tuas untuk mematikan sakelar otomatis; pengaman anti-kering terpisah juga menjaga ketel kosong.",
       "瞬間的にバイメタル円板が「パチン」と音を立てて反転し、押し棒がスイッチを自動でオフに。空焚き防止装置も別系統で空のケトルを守ります。",
       "Le disque claque vers l’envers en une milliseconde avec un clic audible et coupe l’interrupteur, tandis qu’une sécurité anti-sec protège la bouilloire vide."])
  ],
  parts: {
    body: P("#cfe8ff", ["Kettle body", "壺身", "Badan ketel", "本体", "Corps"], ["The jug that holds water, with a handle and water-level window.", "裝水的壺身，有把手與水位窗。", "Wadah air dengan pegangan dan jendela level.", "取っ手と水量窓のある容器。", "Le pichet avec poignée et indicateur de niveau."], [["Double-wall bodies stay cool to the touch.", "雙層壺身外面不燙手。", "Badan dua lapis tetap dingin disentuh.", "二重構造なら外側が熱くなりません。", "Les doubles parois restent froides au toucher."]]),
    element: P("#ff7a3d", ["Concealed heating element", "隱藏式加熱盤", "Elemen pemanas tersembunyi", "隠しヒーター", "Résistance cachée"], ["A sheathed resistance coil under the stainless floor that turns electricity into heat.", "不鏽鋼壺底下的電阻加熱管，把電能轉成熱。", "Kumparan resistansi di bawah lantai baja yang mengubah listrik jadi panas.", "ステンレス底の下の抵抗線で電気を熱に変えます。", "Une résistance blindée sous le fond inox."], [["Typical kettles draw 1500–2000 W.", "一般功率約 1500–2000 W。", "Biasanya 1500–2000 W.", "消費電力は 1500〜2000 W 程度です。", "Puissance habituelle 1500–2000 W."]]),
    base: P("#2b2f38", ["360° power base", "360° 電源底座", "Dasar daya 360°", "360° 電源プレート", "Socle 360°"], ["A round base with concentric contacts so the kettle connects at any angle.", "同心圓接點的圓形底座，壺可從任何角度放上。", "Dasar bundar dengan kontak konsentris untuk sudut apa pun.", "同心円の接点で、どの向きでも置けます。", "Un socle à contacts concentriques, utilisable dans tous les sens."], [["The kettle is cordless once lifted.", "拿起壺身就是無線的。", "Ketel tanpa kabel saat diangkat.", "持ち上げればコードレスです。", "Une fois soulevée, elle est sans fil."]]),
    steam: P("#e8f4ff", ["Steam tube", "蒸氣導管", "Pipa uap", "蒸気管", "Tube à vapeur"], ["A channel that guides steam from the top of the water to the thermostat.", "把水面蒸氣導到溫控器的通道。", "Saluran yang mengarahkan uap ke termostat.", "蒸気をサーモスタットへ導く通路。", "Un canal qui guide la vapeur vers le thermostat."], [["Opening the lid stops the steam, so it may not shut off.", "壺蓋打開時蒸氣外洩，可能不會自動跳。", "Tutup terbuka bisa membuatnya tidak mati.", "ふたが開いていると切れないことがあります。", "Couvercle ouvert, elle peut ne pas s’arrêter."]]),
    bimetal: P("#d6a94e", ["Bimetallic thermostat", "雙金屬溫控片", "Termostat bimetal", "バイメタルサーモ", "Thermostat bilame"], ["Two bonded metals that expand differently, so the disc snaps over when hot.", "兩種膨脹率不同的金屬貼合，受熱時突然翻轉。", "Dua logam berbeda muai yang melenting saat panas.", "膨張率の違う 2 枚の金属が熱でパチンと反ります。", "Deux métaux soudés qui basculent à chaud."], [["It resets by itself as it cools.", "冷卻後會自動復位。", "Kembali sendiri saat dingin.", "冷えると自動で元に戻ります。", "Il se réarme en refroidissant."]]),
    lid: P("#dfe3ea", ["Hinged lid", "掀蓋", "Tutup engsel", "ふた", "Couvercle"], ["A flip-up lid that keeps steam inside so it reaches the steam tube.", "掀式壺蓋，把蒸氣留在壺內導向蒸氣管。", "Tutup yang menjaga uap tetap di dalam.", "蒸気を中に保って蒸気管へ送るふた。", "Un couvercle qui garde la vapeur à l’intérieur."], [["Keep it closed while boiling for auto shut-off.", "煮水時要蓋好才會自動斷電。", "Tutup saat merebus agar mati otomatis.", "自動オフのため閉めて沸かしましょう。", "Fermez-le pour l’arrêt automatique."]]),
    switch: P("#3ac46a", ["Power switch & light", "開關與指示燈", "Sakelar & lampu", "スイッチとランプ", "Interrupteur et voyant"], ["A rocker switch with a lamp that is flipped off by the thermostat.", "附指示燈的翹板開關，由溫控片頂開。", "Sakelar dengan lampu yang dimatikan termostat.", "サーモスタットで切れるランプ付きスイッチ。", "Un interrupteur à voyant coupé par le thermostat."], [["The light turning off tells you the water has boiled.", "燈熄就代表水開了。", "Lampu mati berarti air mendidih.", "ランプが消えたら沸騰の合図。", "Le voyant s’éteint quand l’eau bout."]]),
  } };

MECHS.gasStove = { icon: "🔥", color: "#4f8cff",
  name: L("Home Gas Stove", "傳統瓦斯爐", "Kompor Gas Rumah", "家庭用ガスコンロ", "Cuisinière à gaz"),
  summary: L(
    "A home gas stove jets gas through a pinhole to pull in air for a clean blue flame, watched by a flame-powered sensor pin that shuts the gas off if the flame ever goes out. Pushing and turning the knob opens a brass needle valve to meter gas from low simmer to high flame, shooting pressurized gas through a tiny brass orifice jet into a Venturi mixing tube that sucks in primary air through shutter slots. Premixed gas and air exit the burner ring where a spark ignites crisp ~1900 °C blue flames, while a thermocouple pin heated in the flame generates millivolts to hold a safety electromagnet open—cutting gas automatically if wind or boil-over extinguishes the flame.",
    "傳統瓦斯爐就像「瓦斯先從極細小孔噴出順便吸進空氣混勻再點出藍火，爐邊還站著一根靠火焰發電的小感溫針，火一熄就立刻關瓦斯防漏氣」。下壓轉開旋鈕打開黃銅針閥調節小火到大火，瓦斯從極細黃銅噴嘴高速射進混氣管，利用文氏管低壓效應從空氣調節片縫隙吸入一次空氣！均勻預混的瓦斯與空氣從爐頭火孔噴出，由脈衝或壓電火花點燃約 1900 °C 的純淨藍焰，周圍二次空氣再補齊完全燃燒；旁邊的熱電偶感溫針靠火焰微弱發電吸住安全電磁閥，萬一風吹或湯汁溢出熄火，冷卻幾秒就自動切斷瓦斯！",
    "Kompor gas rumah menyemprotkan gas lewat lubang jarum untuk menyedot udara membentuk api biru bersih, dijaga pin sensor bertenaga api yang langsung memutus gas bila api padam. Menekan dan memutar kenop membuka katup jarum kuningan dari api kecil hingga besar; gas meluncur lewat nosel kecil ke pipa Venturi yang mengisap udara primer. Campuran gas-udara keluar dari lubang tungku lalu dinyalakan percikan menjadi api biru ~1900 °C, sementara termokopel yang dipanaskan api menahan elektromagnet pengaman tetap terbuka—otomatis memutus gas bila api padam tertiup angin atau kuah meluap.",
    "家庭用ガスコンロは「極小ノズルからガスを噴射して空気を吸い込み青い炎を灯し、炎の熱で発電する安全センサーが立消え時に自動でガスを止める」構造です。つまみを押して回すと真鍮ニードル弁がとろ火から強火まで流量を調節し、細いオリフィスからベンチュリー管へ噴射して一次空気を吸引。予混合ガスがバーナーリングから出て火花で1900℃の青い炎となり、炎に炙られた熱電対の微弱電流が安全電磁弁を開いたまま保持するため、吹きこぼれや風で火が消えると冷えて自動でガスを遮断します。",
    "Une cuisinière à gaz projette le gaz par un minuscule orifice pour aspirer l’air d’une flamme bleue propre, surveillée par une sonde alimentée par la flamme qui coupe le gaz en cas d’extinction. Pousser et tourner le bouton ouvre le pointeau en laiton du mijotage au feu vif ; le jet traverse le tube Venturi qui aspire l’air primaire. Le mélange prémélangé s’enflamme en couronne bleue (~1900 °C), tandis que le thermocouple chauffé maintient l’électrovanne de sécurité ouverte et coupe automatiquement le gaz si la flamme s’éteint."
  ),
  facts: [
    L("That tiny brass thermocouple pin generates only ~20–30 millivolts from the flame’s heat—no batteries or wall outlet needed to power the flame-failure safety electromagnet!", "爐邊那根小小的熱電偶感溫針只要被火焰烤熱，不用裝電池也不插電就能靠溫差自發約 20–30 毫伏微弱電流，穩穩吸住安全電磁閥！", "Pin termokopel kuningan kecil itu hanya menghasilkan ~20–30 milivolt dari panas api—tanpa baterai atau listrik PLN untuk menggerakkan elektromagnet pengaman!", "バーナー脇の小さな熱電対は炎の熱だけで約 20〜30 mV を発電するため、電池やコンセントなしでも安全電磁弁を動かせます。", "Le thermocouple ne produit que ~20 à 30 millivolts grâce à la flamme—aucune pile ni prise secteur n’est nécessaire pour l’électrovanne de sécurité."),
    L("Notice why you have to hold a gas stove knob pressed in for 2–3 seconds after lighting? You are giving the thermocouple pin time to heat up and energize the safety magnet so it holds the gas valve open on its own.", "發現點火後要多按著瓦斯爐旋鈕兩三秒才放手嗎？那就是在等熱電偶被藍火烤熱、發出足夠電流吸住安全電磁閥，放手才不會熄火！", "Kenapa kenop kompor perlu ditahan 2–3 detik setelah menyala? Itu memberi waktu bagi termokopel agar panas dan mengaktifkan magnet pengaman penahan katup gas.", "点火後につまみを 2〜3 秒押し続けるのは、熱電対が炎で温まって安全電磁弁を自分で保持できる電圧になるのを待つためです。", "Maintenir le bouton enfoncé 2 à 3 secondes à l’allumage laisse au thermocouple le temps de chauffer et d’enclencher l’aimant de sécurité.")
  ],
  bi: {
    analogy: [
      "把傳統瓦斯爐想像成「瓦斯先從極細小孔噴出順便吸進空氣混勻再點出藍火，爐邊還站著一根靠火焰發電的小感溫針，火一熄就立刻關瓦斯防漏氣」：針閥調火、文氏管混氣、純淨藍焰、熄火自動斷氣！",
      "Picture a home gas stove as gas jetting through a pinhole to pull in air for a clean blue flame, watched by a flame-powered sensor pin that shuts the gas off automatically if the flame ever goes out!"
    ],
    glossary: [
      ["黃銅針閥", "brass needle valve", "由旋鈕帶動前後移動的錐形金屬閥針，可從微火慢燉一路微調到猛火爆炒", "the tapered brass valve moved by the knob to meter gas from low simmer to high flame"],
      ["極細黃銅噴嘴", "brass orifice jet", "把瓦斯壓縮成高速細小噴流的微米級小孔（針孔噴嘴），也是文氏管吸氣的動力源", "the pinhole brass nozzle accelerating pressurized gas into a fast jet"],
      ["文氏管混氣區", "Venturi mixing tube", "高速瓦斯射入產生低壓吸力、把外部空氣自動拉進管內預混的流體通道", "the narrowed mixing passage where the fast gas jet creates suction for primary air"],
      ["一次空氣調節片", "primary air shutter", "位於爐底混氣管側邊的可調開孔，用來校準進氣量以消除黃火黑煙", "the adjustable intake slots letting primary air enter the mixing tube"],
      ["預混藍焰", "blue premixed flames", "瓦斯與一次空氣在火孔前先混勻、燃燒溫度高達 ~1900 °C 且不薰黑鍋底的純淨火焰", "clean ~1900 °C flames burning gas already mixed with primary air before the ports"],
      ["二次空氣", "secondary air", "火焰噴出火環後從外圍包覆補充氧氣、完成最終徹底燃燒的周圍空氣", "outer surrounding air supplying final oxygen around the flame ring for complete combustion"],
      ["脈衝／壓電點火器", "pulse / piezo igniter", "下壓旋鈕時在爐頭電極連續跳出高壓藍白火花點燃瓦斯的點火裝置", "the high-voltage spark electrode lighting the gas-air mix at the burner crown"],
      ["熱電偶熄火感測針", "thermocouple flame-failure sensor", "立在火環旁、受熱靠塞貝克效應自發毫伏電壓來偵測火焰是否還在的金屬探針", "the flame-heated bimetallic probe generating millivolts to confirm the flame is lit"],
      ["安全電磁閥", "safety electromagnet valve", "只靠熱電偶微弱電流保持吸合、一旦熄火冷卻就立刻被彈簧彈回斷氣的安全閥", "the spring-loaded gas valve held open only while the thermocouple supplies current"],
      ["溢湯熄火保護", "boil-over shutoff protection", "湯汁撲出或強風吹熄火焰時，幾秒內自動關閉瓦斯源防止外洩中毒或氣爆的機制", "automatic gas cutoff seconds after wind or spilled soup extinguishes the flame"]
    ]
  },
  steps: [
    S(["Pushing & turning knob opens brass needle valve to meter gas from simmer to high", "下壓並轉開旋鈕，打開黃銅針閥從小火慢燉到大火精準計量瓦斯", "Menekan dan memutar kenop membuka katup jarum kuningan dari api kecil ke besar", "つまみを押して回すと真鍮ニードル弁が開き、とろ火から強火まで流量調節", "Pousser et tourner le bouton ouvre le pointeau en laiton du mijotage au feu vif"],
      ["Push the control knob inward to unlock its child-safe catch and rotate it counterclockwise. Turning the stem retracts a tapered brass needle valve, metering gas smoothly from a gentle simmer to full high flame.",
       "下壓旋鈕解開安全鎖並逆時針轉開，旋鈕軸帶動內部的錐形黃銅針閥後退，依角度精準計量瓦斯流量——從微火慢燉到猛火爆炒隨心微調。",
       "Tekan kenop untuk membuka pengunci lalu putar berlawanan arah jarum jam; batang katup jarum kuningan mundur mengatur aliran gas dari api kecil hingga besar.",
       "つまみを押し込んでロックを解除し反時計回りに回すと、テーパー状の真鍮ニードル弁が開き、とろ火から強火までガス流量を滑らかに調節します。",
       "Enfoncez puis tournez le bouton : le pointeau conique en laiton se rétracte pour doser le gaz avec précision, du doux mijotage au feu vif."]),
    S(["Pressurized gas shoots through tiny brass orifice jet into mixing tube", "加壓瓦斯通過極細黃銅針孔噴嘴，化為高速細流射進混氣管", "Gas bertekanan meluncur lewat lubang nosel kuningan kecil ke pipa pencampur", "加圧ガスが極小の真鍮オリフィスから高速噴流となって混合管へ射出", "Le gaz sous pression jaillit par un minuscule orifice en laiton dans le tube"],
      ["Metered fuel travels through the manifold to a tiny pinhole-sized brass orifice jet. Squeezing gas through that precision pinhole accelerates it into a fast, focused stream shooting straight into the mixing tube.",
       "計量後的瓦斯來到極細如針孔的黃銅噴嘴，被迫擠過微小孔徑後瞬間加速成筆直的高速瓦斯噴流，精準射進正前方的混氣管中心！",
       "Gas mengalir menuju nosel kuningan berlubang seukuran jarum, mempercepatnya menjadi semburan kencang yang melesat lurus ke dalam pipa pencampur.",
       "計量されたガスは針穴ほど細い真鍮オリフィスを通り抜け、鋭い高速噴流となって混合管の中央へ一直線に噴射されます。",
       "Le gaz dosé traverse un minuscule orifice en laiton qui l’accélère en un jet rapide et précis droit dans le tube mélangeur."]),
    S(["Fast gas jet creates low-pressure Venturi zone sucking in primary air via shutters", "高速噴流在文氏管製造低壓吸力，從空氣調節片縫隙吸入一次空氣", "Semburan gas cepat menciptakan zona Venturi bertekanan rendah yang mengisap udara primer", "高速噴流がベンチュリー管に負圧を生み、空気窓から一次空気を吸引", "Le jet rapide crée une dépression Venturi qui aspire l’air primaire"],
      ["Inside the narrowed Venturi throat, the speeding gas jet creates a low-pressure suction zone—automatically pulling fresh primary air in through the adjustable side shutter slots without needing any fan.",
       "高速瓦斯射進縮窄的文氏管喉部時，會自然產生一股低壓吸力（白努利效應），不用裝風扇就能自動從兩側空氣調節片縫隙把新鮮一次空氣大口吸進管內！",
       "Di leher Venturi yang menyempit, semburan gas cepat menciptakan zona hisap bertekanan rendah yang menarik udara primer lewat celah pengatur udara tanpa kipas.",
       "細くなったベンチュリー管で高速ガス流が負圧を生み出し、ファンなしで側面の空気調節窓から新鮮な一次空気を自動で吸い込みます。",
       "Dans le col du Venturi, le jet crée une dépression qui aspire automatiquement l’air primaire frais par les volets latéraux, sans ventilateur."]),
    S(["Gas and air mix evenly inside burner head before exiting ring flame ports", "瓦斯與一次空氣在爐頭腔室內均勻預混，再由環狀火孔整齊噴出", "Gas dan udara bercampur merata di kepala tungku sebelum keluar dari lubang api", "ガスと空気がバーナーヘッド内で均一に混ざり、環状の炎口から噴出", "Gaz et air se mélangent uniformément dans le brûleur avant les orifices"],
      ["Expanding inside the cast-metal burner head, fuel and primary air swirl into a uniform premixed blend and distribute evenly out of every tiny port around both the inner and outer flame rings.",
       "進入寬敞的鑄造爐頭腔室後，瓦斯與一次空氣徹底翻滾混合成均勻的預混氣體，再從內環與外環一圈整齊的火孔平均流出，準備點火。",
       "Mengembang di dalam kepala tungku, gas dan udara primer bercampur seragam lalu keluar merata melalui setiap lubang kecil di cincin api dalam dan luar.",
       "バーナーヘッド内部でガスと一次空気がムラなく予混合され、内輪と外輪に並ぶすべての炎口から均等に吹き出します。",
       "Dans la tête du brûleur, gaz et air primaire forment un mélange homogène réparti également vers chaque orifice des couronnes intérieure et extérieure."]),
    S(["Spark igniter lights crisp blue premixed flames (~1900 °C) with outer secondary air", "點火火花點燃約 1900 °C 純淨預混藍焰，外圍二次空氣補齊完全燃燒", "Pemantik menyalakan api biru (~1900 °C) dengan udara sekunder melengkapi pembakaran", "火花が約1900℃の青い予混合炎に点火し、周囲の二次空気が完全燃焼を完了", "L’étincelle allume des flammes bleues (~1900 °C) complétées par l’air secondaire"],
      ["The ceramic spark electrode fires rapid high-voltage pulses, igniting the premixed gas into crisp ~1900 °C blue flames while surrounding secondary air completes clean, soot-free combustion beneath your pot.",
       "陶瓷電極連續跳出高壓火花，瞬間把預混氣體點燃成約 1900 °C 的俐落純藍火焰！周圍的新鮮二次空氣再從外圈包覆補齊氧氣，讓燃燒乾淨高效、絕不薰黑鍋底。",
       "Elektroda keramik memercikkan bunga api tegangan tinggi yang menyalakan campuran menjadi api biru bersih ~1900 °C, disempurnakan oleh udara sekunder di sekitarnya.",
       "セラミック電極からの高圧火花が予混合ガスに点火し、約 1900 °C の澄んだ青い炎が灯ります。周囲の二次空気がススのない完全燃焼を仕上げます。",
       "L’électrode en céramique produit des étincelles qui enflamment le mélange en flammes bleues (~1900 °C), achevées sans suie par l’air secondaire."]),
    S(["Thermocouple heats to hold safety magnet open; flame-out cools it and cuts gas automatically", "熱電偶受熱發電吸住安全電磁閥；若溢湯或風吹熄火，冷卻即自動切斷瓦斯", "Termokopel panas menahan magnet pengaman; bila api padam, ia dingin dan memutus gas otomatis", "熱電対の起電力で安全電磁弁を保持、吹きこぼれ等で立消えすると自動でガス遮断", "Le thermocouple maintient l’aimant ouvert ; si la flamme s’éteint, le gaz est coupé"],
      ["Bathed in the blue flame, the thermocouple pin generates ~28 mV to hold a tiny spring-loaded safety electromagnet open. If soup boils over or wind extinguishes the flame, the pin cools in seconds and the valve snaps shut to stop gas leaks.",
       "立在藍火裡的熱電偶感溫針靠火焰發電約 28 mV，穩穩吸住彈簧安全電磁閥！萬一湯汁撲出來或一陣強風把火吹熄，探針幾秒內冷卻失電，電磁閥「喀」一聲彈回關閉，立刻切斷瓦斯防外洩！",
       "Dipanaskan api biru, termokopel menghasilkan ~28 mV untuk menahan elektromagnet pengaman tetap terbuka. Jika kuah meluap memadamkan api, pin mendingin dan katup langsung menutup gas.",
       "青い炎に炙られた熱電対が約 28 mV を発電して安全電磁弁を保持。吹きこぼれや風で火が消えると数秒で冷えて電磁弁が閉じ、ガス漏れを防ぎます。",
       "Chauffé par la flamme, le thermocouple produit ~28 mV pour maintenir l’électrovanne ouverte ; si un débordement ou un courant d’air éteint la flamme, il refroidit et coupe aussitôt le gaz."])
  ],
  parts: {
    top: P("#1d222c", ["Glass cooktop", "玻璃爐台面板", "Permukaan kaca", "ガラストップ", "Plateau verre"], ["The tempered-glass top panel that holds the burners and knobs.", "強化玻璃面板，承載爐頭與旋鈕。", "Panel kaca tempered tempat burner dan kenop.", "バーナーとつまみを載せる強化ガラス天板。", "Le plateau en verre trempé."], [["It is built into the kitchen counter.", "嵌入在廚房檯面中。", "Ditanam di meja dapur.", "キッチンカウンターに組み込みます。", "Il est encastré dans le plan de travail."]]),
    manifold: P("#c9a24e", ["Gas manifold", "瓦斯分配管", "Manifold gas", "ガスマニホールド", "Rampe gaz"], ["The pipe that distributes gas from the supply to each burner valve.", "把瓦斯從進氣口分配到各爐口氣閥的管路。", "Pipa yang membagi gas ke setiap katup burner.", "供給口から各バーナーの弁へガスを分ける管。", "Le tube qui répartit le gaz vers chaque robinet."], [["Check its hose connection with soapy water for leaks.", "可用肥皂水檢查接頭是否漏氣。", "Periksa kebocoran dengan air sabun.", "接続部は石けん水で漏れを確認できます。", "Testez les fuites à l’eau savonneuse."]]),
    knob: P("#d8dde6", ["Control knob & valve", "旋鈕與氣閥", "Kenop & katup", "つまみと弁", "Bouton et robinet"], ["Push-and-turn knob that opens a tapered valve to set the flame size.", "按壓旋轉式旋鈕，打開錐形閥調整火力。", "Kenop tekan-putar yang membuka katup untuk mengatur api.", "押して回すと弁が開き、火力を調整します。", "Bouton pousser-tourner qui règle la flamme."], [["Pushing first prevents children turning it accidentally.", "需先按壓可防兒童誤轉。", "Harus ditekan dulu agar anak tak sengaja memutar.", "押してから回すので子どものいたずらを防ぎます。", "Il faut pousser d’abord : sécurité enfant."]]),
    safety: P("#e0b15c", ["Thermocouple safety valve", "熱電偶安全閥", "Katup pengaman termokopel", "熱電対安全弁", "Sécurité thermocouple"], ["A thermocouple in the flame powers a magnetic valve that closes if the flame goes out.", "火焰中的熱電偶為電磁閥供電，熄火即關閉。", "Termokopel di api menyalakan katup magnet yang menutup saat api padam.", "炎の熱電対が電磁弁を保持し、消えると閉じます。", "Un thermocouple alimente une vanne magnétique qui se ferme si la flamme s’éteint."], [["That's why you hold the knob a few seconds after lighting.", "這就是點火後要壓住旋鈕幾秒的原因。", "Itu sebabnya kenop ditahan beberapa detik.", "点火後に数秒押さえるのはこのためです。", "D’où les quelques secondes de maintien."]]),
    igniter: P("#f2efe8", ["Spark igniter", "點火針", "Pemantik", "点火プラグ", "Allumeur"], ["A ceramic electrode that sparks to the burner using a piezo or electronic module.", "陶瓷電極，由壓電或電子模組打出火花。", "Elektroda keramik yang memercik dengan modul piezo.", "圧電や電子回路で火花を飛ばす電極。", "Une électrode céramique qui produit l’étincelle."], [["Electronic igniters run on batteries.", "電子點火常用乾電池。", "Pemantik elektronik memakai baterai.", "電子点火は乾電池を使います。", "Les allumeurs électroniques utilisent des piles."]]),
    venturi: P("#9aa3b0", ["Nozzle & venturi tube", "噴嘴與文氏管", "Nosel & venturi", "ノズルとベンチュリ管", "Injecteur et venturi"], ["The jet and throat that draw in air to premix with the gas.", "噴嘴與喉管，吸入空氣與瓦斯預混。", "Nosel dan leher yang menarik udara untuk dicampur.", "空気を吸い込みガスと予混合する部分。", "L’injecteur et le col qui aspirent l’air."], [["Natural gas and LPG need different nozzle sizes.", "天然氣與桶裝瓦斯噴嘴孔徑不同。", "Gas alam dan LPG butuh nosel berbeda.", "都市ガスとプロパンでノズル径が違います。", "Gaz naturel et GPL ont des injecteurs différents."]]),
    burner: P("#3a3f48", ["Dual-ring burner", "雙環爐頭", "Burner cincin ganda", "二重バーナー", "Brûleur double couronne"], ["A cast burner with inner and outer flame rings for even heat.", "鑄造爐頭，有內外兩圈火焰讓受熱均勻。", "Burner cor dengan cincin api dalam dan luar.", "内外二重の炎で均一に加熱するバーナー。", "Un brûleur à deux couronnes pour une chauffe homogène."], [["Blocked ports cause uneven flames.", "火孔堵塞會讓火焰不均。", "Lubang tersumbat membuat api tidak rata.", "炎口が詰まると炎が不均一に。", "Des orifices bouchés donnent une flamme irrégulière."]]),
    grate: P("#2b2f38", ["Pot grate", "爐架", "Penyangga panci", "五徳", "Grille"], ["Cast-iron supports that hold the pot above the flame.", "鑄鐵支架，把鍋子撐在火焰上方。", "Penyangga besi cor yang menahan panci.", "鍋を炎の上に支える鋳鉄の台。", "Les supports en fonte qui portent la casserole."], [["The gap lets exhaust gases escape.", "留空讓燃燒廢氣排出。", "Celahnya membuang gas buang.", "隙間から燃焼ガスが抜けます。", "L’espace évacue les gaz brûlés."]]),
    pot: P("#b8bfc9", ["Cooking pot", "鍋子", "Panci", "鍋", "Casserole"], ["The pot being heated; a boil-over is what the safety valve protects against.", "被加熱的鍋子；湯汁溢出正是安全閥要防的情況。", "Panci yang dipanaskan; luapan dicegah oleh katup pengaman.", "加熱される鍋。吹きこぼれ対策に安全弁があります。", "La casserole chauffée ; la sécurité protège des débordements."], [["Match the flame to the pot base to save gas.", "火焰別超出鍋底才省瓦斯。", "Sesuaikan api dengan dasar panci.", "炎は鍋底からはみ出さないように。", "Adaptez la flamme au fond de la casserole."]]),
  } };

MECHS.dehumidifier = { icon: "💧", color: "#4fc3d9",
  name: L("Dehumidifier", "除濕機", "Dehumidifier", "除湿機", "Déshumidificateur"),
  summary: L(
    "A compressor dehumidifier is a mini AC with its cold and hot coils back-to-back in one box: the cold coil wrings moisture into a bucket, and the warm coil sends dry air back out. A rear fan pulls damp room air (~80% RH) through a washable dust filter and across an icy ~7 °C evaporator coil cooled by a closed refrigerant loop. Chilled below its dew point, invisible water vapor condenses into droplets on the cold fins and drips down a drain pan into the removable water tank, while the dried air passes directly over the warm condenser coil right behind it—leaving the room noticeably drier and slightly warmer until a rising float switch trips off the compressor when the bucket is full.",
    "壓縮機式除濕機就像「把冷氣的冰冷管和發熱管裝在同一個箱子裡，先用冰管把空氣裡的水氣冰成水珠滴進水箱，再用後面的熱管把乾空氣吹出來」。後方風扇把潮濕室氣（約 80% RH）抽過可洗式濾網，先吹過低溫約 7 °C 的冰冷蒸發器冷排；空氣一降到露點以下，看不見的水氣就會像冰飲料杯壁一樣凝結成水珠，順著接水盤滴進可拆式水箱！脫水後的乾冷空氣緊接著吹過緊貼在後方的溫熱冷凝器排管稍微回溫，變成約 45% RH 的乾爽微暖風吹出；等水箱裝滿，裡面的浮球升起頂開微動開關，立刻自動關掉壓縮機防止滿水溢出！",
    "Dehumidifier kompresor ibarat AC mini dengan koil dingin dan panas berhadapan di dalam satu kotak: koil dingin memeras uap air ke tangki, dan koil hangat menghembuskan udara kering kembali ke ruangan. Kipas belakang menarik udara lembap (~80% RH) melewati saringan debu menuju koil evaporator dingin ~7 °C. Saat suhu turun di bawah titik embun, uap air mengembun menjadi tetesan dan menetes ke tangki, lalu udara kering melewati koil kondensor hangat di belakangnya hingga keluar kering (~45% RH) sampai pelampung penuh memutus kompresor otomatis.",
    "コンプレッサー式除湿機は「エアコンの冷たい管と熱い管をひとつの箱に並べ、氷管で空気中の水分を水滴にしてタンクへ落とし、後ろの温管で乾いた風を吹き出す」仕組みです。背面のファンが湿った室内空気（約80% RH）をフィルター越しに吸い込み、約7℃の冷たい蒸発器コイルへ通すと露点以下になって結露し、受け皿からタンクへ滴り落ちます。乾いた冷気はすぐ後ろの温かい凝縮器を通ってわずかに温まり、約45% RHのサラッとした風として排出され、満水になるとフロートスイッチが自動で運転を停止します。",
    "Un déshumidificateur à compresseur est une mini-clim réunissant ses serpentins froid et chaud dos à dos dans un seul boîtier : le serpentin froid essore l’humidité dans le bac, et le serpentin chaud renvoie l’air sec. Un ventilateur aspire l’air humide (~80 % HR) à travers un filtre puis sur l’évaporateur glacé (~7 °C) ; refroidi sous son point de rosée, la vapeur se condense en gouttelettes vers le réservoir. L’air asséché traverse ensuite le condenseur tiède et ressort sec (~45 % HR), jusqu’à ce que le flotteur coupe automatiquement le compresseur une fois le bac plein."
  ),
  facts: [
    L("Because both the cold evaporator and hot condenser sit in the same room, a compressor dehumidifier actually warms the room by ~1–2 °C while keeping humidity in the healthy 45–55% RH zone.",
      "因為冰冷蒸發器和發熱冷凝器都在同一個房間裡，除濕機把水氣凝結的潛熱加上馬達電能全留室內，出風會比進風略暖 1–2 °C，同時把濕度穩在最舒適防霉的 45–55% RH。",
      "Karena evaporator dingin dan kondensor hangat berada di ruangan yang sama, dehumidifier sedikit menghangatkan udara 1–2 °C sambil menjaga kelembapan sehat 45–55% RH.",
      "冷たい蒸発器と温かい凝縮器が同じ部屋にあるため、除湿機は室温を約1〜2℃わずかに上げながらカビやダニを抑える45〜55% RHを保ちます。",
      "Comme les serpentins froid et chaud restent dans la même pièce, un déshumidificateur réchauffe légèrement l’air de 1 à 2 °C tout en maintenant une humidité saine de 45–55 % HR."),
    L("A clean dust filter protects the tightly spaced aluminum fins from clogging—dust mats choke airflow and can make the cold coil ice over instead of dripping water.",
      "定期清洗後方濾網非常重要——灰塵塞住緊密鋁鰭片會讓風量暴跌，甚至導致冰冷蒸發器結霜結冰，除濕效率大打折扣。",
      "Saringan debu yang bersih mencegah sirip aluminium tersumbat—debu yang menumpuk menghambat aliran udara dan membuat koil membeku.",
      "背面のホコリフィルターを清潔に保つことで、アルミフィンの目詰まりや冷却コイルの凍結を防ぎ、除湿効率を維持できます。",
      "Un filtre à poussière propre empêche l’encrassement des ailettes en aluminium, qui réduirait le débit d’air jusqu’à faire givrer le serpentin froid.")
  ],
  bi: {
    analogy: [
      "把除濕機想像成「把冷氣的冰冷管和發熱管裝在同一個箱子裡，先用冰管把空氣裡的水氣冰成水珠滴進水箱，再用後面的熱管把乾空氣吹出來」：吸濕 → 冰冷結露 → 滴進水箱 → 回溫吹乾 → 滿水浮球停機！",
      "Picture a dehumidifier as a mini AC with its cold and hot coils back-to-back in one box: the cold coil wrings moisture into a bucket, and the warm coil sends dry air back out—until the float lifts to shut it off!"
    ],
    glossary: [
      ["相對濕度 (RH)", "relative humidity (RH)", "空氣中實際水氣含量佔同溫度最大飽和量的百分比，超過 70% 就容易發霉潮濕", "the percentage of moisture in the air compared to the maximum it can hold at that temperature"],
      ["露點溫度", "dew point", "空氣冷卻到再也裝不下原有水氣、開始凝結出小水珠的臨界低溫", "the temperature below which invisible water vapor condenses into liquid droplets"],
      ["蒸發器冰冷排管", "cold evaporator coil", "低壓液態冷媒在管內吸熱蒸發，讓整片鋁鰭片降到約 7 °C 專門逼出水珠的冷排", "the ~7 °C finned coil where evaporating refrigerant chills humid air below its dew point"],
      ["冷凝器溫熱排管", "warm condenser coil", "緊貼在蒸發器後方的高壓熱排管，負責把剛脫水完的乾冷空氣稍微回溫再吹出", "the warm finned coil right behind the evaporator that reheats dry air before exhaust"],
      ["冷凝水接水盤", "condensate drain pan", "位在冰冷排管正下方、收集滑落水珠並導流進儲水箱的傾斜托盤", "the sloped tray beneath the cold fins that channels dripping water into the bucket"],
      ["壓縮機冷凍循環", "compressor refrigerant loop", "持續壓縮與節流冷媒、讓前排維持冰冷後排維持溫熱的心臟循環系統", "the closed refrigerant circuit driven by the compressor keeping one coil cold and one warm"],
      ["可洗式防塵濾網", "washable dust filter", "裝在進風口第一關、攔截毛髮灰塵以防塞住細密鋁鰭片的可拆濾網", "the intake mesh catching lint and dust before air reaches the tightly spaced coil fins"],
      ["離心出風扇", "centrifugal exhaust fan", "從後方抽進潮濕空氣穿過雙層排管、再把乾爽微暖空氣向上吹出的葉輪風扇", "the top blower pulling damp air across both coils and pushing dry air out the louver"],
      ["浮球滿水開關", "float auto-shutoff switch", "隨水箱水位上升而翹起、一到滿水位立刻頂開微動開關切斷壓縮機的防溢裝置", "the buoyant arm inside the tank that trips a micro-switch to stop the unit when full"],
      ["凝結潛熱", "latent heat of condensation", "水氣從氣態變回液態水珠時釋放出的熱能，也是除濕機吹出微暖風的原因之一", "heat released when vapor turns back into liquid water, slightly warming the dry exhaust"]
    ]
  },
  steps: [
    S(["Rear fan pulls humid room air (~80% RH) through washable dust filter", "後方風扇把約 80% RH 的潮濕室氣抽過可洗式防塵濾網", "Kipas belakang menarik udara lembap (~80% RH) melewati saringan debu", "背面ファンが湿った室内空気（約80% RH）をフィルター越しに吸引", "Le ventilateur aspire l’air humide (~80 % HR) à travers le filtre"],
      ["The top blower creates gentle suction at the rear grille, drawing muggy ~80% RH room air through a washable mesh filter that traps dust and pet hair before they can clog the coils.",
       "頂部風扇運轉在機背進風口產生穩定吸力，把約 80% RH 的黏膩潮濕空氣抽過可洗式防塵濾網，先把灰塵與毛髮攔下，保護內部細密鰭片。",
       "Kipas atas mengisap udara ruangan lembap ~80% RH melalui saringan debu yang dapat dicuci untuk menyaring debu dan bulu sebelum masuk ke koil.",
       "上部のファンが背面の吸気口から湿度約80%の空気を引き込み、洗えるフィルターでホコリや毛を先にキャッチして内部のフィンを守ります。",
       "Le ventilateur crée une aspiration à l’arrière et fait passer l’air humide (~80 % HR) à travers un filtre lavable qui retient poussières et poils."]),
    S(["Humid air passes over icy ~7 °C evaporator coil cooled by refrigerant loop", "潮濕空氣吹過由冷凍循環冷卻、低溫約 7 °C 的冰冷蒸發器排管", "Udara lembap melewati koil evaporator dingin ~7 °C yang didinginkan refrigeran", "湿った空気が冷媒で冷やされた約7℃の蒸発器コイルを通過", "L’air humide traverse l’évaporateur glacé (~7 °C) refroidi par le fluide"],
      ["Next, the damp airstream flows straight through the tightly finned evaporator coil, chilled to around 7 °C by cold low-pressure refrigerant boiling inside its copper tubes.",
       "緊接著，潮濕氣流筆直吹過密佈鋁鰭片的蒸發器排管——銅管內持續吸熱蒸發的低壓冷媒把整排金屬冷卻到冰涼的約 7 °C！",
       "Aliran udara lembap langsung melewati sirip evaporator bersuhu ~7 °C yang didinginkan oleh refrigeran bertekanan rendah yang menguap di dalam pipa tembaga.",
       "湿った空気は、銅管内で低圧冷媒が蒸発して約7℃に冷やされた蒸発器のアルミフィンの間をまっすぐ通り抜けます。",
       "L’air humide traverse ensuite les ailettes de l’évaporateur, maintenu vers 7 °C par l’évaporation du fluide frigorigène dans ses tubes en cuivre."]),
    S(["Air cools below its dew point so invisible water vapor condenses into droplets", "空氣降溫低於露點，看不見的水氣在冰冷鰭片上凝結成晶瑩水珠", "Udara turun di bawah titik embun sehingga uap air mengembun menjadi tetesan", "空気が露点以下に冷え、見えない水蒸気がフィン上で水滴に結露", "Refroidi sous le point de rosée, la vapeur d’eau se condense en gouttelettes"],
      ["Cold air cannot hold as much moisture as warm air. Dropping below its dew point forces invisible water vapor out of the air, beading into droplets across the icy fins just like a cold soda can.",
       "冷空氣能容納的水氣遠比暖空氣少！一旦溫度跌破露點，原本隱形的水氣就被迫「擠出來」，像冰可樂罐外壁一樣在冰冷鰭片上凝結成密密麻麻的小水珠。",
       "Udara dingin menahan lebih sedikit uap air. Saat suhu jatuh di bawah titik embun, uap tak terlihat mengembun menjadi butiran air pada sirip dingin seperti gelas es.",
       "冷たい空気は暖かい空気ほど水蒸気を抱えられません。露点を下回ると見えない水蒸気が一気に液化し、冷たい缶のようにフィン一面に水滴がつきます。",
       "L’air froid retenant moins d’humidité, passer sous le point de rosée force la vapeur invisible à se condenser en gouttelettes sur les ailettes glacées."]),
    S(["Condensed water drips down drain pan into removable water tank", "凝結水珠順著傾斜接水盤匯流，一滴滴落進下方可拆式水箱", "Tetesan air mengalir turun lewat baki pembuangan ke tangki air", "結露した水滴が受け皿を伝って取り外し式タンクへ滴り落ちる", "L’eau condensée ruisselle du bac d’égouttage dans le réservoir amovible"],
      ["Gravity pulls the growing droplets down the fins onto a sloped drain pan, funneling a steady trickle of clear condensate water into the removable front collection bucket.",
       "越聚越重的水珠受重力牽引滑下鋁鰭片，滴在正下方的傾斜接水盤裡，再匯聚成穩定細流滴進前方的可拆式透明儲水箱。",
       "Gravitasi menarik tetesan air menuruni sirip ke baki pembuangan miring, lalu menetes lancar ke dalam tangki penampung yang dapat dilepas.",
       "大きくなった水滴は重力でフィンを滑り落ち、下の受け皿に集められてから、前面の取り外し可能な水タンクへと絶えず滴り落ちます。",
       "La gravité fait glisser les gouttes le long des ailettes vers le bac d’égouttage incliné qui les guide en filet régulier dans le réservoir amovible."]),
    S(["Now-dry cold air passes over warm condenser coil, reheating slightly before exhaust", "脫水後的乾冷空氣緊接吹過後方溫熱冷凝器，略微回溫成約 45% RH 乾爽風吹出", "Udara dingin yang kering melewati kondensor hangat lalu keluar kering (~45% RH)", "乾いた冷気が後ろの温かい凝縮器で少し温まり、約45% RHで排出", "L’air froid et sec traverse le condenseur chaud et ressort tiède (~45 % HR)"],
      ["Right behind the cold coil sits the hot condenser coil rejecting the compressor’s heat. The freshly dried air absorbs that warmth and leaves the top vent crisp, dry (~45% RH), and slightly warmer.",
       "緊貼在冷排後方的是正在散熱的高溫冷凝器排管！剛除完水的乾冷空氣穿過熱排吸收熱量，從上方導風口吹出約 45% RH 的乾爽微暖空氣，房間立刻不再潮濕悶黏。",
       "Tepat di belakang koil dingin ada kondensor hangat yang melepas panas kompresor. Udara kering menyerap kehangatan itu lalu keluar dari atas pada ~45% RH.",
       "冷却コイルのすぐ後ろには圧縮機の熱を放つ温かい凝縮器があります。乾いた空気がその熱を受けて約45% RHのサラッとしたやや暖かい風として吹き出します。",
       "Juste derrière le serpentin froid, le condenseur chaud cède sa chaleur à l’air asséché, qui ressort par le haut sec (~45 % HR) et légèrement tiède."]),
    S(["Float switch inside tank lifts when full and automatically shuts off compressor", "水箱裝滿時浮球升起觸動微動開關，自動關閉壓縮機防滿水溢出", "Pelampung di dalam tangki naik saat penuh dan mematikan kompresor otomatis", "満水でタンク内のフロートが浮き上がり、圧縮機を自動停止して溢れを防止", "Le flotteur monte quand le bac est plein et coupe automatiquement le compresseur"],
      ["As the water level nears the top, a buoyant plastic float pivots upward and clicks a micro-switch. The controller shuts off the compressor and fan and lights the tank-full warning so it never overflows.",
       "當水箱水位接近上限，裡面的中空浮球隨水浮起向上頂開微動開關！主控板立刻停止壓縮機與風扇並亮起滿水警示燈，絕不會滿到淹水。",
       "Saat air hampir penuh, pelampung plastik terangkat dan menekan sakelar mikro. Kontroler langsung mematikan kompresor dan kipas agar tangki tidak meluap.",
       "水位が上限に達するとプラスチック製のフロートが浮き上がってマイクロスイッチを押し、圧縮機とファンを自動停止させて水漏れを防ぎます。",
       "Lorsque l’eau atteint le haut du bac, un flotteur pivote et actionne un microrupteur qui coupe aussitôt compresseur et ventilateur pour éviter tout débordement."])
  ],
  parts: {
    chassis: P("#eef2f6", ["Cabinet", "機身外殼", "Kabinet", "本体ケース", "Carrosserie"], ["The plastic body with a rear intake and top outlet grille.", "塑膠機身，背面進風、上方出風。", "Badan plastik dengan masukan belakang dan keluaran atas.", "背面吸込・上部吹出のプラスチックボディ。", "Le boîtier avec entrée arrière et sortie en haut."], [["Wheels make it easy to move between rooms.", "底部輪子方便移動。", "Roda memudahkan pindah ruangan.", "キャスターで部屋を移動できます。", "Des roulettes facilitent le déplacement."]]),
    filter: P("#d8e2ee", ["Air filter", "濾網", "Filter udara", "フィルター", "Filtre"], ["A mesh that keeps dust off the coils.", "網狀濾網，防止灰塵附著盤管。", "Jaring yang menjaga debu dari koil.", "コイルにほこりが付かないようにする網。", "Un filet qui protège les batteries de la poussière."], [["Clean it every two weeks.", "建議每兩週清洗。", "Bersihkan tiap dua minggu.", "2 週間ごとに掃除しましょう。", "Nettoyez-le toutes les deux semaines."]]),
    evaporator: P("#b8d4f0", ["Evaporator coil", "蒸發器", "Koil evaporator", "蒸発器", "Évaporateur"], ["The cold finned coil where moisture condenses out of the air.", "空氣中水氣在此凝結的冰冷鰭片盤管。", "Koil dingin tempat uap air mengembun.", "空気中の水分が結露する冷たいコイル。", "La batterie froide où l’humidité se condense."], [["In cold rooms it can frost and needs defrosting.", "低溫時可能結霜需要除霜。", "Di ruang dingin bisa membeku.", "寒いと霜が付き、霜取りが必要です。", "Dans le froid, elle peut givrer."]]),
    condenser: P("#d8c2a8", ["Condenser coil", "冷凝器", "Koil kondensor", "凝縮器", "Condenseur"], ["The hot coil that reheats the dried air.", "把乾燥空氣重新加熱的高溫盤管。", "Koil panas yang menghangatkan udara kering.", "乾いた空気を温め直す熱いコイル。", "La batterie chaude qui réchauffe l’air sec."], [["That's why the outlet air feels warm.", "所以出風是溫的。", "Itu sebabnya udara keluar hangat.", "だから吹出口の風は温かいのです。", "D’où l’air tiède en sortie."]]),
    fan: P("#5b6270", ["Fan", "風扇", "Kipas", "ファン", "Ventilateur"], ["A centrifugal fan that moves air through both coils.", "離心風扇，讓空氣流過兩組盤管。", "Kipas sentrifugal yang mengalirkan udara ke kedua koil.", "両方のコイルに風を送る遠心ファン。", "Un ventilateur centrifuge qui traverse les deux batteries."], [["Higher speed removes water faster but is louder.", "風速高除濕快但較吵。", "Kecepatan tinggi lebih cepat tapi berisik.", "強風ほど早く除湿しますが音も大きいです。", "Plus vite = plus efficace mais plus bruyant."]]),
    compressor: P("#1d1f24", ["Compressor", "壓縮機", "Kompresor", "圧縮機", "Compresseur"], ["Pumps refrigerant between the cold evaporator and hot condenser.", "在冷蒸發器與熱冷凝器之間推動冷媒。", "Memompa refrigeran antara evaporator dan kondensor.", "冷たい蒸発器と熱い凝縮器の間で冷媒を送ります。", "Fait circuler le fluide entre les deux batteries."], [["Wait a few minutes before restarting it.", "停機後要等幾分鐘再啟動。", "Tunggu beberapa menit sebelum menyalakan ulang.", "再起動は数分待ちましょう。", "Attendez quelques minutes avant de redémarrer."]]),
    tank: P("#9fd6ff", ["Water tank", "水箱", "Tangki air", "水タンク", "Bac à eau"], ["The removable bucket that collects condensed water.", "收集凝結水、可取出的水箱。", "Ember lepas pasang penampung air.", "結露水をためる取り外し式タンク。", "Le bac amovible qui recueille l’eau."], [["Many models allow a hose for continuous drainage.", "很多機種可接水管連續排水。", "Banyak model bisa dipasang selang.", "ホースで連続排水できる機種もあります。", "Beaucoup acceptent un tuyau de vidange continue."]]),
    float: P("#ffb84d", ["Float switch", "浮球開關", "Sakelar pelampung", "フロートスイッチ", "Flotteur"], ["A float that rises with the water and trips a switch when the tank is full.", "隨水位上升的浮球，滿水時觸動開關停機。", "Pelampung yang naik dan mematikan saat penuh.", "水位で上がり、満水でスイッチを切ります。", "Un flotteur qui coupe l’appareil quand le bac est plein."], [["The 'tank full' light comes from this switch.", "「滿水」燈號就是它觸發的。", "Lampu 'penuh' berasal dari sakelar ini.", "満水ランプはこのスイッチで点きます。", "Le voyant « plein » vient de ce contact."]]),
  } };
