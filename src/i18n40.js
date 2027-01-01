import { MECHS, CATEGORIES } from "./i18n.js";
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
const P = (color, name, fn, facts) => ({ color, name: L(...name), fn: L(...fn), facts: facts.map((f) => L(...f)) });
const S = (title, text) => ({ title: L(...title), text: L(...text) });

// v82: Transportation — rear-loader refuse compactor truck
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("garbageTruck");
}

MECHS.garbageTruck = {
  icon: "🚛", color: "#eab308",
  name: L(
    "Garbage Truck (Rear-Loader Compactor)",
    "垃圾車（後壓式壓縮車）",
    "Truk Sampah Pemadat Belakang",
    "ごみ収集車（塵芥車・プレス式）",
    "Camion-benne à chargement arrière"
  ),
  summary: L(
    "A rear-loader garbage truck is a municipal refuse compactor that collects household waste at the back and crushes it tightly inside a reinforced steel body so one trip can haul several times more volume. Workers or a hydraulic cart tipper empty bins over the rear sill into the curved hopper inside the tailgate. Powered by a PTO hydraulic pump on the chassis, a two-stage packer mechanism cycles automatically: first, sweep cylinders swing the hinged sweep panel down to scoop up the loose refuse; next, slide cylinders pull the slide plate and sweep panel up and forward along angled guide rails, forcing the waste into the main body. Inside the refuse body, an ejector blade on a telescopic cylinder holds controlled hydraulic backpressure so every incoming charge is compressed into dense layers as the blade gradually retreats. When the truck reaches the landfill or transfer station, twin lift cylinders swing the top-hinged tailgate wide open and the telescopic ejector blade pushes the entire compacted load straight out the back.",
    "後壓式垃圾車是常見的市政壓縮清運車，從後方進料斗收集垃圾，再靠液壓壓縮機構把垃圾緊密壓進強化鋼製車廂，讓單趟就能載運數倍體積。清潔人員或後方液壓翻桶機構先把垃圾桶倒進尾門底部的弧形進料斗。底盤上的 PTO 液壓泵驅動兩段式壓縮機構：先由刮板油壓缸帶動刮板往下擺動舀起散落垃圾，再由滑板油壓缸沿著傾斜導軌把滑板與刮板一起向上往前拉，把垃圾強壓進主車廂。車廂內的推料板搭配多節伸縮油壓缸，會維持受控的液壓背壓，讓每一批垃圾都被擠成密實分層，同時推料板隨滿載程度逐步退讓。抵達焚化廠或轉運站卸料時，尾門舉升油壓缸把上掀式尾門高高打開，多節伸縮推料板便將整塊壓實的垃圾平順推出車外。",
    "Truk sampah pemadat belakang adalah kendaraan sanitasi kota yang mengumpulkan limbah di bagian belakang lalu memadatkannya rapat di dalam bak baja bertulang agar satu perjalanan membawa volume berkali lipat. Pekerja atau pengangkat tong hidrolik menuang tempat sampah melewati ambang belakang ke corong melengkung di pintu belakang. Digerakkan pompa hidrolik PTO pada sasis, mekanisme pemadat bekerja dua tahap: pertama, silinder penyapu mengayunkan pelat penyapu ke bawah untuk menyendok sampah lepas; lalu silinder geser menarik pelat geser dan penyapu ke atas dan maju di sepanjang rel miring, mendorong sampah masuk ke bak utama. Di dalam bak, bilah pendorong pada silinder teleskopik menahan tekanan balik hidrolik agar tiap lapisan sampah terpadatkan rapat sambil bilah mundur perlahan. Saat tiba di lokasi pembuangan, silinder pengangkat membuka pintu belakang berengsel atas dan bilah pendorong teleskopik mendorong seluruh muatan padat keluar.",
    "プレス式ごみ収集車（塵芥車）は、後部の投入口からごみを集め、頑丈な鋼製荷箱の中で油圧圧縮することで一度に何倍もの量を運べる車両です。作業員や後部のリフターがごみ容器をホッパーへ投入すると、シャシのPTO油圧ポンプで駆動される二段式の圧縮機構が動きます。まずスイングシリンダーが回転板（スイープパネル）を下へ振り下ろしてごみをかき込み、次にスライドシリンダーが傾斜ガイドレールに沿ってスライド板ごと斜め前方へ引き上げ、荷箱へ押し込みます。荷箱内部の排出板（エジェクター）は多段伸縮シリンダーで適度な背圧を保ちながら徐々に後退し、ごみを層状に高密度圧縮します。処理場に着くとリフトシリンダーが上ヒンジのテールゲートを大きく跳ね上げ、排出板が圧縮されたごみ塊を後方へ一気に押し出します。",
    "Un camion-benne à chargement arrière est un véhicule municipal de collecte qui compacte les déchets dans une caisse en acier renforcé pour transporter un volume bien plus grand en un seul trajet. Les bacs sont vidés par-dessus le seuil arrière, à la main ou via un lève-conteneur hydraulique, dans la trémie incurvée de la porte arrière. Entraîné par une pompe hydraulique sur prise de force, le mécanisme de compactage agit en deux temps : les vérins de pelle abaissent la pelle articulée pour ramasser les déchets, puis les vérins de chariot tirent le chariot et la pelle vers le haut et l'avant le long de rails inclinés pour pousser la charge dans la caisse. À l'intérieur, un bouclier éjecteur sur vérin télescopique maintient une contre-pression hydraulique qui comprime les déchets en couches denses tout en reculant peu à peu. Au déchargement, les vérins de levage ouvrent la porte arrière articulée en haut et le bouclier pousse tout le bloc compacté dehors."
  ),
  facts: [
    L(
      "A typical municipal rear-loader compactor achieves a 3:1 to 5:1 compaction ratio, letting one truck haul far more refuse before heading to the landfill.",
      "一般市政後壓式垃圾車可達到約 3:1 到 5:1 的壓縮比，大幅減少往返轉運站或掩埋場的趟數。",
      "Truk pemadat sampah kota biasanya mencapai rasio pemadatan 3 banding 1 hingga 5 banding 1 sehingga satu truk membawa muatan jauh lebih banyak.",
      "一般的な都市向けプレス式ごみ収集車は3対1から5対1の圧縮比を実現し、運搬効率を大きく高めます。",
      "Un camion-benne municipal atteint souvent un taux de compactage de 3 pour 1 à 5 pour 1, réduisant le nombre d'allers-retours."
    ),
    L(
      "The ejector blade does not sit idle while loading — its hydraulic relief valve holds steady backpressure so early loads are squeezed tightly instead of tumbling loosely to the front.",
      "裝載時推料板並非閒置不動，而是透過液壓溢流閥維持穩定背壓，確保前面幾批垃圾也能被壓成緊實的層狀。",
      "Bilah pendorong tidak diam saat pengisian, melainkan katup pelepas hidroliknya menjaga tekanan balik agar muatan awal tetap terpadatkan rapat.",
      "積込み中も排出板は待機しているだけではなく、油圧リリーフ弁で背圧を保つことで最初からごみを密に圧縮します。",
      "Pendant le chargement, le bouclier éjecteur maintient une contre-pression grâce à une soupape hydraulique afin de tasser fermement dès les premières bennes."
    ),
    L(
      "Because the refuse body stays horizontal and an internal ejector blade pushes the load out, a rear-loader can unload safely even under low roofs or on uneven ground where a dump truck might tip.",
      "因為車廂不需像砂石車那樣舉斗傾斜，而是由內部推料板水平推出，在低矮廠房或不平地面卸料也更安全不易翻覆。",
      "Karena bak tetap mendatar dan bilah pendorong mengeluarkan muatan secara lurus, truk ini aman membongkar muatan di bawah atap rendah atau tanah tidak rata.",
      "ダンプのように荷台を傾けず内部の排出板で水平に押し出すため、天井の低い施設や不整地でも転倒しにくく安全に排出できます。",
      "Comme la caisse reste horizontale pendant l'éjection, le déchargement reste sûr sous un toit bas ou sur un sol irrégulier."
    ),
  ],
  steps: [
    S(
      ["Bins Emptied into Rear Hopper", "垃圾倒入後方進料斗", "Tong Dituang ke Corong Belakang", "後部ホッパーへごみを投入", "Vidage des bacs dans la trémie"],
      [
        "The hydraulic cart tipper lifts a municipal refuse bin over the rear sill and tips loose waste down into the curved steel hopper trough.",
        "後方液壓翻桶機構將垃圾桶舉過後檻並翻轉，讓散落的垃圾袋與廢棄物落入尾門底部的弧形鋼製進料斗。",
        "Pengangkat tong hidrolik menaikkan tempat sampah melewati ambang belakang dan menuang sampah lepas ke corong baja melengkung.",
        "後部の油圧リフターがごみ容器を持ち上げて反転させ、荷箱後ろの湾曲したホッパー内へごみを投入します。",
        "Le lève-conteneur hydraulique soulève le bac au-dessus du seuil arrière et déverse les déchets dans la trémie incurvée."
      ]
    ),
    S(
      ["Sweep Panel Swings Down & Scoops", "刮板下擺，舀起斗內垃圾", "Pelat Penyapu Mengayun dan Menyendok", "回転板が下へ振り下ろしごみをかき込む", "La pelle s'abaisse et ramasse les déchets"],
      [
        "Twin sweep hydraulic cylinders extend, pivoting the hinged sweep panel downward through the hopper floor to scoop and gather the loose refuse.",
        "兩支刮板油壓缸伸出，驅動鉸接在滑板底部的刮板沿著弧形斗底往下擺動，將散落垃圾整個舀起集中。",
        "Dua silinder penyapu memanjang, mengayunkan pelat penyapu berengsel ke bawah menyusuri dasar corong untuk menyendok dan mengumpulkan sampah.",
        "左右のスイングシリンダーが伸び、スライド板にヒンジ結合された回転板がホッパー底面をなぞるように下へ振れてごみをかき込みます。",
        "Les deux vérins de pelle s'allongent et font pivoter la pelle articulée le long du fond de la trémie pour rassembler les déchets."
      ]
    ),
    S(
      ["Slide Plate Pulls Up & Forward", "滑板沿導軌向上前拉", "Pelat Geser Menarik ke Atas dan Maju", "スライド板がガイドレール沿いに上昇前進", "Le chariot remonte et avance sur les rails"],
      [
        "Slide hydraulic cylinders retract, pulling the slide plate and curled sweep panel up and forward along the angled steel guide rails inside the tailgate.",
        "滑板油壓缸縮回，帶著滑板與合攏的刮板沿著尾門兩側傾斜鋼軌往斜上方與前方拉動，將垃圾舉高準備壓入車廂。",
        "Silinder geser memendek, menarik pelat geser beserta pelat penyapu ke atas dan maju mengikuti rel pemandu baja miring di dalam pintu belakang.",
        "スライドシリンダーが縮み、スライド板とかき込んだ回転板をテールゲート内の傾斜ガイドレールに沿って斜め上前へ引き上げます。",
        "Les vérins de chariot se rétractent et tirent le chariot avec la pelle vers le haut et l'avant le long des rails inclinés de la porte arrière."
      ]
    ),
    S(
      ["Waste Compressed into Body in Layers", "分層壓縮推進主車廂", "Sampah Dipadatkan Berlapis ke Bak", "ごみを層状に圧縮して荷箱へ押し込む", "Compactage des déchets en couches"],
      [
        "At the top of its stroke, the packer drives the scooped waste across the bulkhead opening, crushing it tightly against previous compacted layers inside the refuse body.",
        "壓縮行程到達前段時，刮板與滑板把垃圾強行擠過車廂開口，緊密壓在前幾批已壓實的垃圾層上，大幅縮小體積。",
        "Di ujung langkahnya, pemadat mendorong sampah melewati bukaan sekat, menekannya rapat ke lapisan sampah padat sebelumnya di dalam bak.",
        "ストローク終端で圧縮機構がごみを荷箱の開口部から押し込み、先に詰まったごみ層に強く押し付けて体積を大幅に減らします。",
        "En fin de course, le compacteur pousse les déchets à travers l'ouverture et les écrase fermement contre les couches déjà tassées dans la caisse."
      ]
    ),
    S(
      ["Ejector Blade Holds Backpressure", "推料板維持背壓，車廂滿載", "Bilah Pendorong Menahan Tekanan Balik", "排出板が背圧を保ちながら満載へ", "Le bouclier maintient la contre-pression"],
      [
        "Inside the body, the ejector blade's telescopic cylinder holds calibrated hydraulic backpressure against the load, retreating step by step until the compactor body is packed full.",
        "主車廂內的推料板透過伸縮油壓缸維持設定好的液壓背壓，一邊頂住垃圾確保壓實密度，一邊隨垃圾累積逐步往前退至滿載。",
        "Di dalam bak, silinder teleskopik bilah pendorong menahan tekanan balik hidrolik yang terukur sambil mundur bertahap hingga bak pemadat penuh rapat.",
        "荷箱内の排出板は伸縮シリンダーで一定の油圧背圧を掛け続け、圧縮密度を保ちながら積載量に応じて少しずつ前方へ下がり満載になります。",
        "Dans la caisse, le vérin télescopique du bouclier maintient une contre-pression calibrée et recule progressivement jusqu'au remplissage complet."
      ]
    ),
    S(
      ["Tailgate Lifts, Ejector Unloads", "尾門舉升，推料板推出卸料", "Pintu Belakang Terangkat, Muatan Didorong Keluar", "テールゲートが開き排出板で荷下ろし", "Levée de porte et éjection de la charge"],
      [
        "At the landfill, twin tailgate lift cylinders swing the top-hinged tailgate open while the multi-stage telescopic cylinder extends the ejector blade to push the compacted block out cleanly.",
        "抵達掩埋場或焚化廠時，尾門舉升油壓缸將上掀尾門高高舉起，多節伸縮油壓缸接著完全伸出，由推料板把整塊壓實垃圾平順推出卸料。",
        "Di tempat pembuangan, dua silinder pengangkat membuka pintu belakang berengsel atas, lalu silinder teleskopik bertingkat memanjangkan bilah pendorong untuk mendorong blok sampah padat keluar.",
        "処理場では左右のリフトシリンダーが上ヒンジのテールゲートを大きく持ち上げ、多段伸縮シリンダーが排出板を押し出して圧縮されたごみ塊を一気に排出します。",
        "À la décharge, les vérins de levage ouvrent la porte arrière articulée en haut tandis que le vérin télescopique déploie le bouclier pour expulser tout le bloc compacté."
      ]
    ),
  ],
  bi: {
    analogy: [
      "把後壓式垃圾車想像成「裝在卡車上的大型液壓垃圾桶＋推土機」：後方進料斗像垃圾桶口，刮板與滑板像一雙鐵手先把垃圾舀起來再狠狠壓進箱子；箱子裡面還有一面會頂著不輕易退讓的推料牆，讓每一層垃圾都壓得像方塊餅乾一樣密實；到了終點，整片後門往上掀起，推料牆就像注射針筒的活塞一樣，一口氣把整塊垃圾推出去。",
      "Picture a rear-loader garbage truck as a giant hydraulic trash compactor crossed with a syringe: the rear hopper is the mouth, the sweep panel and slide plate act like steel hands that scoop and cram waste forward, and the ejector blade inside is a springy wall pushing back so every layer packs tight. At the landfill, the whole rear tailgate swings up like a hatch and the ejector blade pushes forward like a syringe plunger to slide the entire compacted block out."
    ],
    glossary: [
      ["壓縮垃圾車", "refuse compactor", "利用液壓把鬆散垃圾高密度壓縮裝載的市政清運車", "a municipal truck that uses hydraulics to crush loose waste into dense loads"],
      ["後進料斗", "rear hopper", "位在尾門底部、承接傾倒垃圾的弧形鋼製槽體", "the curved steel trough at the rear where bins are emptied"],
      ["上掀尾門", "top-hinged tailgate", "包覆壓縮機構並在卸料時向上掀開的後部總成", "the rear assembly housing the packer that swings upward for unloading"],
      ["刮板", "sweep panel", "鉸接在滑板底部、下擺舀起斗內垃圾的鋼板", "the hinged steel blade that swings down through the hopper to scoop waste"],
      ["滑板與導軌", "slide plate & guide rails", "沿尾門斜軌上下滑動並帶動刮板壓縮垃圾的承載板", "the carrier plate riding in angled steel rails to drive waste into the body"],
      ["推料板", "ejector blade", "車廂內維持背壓並於卸料時將整批垃圾推出的鋼製隔板", "the full-height internal bulkhead that holds backpressure and pushes out the load"],
      ["多節伸縮油壓缸", "telescopic cylinder", "多層套筒依序伸出、能在有限空間提供超長行程的液壓缸", "a multi-stage hydraulic cylinder that extends far across the length of the body"],
      ["液壓背壓", "hydraulic backpressure", "推料板對進料垃圾施加的受控阻力，用來提高壓實密度", "controlled resistance from the ejector blade so incoming waste compresses tightly"],
      ["PTO 液壓泵", "PTO hydraulic pump", "從卡車變速箱動力分導器取力、供應高壓液壓油的泵浦", "the pump driven by the truck's power take-off to pressurize hydraulic oil"],
      ["翻桶機構", "cart tipper", "裝在後車檻上、自動抓起並翻倒市政垃圾桶的液壓舉臂", "the hydraulic rear lifter that grabs and tips wheeled refuse bins into the hopper"]
    ]
  },
  parts: {
    chassis: P("#334155",
      ["Chassis Frame & Axles", "卡車底盤大樑與車軸", "Rangka Sasis dan Poros", "シャシフレームと車軸", "Châssis et essieux"],
      [
        "Twin heavy steel C-channel frame rails joined by welded crossmembers carry the cab, refuse body, fuel tank, leaf-spring suspension, front steer axle, and heavy dual-wheel rear drive axle.",
        "兩根重型槽鋼大樑搭配焊接橫樑構成堅固底盤，承載駕駛室、壓縮車廂、柴油箱、葉片彈簧懸吊、前轉向軸與後重載驅動軸。",
        "Dua rel baja saluran-C berat dengan palang las menopang kabin, bak pemadat, tangki bahan bakar, suspensi pegas daun, poros kemudi depan, dan poros penggerak belakang roda ganda.",
        "溶接クロスメンバーで結ばれた二本の堅牢な鋼製フレームレールが、キャブ、荷箱、燃料タンク、リーフスプリング、前後アクスルを支えます。",
        "Deux longerons en acier en C reliés par des traverses soudées portent la cabine, la caisse, le réservoir, les suspensions à lames et les essieux avant et arrière."
      ], []
    ),
    cab: P("#eab308",
      ["Driver Cab", "駕駛室", "Kabin Pengemudi", "運転室（キャブ）", "Cabine de conduite"],
      [
        "A forward-control municipal truck cab with a wide panoramic windshield, twin side mirrors, front grille and headlights, boarding steps, exhaust stack, and a roof-mounted amber warning lightbar.",
        "平頭式市政卡車駕駛室配有寬闊全景擋風玻璃、雙側後視鏡、水箱護罩與頭燈、登車踏板、排氣直管與車頂黃色警示燈條。",
        "Kabin truk kota berhidung datar dengan kaca depan lebar, spion samping, gril dan lampu depan, pijakan masuk, knalpot tegak, serta lampu peringatan kuning di atap.",
        "視界の広いキャブオーバー型運転室で、大型フロントガラス、サイドミラー、フロントグリル、乗降ステップ、排気管、ルーフ警告灯を備えます。",
        "Cabine avancée de camion municipal dotée d'un pare-brise panoramique, de rétroviseurs, d'une calandre avec phares, de marchepieds et d'une rampe lumineuse ambre."
      ], []
    ),
    wheels: P("#1f2937",
      ["Heavy-Duty Wheels & Dual Rear Tires", "重型車輪與後雙輪", "Roda Berat dan Ban Belakang Ganda", "大型ホイールと後輪ダブルタイヤ", "Roues lourdes et pneus arrière jumelés"],
      [
        "Six deep-tread commercial tires — two front steer wheels and four dual rear drive wheels — distribute the heavy weight of the compacted refuse load safely onto city streets.",
        "六條深胎紋商用重型輪胎（前二轉向輪、後四雙排驅動輪），把滿載壓縮垃圾後的龐大重量均勻分散到市區道路上。",
        "Enam ban komersial beralur dalam — dua roda kemudi depan dan empat roda penggerak belakang ganda — membagi beban berat sampah padat ke jalan kota.",
        "前輪2本と後輪ダブルタイヤ4本の計6本の大型タイヤが、高密度に圧縮されたごみの大荷重を路面へ安全に分散します。",
        "Six pneus utilitaires à sculptures profondes — deux directeurs à l'avant et quatre jumelés à l'arrière — répartissent le poids élevé de la charge compactée."
      ], []
    ),
    refuseBody: P("#cbd5e1",
      ["Refuse Compactor Body", "壓縮垃圾車廂", "Bak Pemadat Sampah", "圧縮荷箱（ボデー）", "Caisse de compactage"],
      [
        "A reinforced steel storage box stiffened by exterior vertical ribs holds the compacted waste layers and seals in moisture, cut open on the near side here so the internal ejector and waste layers are visible.",
        "外側焊有多道垂直加強肋的強化鋼製主車廂用來容納壓實垃圾並防止滲漏；模型近側採剖面設計，方便直接觀察內部推料板與分層垃圾。",
        "Kotak baja bertulang dengan rusuk penguat vertikal di luar menampung lapisan sampah padat dan menahan cairan, dibuka sebagian di sisi depan agar bilah pendorong terlihat.",
        "外側の縦リブで補強された鋼製ボデーが圧縮ごみを収容し汚水の漏れを防ぎます。ここでは手前側をカットモデルにして内部を見やすくしています。",
        "Caisse en acier renforcé par des nervures verticales extérieures qui contient les déchets tassés ; la paroi proche est ouverte en coupe pour montrer l'intérieur."
      ], []
    ),
    tailgate: P("#f59e0b",
      ["Rear Tailgate & Hopper", "後尾門與進料斗", "Pintu Belakang dan Corong", "テールゲートとホッパー", "Porte arrière et trémie"],
      [
        "A heavy rear assembly hinged at the top rear corner of the body, combining the curved bottom loading hopper with the upper housing that supports the packer guide rails and latches shut during compaction.",
        "鉸接在主車廂後上緣的重型尾門總成，結合底部弧形進料斗與上方壓縮導軌外殼；壓縮時牢牢鎖緊，卸料時整組往上掀開。",
        "Rakitan belakang berat berengsel di sudut atas belakang bak, memadukan corong pemuatan melengkung di bawah dan rumah rel pemadat di atas yang terkunci rapat saat memadatkan.",
        "荷箱後部上端にヒンジ支持された後部ユニットで、下部の湾曲ホッパーと上部の圧縮ガイド筐体を一体化し、積込み時はロックされ排出時に跳ね上がります。",
        "Ensemble arrière articulé en haut de la caisse, réunissant la trémie de chargement incurvée en bas et le caisson supérieur des rails de compactage."
      ], []
    ),
    tailgateCyls: P("#38bdf8",
      ["Tailgate Lift Cylinders", "尾門舉升油壓缸", "Silinder Pengangkat Pintu Belakang", "テールゲートリフトシリンダー", "Vérins de levage de porte arrière"],
      [
        "Twin upper hydraulic cylinders pinned between the refuse body and the top-hinged tailgate extend smoothly during unloading to swing the heavy tailgate clear of the rear opening.",
        "裝在主車廂上方兩側的雙舉升油壓缸，卸料時同步伸出，把沉重的後尾門平穩舉高超過 60 度，讓出整個後方排料口。",
        "Dua silinder hidrolik atas yang terpasang antara bak dan pintu belakang memanjang mulus saat bongkar muat untuk mengangkat pintu berat membuka lebar.",
        "荷箱上部とテールゲートをピン結合する左右のリフトシリンダーが排出時に伸び、重いテールゲートを大きく持ち上げます。",
        "Deux vérins hydrauliques supérieurs reliant la caisse à la porte arrière s'allongent au déchargement pour ouvrir largement l'arrière."
      ], []
    ),
    slidePlate: P("#64748b",
      ["Slide Plate & Guide Rails", "滑板與導軌", "Pelat Geser dan Rel Pemandu", "スライド板とガイドレール", "Chariot coulissant et rails de guidage"],
      [
        "A thick steel carrier plate riding on wear shoes inside angled structural guide rails welded to both sides of the tailgate, pulling the scooped waste up and forward into the main body.",
        "厚鋼製承載滑板透過耐磨滑塊嵌在尾門兩側的傾斜鋼軌中，在壓縮行程中把舀起的垃圾連同刮板一起向上往前拉進主車廂。",
        "Pelat pembawa baja tebal yang meluncur di dalam rel pemandu miring di kedua sisi pintu belakang, menarik sampah yang disendok ke atas dan maju ke bak utama.",
        "テールゲート両側の傾斜ガイドレール内を摺動する厚鋼板キャリアで、かき込んだごみを回転板ごと斜め上方・前方へ引き上げます。",
        "Plaque porteuse en acier épais glissant dans des rails inclinés soudés de chaque côté de la porte arrière pour tirer les déchets vers la caisse."
      ], []
    ),
    sweepPanel: P("#ea580c",
      ["Sweep (Scoop) Panel", "刮板（掃料板）", "Pelat Penyapu (Sendok)", "回転板（スイープパネル）", "Pelle de ramassage articulée"],
      [
        "A heavy curved steel scoop blade hinged to the lower edge of the slide plate; it swings down through the hopper trough to gather loose waste and curls shut to crush it into the body.",
        "鉸接在滑板下緣的重型弧形鋼製刮板，下擺時貼著進料斗底面把散落垃圾舀起，隨後保持收攏姿勢將垃圾緊密壓進車廂。",
        "Bilah sendok baja melengkung yang berengsel di tepi bawah pelat geser; mengayun turun menyusuri corong untuk mengumpulkan sampah lalu menekannya ke dalam bak.",
        "スライド板の下端にヒンジ結合された頑丈な回転板で、ホッパー底面を掃くように下へ振れてごみを集め、抱え込んで荷箱へ押し込みます。",
        "Lame incurvée articulée au bas du chariot : elle balaie le fond de la trémie pour rassembler les déchets puis les tasse vers l'avant."
      ], []
    ),
    packerCyls: P("#0ea5e9",
      ["Packer Hydraulic Cylinders", "壓縮油壓缸組（滑移缸＋刮板缸）", "Silinder Hidrolik Pemadat", "圧縮油圧シリンダー（スライド・スイング）", "Vérins hydrauliques du compacteur"],
      [
        "Two paired sets of high-pressure hydraulic cylinders — slide cylinders parallel to the guide rails and sweep cylinders linked to the scoop panel — generate the massive compaction force.",
        "由沿導軌配置的雙滑移油壓缸與驅動刮板的雙刮板油壓缸組成，以高壓液壓油產生強大推力與夾擠力完成每輪壓縮循環。",
        "Dua pasang silinder hidrolik bertekanan tinggi — silinder geser sejajar rel dan silinder penyapu terhubung ke pelat sendok — menghasilkan gaya pemadatan besar.",
        "ガイドレール沿いのスライドシリンダーと回転板を動かすスイングシリンダーの二組の油圧シリンダーが強力な圧縮力を生み出します。",
        "Deux paires de vérins haute pression — vérins de chariot le long des rails et vérins de pelle — fournissent la forte puissance de compactage."
      ], []
    ),
    ejector: P("#f97316",
      ["Ejector Blade & Telescopic Cylinder", "推料板與多節伸縮油壓缸", "Bilah Pendorong dan Silinder Teleskopik", "排出板と多段伸縮シリンダー", "Bouclier éjecteur et vérin télescopique"],
      [
        "A full-height angled steel bulkhead riding on floor guides inside the body, driven by a multi-stage telescopic hydraulic cylinder to hold backpressure during loading and push the entire load out at the landfill.",
        "沿車廂地板導軌前後滑動的全高鋼製推料隔板，由前方多節伸縮油壓缸驅動：裝載時提供背壓壓實垃圾，卸料時則完全伸出把整塊垃圾推出。",
        "Sekat baja setinggi bak yang meluncur di rel lantai, digerakkan silinder teleskopik bertingkat untuk menahan tekanan balik saat mengisi dan mendorong seluruh muatan keluar saat membongkar.",
        "荷箱の床ガイド上を前後に動く排出板で、多段伸縮油圧シリンダーにより積込み時は背圧を保ち、排出時はごみ塊を後方へ押し出します。",
        "Bouclier en acier pleine hauteur guidé au plancher, actionné par un vérin télescopique multi-étages pour maintenir la contre-pression puis expulser toute la charge."
      ], []
    ),
    hydraulics: P("#dc2626",
      ["PTO Hydraulic Pump & Oil Tank", "PTO 液壓泵與油箱", "Pompa Hidrolik PTO dan Tangki Oli", "PTO油圧ポンプと作動油タンク", "Pompe hydraulique PTO et réservoir"],
      [
        "A chassis-mounted hydraulic oil reservoir with filler breather, sight gauge, and return filter feeds a transmission-driven PTO gear pump and control valve bank that supply pressurized oil to every cylinder.",
        "固定在底盤側樑的液壓油箱配有呼吸濾蓋、液位視窗與回油濾芯，供應液壓油給變速箱 PTO 齒輪泵與控制閥組，推動全車所有油壓缸。",
        "Tangki oli hidrolik di sisi sasis dengan tutup ventilasi dan pengukur level memasok oli ke pompa roda gigi PTO serta blok katup kontrol untuk semua silinder.",
        "シャシ側面の作動油タンクからトランスミッション直結のPTOギアポンプと制御弁へ油を送り、各油圧シリンダーを高圧駆動します。",
        "Le réservoir d'huile latéral alimente une pompe à engrenages sur prise de force et un distributeur qui envoient l'huile sous pression à chaque vérin."
      ], []
    ),
    cartTipper: P("#22c55e",
      ["Rear Cart Tipper & Safety Lights", "後翻桶機構與警示尾燈", "Pengangkat Tong Belakang dan Lampu Pengaman", "後部リフターと安全灯火", "Lève-conteneur arrière et feux de sécurité"],
      [
        "A hydraulic bin lifter on the rear loading sill grabs and tips wheeled municipal refuse carts safely into the hopper, flanked by red/amber LED safety tail lights and crew grab handles.",
        "安裝在後進料檻上的液壓翻桶舉臂可安全抓舉並傾倒帶輪市政垃圾桶，兩側配有高亮度紅黃色 LED 警示尾燈與人員扶手。",
        "Pengangkat tong hidrolik di ambang belakang mencengkeram dan menuang tempat sampah beroda dengan aman ke corong, didampingi lampu belakang pengaman dan pegangan kru.",
        "後部ステップ付近の油圧リフターがキャスター付きごみ容器を安全に持ち上げて投入し、両脇のLEDテールランプと手すりが作業安全を守ります。",
        "Le lève-conteneur hydraulique sur le seuil arrière saisit et bascule les bacs roulants dans la trémie, entouré de feux de sécurité LED et de poignées."
      ], []
    ),
  },
};
