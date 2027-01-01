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


// v83: Transportation — skid steer loader (山貓車)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("skidSteer");
}

MECHS.skidSteer = {
  icon: "🚜", color: "#f97316",
  name: L(
    "Skid Steer Loader (Bobcat)",
    "山貓車（滑移裝載機）",
    "Skid Steer Loader (Bobcat)",
    "スキッドステアローダー（ボブキャット）",
    "Chargeuse compacte (Skid Steer)"
  ),
  sub: L(
    "Hydrostatic tandem pump · Independent chain-case drives · Zero-radius skid steering · Quick-attach boom",
    "雙聯靜液壓泵・左右獨立鏈條箱傳動・原地滑移轉向・快換式舉升臂",
    "Pompa hidrostatik tandem · Rantai kiri/kanan independen · Kemudi selip nol-radius · Pelat cepat ganti",
    "タンデム静油圧ポンプ・左右独立チェーン駆動・超信地旋回・クイックアタッチ",
    "Pompe hydrostatique tandem · Chaînes indépendantes · Pivot sur place · Attache rapide"
  ),
  summary: L(
    "A skid steer loader—commonly nicknamed a Bobcat—is a compact, agile utility machine built to excavate, haul, and load material in tight construction sites. Unlike a car, its four wheels sit on rigid non-steering axles. A rear diesel engine drives a tandem hydrostatic pump that powers two independent hydraulic drive motors—one for the left side and one for the right. Inside sealed oil-bath chain cases, roller chains and sprockets lock each side's front and rear wheels to spin in unison. By driving one side forward and the other in reverse, the tires skid across the ground so the loader can maneuver and spin 360 degrees in its own length. Twin rear-pivoted lift arms, hydraulic lift and tilt cylinders, and a quick-attach plate let one operator dig, lift, dump, and swap attachments in seconds.",
    "山貓車（正式名稱為滑移裝載機）是一種體積緊湊、轉向極為靈活的工程機具，專為狹窄工地的挖掘、搬運與裝料而設計。與一般汽車不同，它的四個輪子裝在不會轉向的固定車軸上。車尾柴油引擎驅動雙聯靜液壓泵，分別供油給左、右兩具獨立液壓驅動馬達；密封油浴式鏈條箱內的滾子鏈條與鏈輪，將同側前後輪鎖定同步轉動。只要讓一側往前、另一側往後反轉，輪胎便在地面滑移，使整台車能在自身車長內原地旋轉 360 度。配合後座鉸接的雙舉升臂、舉升與傾斜油壓缸以及快換板，駕駛能迅速完成鏟掘、舉高、倒料與更換各種屬具。",
    "Skid steer loader—sering dijuluki Bobcat—adalah alat berat kompak dan lincah untuk menggali dan memuat material di lokasi sempit. Keempat rodanya terpasang pada poros kaku tanpa setir. Mesin diesel belakang memutar pompa hidrostatik tandem yang menggerakkan dua motor hidrolik independen untuk sisi kiri dan kanan. Rantai rol dan sproket dalam kotak rantai tertutup mengunci roda depan dan belakang tiap sisi agar berputar serempak. Dengan memutar satu sisi maju dan sisi lain mundur, ban bergeser sehingga mesin berputar 360 derajat di tempat. Lengan angkat kembar, silinder angkat dan miring, serta pelat pasang cepat memudahkan penggalian, penuangan, dan penggantian alat.",
    "スキッドステアローダー（通称ボブキャット）は、狭い建設現場で掘削や積込みをこなす小型で俊敏な作業車です。通常の車と異なり4輪は操舵しない固定軸に付いています。後部ディーゼルエンジンがタンデム静油圧ポンプを回し、左右独立の油圧走行モーターを駆動します。密閉チェーンケース内のローラーチェーンとスプロケットが片側前後輪を同期回転させ、左右を逆転させるとタイヤが横滑りしてその場で360度旋回できます。後部支点の双腕リフトアーム、リフト・チルトシリンダー、クイックアタッチ板により、掘削・上昇・排土・アタッチメント交換を素早く行えます。",
    "Une chargeuse compacte « skid steer » (souvent appelée Bobcat) est un engin agile conçu pour excaver et charger dans les chantiers étroits. Ses quatre roues reposent sur des essieux fixes sans direction. Le moteur diesel arrière entraîne une pompe hydrostatique tandem alimentant deux moteurs hydrauliques indépendants gauche et droite. Dans chaque carter à bain d'huile, des chaînes à rouleaux et pignons synchronisent les roues avant et arrière d'un même côté. En inversant un côté par rapport à l'autre, les pneus ripent au sol pour pivoter sur place à 360 degrés. Les bras de levage, vérins de levage et cavage et l'attache rapide permettent de creuser, lever, benner et changer d'outil en quelques secondes."
  ),
  facts: [
    L("Agile zero-radius turning: counter-rotating left and right wheels lets an agile skid steer maneuver and spin 360° inside its own footprint—about 2.1 m wide.",
      "零半徑原地迴轉：左右輪反轉即可在自身投影範圍內原地旋轉 360°，機身寬度僅約 1.7–2.1 公尺。",
      "Putaran nol-radius: memutar roda kiri dan kanan berlawanan memungkinkan mesin berputar 360° di tempatnya sendiri.",
      "ゼロ半径旋回：左右輪の逆転により、自車の全長内（車幅約1.7〜2.1 m）でその場360度旋回が可能です。",
      "Rayon de braquage nul : la contre-rotation gauche/droite permet de pivoter à 360° dans sa propre empreinte."),
    L("Tandem hydrostatic closed-loop drive: coupled tandem swashplate pumps reverse oil flow smoothly without a mechanical gearbox or clutch.",
      "閉迴路靜液壓驅動：可變排量斜盤泵直接改變油流方向與流量，無需機械變速箱或離合器即可無段前後切換。",
      "Penggerak hidrostatik tertutup: pompa pelat miring variabel membalik aliran oli mulus tanpa girboks atau kopling.",
      "閉回路静油圧駆動：可変容量斜板ポンプが油の向きと流量を連続制御するため、変速機やクラッチが不要です。",
      "Transmission hydrostatique en boucle fermée : les pompes à plateau incliné inversent le flux sans boîte de vitesses ni embrayage."),
    L("One carrier, dozens of tools: universal quick-attach plates let operators excavate with a toothed bucket, then swap to forks, augers, or breakers in under a minute.",
      "一機多用：標準快換板加上副液壓快速接頭，不到一分鐘就能把鏟斗換成貨叉、螺旋鑽土機或破碎錘。",
      "Satu mesin banyak alat: pelat pasang cepat dan kopler hidrolik bantu mengganti bucket dengan garpu, bor tanah, atau pemecah beton dalam semenit.",
      "1台で多用途：汎用クイックアタッチと補助油圧カプラにより、バケットからフォークやオーガー、ブレーカーへ1分未満で交換できます。",
      "Un porteur, des dizaines d'outils : l'attache rapide universelle et les coupleurs auxiliaires échangent godet, fourches, tarière ou brise-roche en une minute."),
  ],
  steps: [
    S(["Engine Drives the Hydrostatic Pumps", "引擎驅動雙聯靜液壓泵", "Mesin Memutar Pompa Hidrostatik", "エンジンが静油圧ポンプを駆動", "Le moteur entraîne les pompes hydrostatiques"],
      ["The rear diesel engine spins the tandem variable-displacement hydrostatic pumps, pressurizing hydraulic oil for both left and right closed-loop drive circuits.",
       "車尾柴油引擎帶動雙聯可變排量靜液壓泵，分別為左、右兩套閉迴路行走液壓系統建立高壓油流。",
       "Mesin diesel belakang memutar pompa hidrostatik tandem berkapasitas variabel, memberi tekanan oli untuk sirkuit penggerak kiri dan kanan.",
       "後部ディーゼルエンジンがタンデム可変静油圧ポンプを回し、左右の閉回路走行油圧ラインへ圧油を供給します。",
       "Le moteur diesel arrière entraîne les pompes hydrostatiques tandem à cylindrée variable, pressurisant les circuits d'avancement gauche et droit."]),
    S(["Independent Left/Right Chain-Case Drive", "左右獨立馬達經鏈條箱傳動", "Penggerak Rantai Kiri/Kanan Independen", "左右独立モーターとチェーン駆動", "Transmission indépendante par carters à chaînes"],
      ["Two independent hydrostatic motors drive roller chains and sprockets inside sealed left and right chain cases, locking each side's wheels to rotate in unison.",
       "左、右兩具獨立液壓馬達驅動密封鏈條箱內的滾子鏈條與鏈輪，讓同側前後輪鎖定同步轉動。",
       "Dua motor hidrostatik independen memutar rantai rol dan sproket di dalam kotak rantai kiri dan kanan, mengunci roda tiap sisi berputar serempak.",
       "左右独立の静油圧モーターが密閉チェーンケース内のチェーンとスプロケットを回し、片側の前後輪を同期回転させます。",
       "Deux moteurs hydrostatiques indépendants entraînent les chaînes et pignons des carters gauche et droit, synchronisant les roues de chaque côté."]),
    S(["Skid Steering: Counter-Rotation Spin", "滑移轉向：左右反轉原地旋轉", "Kemudi Selip: Putar Berlawanan di Tempat", "滑走操舵：左右逆転でその場旋回", "Direction par ripage : pivot sur place"],
      ["Pushing the left lever forward and right lever back drives the two sides in opposite directions, skidding the fixed-axle tires to maneuver and spin 360° in place.",
       "左操縱桿前推、右操縱桿後拉時，左右輪反向轉動，讓固定軸輪胎在地面滑移，使機身靈活原地旋轉 360 度。",
       "Mendorong tuas kiri maju dan tuas kanan mundur memutar kedua sisi berlawanan arah, membuat ban bergeser dan mesin berputar 360° di tempat.",
       "左レバーを前、右レバーを後ろに倒すと左右輪が逆転し、固定軸タイヤが滑ってその場で360度旋回できます。",
       "Pousser le levier gauche en avant et le droit en arrière inverse les deux côtés : les pneus ripent et l'engin pivote à 360° sur place."]),
    S(["Bucket Digs In & Curls Load", "鏟斗切入土堆，傾斜缸收斗", "Bucket Menggali & Menggulung Muatan", "バケット掘削とチルト抱え込み", "Cavage et remplissage du godet"],
      ["All four wheels push the toothed bucket into the soil pile while twin hydraulic tilt cylinders retract to curl the bucket upward and excavate a heaped load.",
       "四輪齊推帶齒鏟斗切入土堆，同時兩支傾斜油壓缸縮回讓鏟斗上仰收斗，順利掘起滿滿一斗土石。",
       "Keempat roda mendorong bucket bergigi masuk ke tumpukan tanah sementara silinder miring menarik bucket ke atas untuk menggali muatan penuh.",
       "4輪の推進力で爪付きバケットを土砂へ押し込み、2本のチルトシリンダーが縮んでバケットを抱え込み満杯に掘削します。",
       "Les quatre roues poussent le godet denté dans le tas tandis que les vérins de cavage se rétractent pour relever et remplir le godet."]),
    S(["Lift Cylinders Raise Arms with Load", "舉升油壓缸頂起雙臂舉高負載", "Silinder Angkat Menaikkan Lengan", "リフトシリンダーが双腕を上昇", "Les vérins de levage montent les bras"],
      ["Twin hydraulic lift cylinders extend in unison to pivot the rear-mounted loader arms upward, hoisting the full bucket high while the rear counterweight balances the load.",
       "兩支舉升油壓缸同步伸出，頂起後塔鉸接的雙舉升臂將滿載鏟斗高高舉起，車尾配重則穩穩平衡前方載重。",
       "Sepasang silinder angkat memanjang serempak untuk mengangkat lengan loader yang berporos di belakang, sementara pemberat belakang menyeimbangkan beban.",
       "2本のリフトシリンダーが同期して伸び、後部支点のリフトアームと満載バケットを高く持ち上げ、後部カウンターウェイトが釣合いを保ちます。",
       "Les deux vérins de levage s'étendent de concert pour lever les bras articulés à l'arrière pendant que le contrepoids équilibre la charge."]),
    S(["Dump Load & Quick-Attach Tool Swap", "前傾倒料，快換板可迅速換裝工具", "Tuang Muatan & Ganti Alat Cepat", "排土とクイックアタッチ交換", "Bennage et changement rapide d'outil"],
      ["Extending the tilt cylinders tips the bucket forward to dump material cleanly; unlocking the quick-attach levers lets the agile loader swap buckets for forks or augers in seconds.",
       "傾斜油壓缸伸出使鏟斗前傾俐落倒出物料；鬆開快換板雙鎖桿後，這台靈活機具數秒內就能換裝貨叉或螺旋鑽。",
       "Memanjangkan silinder miring menunggingkan bucket untuk menuang muatan; membuka tuas pelat cepat ganti memungkinkan penggantian alat dalam hitungan detik.",
       "チルトシリンダーを伸ばすとバケットが前傾して排土します。クイックアタッチのレバーを外せば数秒でフォークやオーガーに換装できます。",
       "L'extension des vérins de cavage bascule le godet pour benner ; déverrouiller les leviers d'attache rapide permet de changer d'outil en quelques secondes."]),
  ],
  bi: {
    analogy: [
      "把山貓車想像成一艘用雙槳划行的橡皮艇：左、右兩側輪子各有獨立馬達，兩支手把就是左右船槳；兩槳一起往前划就直行，左槳往前、右槳往後划就能原地打轉 360 度！後面的大鐵塊配重像翹翹板另一端，讓前面雙臂舉起滿滿土石時車尾也不會翹起來。",
      "Picture a skid steer like a rowboat with two oars: each side's wheels have their own hydraulic motor controlled by its own lever. Push both levers forward to go straight, or push one forward and pull one back to spin 360° on the spot—while the heavy rear counterweight acts like the far end of a seesaw to keep the nose from tipping.",
    ],
    glossary: [
      ["滑移裝載機（山貓車）", "skid steer loader", "四輪固定軸、靠左右輪速差滑移實現原地轉向的緊湊型工程機具", "a compact fixed-axle utility loader that turns in place by counter-rotating left and right wheels"],
      ["雙聯靜液壓泵", "tandem hydrostatic pump", "兩具串聯於引擎飛輪的可變排量斜盤泵，分別驅動左右行走迴路", "two coupled variable-displacement swashplate pumps supplying independent left and right drive loops"],
      ["靜液壓行走馬達", "hydrostatic drive motor", "將高壓液壓油轉為高扭力旋轉輸出的左右獨立驅動馬達", "an independent high-torque hydraulic motor driving each side's wheels forward or in reverse"],
      ["油浴式鏈條箱", "oil-bath chain case", "車身兩側密封鋼箱，以機油全時潤滑內部重載鏈條與鏈輪", "a sealed steel housing filled with oil that continuously lubricates the drive chains and sprockets"],
      ["滾子鏈條與鏈輪", "roller chain & sprocket", "鎖定同側前後短軸同步旋轉的高強度鏈條傳動組件", "heavy-duty chains and toothed wheels locking each side's front and rear stub axles to spin in unison"],
      ["防翻滾／防落物安全駕駛室", "ROPS / FOPS cab cage", "保護駕駛免受翻車擠壓與上方落物撞擊的管鋼安全籠", "a certified tubular steel protective structure shielding the operator from roll-overs and falling debris"],
      ["雙舉升臂（動臂）", "loader lift arms", "從車尾塔架鉸接向前跨越駕駛室兩側的箱型焊接鋼舉升雙臂", "twin rear-pivoted box-section steel booms straddling the cab to hoist the front bucket"],
      ["舉升與傾斜油壓缸", "lift & tilt cylinders", "分別負責頂起舉升臂與控制鏟斗收斗／前傾倒料的雙作用油壓缸", "double-acting hydraulic cylinders that raise the boom arms and curl or dump the bucket"],
      ["通用快換連接板", "quick-attach (Bob-Tach) plate", "以雙彈簧楔形鎖桿快速夾緊並更換鏟斗、貨叉或鑽土機的前端介面", "a universal wedge-lock mounting interface for swapping buckets, forks, or augers in seconds"],
      ["車尾配重塊", "counterweight", "安裝於後軸後方、用以平衡前方滿載鏟斗傾覆力矩的鑄鐵重塊", "a heavy rear cast-iron mass balancing the weight of a loaded front bucket"],
    ],
  },
  parts: {
    chassis: P("#f97316",
      ["Mainframe Chassis & Counterweight", "剛性車架與車尾配重", "Rangka Utama & Pemberat", "メインフレームとカウンターウェイト", "Châssis rigide et contrepoids"],
      ["Welded heavy steel lower mainframe tub that houses the drive components, with a cast-iron rear counterweight balancing heavy front bucket loads.",
       "焊接重型鋼板下車體主架，容納傳動組件，車尾配鑄鐵配重塊以平衡前方鏟斗滿載時的傾覆力矩。",
       "Rangka baja las kokoh tempat komponen penggerak, dilengkapi pemberat besi cor di belakang untuk menyeimbangkan beban bucket.",
       "駆動装置を収める強固な溶接鋼製フレームと、前方バケット荷重と釣合う後部鋳鉄カウンターウェイトです。",
       "Châssis inférieur en acier soudé abritant la transmission, muni d'un contrepoids arrière en fonte équilibrant le godet."],
      [["Thick belly pan shields hydraulic lines and chain cases from rocks and debris.", "厚實底盤護板可保護液壓管路與鏈條箱免受石塊撞擊。", "Pelat bawah tebal melindungi selang hidrolik dari batu.", "厚いアンダーガードが岩石から油圧配管を守ります。", "Le blindage inférieur protège les flexibles des roches."]]),
    cab: P("#334155",
      ["ROPS/FOPS Operator Cab & Controls", "ROPS/FOPS 安全駕駛室與雙搖桿", "Kabin ROPS/FOPS & Tuas Kontrol", "ROPS/FOPSキャブと操縦レバー", "Cabine ROPS/FOPS et commandes"],
      ["Certified roll-over and falling-object protective tubular cage with side mesh screens, suspension seat, safety lap bar, and twin joystick/T-bar controls.",
       "具防翻滾與防落物認證的管鋼安全籠，附側網、避震座椅、安全壓桿及左右雙搖桿／T 型操縱桿。",
       "Rangka pelindung anti-guling dan benda jatuh dengan jaring samping, kursi suspensi, palang pengaman, dan tuas kendali kembar.",
       "転倒・落下物保護構造のキャブケージに、サスペンションシート、安全バー、左右ジョイスティックを備えます。",
       "Cage tubulaire anti-retournement et anti-chute d'objets avec grilles latérales, siège suspendu, barre de sécurité et joysticks."],
      [["The safety lap bar must be lowered before the hydraulic interlock unlocks drive and boom controls.", "安全壓桿必須放下，液壓安全聯鎖才會解鎖行走與舉臂功能。", "Palang pengaman harus diturunkan agar pengunci hidrolik terbuka.", "安全バーを下げないと油圧インターロックが解除されません。", "La barre de sécurité doit être abaissée pour déverrouiller l'hydraulique."]]),
    engine: P("#64748b",
      ["Rear Diesel Engine & Tandem Pump", "後置柴油引擎與雙聯靜液壓泵", "Mesin Diesel & Pompa Tandem", "後部ディーゼルエンジンとタンデムポンプ", "Moteur diesel arrière et pompe tandem"],
      ["Transverse rear diesel engine directly coupled to a tandem variable-displacement hydrostatic pump plus gear pump for the loader boom circuit.",
       "橫置於車尾的柴油引擎直接耦合雙聯可變排量靜液壓泵，並附齒輪泵供應舉升臂與傾斜油壓迴路。",
       "Mesin diesel melintang di belakang terhubung langsung ke pompa hidrostatik tandem dan pompa roda gigi untuk lengan angkat.",
       "後部横置きディーゼルエンジンがタンデム可変静油圧ポンプと作業機用ギアポンプを直結駆動します。",
       "Moteur diesel transversal couplé directement à la pompe hydrostatique tandem et à la pompe d'équipement."],
      [["Mounting the engine behind the rear axle also acts as natural counterweight.", "引擎置於後軸後方，同時提供天然配重效果。", "Posisi mesin di belakang poros juga berfungsi sebagai pemberat alami.", "後軸後方に搭載することで自然なカウンターウェイトにもなります。", "Placer le moteur derrière l'essieu arrière ajoute un contrepoids naturel."]]),
    driveMotors: P("#0ea5e9",
      ["Twin Hydrostatic Drive Motors", "左右雙靜液壓行走馬達", "Motor Penggerak Hidrostatik Kembar", "左右静油圧走行モーター", "Deux moteurs hydrostatiques"],
      ["Two high-torque hydraulic drive motors—one for the left side and one for the right—receiving independent pressurized oil flow from the tandem pump.",
       "左右各一具高扭力液壓行走馬達，分別接收雙聯泵獨立送出的高壓油流，可各自正轉、反轉或調速。",
       "Dua motor hidrolik torsi tinggi—kiri dan kanan—menerima aliran oli bertekanan independen dari pompa tandem.",
       "左右それぞれに高トルク油圧走行モーターを備え、タンデムポンプから独立した圧油を受けて正逆転します。",
       "Deux moteurs hydrauliques à fort couple (gauche et droite) alimentés indépendamment par la pompe tandem."],
      [["Reversing oil flow to one motor reverses that side's wheels instantly with zero gear shifting.", "反轉單側油流即可瞬間反轉該側車輪，完全無需換檔。", "Membalik aliran oli ke satu motor langsung memutar balik roda sisi itu.", "片側への油流を逆転するだけで変速なしに即座に逆転します。", "Inverser le flux d'un moteur inverse immédiatement les roues de ce côté."]]),
    chainCases: P("#475569",
      ["Left & Right Chain Cases", "左右密封鏈條箱（滾子鏈與鏈輪）", "Kotak Rantai Kiri & Kanan", "左右チェーンケース（チェーンとスプロケット）", "Carters à chaînes gauche et droit"],
      ["Sealed oil-bath steel housings on both sides containing heavy roller chains and sprockets that transfer motor torque to both front and rear stub axles.",
       "車身左右兩側的油浴密封鋼箱，內部以重載滾子鏈條與鏈輪將馬達扭力同時傳給前、後短軸。",
       "Rumah baja tertutup berisi oli di kedua sisi dengan rantai rol dan sproket untuk menyalurkan torsi ke poros depan dan belakang.",
       "両側面の油浴密閉ケース内で、極太ローラーチェーンとスプロケットが前後車軸へトルクを伝達します。",
       "Carters étanches à bain d'huile abritant les chaînes à rouleaux et pignons reliant chaque moteur aux deux essieux."],
      [["Continuous oil bath keeps the heavy-duty chains lubricated for thousands of hours.", "全時油浴潤滑讓重載鏈條可穩定運轉數千小時。", "Rendaman oli menjaga rantai tetap terlumasi ribuan jam kerja.", "常時油浴潤滑により数千時間の耐久性を確保します。", "Le bain d'huile permanent lubrifie les chaînes pendant des milliers d'heures."]]),
    wheels: P("#1f2937",
      ["Four Fixed-Axle Wheels", "四個固定軸重載輪胎", "Empat Roda Poros Kaku", "4輪固定軸タイヤ", "Quatre roues sur essieux fixes"],
      ["Four deep-lug skid-steer tires mounted on rigid non-steering stub axles; left and right pairs rotate independently and skid sideways during turns.",
       "裝在固定不轉向短軸上的四條深花紋重載胎；左右兩對各自同步旋轉，轉彎時透過滑移完成原地迴轉。",
       "Empat ban tapak dalam pada poros kaku tanpa setir; pasangan kiri dan kanan berputar independen dan bergeser saat berbelok.",
       "操舵しない固定短軸に装着された4本の深溝タイヤで、左右対が独立回転し旋回時に横滑りします。",
       "Quatre pneus à crampons profonds sur essieux rigides ; les paires gauche et droite tournent indépendamment et ripent en virage."],
      [["Short wheelbase minimizes tire scrubbing force during zero-radius spins.", "短軸距設計能大幅降低原地迴轉時的輪胎橫向摩擦阻力。", "Jarak sumbu roda pendek mengurangi gesekan ban saat berputar di tempat.", "短いホイールベースが旋回時のタイヤ横滑り抵抗を抑えます。", "L'empattement court limite le frottement des pneus lors du pivot sur place."]]),
    liftArms: P("#e2e8f0",
      ["Twin Loader Lift Arms & Towers", "雙舉升臂與後支點塔架", "Lengan Angkat Kembar & Menara", "双腕リフトアームと後部タワー", "Bras de levage jumelés et tours arrière"],
      ["Box-section welded steel loader arms pivoting from rear vertical towers, straddling the cab with a front cross-tube and side linkage for high reach.",
       "從車尾立塔鉸接向前跨越駕駛室兩側的箱型焊接鋼舉升臂，搭配橫樑與側連桿確保高舉平穩。",
       "Lengan baja kotak yang berporos di menara belakang, mengapit kabin dengan palang penghubung untuk jangkauan tinggi.",
       "後部タワーを支点にキャブ両側を跨ぐ箱型溶接リフトアームで、クロスチューブとリンクが剛性を高めます。",
       "Bras en acier caisson articulés sur les tours arrière, encadrant la cabine avec une traverse de rigidité."],
      [["Rear pivot placement keeps the operator well behind the heavy front load.", "後置支點讓駕駛室安全位於前方重載之後。", "Poros belakang menjaga operator tetap aman di belakang beban.", "後部支点配置により操縦者が常に荷重の後方に位置します。", "Le pivot arrière garde l'opérateur à l'abri derrière la charge."]]),
    liftCyls: P("#0284c7",
      ["Twin Hydraulic Lift Cylinders", "雙舉升油壓缸", "Silinder Angkat Hidrolik Kembar", "ツインリフト油圧シリンダー", "Deux vérins de levage hydrauliques"],
      ["Two double-acting hydraulic cylinders pinned between the lower rear frame lugs and mid-boom clevises, extending in unison to raise the loader arms.",
       "兩支雙作用油壓缸，下端鉸接車架後下方耳座、上端連接舉升臂中段，同步伸出即可舉高雙臂。",
       "Dua silinder hidrolik kerja ganda yang terhubung antara rangka bawah dan tengah lengan untuk menaikkan boom secara serempak.",
       "下部フレームとアーム中腹を結ぶ2本の複動油圧シリンダーが同期伸長し、アームを持ち上げます。",
       "Deux vérins double effet articulés entre le châssis inférieur et les bras, s'étendant de concert pour lever la charge."],
      [["Operating pressures reach 200–230 bar to lift over a ton of soil cleanly.", "工作油壓可達 200–230 bar，輕鬆舉起逾一公噸土石。", "Tekanan kerja mencapai 200–230 bar untuk mengangkat lebih dari satu ton.", "作動圧200〜230 barで1トン超の土砂を持ち上げます。", "La pression atteint 200 à 230 bar pour soulever plus d'une tonne."]]),
    tiltCyls: P("#38bdf8",
      ["Twin Hydraulic Tilt Cylinders", "雙傾斜（收斗／倒料）油壓缸", "Silinder Miring Hidrolik Kembar", "ツインチルト油圧シリンダー", "Deux vérins de cavage hydrauliques"],
      ["Two double-acting cylinders mounted on the front boom knuckles that retract to curl the bucket upward for digging and extend to tip and dump the load.",
       "裝於舉升臂前端彎節上的兩支雙作用油壓缸，縮回時收斗鏟土、伸出時前傾倒料。",
       "Dua silinder kerja ganda di ujung lengan yang menarik bucket ke atas saat menggali dan mendorongnya ke depan saat menuang.",
       "アーム先端に装着された2本の複動シリンダーで、縮むと掘削抱え込み、伸びると前傾排土を行います。",
       "Deux vérins double effet en bout de bras qui se rétractent pour caver et s'étendent pour benner la charge."],
      [["High breakout force at the bucket edge comes directly from tilt cylinder leverage.", "鏟斗刃口的強大掘起力主要來自傾斜油壓缸的槓桿力矩。", "Gaya gali besar di tepi bucket berasal dari tuas silinder miring.", "バケット刃先の強い掘削力はチルトシリンダーのてこ比から生まれます。", "La force d'arrachement provient directement du bras de levier des vérins de cavage."]]),
    quickAttach: P("#eab308",
      ["Quick-Attach (Bob-Tach) Plate", "快換連接板（Bob-Tach）", "Pelat Pasang Cepat (Bob-Tach)", "クイックアタッチプレート", "Tablier d'attache rapide (Bob-Tach)"],
      ["Universal wedge-lock mounting interface with upper lip and twin spring-loaded locking levers that clamp buckets, forks, or augers rigidly to the boom.",
       "具上勾緣與兩支彈簧楔形鎖桿的通用快換介面，可將鏟斗、貨叉或鑽土機緊密鎖固於舉升臂前端。",
       "Antarmuka pengunci baji universal dengan bibir atas dan dua tuas pengunci pegas untuk memasang berbagai alat dengan cepat.",
       "上部フックと2本のくさびロックレバーを備えた汎用インターフェースで、各種アタッチメントを確実に固定します。",
       "Interface universelle à coins avec lèvre supérieure et deux leviers à ressort verrouillant godets, fourches ou tarières."],
      [["The sloped lower wedges self-tighten under load so attachments stay rattle-free.", "下方斜面楔塊在受力時會自動鎖緊，避免屬具鬆動晃動。", "Baji miring mengencang sendiri saat menerima beban.", "テーパーくさびが荷重下で自動締付しガタを防ぎます。", "Les coins inclinés se resserrent sous charge sans jeu."]]),
    bucket: P("#475569",
      ["Excavating Bucket & Teeth", "帶齒挖掘鏟斗", "Bucket Gali & Gigi Baja", "爪付き掘削バケット", "Godet d'excavation à dents"],
      ["Reinforced curved steel scoop with welded side cutters, hardened bolt-on cutting edge, and forged digging teeth to penetrate packed dirt and gravel.",
       "強化弧形鋼板鏟斗，配備側切刀、可更換硬化刃口與鍛造掘土齒，輕鬆切入壓實泥土與碎石。",
       "Sekop baja lengkung diperkuat dengan pemotong samping, tepi potong baja keras, dan gigi tempa untuk menembus tanah padat.",
       "補強湾曲鋼板にサイドカッター、交換式カッティングエッジ、鍛造ツースを備えた掘削バケットです。",
       "Godet en acier renforcé muni de lames latérales, d'une lame d'usure boulonnée et de dents forgées."],
      [["Replaceable bolt-on teeth take the wear instead of the main bucket shell.", "可更換螺栓式斗齒承受主要磨耗，保護鏟斗主體。", "Gigi baut yang dapat diganti menahan keausan utama.", "交換可能なボルト式ツースが本体の摩耗を防ぎます。", "Les dents boulonnées remplaçables absorbent l'usure."]]),
    hydraulics: P("#ef4444",
      ["Hydraulic Tank, Valve & Aux Lines", "液壓油箱、控制閥與副油路", "Tangki Hidrolik, Katup & Selang Bantu", "作動油タンク・制御弁・補助配管", "Réservoir, distributeur et lignes auxiliaires"],
      ["Hydraulic oil reservoir, multi-spool control valve bank, and rigid steel auxiliary lines routed down the lift arm to quick-connect couplers for powered tools.",
       "液壓油箱、多聯控制閥組，以及沿舉升臂佈設至前端快速接頭的副液壓硬管，可供油驅動破碎錘或螺旋鑽。",
       "Tangki oli hidrolik, blok katup kontrol multi-spool, dan pipa baja bantu di sepanjang lengan menuju kopler cepat untuk alat bertenaga hidrolik.",
       "作動油タンク、マルチスプール制御弁、およびアーム沿いに先端カプラへ伸びる補助油圧配管です。",
       "Réservoir d'huile, distributeur multi-tiroirs et conduites rigides longeant le bras jusqu'aux coupleurs auxiliaires."],
      [["Auxiliary quick-couplers deliver high-flow oil directly to hydraulic hammers, sweepers, or augers.", "前端副液壓快速接頭可直接供應高流量液壓油給破碎錘、掃地機或螺旋鑽。", "Kopler cepat menyalurkan aliran oli tinggi ke pemecah beton atau bor tanah.", "補助カプラからブレーカーやスイーパーへ高流量圧油を供給できます。", "Les coupleurs rapides alimentent marteaux hydrauliques, balayeuses ou tarières."]]),
  },
};


// v84: Transportation — truck-mounted mobile crane (吊車 / 汽車起重機)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("truckCrane");
}

MECHS.truckCrane = {
  icon: "🏗️", color: "#eab308",
  name: L(
    "Truck-Mounted Mobile Crane",
    "吊車（汽車起重機）",
    "Mobile Crane Truk (Derek)",
    "トラッククレーン（移動式クレーン）",
    "Grue mobile sur camion"
  ),
  sub: L(
    "Hydraulic outriggers · Slewing ring · Multi-section telescopic boom · Hoist winch & load-moment balance",
    "液壓外伸支腿・迴轉支承・多節伸縮吊臂・捲揚機與力矩平衡",
    "Penopang hidrolik · Cincin putar · Boom teleskopik · Winch & keseimbangan momen",
    "油圧アウトリガー・旋回輪・多段伸縮ブーム・ウインチと荷重モーメント釣合い",
    "Stabilisateurs hydrauliques · Couronne d'orientation · Flèche télescopique · Treuil & équilibre"
  ),
  summary: L(
    "A truck-mounted mobile crane combines a multi-axle road carrier with a rotating hydraulic lifting superstructure that can travel between job sites and set up in minutes. Before lifting, four hydraulic outriggers telescope outward and jack the carrier level off its tires, creating a wide support base so the crane will not overturn. Above the carrier deck, a geared slewing ring lets a hydraulic motor slew the entire superstructure—complete with crane cab, rear counterweight, and hoist winch—through 360 degrees. A luffing cylinder raises the base boom while an internal telescoping cylinder extends three nested boom sections. Multi-part wire rope runs from the winch drum over boom-head sheaves down to the hook block, balancing heavy loads safely against the counterweight without risk of overturning.",
    "汽車起重機（俗稱吊車）將多軸公路載重底盤與可 360 度旋轉的液壓吊重上車結合，能直接行駛於道路並在數分鐘內展開作業。起吊前，四支液壓外伸支腿向兩側伸出並垂直頂升，讓車輪離地並擴大支撐面積以防止傾覆。車台上方的大型齒輪迴轉支承讓油壓馬達平穩驅動整個上部迴轉體（含吊車駕駛室、車尾配重與捲揚機）水平旋轉。變幅油壓缸負責頂起主吊臂，內部伸縮油壓缸則依序推出三節巢狀內臂；多股鋼索自捲揚機捲筒繞過臂頭滑輪組連至吊鉤組，配合車尾配重與載重力矩限制器，安全平衡地完成高空起吊與精準定位。",
    "Mobile crane truk menggabungkan sasis truk multi-poros dengan superstruktur derek hidrolik yang dapat berputar 360 derajat. Sebelum mengangkat, empat penopang hidrolik memanjang ke samping dan mengangkat truk agar rata sehingga tidak terguling. Cincin putar bergigi memungkinkan motor hidrolik memutar seluruh superstruktur beserta kabin derek, pemberat belakang, dan winch. Silinder angkat menaikkan boom sementara silinder teleskopik memanjangkan tiga ruas boom bersarang. Tali baja dari drum winch melewati katrol ujung boom menuju blok kait untuk mengangkat beban berat secara stabil.",
    "トラッククレーン（移動式クレーン）は、多軸キャリア車台に360度旋回する油圧クレーン上部旋回体を搭載した作業車です。吊上げ前に4本のアウトリガーを張り出して車体を水平に持ち上げ、転倒を防ぎます。旋回輪と旋回モーターが運転室・カウンターウェイト・ウインチを備えた上部旋回体を滑らかに回転させます。起伏シリンダーがブームを起こし、内蔵伸縮シリンダーが3段の入れ子ブームを伸長。ウインチドラムからブーム先端シーブを経由したワイヤロープがフックブロックで重量物を安全に吊り上げます。",
    "Une grue mobile sur camion associe un châssis routier multi-essieux à une superstructure hydraulique orientable sur 360 degrés. Avant tout levage, quatre stabilisateurs hydrauliques se déploient et mettent le porteur de niveau afin d'empêcher tout renversement. Une couronne d'orientation dentée permet au moteur hydraulique de faire pivoter toute la superstructure, incluant cabine, contrepoids et treuil. Le vérin de relevage dresse la flèche tandis qu'un vérin télescopique déploie trois éléments emboîtés. Le câble multi-brins relié au treuil passe sur les poulies de tête jusqu'au moufle pour manutentionner la charge en sécurité."
  ),
  facts: [
    L("Outrigger stability: extending all four outriggers multiplies the tipping base width so the crane resists overturning under heavy side lifts.",
      "支腿穩固底座：四支外伸支腿完全展開後可大幅拓寬支撐跨距，讓吊車在側向重載時也不易傾覆。",
      "Stabilitas penopang: merentangkan keempat penopang memperlebar tumpuan agar crane tidak terguling saat mengangkat ke samping.",
      "アウトリガーの安定性：4本のアウトリガーを張り出すことで支持幅が大きく広がり、横向き吊上げ時の転倒を防ぎます。",
      "Stabilité par stabilisateurs : déployer les quatre stabilisateurs élargit l'assise afin d'empêcher la grue de basculer."),
    L("Load moment law: a crane's safe capacity drops rapidly as the boom extends farther out—the counterweight and load-moment indicator (LMI) keep the superstructure from overturning.",
      "力矩平衡法則：吊臂伸得越長、作業半徑越大，安全額定吊重就越低；配重與力矩限制器（LMI）共同守護上車不致傾覆。",
      "Hukum momen beban: kapasitas aman turun saat boom memanjang; pemberat dan indikator momen menjaga superstruktur tetap seimbang.",
      "荷重モーメントの法則：ブームを伸ばし作業半径が増えるほど定格荷重は低下し、カウンターウェイトと過負荷防止装置が安全を守ります。",
      "Loi du moment de charge : la capacité sûre diminue avec la portée ; le contrepoids et l'indicateur de moment évitent le basculement."),
    L("Multi-part winch reeving: looping wire rope through 4 falls between boom-head sheaves and hook block cuts winch line tension by 4× while letting the superstructure slew smoothly.",
      "多股鋼索滑輪倍力：捲揚機鋼索在臂頭滑輪與吊鉤組間繞行 4 股，可將單股鋼索張力降為四分之一，同時讓上車平穩迴轉。",
      "Penggandaan katrol winch: melilitkan tali baja 4 jalur antara katrol boom dan blok kait mengurangi tegangan tali hingga seperempat.",
      "多本掛けウインチ：ブーム先端シーブとフック間にワイヤを4本掛けすることで張力を4分の1に抑え、旋回体も安定します。",
      "Mouflage multi-brins du treuil : quatre brins entre les poulies de tête et le moufle divisent par quatre la tension du câble."),
  ],
  steps: [
    S(["Outriggers Extend & Level the Carrier", "四支外伸支腿展開並頂平車體", "Penopang Memanjang & Meratakan Truk", "アウトリガー張出しと車体水平化", "Déploiement des stabilisateurs"],
      ["Four H-style hydraulic outriggers telescope horizontally from the carrier chassis, then vertical jack cylinders press float pads into the ground to lift the tires clear and level the base.",
       "四支 H 型液壓外伸支腿自載重底盤向兩側水平伸出，接著垂直頂升油壓缸將支撐墊板壓向地面，把車輪頂離地面並將車台調平。",
       "Empat penopang hidrolik memanjang ke samping dari sasis truk, lalu dongkrak vertikal menekan bantalan ke tanah untuk mengangkat ban dan meratakan posisi.",
       "4本のH型アウトリガーが車台から横へ張り出し、垂直ジャッキがフロートパッドを接地させてタイヤを浮かせ車体を水平にします。",
       "Quatre stabilisateurs en H se déploient latéralement, puis les vérins verticaux appuient les patins au sol pour soulever et niveler le châssis."]),
    S(["Luffing Cylinder Raises the Boom", "變幅油壓缸頂起主吊臂", "Silinder Angkat Menaikkan Boom", "起伏シリンダーがブームを起こす", "Le vérin de relevage dresse la flèche"],
      ["The heavy-duty boom luffing (derrick) hydraulic cylinder extends from the turntable frame, pivoting the nested boom upward from its travel cradle to a steep working angle.",
       "大口徑變幅油壓缸自迴轉台伸出，將原本平放於行駛架上的主吊臂向上頂起至高仰角作業位置。",
       "Silinder pengangkat boom memanjang dari rangka meja putar, mengangkat boom dari posisi jalan menuju sudut kerja yang tinggi.",
       "大径の起伏シリンダーが旋回台から伸び、走行姿勢のブームを作業用の高い仰角まで起こします。",
       "Le vérin de relevage s'étend depuis la tourelle, redressant la flèche de sa position route vers un angle de travail élevé."]),
    S(["Telescoping Cylinder Extends Boom Sections", "伸縮油壓缸推出多節吊臂", "Silinder Teleskopik Memanjangkan Ruas Boom", "伸縮シリンダーが多段ブームを伸長", "Télescopage des sections de flèche"],
      ["Pressurized oil drives the internal telescoping hydraulic cylinder inside the base boom, sliding three nested box-section inner booms smoothly outward for high reach.",
       "高壓液壓油驅動主臂內部的伸縮油壓缸，將三節巢狀箱型內臂依序平穩向外推出，大幅增加作業高度與半徑。",
       "Oli bertekanan mendorong silinder teleskopik di dalam boom utama sehingga tiga ruas boom bersarang meluncur keluar dengan mulus.",
       "圧油がベースブーム内蔵の伸縮シリンダーを押し出し、3段の入れ子角形ブームを滑らかに伸長させて高い揚程を得ます。",
       "L'huile sous pression actionne le vérin interne qui fait coulisser les trois éléments emboîtés vers l'extérieur pour gagner en portée."]),
    S(["Winch Hoists the Hook & Picks the Load", "捲揚機收放鋼索，吊鉤起吊重物", "Winch Menurunkan Kait & Mengangkat Beban", "ウインチがフックで荷を吊上げる", "Le treuil lève le crochet et la charge"],
      ["The hydraulic winch drum pays out wire rope over the boom-head sheaves to lower the hook block, then winds the multi-part reeving back in to hoist the rigged load cleanly off the ground.",
       "液壓捲揚機捲筒先放索讓吊鉤組經臂頭滑輪下降掛載，再反向收捲多股鋼索，將重物平穩吊離地面。",
       "Drum winch hidrolik mengulur tali baja melewati katrol ujung boom untuk menurunkan kait, lalu menggulungnya kembali agar beban terangkat mulus.",
       "油圧ウインチドラムがワイヤを繰り出してフックを下げ、玉掛け後に多本掛けワイヤを巻き上げて荷を地上から吊り上げます。",
       "Le treuil hydraulique déroule le câble sur les poulies de tête pour descendre le moufle, puis enroule le mouflage pour soulever la charge."]),
    S(["Slewing Ring Swings the Superstructure", "迴轉支承旋轉上車，擺臂移送吊載", "Cincin Putar Memutar Superstruktur", "旋回輪が上部旋回体をスイング", "Orientation de la superstructure"],
      ["The hydraulic slew motor turns its pinion gear against the toothed slewing ring bearing, slewing the entire superstructure, boom, and suspended load smoothly toward the target zone.",
       "迴轉油壓馬達帶動小齒輪嚙合大齒圈迴轉支承，平穩旋轉整個上部迴轉體、吊臂與懸吊重物至目標區上方。",
       "Motor putar hidrolik memutar roda gigi pinion pada cincin putar bergigi, mengayunkan seluruh superstruktur dan beban ke titik tujuan.",
       "旋回油圧モーターがピニオンで旋回輪歯車を駆動し、上部旋回体・ブーム・吊り荷を目標位置へ滑らかに旋回させます。",
       "Le moteur d'orientation entraîne son pignon sur la couronne dentée, faisant pivoter superstructure, flèche et charge vers la zone de pose."]),
    S(["Load Placed & Counterweight Stability Balance", "精準下放定位，配重平衡傾覆力矩", "Beban Diletakkan & Keseimbangan Pemberat", "荷の据付けとカウンターウェイト釣合い", "Pose de la charge et équilibre"],
      ["The winch lowers the load gently into position while the rear counterweight and wide outriggers counteract the forward load moment, preventing the crane from overturning.",
       "捲揚機精準放索將重物平穩下放就位；全程由車尾配重與寬大外伸支腿抵消前方載重力矩，確保吊車絕不傾覆。",
       "Winch menurunkan beban perlahan ke posisinya sementara pemberat belakang dan penopang lebar menyeimbangkan momen agar crane tidak terguling.",
       "ウインチが荷を静かに据え付けます。後部カウンターウェイトとアウトリガーが前方モーメントと釣り合い転倒を防ぎます。",
       "Le treuil dépose délicatement la charge tandis que contrepoids arrière et stabilisateurs équilibrent le moment de renversement."]),
  ],
  bi: {
    analogy: [
      "把汽車吊車想像成一位站在寬大腳架上的舉重選手：四支外伸支腿就像把雙腳張得比肩膀寬、穩穩踩死地面；迴轉支承像靈活的腰部可以 360 度轉身；多節伸縮吊臂就像能一節節抽長的釣魚竿，捲揚機則是手上的捲線器；而背後掛著的一大疊配重鐵塊，就是幫選手拉住重心、舉起重物也不會往前栽倒的秘密武器。",
      "Picture a mobile crane as a weightlifter standing on a wide tripod: the four outriggers plant wide feet firmly on the ground, the slewing ring is a rotating waist that turns 360°, the telescopic boom works like an extendable fishing rod with the winch as its reel, and the heavy rear counterweight acts like a backpack of bricks keeping the lifter from tipping forward.",
    ],
    glossary: [
      ["汽車起重機（吊車）", "truck-mounted mobile crane", "結合多軸道路底盤與可 360° 旋轉液壓伸縮吊臂的移動式起重機", "a road-going multi-axle carrier topped with a 360° rotating hydraulic telescopic crane"],
      ["外伸支腿", "hydraulic outriggers", "向兩側水平伸出並垂直頂升車體、擴大支撐跨距防傾覆的四支液壓腳", "four telescoping beams and vertical jacks that lift the carrier level and widen its tipping base"],
      ["迴轉支承", "slewing ring bearing", "承載整個上車重量並以大齒圈配合馬達實現 360° 水平迴轉的軸承", "a large geared bearing supporting the superstructure for smooth 360° horizontal rotation"],
      ["上部迴轉體", "superstructure (turntable)", "位於迴轉支承上方、整合吊車駕駛室、配重、捲揚機與吊臂支點的平台", "the rotating upper assembly carrying the crane cab, counterweight, winch, and boom pivot"],
      ["車尾配重塊", "counterweight slabs", "掛於上車尾端用以抵消前方吊載傾覆力矩的重型鑄鐵與混凝土疊塊", "heavy rear cast-iron and concrete slabs offsetting the forward tipping moment of the load"],
      ["變幅油壓缸", "luffing (derrick) cylinder", "安裝於迴轉台與主吊臂下方之間、控制吊臂仰角升降的大口徑油壓缸", "the large double-acting hydraulic cylinder that raises and lowers the boom elevation angle"],
      ["多節伸縮吊臂", "telescopic boom sections", "由外臂與三節巢狀內臂構成、靠內部油壓缸伸長以調整高度與半徑的吊臂", "nested box-section steel boom stages extended by an internal hydraulic telescoping cylinder"],
      ["液壓捲揚機", "hydraulic hoist winch", "以油壓馬達與減速機驅動有槽捲筒收放主起吊鋼索的機構", "a hydraulic drum assembly that winds and pays out wire rope to hoist and lower loads"],
      ["臂頭滑輪組與多股繞繩", "boom-head sheaves & reeving", "位於吊臂尖端引導多股鋼索倍力省力的溝槽鋼製滑輪組", "grooved steel pulleys at the boom tip routing multi-part wire rope to multiply lifting force"],
      ["載重力矩限制器（LMI）", "load moment indicator", "即時監控吊重與作業半徑、在接近傾覆安全線前發出警報的電腦系統", "a safety system monitoring load weight and radius so the crane stays below its tipping limit"],
    ],
  },
  parts: {
    carrier: P("#eab308",
      ["Multi-Axle Carrier & Road Cab", "多軸載重底盤與公路駕駛室", "Sasis Truk Multi-Poros & Kabin", "多軸キャリア車台と走行キャブ", "Châssis porteur multi-essieux"],
      ["Heavy four-axle welded steel carrier chassis with low-profile highway cab and eight road wheels that transport the crane at highway speeds between sites.",
       "重型四軸焊接鋼製底盤與低矮公路駕駛室，配八條重載胎，讓整台吊車能直接以公路速度往返各工地。",
       "Sasis baja empat poros kokoh dengan kabin jalan raya rendah dan delapan roda untuk berpindah antar proyek dengan cepat.",
       "低キャブと8輪を備えた強固な4軸溶接車台で、公道を走行して現場間を移動できます。",
       "Châssis routier renforcé à quatre essieux et cabine basse permettant de relier rapidement les chantiers."],
      [["Low-profile front cab lets the retracted telescopic boom rest right over its roof during road travel.", "低矮車頭設計讓收合後的伸縮吊臂在行駛時可直接平放於車頂上方。", "Kabin rendah memungkinkan boom bertumpu di atas atap saat perjalanan.", "低いキャブにより走行時にブームを屋根上へ低く格納できます。", "La cabine basse permet à la flèche repliée de reposer au-dessus du toit sur route."]]),
    outriggers: P("#facc15",
      ["Four Hydraulic Outriggers", "四支液壓外伸支腿與墊板", "Empat Penopang Hidrolik", "4本油圧アウトリガー", "Quatre stabilisateurs hydrauliques"],
      ["Four H-style horizontal telescoping steel beams with vertical hydraulic jack cylinders and wide float pads that lift the tires off the ground and level the crane.",
       "四支 H 型水平伸縮鋼樑、垂直頂升油壓缸與寬大墊板，作業時將車輪頂離地面並擴大支撐跨距調平機身。",
       "Empat balok teleskopik horizontal dengan dongkrak vertikal dan bantalan lebar untuk mengangkat ban dan meratakan crane.",
       "4本の水平張出しビーム、垂直ジャッキ、フロートパッドによりタイヤを浮かせ支持基盤を拡大します。",
       "Quatre poutres télescopiques en H, vérins verticaux et patins larges soulevant les pneus pour stabiliser l'engin."],
      [["Outriggers transfer the entire lift load directly to the ground instead of the truck's suspension springs.", "外伸支腿將全部吊重直接傳遞至地面，避免壓垮底盤懸吊與輪胎。", "Penopang menyalurkan beban langsung ke tanah tanpa membebani suspensi truk.", "吊荷重をタイヤやサスペンションではなく地面へ直接逃がします。", "Les stabilisateurs transmettent toute la charge directement au sol hors suspension."]]),
    slewRing: P("#475569",
      ["Slewing Ring Bearing & Motor", "迴轉支承大齒圈與馬達", "Cincin Putar & Motor Slew", "旋回輪ベアリングと旋回モーター", "Couronne d'orientation et moteur"],
      ["Large external-gear slewing ring bearing bolted to the carrier deck, driven by a vertical hydraulic slew motor and pinion gear for smooth 360° rotation.",
       "螺栓固定於車台上的大型外齒迴轉支承軸承，由垂直液壓迴轉馬達帶動小齒輪嚙合，實現平順 360° 旋轉。",
       "Bantalan cincin putar bergigi besar yang digerakkan motor hidrolik dan pinion untuk rotasi 360° yang halus.",
       "車台に固定された大径歯車付き旋回輪を油圧モーターとピニオンで駆動し、360度滑らかに旋回します。",
       "Grande couronne dentée boulonnée au châssis, entraînée par moteur hydraulique et pignon sur 360°."],
      [["A spring-applied hydraulic slew brake locks the superstructure rock-solid whenever the joystick centers.", "操縱桿回中時，彈簧式液壓迴轉煞車會立刻鎖定上車防止擺動。", "Rem putar hidrolik mengunci superstruktur saat tuas kembali ke tengah.", "レバー中立時は油圧ブレーキが旋回体を確実に固定します。", "Un frein hydraulique verrouille la tourelle dès que le levier revient au neutre."]]),
    superstructure: P("#f59e0b",
      ["Superstructure & Crane Cab", "上部迴轉體與吊車駕駛室", "Superstruktur & Kabin Derek", "上部旋回体とクレーン運転室", "Superstructure et cabine grue"],
      ["Rotating welded steel turntable frame carrying the rear boom-foot pivot lugs and a panoramic glass-front operator cab with joysticks and LMI display.",
       "承載吊臂根部樞軸耳座的焊接鋼製迴轉平台，側邊配置大視野吊車操作室，內含雙搖桿與載重力矩顯示器。",
       "Rangka meja putar baja yang menopang poros boom serta kabin operator berkaca lebar dengan tuas kendali dan layar LMI.",
       "ブーム支点とパノラマ視界のクレーン運転室、操作レバー、過負荷防止表示器を載せた旋回台です。",
       "Tourelle en acier soudé supportant le pied de flèche et la cabine panoramique équipée d'un écran LMI."],
      [["Many crane cabs tilt upward up to 20° so the operator can watch high lifts without neck strain.", "許多吊車駕駛室可上仰達 20°，方便操作員輕鬆仰視高空吊點。", "Banyak kabin crane dapat miring ke atas 20° agar operator mudah melihat ke atas.", "高所作業を見やすいよう最大20度上向きにチルトするキャブもあります。", "De nombreuses cabines s'inclinent jusqu'à 20° vers le haut pour observer les levages élevés."]]),
    counterweight: P("#334155",
      ["Rear Counterweight Stack", "車尾配重疊塊", "Tumpukan Pemberat Belakang", "後部カウンターウェイト", "Contrepoids arrière empilé"],
      ["Removable cast-iron and concrete counterweight slabs bolted behind the turntable to create a stabilizing counter-moment opposite the extended boom.",
       "可拆裝式重型鑄鐵與混凝土配重塊，螺栓鎖固於迴轉台尾端，產生反向穩定力矩平衡前方伸出的吊臂與重物。",
       "Pelat pemberat besi cor dan beton yang dipasang di belakang meja putar untuk mengimbangi momen jungkit boom.",
       "旋回体後端に装着される着脱式鋳鉄・コンクリート製ウェイトで、前方ブーム荷重と釣り合います。",
       "Masses amovibles en fonte et béton fixées à l'arrière de la tourelle pour équilibrer la flèche."],
      [["Heavy mobile cranes self-rig their counterweight slabs using built-in hydraulic lifting cylinders.", "大型汽車吊車可透過內建液壓缸自行吊裝或卸下配重塊以符合道路軸重法規。", "Crane besar memasang sendiri pemberatnya dengan silinder hidrolik bawaan.", "大型機は内蔵油圧シリンダーで自律的にウェイトを着脱できます。", "Les grues lourdes montent elles-mêmes leurs contrepoids par vérins intégrés."]]),
    winch: P("#0284c7",
      ["Hydraulic Hoist Winch Drum", "液壓起吊捲揚機捲筒", "Drum Winch Hidrolik", "油圧巻上げウインチドラム", "Treuil de levage hydraulique"],
      ["Grooved steel wire-rope drum driven by an axial-piston hydraulic motor through a planetary gearbox, equipped with an automatic fail-safe multi-disc brake.",
       "由軸向柱塞油壓馬達經行星減速機驅動的溝槽鋼製捲筒，並配斷壓自動鎖死的濕式多片煞車。",
       "Drum baja beralur yang diputar motor hidrolik dan girboks planetari, dilengkapi rem cakram pengaman otomatis.",
       "油圧モーターと遊星減速機で駆動される溝付きドラムで、フェイルセーフ多板ブレーキを備えます。",
       "Tambour rainuré entraîné par moteur hydraulique et réducteur planétaire avec frein multidisque de sécurité."],
      [["Helical Lebus grooves keep multiple layers of steel cable spooling neatly without crushing.", "螺旋繩槽設計可確保多層鋼索整齊纏繞，不致互相擠壓變形。", "Alur heliks menjaga lilitan tali baja tetap rapi tanpa saling menjepit.", "らせん溝がワイヤの乱巻きや圧潰を防ぎます。", "Les rainures hélicoïdales garantissent un enroulement régulier des couches de câble."]]),
    luffCyl: P("#0ea5e9",
      ["Boom Luffing (Derrick) Cylinder", "吊臂變幅（起伏）油壓缸", "Silinder Angkat Boom (Luffing)", "ブーム起伏油圧シリンダー", "Vérin de relevage de flèche"],
      ["Large-bore double-acting hydraulic cylinder pinned between the turntable base and underside of the base boom, controlling boom elevation angle smoothly.",
       "鉸接於迴轉台與主吊臂底部之間的大口徑雙作用油壓缸，精準平順地控制吊臂仰角升降。",
       "Silinder hidrolik berdiameter besar antara meja putar dan bagian bawah boom utama untuk mengatur sudut angkat boom.",
       "旋回台とベースブーム下面を結ぶ大径複動シリンダーで、ブーム仰角を滑らかに制御します。",
       "Vérin double effet de fort alésage entre tourelle et pied de flèche, réglant l'angle d'élévation."],
      [["A counterbalance holding valve mounted right on the cylinder prevents the boom from dropping if a hose bursts.", "缸體直接裝有平衡保壓閥，即使油管破裂也能鎖住吊臂不致墜落。", "Katup penahan pada silinder mencegah boom jatuh bila selang bocor.", "シリンダー直付けのカウンターバランス弁がホース破損時の落下を防ぎます。", "Un clapet parachute monté sur le vérin empêche toute chute de flèche en cas de rupture."]]),
    boomBase: P("#d97706",
      ["Base Boom & Telescoping Cylinder", "主吊臂外節與內部伸縮油壓缸", "Boom Utama & Silinder Teleskopik", "ベースブームと内蔵伸縮シリンダー", "Flèche de base et vérin télescopique"],
      ["High-tensile welded box-section base boom pivoting at the rear superstructure lugs, housing the internal hydraulic telescoping cylinder visible through the cutaway.",
       "鉸接於上車後耳座的高強度焊接箱型主吊臂外節，剖視窗可見內部負責推出各內節的液壓伸縮油壓缸。",
       "Boom utama baja berkekuatan tinggi yang berporos di belakang superstruktur, berisi silinder teleskopik hidrolik di dalamnya.",
       "旋回体後端に軸支される高張力鋼製ベースブームで、内部の伸縮油圧シリンダーを収容します。",
       "Section de base en acier haute résistance articulée à l'arrière, renfermant le vérin de télescopage."],
      [["Low-friction nylon wear pads line the boom mouth so steel inner sections glide without galling.", "臂口內壁裝有低摩擦尼龍耐磨滑塊，讓內節伸縮順暢不咬死。", "Bantalan nilon rendah gesekan melapisi mulut boom agar ruas dalam meluncur mulus.", "低摩擦ナイロン製ウェアパッドが伸縮時の焼き付きを防ぎます。", "Des patins d'usure en nylon assurent un coulissement fluide sans grippage."]]),
    boomTele: P("#cbd5e1",
      ["Nested Telescopic Boom Sections", "三節巢狀伸縮內臂", "Tiga Ruas Boom Teleskopik", "3段入れ子伸縮ブーム", "Trois sections télescopiques emboîtées"],
      ["Three progressively smaller box-section high-strength steel inner booms nested inside the base boom and extended outward to reach high or distant targets.",
       "三節尺寸遞減的高強度箱型鋼內臂巢狀收合於主臂內，作業時依序滑出以涵蓋高空或遠距吊點。",
       "Tiga ruas boom baja berkekuatan tinggi yang bersarang di dalam boom utama dan meluncur keluar untuk jangkauan tinggi.",
       "ベースブーム内に収まる3段の入れ子高張力鋼ブームで、高所や遠方へ滑らかに伸長します。",
       "Trois éléments caisson en acier haute résistance emboîtés dans la base et déployés pour atteindre la hauteur voulue."],
      [["Pinning mechanisms lock each extended section mechanically so hydraulic pressure does not carry the static load.", "現代吊車在內臂定位後會以機械插銷鎖固，無須長期靠油壓硬撐靜載。", "Pin pengunci mekanis menahan tiap ruas agar beban tidak ditumpu tekanan oli semata.", "伸長後は機械式ピンで各段をロックし、油圧への常時負荷を避けます。", "Des broches mécaniques verrouillent chaque section pour soulager le vérin."]]),
    boomHead: P("#f97316",
      ["Boom-Head Sheaves & Limit Switch", "臂頭滑輪組與防過捲開關", "Katrol Ujung Boom & Sakelar Batas", "ブーム先端シーブと巻過防止装置", "Poulies de tête et fin de course"],
      ["Reinforced boom nose carrying multiple grooved steel hoist sheaves and a hanging anti-two-block limit switch that stops the winch before the hook strikes the tip.",
       "強化臂頭結構，內裝多片溝槽鋼製滑輪，並懸掛防過捲（A2B）限位重錘開關，防止吊鉤撞擊臂頭。",
       "Ujung boom diperkuat berisi katrol baja beralur dan sakelar batas anti-two-block untuk mencegah kait menabrak ujung boom.",
       "複数の溝付きシーブと、フックの先端衝突を防ぐ巻過防止（A2B）リミットスイッチを備える先端部です。",
       "Tête de flèche renforcée portant les poulies de levage et le fin de course anti-choc de moufle."],
      [["Anti-two-block (A2B) trips the hoist automatically if the hook block rises too close to the boom head.", "當吊鉤組升得過近臂頭時，防過捲開關會自動切斷捲揚上捲避免斷索。", "Sakelar A2B otomatis menghentikan winch bila blok kait terlalu dekat ujung boom.", "フックが近づき過ぎると巻過防止装置が自動で巻上げを停止します。", "Le dispositif A2B coupe automatiquement le levage avant tout contact avec la tête."]]),
    wireRope: P("#64748b",
      ["Multi-Part Wire Rope Reeving", "多股起吊鋼索繞繩", "Tali Baja Multi-Jalur", "多本掛けワイヤロープ", "Mouflage de câble acier"],
      ["High-tensile rotation-resistant steel wire rope routed from the winch drum along the boom top, over the boom-head sheaves, and reeved in four vertical falls to the hook block.",
       "高強度抗旋轉鋼索自捲揚機沿吊臂頂部延伸至臂頭滑輪，並於臂頭與吊鉤組間繞行四股垂直鋼索以倍增吊力。",
       "Tali baja tahan putar berkekuatan tinggi dari drum winch melewati katrol boom dan dililit empat jalur vertikal ke blok kait.",
       "ウインチからブーム上面を経て先端シーブとフック間を4本掛けする高強度難自転ワイヤロープです。",
       "Câble acier antigiratoire allant du treuil aux poulies de tête puis mouflé en quatre brins jusqu'au moufle."],
      [["Rotation-resistant cable uses counter-wound inner and outer strands so suspended loads do not spin wildly.", "抗旋轉鋼索採內外層反向撚繞結構，能避免重物在空中不斷打轉。", "Kabel tahan putar mencegah beban berputar liar di udara.", "内外層を逆撚りにした難自転ロープが吊り荷の回転を抑えます。", "Le câble antigiratoire à torons croisés empêche la charge de tourner en l'air."]]),
    hookBlock: P("#ef4444",
      ["Hook Block, Swivel Hook & Load", "吊鉤組、旋轉吊鉤與吊載", "Blok Kait, Kait Putar & Beban", "フックブロック・スイベルフックと吊り荷", "Moufle, crochet pivotant et charge"],
      ["Weighted yellow-and-black cheek-plate sheave block with a forged steel swivel hook, spring safety latch, and rigged construction load.",
       "具黃黑警示側板的配重滑輪吊鉤組，下方接鍛造旋轉鋼鉤、彈簧防脫舌片與吊掛中的工程構件。",
       "Blok katrol berpemberat dengan pelat peringatan kuning-hitam, kait baja tempa berputar, pengunci pegas, dan muatan proyek.",
       "黄黒の警告板付き重錘フックブロック、安全ラッチ付き鍛造スイベルフック、および吊り荷です。",
       "Moufle lesté à joues jaune et noir, crochet forgé pivotant avec linguet de sécurité et charge élinguée."],
      [["Heavy cast-iron cheek weights let the empty hook block descend smoothly under gravity when the winch pays out.", "厚重側板配重讓空鉤在捲揚機放索時也能靠自重平順下降。", "Pemberat samping membuat kait kosong tetap turun mulus saat kabel diulur.", "重い側板ウェイトにより空荷でもワイヤ繰り出し時に滑らかに降下します。", "Les joues lestées permettent au moufle vide de descendre régulièrement sous son poids."]]),
  },
};
