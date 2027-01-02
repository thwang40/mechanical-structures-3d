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


// v85: Transportation — ready-mix concrete mixer truck (水泥車 / 預拌混凝土車)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("mixerTruck");
}

MECHS.mixerTruck = {
  icon: "🚚", color: "#0ea5e9",
  name: L(
    "Concrete Mixer Truck (Ready-Mix)",
    "水泥車（預拌混凝土車）",
    "Truk Molen Beton (Ready-Mix)",
    "生コンクリートミキサー車（アジテーター車）",
    "Camion toupie à béton (Malaxeur)"
  ),
  sub: L(
    "PTO hydrostatic drum drive · Pear-shaped drum · Twin Archimedean spiral fins · Swinging discharge chute",
    "PTO 靜液壓驅動・梨形攪拌鼓・雙螺旋阿基米德葉片・可調擺動卸料槽",
    "Penggerak hidrostatik PTO · Drum buah pir · Sirip spiral Archimedes · Talang putar",
    "PTO静油圧駆動・洋梨形ドラム・2条螺旋羽根・スイングシュート",
    "Entraînement hydrostatique PTO · Tambour poire · Hélices d'Archimède · Goulotte orientable"
  ),
  summary: L(
    "A ready-mix concrete mixer truck delivers fresh wet concrete from a batching plant to construction sites without letting heavy stone aggregate settle or harden in transit. Mounted on a front pedestal and rear support rollers, its tilted pear-shaped drum is driven by a PTO hydraulic pump, hydraulic motor, and planetary gearbox. Welded inside the drum are twin helical Archimedean spiral fins that perform two opposite jobs simply by reversing direction: forward rotation folds cement paste and aggregate inward, gently agitating the mix in transit as chemical hydration begins; reverse rotation screws the wet concrete smoothly upward out of the rear mouth and down a pivoting swinging chute. An onboard pressurized water tank adjusts concrete slump and rinses the hoppers clean after every pour.",
    "預拌混凝土車（俗稱水泥車）負責將剛拌好的濕混凝土從預拌廠運送到工地，並在整個運輸途中防止沉重的碎石骨料沉澱或提早凝固。傾斜的梨形攪拌鼓架設於前支撐基座與後托輪組上，由取力器（PTO）帶動油壓泵、油壓馬達與行星減速機旋轉。鼓內壁焊有兩條連續的阿基米德螺旋葉片，只需改變旋轉方向就能完成兩種相反工作：正向旋轉時，葉片將水泥漿與骨料不斷向鼓底翻攪，在水泥水化反應啟動之際保持均勻流動；反向旋轉時，螺旋葉片如螺桿般把混凝土沿傾斜鼓壁推向後端開口，經可調式擺動卸料槽精準澆置。車載壓力水箱還可定量補水調整坍度，並於卸料後沖洗進卸料斗。",
    "Truk molen beton mengangkut beton basah dari pabrik batching ke proyek tanpa membiarkan agregat batu mengendap atau mengeras selama perjalanan. Drum berbentuk buah pir ditopang oleh tumpuan depan dan rol belakang, diputar oleh pompa hidrolik PTO, motor hidrolik, dan girboks planetari. Di dalam drum terpasang dua sirip spiral Archimedes: putaran maju melipat semen dan agregat ke dalam untuk mengaduk selama pengiriman saat hidrasi dimulai; putaran balik mendorong beton keluar ke mulut belakang lalu mengalir turun lewat talang putar. Tangki air bertekanan menyesuaikan kekentalan slump dan membilas corong seusai penuangan.",
    "生コンクリートミキサー車（アジテーター車）は、プラントから現場まで輸送中に骨材が分離したり硬化したりしないよう生コンを撹拌運搬します。前部ペデスタルと後部支持ローラーに載る洋梨形ドラムは、PTO油圧ポンプ・油圧モーター・遊星減速機で駆動されます。ドラム内壁の2条アルキメデス螺旋羽根は回転方向の切替えだけで正逆2役をこなします。正転時はセメントと骨材を奥へ折り込んで水和反応中の固結を防ぎ、逆転時は生コンを後端開口へ押し出してスイングシュートから打設します。搭載水タンクでスランプ調整や洗浄も行えます。",
    "Un camion toupie transporte du béton frais de la centrale au chantier sans laisser les granulats se déposer ni durcir en transit. Posé sur un piédestal avant et des galets arrière, son tambour en poire est entraîné par prise de force PTO, pompe et moteur hydrauliques et réducteur planétaire. Deux hélices d'Archimède soudées à l'intérieur assurent deux fonctions en inversant le sens : la rotation avant malaxe vers le fond pendant l'hydratation ; la rotation arrière visse le béton vers l'ouverture et la goulotte orientable. Le réservoir d'eau ajuste l'affaissement (slump) et rince la toupie."
  ),
  facts: [
    L("One spiral, two jobs: forward rotation folds heavy aggregate deep into the drum during transit, while reverse rotation screws the same concrete right out the rear opening—no valves or doors needed.",
      "同一組螺旋、兩種相反功用：運輸途中正轉把碎石骨料不斷向鼓內翻攪，抵達工地反轉立刻把混凝土螺推出口，完全不需任何閘門。",
      "Satu spiral dua fungsi: putaran maju mengaduk agregat ke dalam saat pengiriman, sedangkan putaran balik mendorong beton keluar tanpa katup.",
      "1つの螺旋で2役：輸送中は正転で骨材を奥へ混ぜ込み、打設時は逆転で同じ羽根がそのまま生コンを押し出します。",
      "Une hélice, deux rôles : la rotation avant malaxe vers le fond en transit, l'inversion visse le béton vers la sortie sans vanne."),
    L("Beat the hydration clock: once water meets cement, chemical hydration starts immediately—most building codes require concrete to be poured within 90 minutes while keeping slump on target.",
      "與水化時間賽跑：水泥一遇水就展開水化反應，工程規範多要求在 90 分鐘內完成澆置並維持正確坍度。",
      "Berpacu dengan hidrasi: begitu air bertemu semen, reaksi hidrasi langsung dimulai sehingga beton umumnya harus dituang dalam 90 menit.",
      "水和反応との時間勝負：水とセメントが混ざると水和が始まるため、通常90分以内の打設と適正スランプ維持が求められます。",
      "Course contre l'hydratation : dès l'ajout d'eau, l'hydratation démarre et impose en général un coulage sous 90 minutes."),
    L("Front pedestal & rear rollers: the heavy front pedestal carries the planetary gearbox torque while twin rear rollers under the drum track ring support over 20 tons of wet concrete smoothly.",
      "前基座承扭、後托輪承重：前支撐基座承受行星減速機的巨大扭力，後方雙托輪則在滾道環下平順承托逾 20 公噸濕混凝土。",
      "Tumpuan depan menahan torsi girboks planetari, sedangkan sepasang rol belakang menopang lebih dari 20 ton beton basah.",
      "前部ペデスタルが遊星減速機の反力を受け、後部ツインローラーが20トン超の生コン荷重を滑らかに支えます。",
      "Le piédestal avant encaisse le couple du réducteur planétaire tandis que les galets arrière portent plus de 20 tonnes de béton."),
  ],
  steps: [
    S(["Loading: Concrete Charged into Rear Hopper", "裝料：混凝土經後進料斗灌入", "Pengisian: Beton Masuk Lewat Corong Belakang", "積込み：後部ホッパーから生コン投入", "Chargement par la trémie arrière"],
      ["At the batching plant, cement, sand, stone aggregate, and water pour into the flared rear charging hopper while the drum spins briskly forward to draw the mix deep inside.",
       "在預拌廠內，水泥、砂、碎石骨料與水從上方喇叭狀進料斗灌入，攪拌鼓高速正轉將拌料迅速吸入鼓身深處。",
       "Di pabrik batching, semen, pasir, agregat batu, dan air dituang ke corong atas sementara drum berputar maju cepat menarik adukan ke dalam.",
       "プラントでセメント・砂・骨材・水が上部ホッパーへ投入され、ドラムが高速正転して生コンを奥へ引き込みます。",
       "À la centrale, ciment, sable, granulats et eau tombent dans la trémie supérieure pendant que le tambour tourne vite en avant."]),
    S(["PTO → Hydraulic Pump → Motor → Gearbox Drive", "PTO 經油壓泵馬達與行星減速機驅動", "PTO → Pompa → Motor Hidrolik → Girboks", "PTO・油圧ポンプ・モーター・遊星減速機駆動", "Transmission PTO, pompe, moteur et réducteur"],
      ["The truck engine's PTO drives a variable-displacement hydraulic pump that powers a high-torque hydraulic motor and front planetary gearbox mounted on the pedestal to spin the drum.",
       "引擎取力器（PTO）帶動可變排量油壓泵，驅動高扭力油壓馬達與安裝於前基座上的行星減速機，平穩帶動整座攪拌鼓旋轉。",
       "PTO mesin memutar pompa hidrolik yang menggerakkan motor torsi tinggi dan girboks planetari di tumpuan depan untuk memutar drum.",
       "エンジンのPTOが可変油圧ポンプを回し、前部ペデスタルの油圧モーターと遊星減速機を介してドラムを駆動します。",
       "La prise de force entraîne la pompe hydraulique alimentant le moteur et le réducteur planétaire du piédestal avant."]),
    S(["Forward Rotation: Spiral Fins Fold & Agitate", "正向旋轉：螺旋葉片向內翻攪防凝固", "Putaran Maju: Sirip Spiral Mengaduk Selama Transit", "正転：螺旋羽根が輸送中に内向き撹拌", "Rotation avant : malaxage en transit"],
      ["During transit to the job site, slow forward rotation uses the twin Archimedean spiral fins to fold concrete inward continuously, keeping aggregate suspended while hydration begins.",
       "行駛於運輸途中時，攪拌鼓維持低速正轉，內部雙阿基米德螺旋葉片持續將混凝土向內翻折，使骨料均勻懸浮並防止水化提早結塊。",
       "Selama transit ke proyek, putaran maju lambat membuat sirip spiral melipat beton ke dalam agar agregat tetap merata saat hidrasi berlangsung.",
       "現場への輸送中は低速正転で2条の螺旋羽根が生コンを奥へ折り込み続け、骨材分離と水和による固結を防ぎます。",
       "En transit, la rotation avant lente replie sans cesse le béton vers le fond pour maintenir les granulats en suspension."]),
    S(["Water Tank Adds Water for Slump & Rinse", "水箱補水調整坍度並沖洗料斗", "Tangki Air Menyesuaikan Slump & Membilas", "水タンクでスランプ調整と洗浄", "Appoint d'eau (slump) et rinçage"],
      ["Compressed air pressurizes the onboard water tank, sending measured water through the overhead pipe into the drum to fine-tune concrete slump or rinse the hoppers after pouring.",
       "壓縮空氣為車載水箱加壓，經頂部水管送入定量清水以微調混凝土坍度，或於澆置結束後沖洗進卸料斗與卸料槽。",
       "Udara bertekanan mendorong air dari tangki melalui pipa atas ke drum untuk mengatur slump beton atau membilas corong seusai kerja.",
       "圧縮空気で加圧した水タンクから配管経由で給水し、スランプ微調整や打設後のホッパー・シュート洗浄を行います。",
       "L'air comprimé met le réservoir d'eau sous pression pour ajuster le slump du béton ou rincer les trémies après coulage."]),
    S(["Reverse Rotation: Spiral Fins Screw Concrete Out", "反向旋轉：螺旋葉片將混凝土螺推出口", "Putaran Balik: Sirip Spiral Mendorong Beton Keluar", "逆転：螺旋羽根が生コンを出口へ押出す", "Rotation inverse : extraction par vis d'Archimède"],
      ["Reversing the hydraulic motor spins the drum backward; the same twin helical fins now act like an Archimedes screw, lifting wet concrete up the tilted drum wall to the rear opening.",
       "操作員切換液壓馬達反轉後，同一組雙螺旋葉片立刻化身為阿基米德螺桿，將濕混凝土沿傾斜鼓壁一路推升至後端開口。",
       "Membalik motor hidrolik memutar drum mundur; sirip spiral kini bekerja seperti sekrup Archimedes yang mendorong beton naik ke mulut belakang.",
       "油圧モーターを逆転させると、同じ螺旋羽根がアルキメデススクリューとして働き、生コンを後端開口まで押し上げます。",
       "Inverser le moteur hydraulique fait tourner le tambour à l'envers : les hélices vissent le béton jusqu'à la gueule arrière."]),
    S(["Discharge Down Swinging Chute to the Pour", "經可調式擺動卸料槽傾注澆置", "Penuangan Lewat Talang Putar ke Lokasi Cor", "スイングシュートから型枠へ打設", "Coulage par la goulotte orientable"],
      ["Concrete drops into the discharge hopper and flows down the pivoting swinging chute—whose angle is set by a hydraulic lift cylinder and extended with clip-on chutes—directly into the forms.",
       "混凝土落入集料斗並順著可左右擺動、由液壓舉升缸調控傾角的卸料槽（可加掛延伸槽）平順傾注入模板或泵車料斗。",
       "Beton jatuh ke corong buang dan mengalir lewat talang putar yang sudutnya diatur silinder angkat langsung menuju cetakan cor.",
       "排出ホッパーに落ちた生コンは、油圧シリンダーで角度調整し延長可能なスイングシュートを流れて型枠へ打設されます。",
       "Le béton tombe dans la trémie de décharge et glisse dans la goulotte orientable réglée par vérin jusqu'au coffrage."]),
  ],
  bi: {
    analogy: [
      "把預拌水泥車的攪拌鼓想像成一支「巨型傾斜螺絲起子」：內部焊著兩條像螺紋一樣的螺旋葉片。順時針轉動時，螺紋把水泥和石頭一直往裡面推、不斷翻攪不讓它沉底變硬；一到工地只要改成逆時針反轉，同一條螺紋就會把混凝土一路旋出來，順著後面的溜滑梯（卸料槽）直接倒進模板裡！",
      "Picture a concrete mixer drum like a giant tilted screw: twin spiral fins welded inside act like screw threads. Spin forward and the threads pull wet concrete and stone inward, folding it gently so it never settles or sets; arrive at the site, flip to reverse, and the exact same threads screw the concrete right out onto the rear slide (swinging chute)!",
    ],
    glossary: [
      ["預拌混凝土車（水泥車）", "ready-mix concrete mixer", "能於運輸途中持續翻攪生混凝土並在工地精準卸料的工程車", "a truck carrying a rotating drum that agitates fresh concrete in transit and discharges it on site"],
      ["阿基米德螺旋葉片", "Archimedean spiral fins", "焊於攪拌鼓內壁、正轉向內翻攪而反轉向外螺推混凝土的雙螺旋鋼片", "twin helical steel blades inside the drum that fold concrete inward in forward and screw it out in reverse"],
      ["取力器（PTO）與靜液壓驅動", "PTO hydrostatic drive", "由引擎取力器帶動油壓泵、油壓馬達與行星減速機旋轉攪拌鼓的傳動鏈", "power take-off driving a hydraulic pump, motor, and planetary gearbox to spin the drum"],
      ["前支撐基座與後托輪組", "pedestal & support rollers", "前端承托減速機、後端以雙鋼輪托住鼓身滾道環的支撐結構", "the front steel stand carrying the gearbox and twin rear rollers supporting the drum track ring"],
      ["碎石骨料", "stone aggregate", "與水泥、水拌合構成混凝土骨架的碎石、礫石與砂粒", "crushed stone, gravel, and sand mixed with cement paste to give concrete structural strength"],
      ["混凝土坍度", "concrete slump", "衡量新鮮濕混凝土流動性與施工工作度的重要指標", "a standard test measure of fresh concrete fluidity and workability before pouring"],
      ["水泥水化反應", "cement hydration", "水泥遇水後產生放熱並逐步凝結硬化的化學反應", "the chemical reaction between cement and water that hardens concrete over time"],
      ["壓力水箱", "pressurized water tank", "安裝於前基座上方、提供微調坍度與清洗料斗用水的車載水箱", "an onboard air-pressurized tank supplying water to adjust slump and rinse chutes clean"],
      ["進料斗與集料斗", "charging & discharge hoppers", "上方負責承接預拌廠灌料、下方負責彙集反轉排出混凝土的雙料斗", "the upper loading funnel and lower catch trough guiding concrete into and out of the drum"],
      ["擺動式卸料槽", "swinging discharge chute", "可左右擺動、以液壓缸調整傾角並外接延伸槽將混凝土導向澆置點的溜槽", "a pivoting steel trough with hydraulic height control and extension chutes directing the pour"],
    ],
  },
  parts: {
    chassis: P("#334155",
      ["4-Axle Truck Chassis & Subframe", "四軸重載底盤與副車架", "Sasis Truk 4-Poros & Subframe", "4軸トラックシャシーとサブフレーム", "Châssis porteur 4 essieux"],
      ["Heavy-duty twin C-channel steel frame rails with crossmembers and full-length mixer subframe rails supporting the 20+ ton drum load safely.",
       "高強度雙槽鋼主大樑、橫樑與貫穿全長的攪拌機副車架，穩固承載逾 20 公噸的滿載鼓身與液壓系統。",
       "Rel rangka baja kanal-C ganda dengan palang melintang dan subframe kokoh penopang beban drum lebih dari 20 ton.",
       "20トン超のドラム荷重を安全に支える高張力鋼Cチャンネルフレームと専用サブフレームです。",
       "Longerons acier en C renforcés et faux-châssis intégral supportant plus de 20 tonnes de béton."],
      [["Full-length mixer subframe distributes twisting drum torque evenly across the chassis rails.", "貫穿式副車架可將攪拌鼓旋轉扭力均勻分散至底盤大樑。", "Subframe penuh menyebarkan torsi putaran drum secara merata ke sasis.", "全長サブフレームがドラムのねじり荷重を車台全体へ分散します。", "Le faux-châssis répartit uniformément le couple du tambour sur les longerons."]]),
    cab: P("#0ea5e9",
      ["Forward-Control Truck Cab", "平頭重卡駕駛室", "Kabin Truk Kontrol Depan", "キャブオーバー運転室", "Cabine avancée de camion"],
      ["Forward-control heavy truck cab with panoramic windshield, side mirrors, headlights, and in-cab drum speed controls for highway transit.",
       "平頭重型卡車駕駛室，具寬廣前擋風玻璃、後視鏡、大燈與車內攪拌鼓轉速控制器，方便行駛途中監控。",
       "Kabin truk berat dengan kaca depan lebar, spion, lampu utama, serta kontrol kecepatan drum di dalam kabin.",
       "広い視界のキャブオーバー運転室で、走行中も室内からドラム回転数を制御できます。",
       "Cabine avancée de poids lourd dotée de commandes en cabine pour réguler la vitesse du tambour en transit."],
      [["Compact cab length maximizes room behind it for a larger 8–10 m³ mixing drum.", "緊湊的平頭駕駛室能為後方騰出更大空間，容納 8–10 立方公尺攪拌鼓。", "Kabin ringkas memberi ruang maksimal bagi drum berkapasitas 8–10 m³.", "短いキャブ長により後方に大容量ドラムを効率よく搭載できます。", "La cabine compacte laisse un maximum de place pour un tambour de 8 à 10 m³."]]),
    wheels: P("#1f2937",
      ["Four-Axle Road Wheels & Bogies", "四軸八輪與後雙軸驅動組", "Roda 4-Poros & Bogie Tandem", "4軸8輪タイヤとタンデム駆動軸", "Roues 4 essieux et bogie tandem"],
      ["Eight heavy-duty deep-tread truck tires mounted across twin front steering axles and rear tandem drive axles to handle rough construction sites.",
       "配置於前雙轉向軸與後雙驅動軸的八條重載深花紋輪胎，兼顧公路軸重法規與泥濘工地抓地力。",
       "Delapan ban truk tapak dalam pada dua poros kemudi depan dan dua poros penggerak belakang untuk medan proyek.",
       "前2軸操舵・後2軸駆動の8輪重荷重タイヤで、舗装路から泥濘の建設現場まで走破します。",
       "Huit pneus poids lourd sur deux essieux directeurs avant et un bogie tandem moteur arrière."],
      [["Four axles spread over 30 tons of gross vehicle weight legally across highway bridges.", "四軸配置可將逾 30 公噸的總車重合法均分於橋樑與道路上。", "Empat poros menyebarkan bobot total lebih dari 30 ton secara aman di jalan raya.", "4軸構成により30トン超の車両総重量を路面へ均等に分散します。", "Les quatre essieux répartissent légalement plus de 30 tonnes de PTAC."]]),
    hydDrive: P("#0284c7",
      ["PTO, Pump, Motor & Planetary Gearbox", "PTO、油壓泵馬達與行星減速機", "PTO, Pompa, Motor & Girboks Planetari", "PTO・油圧ポンプ・モーター・遊星減速機", "PTO, pompe, moteur et réducteur"],
      ["Closed-loop hydrostatic drum drive: engine PTO spins a variable-displacement pump feeding a hydraulic motor and front planetary gearbox bolted to the drum nose.",
       "閉迴路靜液壓鼓筒驅動：引擎取力器（PTO）驅動可變排量油壓泵，供油給油壓馬達並經前行星減速機放大扭力帶動鼓筒。",
       "Penggerak drum hidrostatik tertutup: PTO mesin memutar pompa variabel menuju motor hidrolik dan girboks planetari di ujung depan drum.",
       "エンジンPTOが可変油圧ポンプを駆動し、油圧モーターと遊星減速機で高トルク化してドラムを回します。",
       "Transmission hydrostatique en boucle fermée : la PTO entraîne pompe, moteur hydraulique et réducteur planétaire avant."],
      [["Flipping the pump swashplate reverses drum rotation smoothly from mixing to discharge without gears clashing.", "改變油壓泵斜盤傾角即可平順切換正反轉，無需機械換檔也不會衝擊齒輪。", "Membalik pelat miring pompa membalik putaran drum dengan mulus tanpa hentakan gigi.", "ポンプ斜板の傾きを変えるだけで衝撃なく正転から逆転へ切り替えられます。", "Inverser le plateau de pompe change le sens du tambour sans à-coup mécanique."]]),
    pedestal: P("#475569",
      ["Front Pedestal & Rear Support Rollers", "前支撐基座與後雙托輪滾道", "Tumpuan Depan & Rol Penopang Belakang", "前部ペデスタルと後部支持ローラー", "Piédestal avant et galets arrière"],
      ["Heavy welded steel front pedestal supporting the planetary gearbox and drum nose, paired with a rear steel cradle and twin forged rollers riding on the drum's track ring.",
       "焊接重型鋼製前基座穩固支撐行星減速機與鼓頭，後方鋼架配雙鍛鋼托輪，托住鼓身外圈的耐磨滾道環。",
       "Tumpuan baja las depan penopang girboks planetari, berpasangan dengan dudukan belakang dan dua rol baja di bawah cincin drum.",
       "遊星減速機を支える前部鋼製ペデスタルと、ドラムのトラックリングを受ける後部鍛造ツインローラーです。",
       "Piédestal avant soudé portant le réducteur et berceau arrière à deux galets forgés sous le chemin de roulement."],
      [["The rear rollers absorb shock loads when the heavy truck drives over potholes on site.", "後托輪組在重車行經工地坑洞時承受並緩衝龐大的垂直衝擊載重。", "Rol belakang menyerap guncangan saat truk melewati jalan proyek yang rusak.", "後部ローラーが現場の不整地走行時の衝撃荷重を受け止めます。", "Les galets arrière absorbent les chocs sur les pistes de chantier."]]),
    drum: P("#e2e8f0",
      ["Pear-Shaped Rotating Mixing Drum", "梨形旋轉攪拌鼓（剖視窗）", "Drum Pencampur Berbentuk Buah Pir", "洋梨形回転ミキシングドラム", "Tambour malaxeur en poire"],
      ["Tilted wear-resistant abrasion-steel pear-shaped drum with a welded rear roller track ring and cutaway side window revealing the internal mixing action.",
       "傾斜安裝的高耐磨合金鋼梨形攪拌鼓，外圍焊有滾道環；側邊剖視窗清楚呈現內部螺旋葉片與混凝土翻攪狀態。",
       "Drum baja tahan aus berbentuk buah pir miring dengan cincin lintasan rol dan jendela potong untuk melihat proses pencampuran.",
       "耐摩耗鋼板製の傾斜した洋梨形ドラムで、外周にトラックリングを備え、カットアウェイから内部撹拌が見えます。",
       "Tambour incliné en acier anti-abrasion en forme de poire, doté d'une piste de roulement et d'une fenêtre de coupe."],
      [["The 12°–16° upward tilt lets concrete stay deep inside during forward transit and slide out cleanly in reverse.", "約 12°–16° 的上傾角度讓正轉時混凝土穩留鼓底、反轉時能順勢推升至高位卸料。", "Kemiringan 12°–16° menahan beton di dalam saat maju dan memudahkan pengeluaran saat mundur.", "12〜16度の上向き傾斜が、正転時の保持と逆転時の高所排出を両立します。", "L'inclinaison de 12° à 16° retient le béton en marche avant et facilite la vidange en marche arrière."]]),
    spiralFins: P("#0284c7",
      ["Twin Helical Spiral Mixing Fins", "雙阿基米德螺旋攪拌葉片", "Dua Sirip Spiral Archimedes", "2条アルキメデス螺旋羽根", "Deux hélices d'Archimède internes"],
      ["Two continuous Archimedean spiral steel blades welded to the inner drum wall—folding concrete inward when rotating forward and screwing it outward when reversed.",
       "兩條連續焊接於鼓內壁的阿基米德螺旋鋼製葉片：正轉時將混凝土向內折疊拌合，反轉時化身螺桿把料推出後口。",
       "Dua bilah baja spiral Archimedes yang dilas di dinding dalam drum—mengaduk ke dalam saat maju dan mendorong keluar saat mundur.",
       "ドラム内壁に溶接された2条の連続螺旋鋼板羽根で、正転で内向き撹拌、逆転で外向き排出を行います。",
       "Deux lames hélicoïdales continues soudées à l'intérieur : malaxage vers le fond en avant, vissage vers la sortie en arrière."],
      [["Fins are made from extra-hard abrasion-resistant steel to survive thousands of cubic meters of sharp stone aggregate.", "葉片採用高硬度耐磨鋼板製成，可耐受數千立方公尺尖銳碎石骨料的長期沖刷磨耗。", "Sirip terbuat dari baja tahan abrasi super keras untuk menahan gesekan agregat batu tajam.", "鋭利な骨材の摩耗に耐えるため、高硬度耐摩耗鋼が使用されます。", "Les pales en acier anti-abrasion résistent à des milliers de mètres cubes de granulats."]]),
    waterTank: P("#38bdf8",
      ["Pressurized Water Tank & Pipe", "車載壓力水箱與注水管", "Tangki Air Bertekanan & Pipa", "加圧水タンクと給水配管", "Réservoir d'eau sous pression"],
      ["Cylindrical 300–500 L water tank mounted on the front pedestal, pressurized by truck air brakes to pipe water into the drum for slump adjustment and washout.",
       "安裝於前基座上的 300–500 公升圓筒水箱，利用煞車壓縮空氣加壓，經頂部水管注水微調混凝土坍度並沖洗卸料系統。",
       "Tangki air 300–500 L di tumpuan depan, diberi tekanan udara truk untuk menyalurkan air pengatur slump dan pembilas.",
       "前部ペデスタル上の加圧水タンクからエア圧で給水し、スランプ調整や作業後の洗浄を行います。",
       "Réservoir de 300 à 500 L mis sous pression par l'air du camion pour ajuster le slump et rincer la toupie."],
      [["Thorough washout right after pouring stops residual concrete from hardening inside the chute and hopper.", "每次卸料後立刻徹底沖洗，能防止殘留水泥在卸料槽與料斗內硬化結塊。", "Pembilasan segera seusai cor mencegah sisa beton mengeras di talang dan corong.", "打設直後の洗浄によりシュートやホッパー内での生コン固着を防ぎます。", "Un rinçage immédiat après coulage évite la prise du béton résiduel dans la goulotte."]]),
    chargeHopper: P("#f59e0b",
      ["Rear Charging Hopper (Funnel)", "後上方進料斗（裝料漏斗）", "Corong Pengisian Belakang", "後部投入ホッパー（装入ロート）", "Trémie de chargement arrière"],
      ["Wide flared steel loading funnel mounted above the rear drum mouth that catches batched cement, sand, stone aggregate, and water cleanly at the plant.",
       "安裝於後端鼓口上方的寬口喇叭狀鋼製漏斗，在預拌廠精準承接水泥、砂、碎石骨料與拌合水灌入鼓內。",
       "Corong baja melebar di atas mulut drum belakang untuk menampung semen, pasir, agregat, dan air dari pabrik.",
       "ドラム後端上部の広口鋼製ホッパーで、プラントからの生コン材料をこぼさず受け入れます。",
       "Entonnoir supérieur évasé recevant ciment, sable, granulats et eau directement sous la centrale à béton."],
      [["Rubber splash skirts seal the gap between the stationary hopper and the spinning drum mouth.", "橡膠防濺裙邊密合固定進料斗與旋轉鼓口之間的縫隙，減少灑料。", "Karet penahan percikan menyegel celah antara corong diam dan mulut drum berputar.", "ゴム製スプラッシュガードが固定ホッパーと回転ドラム口の隙間を塞ぎます。", "Des bavettes en caoutchouc assurent l'étanchéité entre trémie fixe et tambour tournant."]]),
    dischargeHopper: P("#64748b",
      ["Discharge Collection Hopper", "下方卸料集料斗", "Corong Penampung Buang", "排出コレクションホッパー", "Trémie de réception de décharge"],
      ["Curved steel catch trough bolted directly beneath the drum opening that captures concrete screwed out in reverse and funnels it smoothly onto the swinging chute.",
       "緊貼鼓口下方固定的弧形鋼製集料槽，承接反轉螺推出的混凝土並平順匯流至下方擺動卸料槽。",
       "Bak penampung baja lengkung tepat di bawah mulut drum yang menangkap beton keluar lalu mengarahkannya ke talang putar.",
       "ドラム開口直下で逆転排出された生コンを受け止め、スイングシュートへ滑らかに導く受け槽です。",
       "Trémie incurvée sous l'ouverture du tambour captant le béton extrait pour l'orienter vers la goulotte."],
      [["Steep smooth inner walls prevent wet concrete from sticking or bridging during slow pours.", "陡峭光滑的內壁可避免慢速澆置時濕混凝土黏附或堵塞。", "Dinding dalam curam dan licin mencegah beton basah menempel saat dituang pelan.", "急勾配で滑らかな内面が生コンの付着や詰まりを防ぎます。", "Les parois raides et lisses empêchent le béton frais de coller."]]),
    swingChute: P("#f97316",
      ["Swinging Chute, Extensions & Lift Cyl", "擺動式卸料槽、延伸槽與舉升缸", "Talang Putar, Ekstensi & Silinder Angkat", "スイングシュート・延長槽・昇降シリンダー", "Goulotte orientable, rallonges et vérin"],
      ["Curved steel discharge chute pivoting 180° horizontally with a hydraulic lift cylinder controlling its slope, plus clip-on extension chutes stowed on the fender.",
       "可水平擺動 180° 的弧形鋼製主卸料槽，配液壓舉升缸調整傾角，並可加掛收納於側翼的延伸槽直達澆置點。",
       "Talang buang baja yang dapat berputar 180° dengan silinder angkat pengatur kemiringan serta talang ekstensi tambahan.",
       "水平180度スイングし油圧シリンダーで勾配調整できる主シュートと、延長シュートを備えます。",
       "Goulotte pivotante sur 180° à inclinaison hydraulique, complétée par des rallonges rangées sur l'aile."],
      [["Adding two clip-on extension chutes lets a mixer reach over 4 meters from the rear bumper.", "接上兩節延伸卸料槽後，可從車尾延伸超過 4 公尺直接入模澆置。", "Memasang dua talang ekstensi memperpanjang jangkauan cor hingga lebih dari 4 meter.", "延長シュートを2本繋ぐと車尾から4メートル以上先へ直接打設できます。", "Deux rallonges permettent de couler à plus de 4 mètres derrière le pare-chocs."]]),
    rearControls: P("#eab308",
      ["Rear Control Levers, Ladder & Platform", "車尾操作桿、登車梯與檢視平台", "Tuas Kontrol Belakang, Tangga & Platform", "後部操作レバー・梯子・点検台", "Commandes arrière, échelle et plateforme"],
      ["Rear-mounted drum direction/RPM levers, chute hydraulic controls, and a steel access ladder leading to a railed inspection platform beside the charging hopper.",
       "車尾雙向操作桿可就地控制鼓筒正反轉、轉速與卸料槽升降；側邊鋼梯通往帶護欄的上方檢視平台方便觀察與沖洗。",
       "Tuas pengatur arah/RPM drum dan talang di belakang, disertai tangga baja menuju platform inspeksi berpagar di samping corong.",
       "現場でドラム正逆・回転数とシュートを操作する後部レバーと、ホッパー点検・洗浄用の梯子と手すり付き足場です。",
       "Leviers arrière de sens/vitesse du tambour et échelle d'accès vers la plateforme de contrôle et rinçage."],
      [["Duplicated controls at the rear let the driver watch the pour directly while feathering drum speed.", "車尾連動操作桿讓司機能緊盯模板澆置狀況，精細微調出料速度。", "Kontrol di belakang memungkinkan sopir memantau penuangan sambil mengatur laju drum.", "後部レバーにより打設状況を目視しながら排出速度を微調整できます。", "Les commandes arrière permettent au chauffeur de doser le débit en observant le coulage."]]),
  },
};


// v86: Transportation — hydraulic crawler excavator (挖土機 / 液壓履帶式挖掘機)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("excavator");
}

MECHS.excavator = {
  icon: "🚜", color: "#eab308",
  name: L(
    "Hydraulic Crawler Excavator",
    "液壓履帶式挖土機",
    "Ekskavator Hidrolik Berantai",
    "油圧クローラーショベル（ユンボ）",
    "Pelle hydraulique sur chenilles"
  ),
  sub: L(
    "Crawler undercarriage · 360° swing bearing · Articulated boom, stick & H-link bucket · Multi-spool hydraulic manifold",
    "履帶底盤行走部・360° 迴轉支承・多關節大小臂與 H 型連桿鏟斗・多路液壓控制閥塊",
    "Rangka bawah crawler · Bantalan putar 360° · Boom, lengan & bucket tautan-H · Manifold hidrolik",
    "クローラー下部走行体・360°旋回ベアリング・多関節ブーム＆アーム・Hリンクバケット",
    "Châssis chenillé · Couronne d'orientation 360° · Flèche, balancier et godet à biellette H"
  ),
  summary: L(
    "A hydraulic crawler excavator digs trenches, lifts earth, and loads dump trucks with immense breakout force while remaining stable on soft ground. Its heavy steel undercarriage rides on continuous crawler tracks fitted with steel grousers, guided by front spring-loaded idlers and driven by rear hydraulic travel motors. A center swing bearing and center swivel joint let the upper house rotate continuously 360 degrees while routing pressurized oil to the tracks. Inside the house, a diesel engine powers tandem variable-displacement hydraulic pumps that feed a multi-spool control valve manifold. By metering oil to twin boom cylinders, an arm cylinder, and a bucket cylinder with an H-link and dogbone linkage, the operator curls soil cleanly into the toothed bucket, swings toward a waiting truck, and dumps while a massive cast-iron counterweight keeps the machine balanced.",
    "液壓履帶式挖土機專為開挖溝槽、整地與裝載砂石車而生，在鬆軟泥地上仍能發揮強大挖掘破土力。厚重的鋼製底盤行走部搭配附鋼製抓地筋的連續履帶，由前方張緊惰輪引導並由後方液壓行走馬達與最終減速機驅動。中央迴轉支承與旋轉接頭讓上部轉台得以 360 度無限旋轉，同時持續輸送高壓油至下部履帶。轉台內的柴油引擎帶動雙聯可變排量油壓泵，將高壓油送入多路主控閥塊，再精準分配至雙大臂油壓缸、小臂油壓缸與附 H 型連桿機構的鏟斗油壓缸；操作員收斗挖土後旋轉朝向卡車卸料，後方鑄鐵配重則全程維持整機重心平衡。",
    "Ekskavator hidrolik berantai menggali parit dan memuat tanah ke truk dengan gaya gali besar sambil tetap stabil di tanah lunak. Rangka bawah baja bertumpu pada rantai crawler bergrouser yang dipandu roda idler depan dan digerakkan motor jalan hidrolik belakang. Bantalan putar dan sambungan swivel pusat memungkinkan rumah atas berputar 360 derajat tanpa henti sambil menyalurkan oli bertekanan ke rantai. Mesin diesel menggerakkan pompa hidrolik ganda menuju manifold katup kontrol utama untuk mengatur silinder boom ganda, silinder lengan, dan silinder bucket bertautan-H, sementara bobot penyeimbang besi cor menjaga kestabilan saat menuang.",
    "油圧クローラーショベルは軟弱地でも高い安定性を保ちつつ強力な掘削力で溝掘りやダンプ積込を行います。頑丈な下部走行体のクローラー履帯は前部アイドラーで張力を保ち、後部の走行モーターで駆動します。中央の旋回ベアリングとスイベルジョイントにより上部旋回体は360度連続旋回でき、ディーゼルエンジン駆動の油圧ポンプから多連コントロールバルブ（マニホールド）を介してブーム・アーム・Hリンク付きバケットの各シリンダーへ圧油を配分し、後部カウンターウェイトでバランスを取りながら掘削・排土します。",
    "La pelle hydraulique sur chenilles excave des tranchées et charge les camions-bennes avec une grande force d'arrachement tout en restant stable sur sol meuble. Son châssis inférieur porte des chenilles à nervures guidées par des roues folles avant et entraînées par des moteurs de translation arrière. Une couronne d'orientation et un joint tournant permettent à la tourelle de pivoter à 360 degrés en continu. Le moteur diesel entraîne des pompes hydrauliques vers un collecteur de distributeurs alimentant les vérins de flèche, de balancier et de godet à biellette en H, équilibrés par un lourd contrepoids."
  ),
  facts: [
    L(
      "A 20-ton crawler excavator runs its hydraulic manifold at 310–350 bar, generating over 140 kN of bucket tooth breakout force through the H-link and dogbone linkage.",
      "一台 20 噸級履帶挖土機的液壓閥塊工作壓力高達 310–350 bar，透過 H 型連桿與導桿機構可放大產生超過 140 kN 的斗齒挖掘破土力。",
      "Ekskavator 20 ton bekerja pada tekanan manifold 310–350 bar, menghasilkan gaya gali gigi bucket lebih dari 140 kN lewat tautan-H.",
      "20トン級ショベルの油圧マニホールドは310〜350 barで作動し、Hリンク機構を介して140 kN超のバケット掘削力を生み出します。",
      "Une pelle de 20 tonnes opère à 310–350 bar dans son collecteur, délivrant plus de 140 kN de force d'arrachement aux dents du godet."
    ),
    L(
      "The center swivel joint uses stacked rotary oil seals so the upper house can spin 360° endlessly in either direction without twisting a single hydraulic hose.",
      "中央旋轉接頭內部採多層環形油封通道設計，使上部轉台無論順時針或逆時針無限迴轉 360°，都不會絞斷任何一條液壓油管。",
      "Sambungan swivel pusat memakai segel oli putar bertingkat sehingga rumah atas dapat berputar 360° tanpa henti tanpa memelintir selang.",
      "センタースイベルジョイントは多段回転シールを備え、上部旋回体が何度360°連続回転しても油圧ホースがねじれません。",
      "Le joint tournant central utilise des joints rotatifs étagés permettant à la tourelle de tourner à 360° sans jamais tordre les flexibles."
    ),
    L(
      "Wide steel grouser track shoes distribute 20+ tons over a large footprint, keeping ground pressure lower than a standing human foot on soft mud.",
      "寬大的鋼製履帶板將 20 噸以上車重分散於廣大接地面積，對地比壓甚至低於成年人單腳踩在泥地上的壓力，不易陷車。",
      "Sepatu rantai baja lebar menyebarkan bobot lebih dari 20 ton sehingga tekanan tanahnya lebih rendah daripada telapak kaki manusia di lumpur.",
      "幅広の鋼製履板が20トン超の自重を分散するため、接地圧は泥の上に立つ人間の足裏より低く抑えられます。",
      "Les larges patins de chenilles répartissent plus de 20 tonnes, gardant une pression au sol inférieure à celle d'un pied humain dans la boue."
    ),
  ],
  steps: [
    S(["Engine Drives Tandem Hydraulic Pumps", "柴油引擎驅動雙聯高壓油壓泵", "Mesin Menggerakkan Pompa Hidrolik Ganda", "エンジンが油圧ポンプを駆動", "Le moteur entraîne les pompes hydrauliques"],
      ["The rear diesel engine spins tandem axial-piston pumps, pressurizing hydraulic oil and sending it to the main control valve manifold.",
       "後置柴油引擎帶動雙聯軸向柱塞油壓泵，將液壓油加壓後送往多路主控液壓閥塊待命。",
       "Mesin diesel belakang memutar pompa piston aksial ganda, memberi tekanan oli hidrolik menuju manifold katup kontrol utama.",
       "後部のディーゼルエンジンが2連アキシャルピストンポンプを回し、高圧油をメインコントロールバルブへ送ります。",
       "Le moteur diesel arrière entraîne les pompes à pistons axiaux, envoyant l'huile sous pression vers le collecteur de commande."]),
    S(["Travel Motors Drive Crawler Tracks", "行走馬達經最終減速機驅動履帶", "Motor Jalan Menggerakkan Rantai Crawler", "走行モーターがクローラー履帯を駆動", "Les moteurs de translation entraînent les chenilles"],
      ["Pressurized oil passes through the center swivel joint to rear hydraulic travel motors and planetary final drives, turning the sprockets to propel the crawler tracks.",
       "高壓油經中央旋轉接頭送達左右行走馬達與行星最終減速機，驅動後鏈輪捲動履帶、沿張緊惰輪與托輪組平穩行進。",
       "Oli bertekanan melewati sambungan swivel pusat ke motor jalan belakang dan penggerak akhir planetari untuk memutar sproket rantai crawler.",
       "圧油はセンタースイベルジョイント経由で走行モーターと減速機へ届き、スプロケットを回して履帯を前進させます。",
       "L'huile traverse le joint tournant vers les moteurs de translation et réducteurs planétaires qui entraînent les barbotins des chenilles."]),
    S(["Twin Boom Cylinders Raise & Lower Boom", "雙大臂油壓缸伸收舉升與下放主臂", "Silinder Boom Ganda Mengangkat & Menurunkan Boom", "2本のブームシリンダーが大腕を昇降", "Les deux vérins de flèche lèvent et abaissent la flèche"],
      ["Twin parallel boom cylinders extend to lift the curved box-section boom clear of the trench and retract to position the arm and bucket onto the cut face.",
       "兩支並聯大臂油壓缸同步伸長將箱型大臂舉起，或收縮下放使小臂與鏟斗精準落點於開挖面。",
       "Dua silinder boom paralel memanjang untuk mengangkat boom melengkung dan memendek untuk menurunkan lengan dan bucket ke permukaan galian.",
       "並列2本のブームシリンダーが伸縮し、箱型構造のブームを持ち上げたり掘削面へ正確に下ろしたりします。",
       "Les deux vérins parallèles s'allongent pour lever la flèche caissonnée et se rétractent pour positionner le godet sur le front de taille."]),
    S(["Stick Pulls In & Linkage Curls Bucket to Dig", "小臂內收挖掘、連桿倍力收合鏟斗", "Lengan Menarik & Tautan-H Menggulung Bucket Menggali", "アーム引き込みとHリンクでバケット掘削", "Le balancier tire et la biellette en H ferme le godet"],
      ["The top-mounted arm cylinder pulls the stick inward for the digging stroke while the bucket cylinder drives the H-link and dogbone linkage to curl the toothed bucket through the soil.",
       "大臂上方的小臂油壓缸伸出拉動斗桿向內挖掘，同時鏟斗油壓缸推動 H 型連桿與導桿機構，讓鍛鋼斗齒強力切入土層並滿載收斗。",
       "Silinder lengan menarik stik ke dalam untuk langkah gali sementara silinder bucket mendorong tautan-H dan dogbone agar gigi bucket mengeruk tanah.",
       "アームシリンダーがアームを手前に引き込み、同時にバケットシリンダーがHリンク機構を介して爪付きバケットを力強く抱え込み掘削します。",
       "Le vérin de balancier tire le bras vers la machine tandis que le vérin de godet actionne la biellette en H pour refermer les dents dans le sol."]),
    S(["Swing Motor Rotates Upper House Toward Truck", "迴轉馬達帶動上部轉台旋轉朝向卡車", "Motor Putar Memutar Rumah Atas ke Arah Truk", "旋回モーターが上部旋回体をトラック側へ旋回", "Le moteur d'orientation fait pivoter la tourelle vers le camion"],
      ["The vertical hydraulic swing motor spins a pinion meshing with the swing bearing's internal gear ring, smoothly rotating the entire upper house and loaded bucket toward the dump zone.",
       "直立式液壓迴轉馬達驅動小齒輪嚙合迴轉支承內齒圈，平穩帶動整個上部轉台與滿載泥土的鏟斗旋轉對準卸土區或卡車車斗。",
       "Motor putar hidrolik memutar pinion yang bertaut dengan roda gigi dalam bantalan putar, memutar seluruh rumah atas dan bucket berisi tanah ke area tuang.",
       "油圧旋回モーターのピニオンが旋回ベアリングの内歯車と噛み合い、土砂を積んだバケットごと上部旋回体をトラック側へ滑らかに旋回させます。",
       "Le moteur hydraulique d'orientation entraîne un pignon sur la couronne dentée, faisant pivoter la tourelle et le godet plein vers la zone de déversement."]),
    S(["Bucket Opens to Dump While Counterweight Balances", "鏟斗張開卸土、後配重維持整機平衡", "Bucket Terbuka Menuang Saat Penyeimbang Menjaga Stabilitas", "バケット開放で排土・カウンターウェイトが釣合い維持", "Le godet s'ouvre pour déverser, équilibré par le contrepoids"],
      ["The arm extends and the bucket cylinder retracts to swing the bucket open and drop the excavated soil, while the heavy rear counterweight offsets the forward leverage.",
       "小臂前伸且鏟斗油壓缸縮回，打開鏟斗將泥土傾卸落下；全程由車尾厚重的鑄鐵配重平衡前方長臂與土方產生的傾覆力矩。",
       "Lengan menjulur dan silinder bucket memendek untuk membuka bucket dan menjatuhkan tanah, sementara bobot penyeimbang belakang menahan momen jungkit.",
       "アームを伸ばしバケットシリンダーを縮めて土砂を排土します。この間、後部の重い鋳鉄カウンターウェイトが前方の転倒モーメントを確実に打ち消します。",
       "Le balancier s'allonge et le vérin de godet se rétracte pour ouvrir le godet et vider la terre, le lourd contrepoids arrière équilibrant le bras de levier."]),
  ],
  bi: {
    analogy: [
      "把整台挖土機想像成一位「穿著寬大雪鞋、坐在旋轉椅上的大力士」：履帶像雪鞋分散重量不陷泥地，中央迴轉支承就是 360° 旋轉椅，大臂像上臂、小臂像前臂、H 型連桿鏟斗就像手腕與五指，後方的鑄鐵配重則是背後背著的重背包，幫你挖起滿斗土也不會向前撲倒。",
      "Picture an excavator as a weightlifter wearing snowshoes on a swivel chair: the crawler tracks act like snowshoes so it never sinks in mud, the swing bearing is the 360° chair, the boom, stick, and H-link bucket mimic an upper arm, forearm, and curling hand, and the cast-iron counterweight is a heavy backpack keeping it from tipping forward.",
    ],
    glossary: [
      ["底盤行走部", "undercarriage", "承載全車重量的 X 型鋼架、支重輪、托鏈輪與張緊惰輪總成", "heavy X-frame, track rollers, carrier rollers, and tensioned idlers carrying the machine"],
      ["履帶式工程車", "crawler", "以連續金屬履帶取代輪胎、在泥地與斜坡擁有高抓地力的工程機械", "heavy vehicle moving on continuous metal tracks for low ground pressure and high traction"],
      ["張緊惰輪", "idler", "位於履帶前端、靠彈簧機構導引並維持履帶緊度的無動力滾輪", "front free-spinning spring-tensioned wheel that guides and tightens the steel track chain"],
      ["履帶防滑齒（抓地筋）", "grouser", "履帶板外側凸起的鋼製防滑筋，用來咬入泥土提供強大牽引力", "raised steel cleat on a crawler track shoe that bites into soil for climbing traction"],
      ["驅動鏈輪", "drive sprocket", "位於履帶後端、由行走馬達驅動並與履帶鏈節嚙合的齒輪", "rear toothed wheel driven by the travel motor that meshes with and pulls the track chain"],
      ["迴轉支承", "swing bearing", "連接下部底盤與上部轉台、內含齒圈的大直徑迴轉軸承", "large-diameter slewing ring with internal gear teeth allowing 360° upper house rotation"],
      ["主控閥塊（歧管）", "control valve manifold", "集中多支滑閥、同時分配高壓油至各油壓缸與馬達的液壓核心", "multi-spool hydraulic valve block distributing pump flow to every actuator circuit"],
      ["主大臂", "boom", "鉸接於轉台前端、由雙舉升油壓缸驅動的弧形箱型結構臂", "curved box-section primary arm pivoted on the house and lifted by twin boom cylinders"],
      ["小臂（斗桿）", "stick (dipper arm)", "連接於大臂頂端、負責內收拉動鏟斗完成挖掘行程的第二節臂", "secondary tapered arm pinned to the boom tip that pulls the bucket through the digging cut"],
      ["H 型連桿與導桿", "H-link & dogbone linkage", "放大鏟斗油壓缸推力並增加鏟斗翻轉角度的四連桿倍力機構", "four-bar bellcrank linkage multiplying bucket cylinder force and curl range"],
    ],
  },
  parts: {
    undercarriage: P("#334155",
      ["Crawler Undercarriage & Track Frame", "履帶底盤與車架（托輪／惰輪）", "Rangka Bawah & Rangka Rantai Crawler", "クローラー下部走行体・トラックフレーム", "Châssis inférieur et longerons"],
      ["Heavy welded X-frame carbody and twin side track frames housing bottom track rollers, top carrier rollers, and spring-tensioned front idlers.",
       "高強度焊接 X 型中央車架與左右履帶側梁，安裝支重輪、托鏈輪與前部彈簧張緊惰輪，承受整機重量與挖掘反作用力。",
       "Rangka tengah berbentuk X dan dua rangka samping berisi rol bawah, rol pembawa atas, serta roda idler depan berperegang pegas.",
       "高剛性Xフレームと左右トラックフレームに下部ローラー・上部キャリアローラー・張力調整用フロントアイドラーを装備します。",
       "Châssis central en X et longerons latéraux portant les galets inférieurs, galets supérieurs et roues folles avant à ressort tendeur."],
      [["Grease-filled recoil springs push the front idler forward to absorb track shocks over rocks.", "附黃油張緊缸的緩衝彈簧將前惰輪向前頂出，吸收壓過石塊時的履帶衝擊。", "Pegas kejut mendorong roda idler depan untuk meredam benturan batu pada rantai.", "グリス式リコイルスプリングが前部アイドラーを押し出し衝撃を吸収します。", "Des ressorts tendeurs poussent la roue folle avant pour absorber les chocs sur rochers."]]),
    tracks: P("#18181b",
      ["Crawler Tracks & Travel Motors", "履帶鏈板與行走馬達（最終減速機）", "Rantai Crawler & Motor Jalan", "クローラー履帯・走行モーター", "Chenilles et moteurs de translation"],
      ["Continuous steel track chains fitted with triple-grouser shoes, driven by rear toothed sprockets coupled to hydraulic travel motors and planetary final drives.",
       "由高耐磨三筋鋼製履帶板串接而成的連續履帶，由後端鏈輪與內藏液壓行走馬達、行星最終減速機驅動，可原地差速轉向。",
       "Rantai baja kontinu bersepatu grouser yang digerakkan sproket belakang terhubung ke motor jalan hidrolik dan girboks planetari.",
       "トリプルグローサー履板を連結した鋼製履帯。後部の油圧走行モーターと遊星最終減速機がスプロケットを駆動します。",
       "Chaînes en acier à patins nervurés entraînées par les barbotins arrière accouplés aux moteurs de translation et réducteurs planétaires."],
      [["Reversing one track while driving the other forward lets the excavator counter-rotate on the spot.", "左右履帶一正一反同時驅動時，挖土機即可於狹窄工地原地旋轉轉向。", "Memutar satu rantai maju dan satu lagi mundur membuat ekskavator berputar di tempat.", "左右の履帯を逆向きに回せば狭い現場でもその場で超信地旋回できます。", "Inverser une chenille par rapport à l'autre permet une contre-rotation sur place."]]),
    swingBearing: P("#0284c7",
      ["Center Swing Bearing & Swing Drive", "中央迴轉支承與迴轉馬達", "Bantalan Putar & Penggerak Putar Pusat", "旋回ベアリング・旋回モーター", "Couronne d'orientation et moteur"],
      ["Large-diameter slewing ring with internal gear teeth, paired with a vertical hydraulic swing motor/pinion and a center swivel joint for continuous 360° rotation.",
       "大直徑內齒式迴轉支承軸承，搭配直立式液壓迴轉馬達與小齒輪，以及中心多通路旋轉接頭，實現上部轉台 360° 連續旋轉。",
       "Cincin putar berdiameter besar bergigi dalam, dipadukan motor putar hidrolik vertikal dengan pinion dan sambungan swivel pusat untuk putaran 360°.",
       "内歯付き大径旋回ベアリングと垂直油圧旋回モーター・ピニオン、さらに油圧を中継するセンタースイベルジョイントで構成されます。",
       "Couronne à denture interne de grand diamètre entraînée par le pignon du moteur d'orientation, avec joint tournant central pour pivoter à 360°."],
      [["Spring-applied swing brakes lock the upper house automatically whenever the joystick returns to neutral.", "操作搖桿一回到中立位置，彈簧式迴轉煞車就會自動鎖定上部轉台不滑動。", "Rem putar pegas otomatis mengunci rumah atas setiap kali tuas kembali ke posisi netral.", "レバーを中立に戻すとスプリング式旋回ブレーキが自動で上部旋回体を固定します。", "Un frein à ressorts verrouille automatiquement la tourelle dès que le levier revient au neutre."]]),
    house: P("#eab308",
      ["Upper Structure (House) & Cab", "上部轉台與全景駕駛室", "Struktur Atas (Rumah) & Kabin", "上部旋回体（ハウス）・キャブ", "Tourelle supérieure et cabine"],
      ["Revolving upper deck carrying the engine, boom mount, and enclosed ROPS operator cab with panoramic glass, dual pilot joysticks, and travel pedals.",
       "可 360° 旋轉的上部主平台與防滾翻保護（ROPS）全景駕駛室，內部配置雙先導控制搖桿與行走踏板，提供開闊的溝槽視野。",
       "Dek atas berputar yang memuat dudukan boom serta kabin operator ROPS berkaca panoramik dengan dua tuas kendali pilot.",
       "ブーム基部と防振ROPSキャブを載せた上部旋回プラットフォーム。全面ガラスと左右パイロットレバーで掘削作業を操作します。",
       "Plateforme tournante portant le pied de flèche et la cabine ROPS panoramique équipée de deux manipulateurs hydrauliques pilotes."],
      [["ISO joystick controls map swing and stick to the left hand, and boom and bucket curl to the right hand.", "國際標準 ISO 搖桿配置由左手控制迴轉與小臂，右手控制大臂舉升與鏟斗收放。", "Kontrol tuas ISO mengatur putar dan lengan di tangan kiri, serta boom dan bucket di tangan kanan.", "ISO操作パターンでは左レバーで旋回とアーム、右レバーでブームとバケットを操縦します。", "La norme ISO attribue la rotation et le balancier à gauche, la flèche et le godet à droite."]]),
    enginePump: P("#dc2626",
      ["Diesel Engine & Hydraulic Pump", "柴油引擎與雙聯油壓泵", "Mesin Diesel & Pompa Hidrolik", "ディーゼルエンジン・油圧ポンプ", "Moteur diesel et pompes hydrauliques"],
      ["Turbocharged diesel engine directly coupled to tandem variable-displacement axial-piston hydraulic pumps that convert mechanical torque into high-pressure oil flow.",
       "渦輪增壓柴油引擎直接驅動雙聯可變排量軸向柱塞油壓泵，依負載自動調節流量與壓力，為全車液壓動作提供動力來源。",
       "Mesin diesel turbo yang terhubung langsung ke pompa hidrolik piston aksial ganda untuk mengubah torsi menjadi aliran oli bertekanan tinggi.",
       "ターボディーゼルエンジンが2連可変容量ピストンポンプを直結駆動し、負荷に応じて高圧作動油を吐出します。",
       "Moteur diesel turbocompressé accouplé directement aux deux pompes à pistons axiaux à cylindrée variable fournissant le débit haute pression."],
      [["Load-sensing pump regulators tilt the swashplate automatically to prevent engine stall during hard digging.", "負載感測調節器會自動改變油壓泵斜盤傾角，避免硬土挖掘時引擎熄火。", "Regulator sensor beban otomatis memiringkan pelat pompa agar mesin tidak mati saat menggali tanah keras.", "ロードセンシング制御が斜板角を自動調整し、重掘削時のエンジンストールを防ぎます。", "La régulation load-sensing ajuste le plateau de pompe pour éviter le calage en terrain dur."]]),
    counterweight: P("#1e293b",
      ["Cast-Iron Counterweight", "車尾鑄鐵配重塊", "Bobot Penyeimbang Besi Cor", "鋳鉄製カウンターウェイト", "Contrepoids en fonte"],
      ["Massive curved cast-iron ballast bolted to the rear of the house to counterbalance the weight of the extended boom, stick, and dirt-filled bucket.",
       "鎖固於轉台尾端的厚重弧形鑄鐵配重塊，用來抵銷大臂前伸與滿斗泥土所產生的傾覆力矩，防止挖土機向前翻覆。",
       "Pemberat besi cor melengkung masif di bagian belakang rumah atas untuk menyeimbangkan momen boom, lengan, dan bucket berisi tanah.",
       "旋回体後端に固定された重い鋳鉄製ウエイト。伸ばしたブームや土砂入りバケットによる前方転倒モーメントを相殺します。",
       "Lourde masse en fonte galbée boulonnée à l'arrière de la tourelle pour équilibrer le porte-à-faux de la flèche et du godet chargé."],
      [["On a 20-ton excavator, the rear cast-iron counterweight alone weighs roughly 4 metric tons.", "在 20 噸級挖土機上，光這塊車尾鑄鐵配重就重達約 4 公噸。", "Pada ekskavator 20 ton, bobot penyeimbang besi cor belakang saja mencapai sekitar 4 ton.", "20トン級ショベルでは後部カウンターウェイト単体で約4トンもの質量があります。", "Sur une pelle de 20 tonnes, le seul contrepoids arrière pèse environ 4 tonnes."]]),
    controlValve: P("#64748b",
      ["Main Control Valve Manifold", "主控多路液壓閥塊（歧管）", "Manifold Katup Kontrol Utama", "メインコントロールバルブ（マニホールド）", "Collecteur de distributeurs"],
      ["Multi-spool directional hydraulic valve manifold that routes pressurized pump oil simultaneously to the tracks, swing motor, boom, stick, and bucket circuits.",
       "整合多組滑閥的高壓液壓歧管總成，依駕駛室搖桿的先導油壓訊號，同時分配並調節送往行走、迴轉與大小臂鏟斗的油量。",
       "Blok katup arah multi-spool yang membagi aliran oli bertekanan secara serempak ke sirkuit rantai, motor putar, boom, lengan, dan bucket.",
       "複数スプールを一体化した高圧マニホールド。操作レバーのパイロット圧に応じて走行・旋回・各作業機へ圧油を同時配分します。",
       "Bloc distributeur multi-tiroirs répartissant simultanément l'huile haute pression vers les circuits de translation, rotation, flèche, balancier et godet."],
      [["Boom-down regeneration circuits recycle return oil from the rod side to speed up lowering and save fuel.", "大臂下降再生迴路可回收油壓缸回油，加快下放速度同時節省燃油。", "Sirkuit regenerasi mendaur ulang oli balik saat boom turun agar lebih cepat dan hemat bahan bakar.", "ブーム下げ時の再生回路が戻り油を再利用し、速度向上と省燃費を両立します。", "Un circuit de régénération recycle l'huile de retour à la descente de flèche pour économiser le carburant."]]),
    boom: P("#d97706",
      ["Main Boom & Twin Boom Cylinders", "主大臂與雙舉升油壓缸", "Boom Utama & Silinder Boom Ganda", "メインブーム・2連ブームシリンダー", "Flèche principale et vérins"],
      ["Curved welded box-section steel boom pinned to the front house brackets and lifted by twin parallel double-acting hydraulic cylinders.",
       "採用抗彎曲箱型焊接結構的弧形主大臂，鉸接於轉台前端，由兩支並聯雙作用液壓缸同步驅動以承受巨額舉升與挖掘載荷。",
       "Boom baja kotak melengkung yang dipasak di depan rumah atas dan diangkat oleh dua silinder hidrolik kerja ganda sejajar.",
       "高い曲げ剛性を持つ曲線箱型断面のメインブーム。旋回体前部にピン結合され、2本の並列油圧シリンダーで強力に昇降します。",
       "Flèche caissonnée cintrée en acier soudé, articulée à l'avant de la tourelle et manœuvrée par deux vérins hydrauliques parallèles."],
      [["The curved gooseneck boom angle allows the stick to reach deep into narrow trenches without hitting the trench lip.", "弧形鵝頸主大臂角度可讓小臂深入狹窄溝槽底部而不會撞擊溝緣。", "Bentuk boom melengkung memungkinkan lengan menjangkau parit dalam tanpa membentur tepi galian.", "曲線状のグースネックブームにより、溝の縁に干渉せず深く掘削できます。", "Le cintre en col-de-cygne permet de creuser profondément sans heurter le bord de tranchée."]]),
    stick: P("#f59e0b",
      ["Dipper Arm (Stick) & Arm Cylinder", "小臂（斗桿）與斗桿油壓缸", "Lengan Gali (Stick) & Silinder Lengan", "アーム（スティック）・アームシリンダー", "Balancier et vérin de balancier"],
      ["Tapered box-section dipper arm pivoted at the boom nose; its top-mounted hydraulic cylinder pulls the stick inward to power the main digging stroke.",
       "樞接於主大臂前端的漸縮箱型小臂（斗桿），由大臂背部的斗桿油壓缸驅動前後擺動，負責拉近鏟斗完成主要的水平刮挖行程。",
       "Lengan gali kotak tirus yang berporos di ujung boom; silinder hidrolik di atas boom menarik lengan ke dalam untuk tenaga gali utama.",
       "ブーム先端にピン結合された先細り箱型アーム。ブーム背面の油圧シリンダーがアームを手前に引き込み主掘削を行います。",
       "Balancier caissonné effilé articulé en bout de flèche ; son vérin supérieur le tire vers la pelle pour fournir l'effort principal d'excavation."],
      [["Shorter sticks trade digging reach for higher crowd force when breaking hard rock or frozen soil.", "較短的小臂雖犧牲部分作業半徑，但能換取更大的挖掘擠推力來開挖硬岩或凍土。", "Lengan lebih pendek menukar jangkauan demi gaya gali lebih besar pada tanah berbatu keras.", "短いアームを選ぶとリーチは減る代わりに硬岩掘削時の押し込み力が増大します。", "Un balancier plus court réduit la portée mais augmente l'effort de pénétration en sol rocheux."]]),
    bucketCyl: P("#0ea5e9",
      ["Bucket Cylinder & H-Link Linkage", "鏟斗油壓缸與 H 型連桿機構", "Silinder Bucket & Tautan-H (Dogbone)", "バケットシリンダー・Hリンク機構", "Vérin de godet et biellette en H"],
      ["Hydraulic cylinder along the stick spine driving twin dogbone guide links and an H-link bellcrank that multiply leverage and expand bucket curl range.",
       "安裝於小臂背面的鏟斗油壓缸，透過雙側導桿與 H 型連桿（四連桿倍力機構）將活塞推力放大並擴大鏟斗收合與翻轉角度。",
       "Silinder hidrolik di punggung lengan yang menggerakkan batang dogbone dan tautan-H untuk melipatgandakan tuas dan sudut gulung bucket.",
       "アーム背面のバケットシリンダーがサイドリンクとHリンクを押し引きし、バケットの可動角と先端の掘削力を大幅に高めます。",
       "Vérin monté sur le dos du balancier actionnant les bielles de guidage et la biellette en H pour démultiplier l'effort et l'amplitude du godet."],
      [["The four-bar H-link geometry gives the bucket over 175° of total rotation from full curl to full dump.", "四連桿 H 型機構讓鏟斗從完全收斗到完全張開卸土擁有超過 175° 的超大轉角。", "Geometri empat batang tautan-H memberi bucket sudut putar lebih dari 175° dari menggulung hingga menuang.", "4節Hリンク構造により、バケットは最大抱え込みから排土まで175°以上の広い可動角を得ます。", "La cinématique en H offre plus de 175° de rotation totale entre fermeture et déversement."]]),
    bucket: P("#475569",
      ["Digging Bucket & Forged Teeth", "挖掘鏟斗與鍛鋼斗齒", "Bucket Gali & Gigi Baja Tempa", "掘削バケット・鍛造ツース（爪）", "Godet d'excavation et dents forgées"],
      ["Curved abrasion-resistant steel bucket fitted with side cutters and replaceable forged digging teeth that slice into packed earth and hold soil cleanly.",
       "高耐磨弧形鋼板焊接而成的挖掘鏟斗，前緣鎖裝可更換的鍛造合金鋼斗齒與側切刃，能切入堅硬土層並穩固盛載土石。",
       "Bucket baja tahan aus melengkung dengan pemotong samping dan gigi gali baja tempa yang dapat diganti untuk memotong tanah keras.",
       "耐摩耗鋼板製の曲線バケット。交換式の鍛造合金鋼ツースとサイドカッターを備え、硬い地盤を切り崩して土砂をすくい上げます。",
       "Godet incurvé en acier anti-abrasion muni de lames latérales et de dents forgées remplaçables pour pénétrer les sols compacts."],
      [["Pin-on replaceable tooth tips let crews swap worn teeth on site in minutes without replacing the bucket.", "插銷式可換斗齒讓工地人員幾分鐘內即可更換磨損齒尖，無須更換整具鏟斗。", "Ujung gigi berpengunci pasak mudah diganti di lokasi dalam hitungan menit saat sudah aus.", "ピン止め交換式ツースにより、摩耗した爪だけを現場で数分で交換できます。", "Les pointes de dents goupillées se remplacent sur chantier en quelques minutes dès qu'elles s'usent."]]),
    hydHoses: P("#0f172a",
      ["Boom Hydraulic Piping & Flexible Hoses", "大臂液壓硬管與高壓撓性油管", "Pipa Hidrolik Boom & Selang Fleksibel", "ブーム油圧配管・高圧フレキシブルホース", "Conduites hydrauliques et flexibles"],
      ["Clamped steel supply and return pipes running along the boom spine, linked by braided flexible high-pressure hoses across every articulated pivot joint.",
       "沿主大臂背部固定排列的鋼製高低壓油管，並在轉台、大臂與小臂各關節處銜接鋼絲編織高壓撓性軟管，隨關節大幅彎折而不漏油。",
       "Pipa baja berjepit di sepanjang punggung boom yang disambung selang fleksibel anyaman baja bertekanan tinggi di setiap sendi putar.",
       "ブーム背面に固定された鋼管ラインと、各関節の大きな屈曲に追従するワイヤー補強高圧フレキシブルホースで構成されます。",
       "Tubes acier bridés le long de la flèche, reliés par des flexibles haute pression tressés franchissant chaque articulation mobile."],
      [["Spiral four-wire steel-braided hoses withstand pressure spikes above 400 bar while flexing thousands of times a day.", "四層鋼絲纏繞高壓軟管能承受逾 400 bar 的瞬間壓力脈衝並承受每日數千次彎折。", "Selang anyaman kawat baja empat lapis tahan lonjakan tekanan di atas 400 bar meski ditekuk ribuan kali.", "4層スパイラル鋼線補強ホースは400 bar超のサージ圧に耐えながら毎日数千回屈曲します。", "Les flexibles tressés à quatre nappes d'acier résistent à plus de 400 bar tout en fléchissant sans cesse."]]),
  },
};


// v87: Transportation — crawler bulldozer (履帶式推土機 / CAT D6 高驅動推土機)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("bulldozer");
}

MECHS.bulldozer = {
  icon: "🚧", color: "#f59e0b",
  name: L(
    "Crawler Bulldozer (High-Drive)",
    "履帶式推土機（高驅動）",
    "Buldoser Berantai (High-Drive)",
    "クローラーブルドーザー（高駆動スプロケット）",
    "Bouteur sur chenilles (Bulldozer)"
  ),
  sub: L(
    "Elevated drive sprocket · Torque converter & powershift · Semi-U moldboard blade · Parallelogram rear ripper",
    "高置驅動鏈輪・扭力轉換器與動力換檔・半 U 型弧形推土鏟・後置平行四連桿鬆土器",
    "Sproket tinggi · Konverter torsi & powershift · Bilah semi-U · Ripper belakang paralelogram",
    "高駆動スプロケット・トルコン＆パワーシフト・セミUブレード・後部リッパー",
    "Barbotin surélevé · Convertisseur et powershift · Lame semi-U · Ripper arrière"
  ),
  summary: L(
    "A high-drive crawler bulldozer is the prime mover of heavy earthmoving and rough grading, converting massive diesel torque into relentless horizontal pushing force. Its front turbocharged engine drives a hydraulic torque converter and planetary powershift transmission linked to differential steering and elevated final drives. Mounting the drive sprockets high above the track roller frames isolates the gears from mud and shock while wide steel grouser shoes grip the earth. Up front, twin lift cylinders and a tilt cylinder position a curved semi-U moldboard blade braced by heavy push arms so sheared soil rolls forward smoothly. Out back, a hydraulic parallelogram ripper drops its forged steel shank to fracture hard rock and compacted ground before the next pass.",
    "高驅動履帶式推土機是重型土方工程與整地修坡的核心主力，能將龐大的柴油引擎扭力轉化為源源不絕的水平推土力。前置渦輪增壓柴油引擎經液壓扭力轉換器與行星式動力換檔變速箱，透過差速轉向機構驅動高置最終減速機與鏈輪，使傳動齒輪遠離泥水與地面衝擊，同時寬大鋼製履帶抓地筋牢牢咬住地面。車頭由雙舉升油壓缸、傾斜油壓缸與粗壯推臂支撐半 U 型弧形推土鏟刀，切起的泥土沿弧形鏟面順暢翻滾推進；車尾的平行四連桿液壓鬆土器則能將鍛鋼齒桿壓入硬土或岩層，先破土鬆動再由推土鏟輕鬆推除。",
    "Buldoser berantai berpenggerak tinggi adalah mesin utama pekerjaan tanah dan perataan grading, mengubah torsi diesel besar menjadi daya dorong horizontal. Mesin depan memutar konverter torsi dan transmisi powershift menuju kemudi diferensial serta sproket tinggi agar gigi penggerak akhir terlindung dari lumpur dan benturan. Di depan, silinder angkat ganda dan silinder miring mengatur bilah moldboard semi-U agar tanah menggulung maju dengan ringan, sementara ripper paralelogram belakang menjatuhkan shank baja untuk memecah tanah keras dan batuan.",
    "高駆動クローラーブルドーザーは重土工や整地（グレーディング）の主役であり、ディーゼルエンジンの大トルクを強大な水平推進力へ変えます。前部エンジンからトルクコンバーター・パワーシフト変速機・差動操向装置を経て高配置の最終減速機とスプロケットを駆動し、泥や衝撃からギアを守ります。前部のセミU型モールドボードブレードは2本の昇降シリンダーとチルトシリンダーで精密に角度調整して土砂を前へ転がし、後部リッパーの強靭なシャンクが硬盤や岩盤を破砕します。",
    "Le bouteur sur chenilles à barbotin surélevé est l'engin roi du terrassement et du nivellement, convertissant le couple diesel en une poussée horizontale massive. Son moteur avant entraîne un convertisseur de couple et une boîte powershift reliés à la direction différentielle et aux réducteurs finaux surélevés, protégés de la boue et des chocs. À l'avant, les vérins de levage et d'inclinaison guident la lame semi-U incurvée pour faire rouler la terre, tandis qu'à l'arrière un ripper hydraulique enfonce sa dent forgée dans les sols durs."
  ),
  facts: [
    L(
      "Elevating the drive sprocket into a triangular high-drive track isolates the planetary final drives from ground shock and keeps seals clear of abrasive mud.",
      "將驅動鏈輪抬高形成三角形高驅動履帶，可讓行星最終減速機完全避開地面撞擊與磨蝕性泥漿，大幅延長油封與齒輪壽命。",
      "Menempatkan sproket penggerak tinggi dalam lintasan segitiga melindungi penggerak akhir planetari dari benturan batu dan lumpur abrasif.",
      "スプロケットを高く配置する三角履帯構造により、遊星最終減速機を地面の衝撃や摩耗性の泥水から隔離できます。",
      "Surélever le barbotin en chenille triangulaire isole les réducteurs planétaires des chocs du sol et de la boue abrasive."
    ),
    L(
      "A semi-U moldboard curves inward horizontally and vertically so soil rolls forward like an ocean wave instead of wedging dead against a flat wall.",
      "半 U 型弧形推土鏟面在垂直與水平方向皆具弧度，能讓推起的泥土像海浪般向前滾動，避免像平板一樣死頂泥土消耗動力。",
      "Bilah moldboard semi-U melengkung agar tanah menggulung maju seperti ombak sehingga tahanan dorong jauh lebih kecil.",
      "セミU型モールドボードの曲面は土砂を波のように前へ転がすため、平板で押すより抵抗を大幅に減らせます。",
      "Le profil incurvé du versoir semi-U fait rouler la terre vers l'avant comme une vague au lieu de la pousser contre un mur plat."
    ),
    L(
      "Differential steering slows one crawler track while speeding up the opposite track, keeping continuous power on both tracks even during tight loaded turns.",
      "差速轉向系統在轉彎時減慢內側履帶同時加速外側履帶，即使滿載推土進行急轉彎也能維持雙側履帶不斷動力輸出。",
      "Kemudi diferensial memperlambat satu rantai sambil mempercepat rantai lainnya sehingga tenaga dorong tetap penuh saat berbelok sambil mendorong tanah.",
      "差動操向（ディファレンシャルステア）は片側を減速し反対側を増速するため、満載押土中の旋回でも両履帯の駆動力が途切れません。",
      "La direction différentielle ralentit une chenille tout en accélérant l'autre, maintenant une poussée continue même en virage sous charge."
    ),
  ],
  steps: [
    S(["Engine → Torque Converter → Powershift Transmission", "柴油引擎經扭力轉換器驅動動力換檔變速箱", "Mesin → Konverter Torsi → Transmisi Powershift", "エンジン→トルコン→パワーシフト変速機", "Moteur → Convertisseur → Boîte Powershift"],
      ["The front diesel engine spins a fluid torque converter that multiplies torque smoothly into the three-speed planetary powershift transmission.",
       "前置柴油引擎驅動液力扭力轉換器，隨推土阻力自動放大扭力，再平順傳遞至三速行星式動力換檔變速箱。",
       "Mesin diesel depan memutar konverter torsi fluida yang melipatgandakan torsi secara halus menuju transmisi planetari powershift tiga kecepatan.",
       "前部ディーゼルエンジンがトルクコンバーターを回し、負荷に応じてトルクを増幅しながら3速遊星パワーシフト変速機へ伝えます。",
       "Le moteur diesel avant entraîne un convertisseur de couple hydraulique qui multiplie le couple vers la boîte planétaire powershift à trois rapports."]),
    S(["Elevated Sprockets Drive Tracks & Grousers Grip", "高置鏈輪驅動三角履帶、抓地筋咬入泥土", "Sproket Tinggi Menggerakkan Rantai & Grouser Mencengkeram", "高駆動スプロケットが履帯を駆動しグローサーが接地", "Les barbotins surélevés entraînent les chenilles à nervures"],
      ["Planetary final drives spin the elevated toothed sprockets, pulling the triangular steel track chains forward while tall grouser cleats bite deep into the earth.",
       "行星最終減速機驅動高置齒狀鏈輪捲動三角鋼製履帶，高聳的單筋履帶防滑齒深深咬入泥土提供強大牽引力。",
       "Penggerak akhir planetari memutar sproket bergigi tinggi untuk menarik rantai baja segitiga sementara sepatu grouser menancap kuat ke tanah.",
       "遊星最終減速機が高配置スプロケットを回し、三角クローラー履帯の背の高いグローサーが地面に深く食い込んで牽引力を生みます。",
       "Les réducteurs planétaires font tourner les barbotins surélevés, tirant les chenilles triangulaires dont les nervures mordent profondément le sol."]),
    S(["Twin Lift Cylinders Lower Semi-U Blade to Cut", "雙舉升油壓缸下放半 U 型推土鏟切入土層", "Silinder Angkat Ganda Menurunkan Bilah Semi-U", "2本の昇降シリンダーがセミUブレードを下げ切土", "Les deux vérins abaissent la lame semi-U pour attaquer le sol"],
      ["Twin vertical lift cylinders mounted on the armored radiator guard extend to press the semi-U blade cutting edge into the ground to the exact grading depth.",
       "安裝於裝甲水箱護罩兩側的雙立式舉升油壓缸同步伸長，將半 U 型推土鏟的硬化刃口精準壓入土層至設定整地深度。",
       "Dua silinder angkat vertikal pada pelindung radiator memanjang untuk menekan tepi potong bilah semi-U ke kedalaman grading yang tepat.",
       "ラジエーターガードの2本の垂直リフトシリンダーが伸び、セミUブレードの刃先を目標の整地深さまで地盤へ切り込ませます。",
       "Les deux vérins verticaux fixés sur la calandre blindée s'allongent pour enfoncer la lame d'usure à la profondeur de nivellement voulue."]),
    S(["Dozer Pushes Earth — Moldboard Rolls the Load", "推土機前推進土、弧形鏟刀翻滾堆推土方", "Buldoser Mendorong Tanah — Moldboard Menggulung Beban", "前進押土・曲面モールドボードが土砂を転がす", "Le bouteur pousse la terre qui roule sur le versoir"],
      ["Heavy box push arms transfer tractor thrust squarely into the semi-U moldboard, curling sheared soil upward and rolling a full load smoothly ahead.",
       "粗壯的箱型推臂將全車推力筆直傳遞給半 U 型弧形鏟刀，讓切起的泥土沿曲面不斷向前翻滾捲堆，大幅提高推土效率。",
       "Lengan dorong kotak menyalurkan daya dorong traktor ke moldboard semi-U sehingga tanah terpotong menggulung maju dengan mulus.",
       "頑丈なプッシュアームが車体の推進力をセミUモールドボードへ伝え、切り出した土砂を前へ転がしながら大量に押し運びます。",
       "Les bras de poussée transmettent l'effort du tracteur au versoir semi-U qui enroule la terre coupée en un bourrelet fluide vers l'avant."]),
    S(["Tilt Cylinder Angles Blade & Differential Steer Turns", "傾斜缸微調鏟角、差速轉向控制單側履帶轉彎", "Silinder Miring Mengatur Bilah & Kemudi Diferensial", "チルトシリンダーで刃角調整・差動操向で旋回", "Le vérin d'inclinaison penche la lame et le différentiel vire"],
      ["The right-side tilt cylinder extends or retracts to cant the blade for ditching and crowning, while differential steering slows one track to steer smoothly under load.",
       "右側傾斜油壓缸伸縮使鏟刀左右傾角變化，適合開溝與修築路拱；同時差速轉向減慢單側履帶，在推土負載下平順轉彎。",
       "Silinder miring kanan memiringkan bilah untuk membentuk parit atau kemiringan jalan, sementara kemudi diferensial memperlambat satu rantai untuk berbelok.",
       "右側のチルトシリンダーがブレードを傾けて側溝掘りや勾配仕上げを行い、差動操向が片側履帯を減速して負荷中でも滑らかに旋回します。",
       "Le vérin d'inclinaison penche la lame pour creuser des fossés ou profiler la route, tandis que la direction différentielle ralentit une chenille pour tourner."]),
    S(["Rear Ripper Shank Drops & Fractures Hard Ground", "後置鬆土器齒桿下壓破除硬土與岩層", "Shank Ripper Belakang Turun Memecah Tanah Keras", "後部リッパーシャンクが降下し硬盤を破砕", "Le ripper arrière s'abaisse et fracture le sol dur"],
      ["Twin rear hydraulic cylinders lower the parallelogram ripper frame and drive the forged steel shank deep into compacted soil or weathered rock, ripping it loose.",
       "車尾雙液壓缸將平行四連桿鬆土器壓下，把鍛鋼鬆土齒桿與耐磨齒尖深深切入壓實硬土或風化岩層，沿前進方向強力撕裂破土。",
       "Silinder hidrolik belakang menurunkan rangka ripper paralelogram dan menancapkan shank baja tempa jauh ke tanah padat atau batuan lunak untuk memecahnya.",
       "後部の2本の油圧シリンダーが平行リンク式リッパーを押し下げ、鍛造鋼シャンクを硬盤や風化岩に深く突き立てて破砕します。",
       "Les vérins arrière abaissent le parallélogramme du ripper et enfoncent la dent en acier forgé dans le sol compacté ou la roche pour la fracturer."]),
  ],
  bi: {
    analogy: [
      "把高驅動履帶推土機想像成「腳穿釘鞋、雙手推著弧形雪鏟、背後掛著鐵耙的橄欖球前鋒」：高置三角履帶讓重要齒輪高高避開泥巴，防滑抓地筋像釘鞋死咬地面；前面彎彎的半 U 型鏟刀讓泥土像滾雪球一樣往前翻滾不卡死；遇到硬邦邦的地面推不動時，就先把背後像大爪子一樣的鬆土器插進土裡刮鬆！",
      "Picture a high-drive bulldozer as a rugby forward wearing metal cleats, pushing a curved snow shovel up front and dragging a giant iron claw behind: the triangular high-drive tracks lift fragile gears out of the mud while steel grousers grip like cleats; the curved semi-U blade rolls dirt like a snowball instead of jamming; and when ground is rock-hard, the rear ripper claw tears it loose first!",
    ],
    glossary: [
      ["高置驅動鏈輪", "elevated drive sprocket", "抬高於履帶架上方的三角形驅動齒輪，能讓減速機遠離泥水與地面衝擊", "high-mounted toothed track drive wheel isolating final drives from mud and impact"],
      ["履帶側架與緩衝彈簧", "track frame & recoil spring", "支撐支重輪與惰輪並以大彈簧吸收石塊衝擊的履帶結構主架", "heavy track roller frame housing bottom rollers and spring-loaded front idlers"],
      ["動力換檔變速箱", "powershift transmission", "可在滿載推土不停頓的情況下以液壓離合器平順切換檔位的行星變速箱", "planetary gearbox shifting ratios under full pushing load via hydraulic clutches"],
      ["扭力轉換器", "torque converter", "位於引擎與變速箱之間、能隨負載自動放大扭力的液力傳動裝置", "fluid coupling between engine and transmission that multiplies torque under heavy load"],
      ["差速轉向機構", "differential steering", "轉彎時減慢內側並加速外側履帶、保持雙邊不斷動力輸出的轉向系統", "steering system slowing one track while speeding the other for continuous power in turns"],
      ["半 U 型推土鏟刀", "semi-U dozer blade", "兼具直鏟切土力與 U 型鏟大容土量、兩側略向前折的弧形推土鏟", "curved dozer blade with angled side wings combining penetration and high soil capacity"],
      ["弧形鏟刀面", "moldboard", "推土鏟前側經過精密曲率設計的鋼板面，用來引導泥土向前翻滾", "curved front steel face of a blade shaped to roll sheared soil smoothly forward"],
      ["推臂與耳軸", "push arms & trunnions", "連接推土鏟與履帶架外側球形支點、承受巨大推土衝擊的粗壯鋼臂", "heavy steel beams connecting the blade to outer track-frame trunnion pivots"],
      ["舉升與傾斜油壓缸", "lift & tilt cylinders", "分別控制推土鏟上下切土深度與左右傾斜角度的高壓雙作用油壓缸", "hydraulic cylinders controlling vertical blade depth and lateral tilt angle"],
      ["後置鬆土器與齒桿", "rear ripper & shank", "安裝於車尾的平行四連桿破土機構，利用可換鍛鋼齒桿撕裂硬土與岩盤", "rear parallelogram hydraulic attachment driving a forged steel shank through hard ground"],
    ],
  },
  parts: {
    trackFrame: P("#334155",
      ["Track Roller Frames, Idlers & Recoil Springs", "履帶側架、前後惰輪與緩衝彈簧", "Rangka Rol Rantai, Idler & Pegas Kejut", "トラックフレーム・アイドラー・リコイルスプリング", "Châssis de chenilles, roues folles et ressorts"],
      ["Twin heavy welded box track frames housing six bottom rollers per side, front and rear steel idlers, and enclosed grease-cylinder recoil springs.",
       "左右高強度箱型焊接履帶側架，內裝每側六顆支重輪、前後鋼製張緊惰輪與封閉式黃油緩衝彈簧，維持履帶張力並吸收衝擊。",
       "Dua rangka rantai kotak baja berisi enam rol bawah per sisi, roda idler depan-belakang, serta pegas kejut berpelumas penegang rantai.",
       "片側6個の下部ローラー、前後アイドラー、衝撃吸収リコイルスプリングを収めた高剛性トラックローラーフレームです。",
       "Deux longerons caissonnés abritant six galets inférieurs par côté, roues folles avant/arrière et ressorts tendeurs amortisseurs."],
      [["Bogie-mounted bottom rollers pivot slightly to hug rocky ground and increase track contact.", "搖臂式支重輪可隨凹凸岩石微幅擺動，增加履帶貼地面積與穩定度。", "Rol bawah tipe bogie dapat berayun mengikuti kontur batu agar cengkeraman maksimal.", "ボギー式下部ローラーが凹凸に追従して履帯の接地長を最大化します。", "Des galets montés sur bogies épousent les rochers pour maximiser l'adhérence au sol."]]),
    tracks: P("#18181b",
      ["High-Drive Crawler Tracks & Grouser Shoes", "高驅動三角履帶鏈板與抓地筋", "Rantai Crawler High-Drive & Sepatu Grouser", "高駆動三角クローラー履帯・グローサー", "Chenilles triangulaires et patins nervurés"],
      ["Continuous triangular steel track chains fitted with wide single-grouser shoes that climb over the elevated drive sprockets and bite deeply into soil.",
       "繞行於高置鏈輪與前後惰輪之間的三角形連續鋼製履帶，配載高齒單筋防滑抓地履帶板，在泥土與碎石坡面上展現驚人牽引力。",
       "Rantai baja segitiga kontinu bersepatu grouser tinggi yang melingkari sproket atas dan menancap dalam untuk daya dorong maksimal.",
       "高配置スプロケットへ駆け上がる三角鋼製履帯。背の高いシングルグローサー履板が地盤に深く食い込みます。",
       "Chaînes triangulaires en acier équipées de larges patins à nervure unique mordant profondément la terre pour une traction maximale."],
      [["Single-grouser dozer shoes are taller than excavator triple-grousers to maximize straight-line pushing traction.", "推土機單筋履帶齒高於挖土機三筋板，專為最大化直線推土牽引力而設計。", "Grouser tunggal buldoser lebih tinggi daripada ekskavator demi daya dorong lurus maksimal.", "ブルドーザー用シングルグローサーは直線押土の牽引力を最大化するため背が高く作られます。", "Les patins à nervure unique sont plus hauts que sur pelle afin de maximiser la poussée en ligne droite."]]),
    finalDrive: P("#eab308",
      ["Elevated Drive Sprockets & Final Drives", "高置驅動鏈輪與行星最終減速機", "Sproket Penggerak Tinggi & Penggerak Akhir", "高配置スプロケット・遊星最終減速機", "Barbotins surélevés et réducteurs finaux"],
      ["Twin elevated toothed drive sprockets driven by double-reduction planetary final drives, mounted above the track frame clear of rocks and mud.",
       "安裝於履帶架上方的高置齒狀驅動鏈輪，內藏雙級行星最終減速機將扭力倍增，並徹底避開泥水浸蝕與落石撞擊。",
       "Dua sproket bergigi tinggi dengan penggerak akhir planetari reduksi ganda yang terangkat di atas rangka rantai agar bebas lumpur dan batu.",
       "トラックフレーム上方に配置されたスプロケットと2段遊星最終減速機。泥水や岩石の衝撃から駆動系を守ります。",
       "Deux barbotins dentés surélevés entraînés par des réducteurs planétaires à double réduction, hors d'atteinte de la boue et des rochers."],
      [["Modular high-drive final drives can be unbolted and swapped cleanly without breaking the main frame.", "模組化高置最終減速機可直接拆裝維護，無須拆解主車架。", "Penggerak akhir modular dapat dilepas langsung untuk perawatan tanpa membongkar rangka utama.", "モジュール式最終減速機はメインフレームを分解せずに整備交換できます。", "Les réducteurs finaux modulaires se démontent directement sans toucher au châssis principal."]]),
    mainFrame: P("#475569",
      ["Welded Main Frame & Equalizer Bar", "主車架與前平衡橫梁", "Rangka Utama Las & Batang Penyeimbang", "メインフレーム・イコライザーバー", "Châssis principal et balancier d'essieu"],
      ["Massive welded steel box-section mainframe coupled to a pinned front equalizer bar that lets left and right track frames oscillate independently.",
       "厚重焊接鋼箱型主車架搭配前部鉸接平衡橫梁，允許左右兩側履帶隨不平地形獨立上下擺動，同時保持推土機身平穩。",
       "Rangka utama baja kotak masif yang terhubung ke batang penyeimbang depan agar kedua rangka rantai dapat berayun bebas di medan tak rata.",
       "高剛性ボックス断面のメインフレームと前部イコライザーバー。左右の履帯が独立して揺動し不整地でも安定します。",
       "Châssis principal caissonné soudé couplé à un balancier avant permettant aux deux trains de chenilles d'osciller indépendamment."],
      [["The pinned equalizer bar keeps both tracks planted evenly across mounds and ruts without twisting the chassis.", "鉸接平衡橫梁讓雙履帶在土丘與車轍間均勻貼地，不使主車架產生扭曲應力。", "Batang penyeimbang menjaga kedua rantai tetap menapak rata tanpa memelintir rangka utama.", "イコライザーバーが車体のねじれを防ぎつつ両履帯を確実に接地させます。", "Le balancier maintient les deux chenilles au sol sur terrain accidenté sans vriller le châssis."]]),
    engine: P("#dc2626",
      ["Diesel Engine & Armored Radiator Grille", "柴油引擎與裝甲散熱水箱護罩", "Mesin Diesel & Kisi Radiator Berlapis Baja", "ディーゼルエンジン・重装甲ラジエーターガード", "Moteur diesel et calandre blindée"],
      ["Front-mounted turbocharged diesel engine with vertical exhaust stack and heavy perforated steel radiator guard protecting the cooling core from falling brush.",
       "前置渦輪增壓柴油引擎搭配直立排氣管與厚鋼板多孔裝甲水箱護罩，既能高效散熱又可防止樹枝與石塊刺穿水箱。",
       "Mesin diesel turbo depan berknalpot vertikal dengan pelindung radiator baja berlubang tebal agar inti pendingin aman dari batu dan ranting.",
       "前部搭載ターボディーゼルエンジンと排気管、そして飛石や立木から冷却コアを守る重装甲パンチングラジエーターガードです。",
       "Moteur diesel turbo avant avec échappement vertical et calandre blindée perforée protégeant le radiateur des roches et branchages."],
      [["Mounting the heavy diesel engine forward adds nose weight right above the blade for stronger cutting penetration.", "將沉重的柴油引擎前置可增加車頭下壓力，讓推土鏟刃口更輕鬆切入硬土。", "Menempatkan mesin berat di depan menambah beban hidung agar bilah lebih mudah memotong tanah keras.", "重いエンジンを前部配置することでブレードの食い込み力を高めています。", "Placer le moteur lourd à l'avant charge le nez de l'engin pour améliorer la pénétration de la lame."]]),
    drivetrain: P("#0284c7",
      ["Torque Converter, Powershift & Differential Steer", "扭力轉換器、動力換檔與差速轉向", "Konverter Torsi, Powershift & Kemudi Diferensial", "トルコン・パワーシフト変速機・差動操向", "Convertisseur, Powershift et direction différentielle"],
      ["Central powertrain spine combining a fluid torque converter, three-speed planetary powershift transmission, bevel gear, and hydraulic differential steering unit.",
       "貫穿機身中軸的動力傳動核心，整合液力扭力轉換器、三速行星動力換檔變速箱、傘齒輪與液壓差速轉向機構。",
       "Rangkaian penggerak tengah yang memadukan konverter torsi, transmisi powershift planetari tiga percepatan, dan unit kemudi diferensial hidrolik.",
       "トルクコンバーター、3速遊星パワーシフト変速機、ベベルギア、油圧差動操向ユニットを直列に結ぶ動力中枢です。",
       "Chaîne cinématique centrale réunissant convertisseur de couple, boîte powershift planétaire à 3 rapports et direction différentielle hydraulique."],
      [["A hydraulic steering motor drives the differential planetary ring to vary left/right track speeds continuously.", "液壓轉向馬達驅動差速行星齒圈，可無段連續調節左右履帶速差完成流暢轉彎。", "Motor kemudi hidrolik memutar cincin planetari diferensial untuk mengatur perbedaan kecepatan rantai secara halus.", "油圧操向モーターが差動遊星リングを回し左右の履帯速度を無段階に制御します。", "Un moteur hydraulique pilote la couronne différentielle pour faire varier en continu la vitesse de chaque chenille."]]),
    cab: P("#f59e0b",
      ["ROPS / FOPS Operator Cab", "防滾翻全景駕駛室與操控桿", "Kabin Operator ROPS / FOPS", "ROPS・FOPS防振運転室", "Cabine opérateur ROPS / FOPS"],
      ["Elevated hexagonal ROPS/FOPS cab with tapered front glass giving an unobstructed sightline straight down to both corners of the dozer blade.",
       "高架六角形防滾翻防落物（ROPS/FOPS）駕駛室，前傾收窄的玻璃視野讓操作員清楚直視推土鏟左右兩側刀角。",
       "Kabin ROPS/FOPS heksagonal tinggi dengan kaca depan meruncing agar operator melihat jelas kedua sudut bilah dorong.",
       "前面を絞り込んだ高配置六角ROPS/FOPSキャブ。左右のブレードコーナーを直接目視しながら精密な整地ができます。",
       "Cabine hexagonale ROPS/FOPS surélevée à vitrage effilé offrant une vue directe sur les deux coins de la lame."],
      [["A single right-hand joystick controls blade lift, lower, float, tilt, and pitch simultaneously.", "右手單支多功能搖桿即可同時操作推土鏟的舉升、下降、浮動、傾斜與俯仰動作。", "Satu tuas di tangan kanan mengendalikan angkat, turun, apung, dan kemiringan bilah sekaligus.", "右手ジョイスティック1本でブレードの上昇・下降・フロート・チルトを同時操作できます。", "Un unique levier droit commande simultanément levage, descente, flottement et inclinaison de la lame."]]),
    hydTank: P("#64748b",
      ["Hydraulic Oil Tank & Valve Manifold", "液壓油箱與多路控制閥", "Tangki Oli Hidrolik & Katup Kontrol", "作動油タンク・コントロールバルブ", "Réservoir hydraulique et distributeur"],
      ["Fender-mounted pressurized hydraulic oil reservoir with sight level glass, return filter, and main control valve routing high-pressure flow to blade and ripper.",
       "配置於右側葉子板的壓力式液壓油箱，附液位視窗、回油濾芯與主控多路閥，穩定供應前鏟與後鬆土器所需高壓油。",
       "Tangki oli hidrolik bertekanan di sisi spatbor dengan kaca level, filter balik, dan katup kontrol utama menuju bilah dan ripper.",
       "フェンダー搭載の加圧式作動油タンクとメイン制御バルブ。ブレードとリッパーへ高圧油を安定供給します。",
       "Réservoir hydraulique pressurisé monté sur l'aile, avec niveau optique, filtre et distributeur alimentant lame et ripper."],
      [["Keeping the hydraulic tank slightly pressurized prevents pump cavitation at high altitude and rapid blade drops.", "讓液壓油箱維持微正壓可避免高海拔作業或鏟刀急降時油壓泵發生氣蝕現象。", "Tekanan ringan di tangki mencegah kavitasi pompa saat bilah turun cepat di dataran tinggi.", "タンクをわずかに加圧することで高地作業や急降下時のポンプキャビテーションを防ぎます。", "La légère pressurisation du réservoir évite la cavitation des pompes lors des descentes rapides de lame."]]),
    blade: P("#d97706",
      ["Semi-U Front Dozer Blade (Moldboard)", "半 U 型推土鏟刀（弧形鏟面）", "Bilah Dorong Semi-U (Moldboard)", "セミU型ドーザーブレード（排土板）", "Lame de bouteur semi-U (Versoir)"],
      ["Curved high-tensile steel semi-U moldboard with angled side wings, top spill guard, and bolted hardened cutting edge that slices and rolls earth forward.",
       "高張力鋼弧形半 U 型推土鏟刀，兩側向前折角如淺 U 狀可防止土石外溢，底部鎖固可換式硬化耐磨刃口，能將泥土向前翻滾推進。",
       "Bilah baja kuat melengkung semi-U dengan sayap samping miring, pelindung tumpah atas, serta mata potong baja keras yang dapat diganti.",
       "両端を前方に曲げた高張力鋼セミU型モールドボード。交換式カッティングエッジで土砂を切り出し前へ転がします。",
       "Versoir semi-U incurvé en acier haute résistance à ailes latérales, grille anti-débordement et lame d'usure boulonnée."],
      [["Reversible bolted cutting edges can be flipped upside down once worn, doubling blade edge service life.", "螺栓鎖固的雙面耐磨刃口磨損後可上下翻面繼續使用，使刀刃壽命直接倍增。", "Mata potong berbaut dapat dibalik saat aus sehingga usia pakainya menjadi dua kali lipat.", "ボルト止めカッティングエッジは摩耗後に上下反転して再利用でき寿命が2倍になります。", "Les lames d'usure boulonnées sont réversibles : on les retourne à mi-usure pour doubler leur durée de vie."]]),
    pushArms: P("#1e293b",
      ["Push Arms, Trunnions & Diagonal Braces", "推臂總成、耳軸支點與斜撐", "Lengan Dorong, Trunnion & Penopang Diagonal", "プッシュアーム・トラニオン・斜めブレース", "Bras de poussée, tourillons et tirants"],
      ["Twin heavy box-section push arms pinned to outer track-frame trunnion balls, reinforced with diagonal braces to transmit full tractor thrust to the blade.",
       "鉸接於左右履帶側架球形耳軸上的粗壯箱型雙推臂，搭配斜向拉撐桿，將整台推土機的強大推力與側向剪力穩固傳遞至鏟刀。",
       "Dua lengan dorong baja kotak yang dipasak pada bola trunnion rangka rantai dengan penopang diagonal untuk menyalurkan daya dorong penuh.",
       "左右トラックフレーム外側のトラニオン球に結合された箱型プッシュアームと斜めブレース。車体推力を直接ブレードへ伝えます。",
       "Deux bras caissonnés articulés sur les tourillons extérieurs des chenilles, renforcés par des tirants diagonaux."],
      [["Pinning push arms to the track frames routes pushing shock directly into the ground instead of the engine block.", "將推臂支點設於履帶側架上，可把推土撞擊力直接導向地面而不衝擊引擎與車殼。", "Memasang lengan dorong di rangka rantai menyalurkan benturan langsung ke tanah tanpa membebani mesin.", "プッシュアームをトラックフレームへ連結することで衝撃をエンジンではなく地面へ逃がします。", "Articuler les bras sur les longerons de chenilles dirige les chocs vers le sol plutôt que vers le moteur."]]),
    bladeCyls: P("#0ea5e9",
      ["Twin Lift Cylinders & Hydraulic Tilt Cylinder", "雙舉升油壓缸與傾斜油壓缸", "Silinder Angkat Ganda & Silinder Miring", "2連リフトシリンダー・チルトシリンダー", "Vérins de levage et vérin d'inclinaison"],
      ["Twin vertical double-acting lift cylinders mounted on the front guard control blade height, while a diagonal right-side hydraulic tilt cylinder tilts the blade laterally.",
       "兩支立式雙作用舉升油壓缸控制推土鏟精準升降與下壓切土；右側推臂上方的傾斜油壓缸則負責改變鏟刀左右傾角以利開溝修坡。",
       "Dua silinder angkat vertikal di depan mengatur tinggi bilah, sedangkan silinder miring di sisi kanan memiringkan bilah secara menyamping.",
       "前部ガードの2本のリフトシリンダーが刃高を制御し、右側のチルトシリンダーがブレードを左右に傾けます。",
       "Deux vérins verticaux commandent la hauteur de lame, tandis qu'un vérin latéral droit règle l'inclinaison pour le profilage."],
      [["Selecting 'float' mode opens both lift-cylinder ports to tank so the blade glides smoothly over contours under its own weight.", "切換至「浮動模式」時舉升缸兩端直通油箱，讓鏟刀憑自身重量貼合地面起伏滑行整平。", "Mode apung membuka saluran silinder angkat agar bilah meluncur mengikuti kontur tanah dengan bobotnya sendiri.", "フロート位置ではシリンダー両室がタンクと連通し、ブレードが自重で路面にならって整地します。", "Le mode flottant relie les deux chambres au réservoir pour que la lame suive le relief par son propre poids."]]),
    ripper: P("#ea580c",
      ["Rear Parallelogram Ripper & Forged Shank", "後置平行四連桿鬆土器與鍛鋼齒桿", "Ripper Paralelogram Belakang & Shank Baja", "後部パラレログラムリッパー・鍛造シャンク", "Ripper arrière à parallélogramme et dent forgée"],
      ["Heavy welded rear parallelogram ripper frame powered by twin hydraulic lift cylinders, driving a curved forged steel shank and replaceable tip into hard ground.",
       "安裝於車尾的平行四連桿重型鬆土器，由雙高壓液壓缸強力下壓，使弧形鍛鋼齒桿與可換耐磨齒尖保持最佳破土角度撕裂硬地與岩層。",
       "Rangka ripper paralelogram berat di belakang digerakkan dua silinder hidrolik yang menekan shank baja tempa melengkung ke tanah keras.",
       "後部2連油圧シリンダーで駆動する平行リンク式リッパー。どの深さでも最適な刃角を保ち鍛造シャンクで硬盤を破砕します。",
       "Châssis arrière en parallélogramme actionné par deux vérins hydrauliques enfonçant une dent courbe forgée dans la roche et les sols durs."],
      [["Parallelogram linkage keeps the ripper tooth tip at the exact optimal penetration angle at every ripping depth.", "平行四連桿幾何設計讓鬆土齒尖在任何入土深度下都能維持最佳切入角度。", "Tautan paralelogram menjaga ujung gigi ripper tetap pada sudut tusuk optimal di segala kedalaman.", "平行リンク機構により、掘削深さが変わってもリッパー爪の侵入角が常に最適に保たれます。", "La cinématique en parallélogramme maintient un angle d'attaque optimal de la dent à toute profondeur."]]),
  },
};


// v88: Transportation — counterbalance forklift (配重式堆高機)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  cat.mechanisms.push("forklift");
}

MECHS.forklift = {
  icon: "🏗️", color: "#ea580c",
  name: L(
    "Counterbalance Forklift",
    "配重式堆高機",
    "Forklift Penyeimbang (Counterbalance)",
    "カウンターバランス式フォークリフト",
    "Chariot élévateur à contrepoids"
  ),
  sub: L(
    "2:1 leaf chain lift · Telescoping duplex mast · Front-axle fulcrum & rear counterweight · Rear-wheel steering",
    "2:1 板式鏈條倍速舉升・伸縮雙節門架・前軸支點與車尾鑄鐵配重・後輪大角度轉向",
    "Rantai angkat 2:1 · Tiang teleskopik · Titik tumpu poros depan & pemberat belakang · Kemudi roda belakang",
    "2:1リフトチェーン倍速昇降・テレスコピックマスト・前輪支点カウンターウェイト・後輪操舵",
    "Chaînes de levage 2:1 · Mât télescopique · Pivot essieu avant et contrepoids · Direction arrière"
  ),
  summary: L(
    "A counterbalance forklift lifts, transports, and stacks heavy palletized goods across warehouses and loading docks like a precision hydraulic seesaw. Its front drive axle acts as the fulcrum while a massive cast-iron rear counterweight behind the rear steer axle counterbalances the load moment on the forward forks. Pressurized oil from the hydraulic pump flows through a multi-lever control valve to a central lift cylinder, pushing twin chain sheaves upward so leaf chains anchored to the mast lift the carriage and backrest at twice the cylinder's speed. As the inner mast telescopes up for high stacking, twin tilt cylinders lean the mast back to cradle the pallet safely, and sharp rear-wheel steering pivots the compact truck cleanly inside narrow aisles.",
    "配重式堆高機就像一座精密的液壓蹺蹺板，專門在倉庫與裝卸碼頭舉升、搬運並高架堆疊重型棧板貨物。它的前驅動軸扮演整個車體的平衡支點，而位在後轉向軸尾端的厚重鑄鐵配重塊則用來平衡前方貨叉載重產生的傾覆力矩。液壓泵將高壓油經三桿多路控制閥送入中央主舉升油壓缸，向上頂起內門架頂端的雙鏈輪，使固定於門架底部的板式鏈條以油壓缸行程 2 倍的速度拉升貨叉架與擋貨架。隨著內門架沿滾輪軌道向上伸縮進行高架堆疊，底部的雙傾斜缸可後傾門架穩托貨物，搭配大角度後輪轉向即可於狹窄通道內靈活迴轉。",
    "Forklift penyeimbang mengangkat dan menumpuk palet berat di gudang seperti jungkat-jungkit hidrolik presisi. Poros penggerak depan bertindak sebagai titik tumpu sementara pemberat besi cor belakang mengimbangi momen beban di garpu depan. Oli bertekanan menggerakkan silinder angkat tengah dan rantai 2:1 melewati puli sehingga kereta garpu dan sandaran beban naik dua kali lebih cepat. Saat tiang dalam memanjang untuk penumpukan tinggi, silinder miring mencondongkan tiang ke belakang untuk mengamankan palet, sementara kemudi roda belakang berbelok tajam di lorong sempit.",
    "カウンターバランス式フォークリフトは精密な油圧シーソーの原理で重量パレットを運搬・高所積付します。前部駆動軸が支点となり、後端の重い鋳鉄カウンターウェイトが前方フォークの荷重モーメントと釣り合います。油圧ポンプからの圧油で中央リフトシリンダーが伸びると、シーブを介した2:1リフトチェーンがフォークキャリッジとバックレストをシリンダーの2倍速で持ち上げます。内マストが伸縮して高層ラックへ積み付け、チルトシリンダーがマストを後傾させて荷を安定保持し、後輪操舵で狭い通路を小回り旋回します。",
    "Le chariot élévateur à contrepoids lève et gerbe des palettes lourdes tel une balançoire hydraulique de précision. Son essieu moteur avant sert de point d'appui tandis qu'un lourd contrepoids en fonte à l'arrière équilibre le moment de charge sur les fourches. L'huile sous pression actionne le vérin central dont les chaînes sur poulies 2:1 soulèvent le tablier et le dosseret deux fois plus vite. Le mât intérieur se déploie pour le gerbage en hauteur, deux vérins d'inclinaison calent la charge vers l'arrière, et l'essieu arrière directeur assure des virages ultra-courts."
  ),
  facts: [
    L(
      "Anchoring one end of each leaf chain to the outer mast and routing it over a rising sheave gives a 2:1 mechanical velocity ratio: the forks rise twice as fast and twice as high as the hydraulic piston.",
      "板式鏈條一端固定於外門架、中段繞過隨活塞上升的動滑輪鏈輪，構成 2:1 倍速動滑輪機構，使貨叉上升速度與高度都是油壓缸活塞行程的兩倍。",
      "Mengaitkan satu ujung rantai ke tiang luar dan melingkarkannya di atas puli naik menghasilkan rasio kecepatan 2:1: garpu naik dua kali lebih cepat dan tinggi dari piston.",
      "リフトチェーンの一端を固定し昇降シーブに通す2:1動滑車構造により、フォークはシリンダーピストンの2倍の速度と高さで上昇します。",
      "Ancrer une extrémité de la chaîne au mât fixe sur une poulie mobile offre un rapport 2:1 : les fourches montent deux fois plus vite et deux fois plus haut que le vérin."
    ),
    L(
      "Because the front drive axle is the tipping fulcrum, moving a heavy pallet just 15 cm farther forward along the fork tines drastically increases the tipping moment and cuts rated capacity.",
      "由於前驅動軸是傾覆支點，只要重型棧板的重心沿貨叉往前偏移 15 公分，傾覆力矩就會大幅增加、額定載重能力隨之明顯下降。",
      "Karena poros depan adalah titik tumpu, menggeser palet berat 15 cm lebih maju di ujung garpu langsung meningkatkan momen jungkit dan menurunkan kapasitas angkat.",
      "前車軸が転倒支点のため、荷の重心がフォーク先端側へわずか15 cmずれるだけで転倒モーメントが急増し許容荷重が大きく下がります。",
      "L'essieu avant étant le pivot, avancer une palette lourde de 15 cm sur les fourches augmente fortement le moment de basculement et réduit la charge admissible."
    ),
    L(
      "Steering with the rear wheels lets the counterweight swing wide around tight corners so the front forks line up cleanly into perpendicular warehouse racks.",
      "採用後輪轉向能讓車尾繞過彎角大幅擺動，使前方貨叉在狹窄通道內輕鬆對準垂直排列的倉儲貨架。",
      "Kemudi roda belakang membuat bagian belakang berayun lebar di tikungan sempit agar garpu depan lurus sempurna menghadap rak gudang.",
      "後輪操舵により後部が小さく回り込むため、狭い通路でも前方のフォークを倉庫ラックへ真っ直ぐ正対させられます。",
      "La direction sur les roues arrière fait pivoter l'arrière dans les allées étroites afin d'aligner proprement les fourches face aux rayonnages."
    ),
  ],
  steps: [
    S(["Hydraulic Pump Pressurizes Oil to Control Valve", "液壓泵加壓液壓油送往三桿多路控制閥", "Pompa Hidrolik Memberi Tekanan Oli ke Katup Kontrol", "油圧ポンプが作動油を加圧し制御バルブへ送油", "La pompe hydraulique envoie l'huile vers les distributeurs"],
      ["The drive unit spins the hydraulic pump, drawing fluid from the reservoir tank and delivering pressurized oil to the three-lever directional control valve.",
       "動力單元帶動液壓泵從油箱吸油並加壓，將高壓液壓油輸送至駕駛座右側的三桿多路方向控制閥待命。",
       "Unit penggerak memutar pompa hidrolik untuk menyedot oli dari tangki dan mengalirkannya bertekanan menuju katup kontrol tiga tuas.",
       "駆動装置が油圧ポンプを回し、タンクから吸い上げた作動油を加圧して3連コントロールバルブへ供給します。",
       "Le groupe moteur entraîne la pompe qui aspire l'huile du réservoir et l'envoie sous pression au bloc distributeur à trois leviers."]),
    S(["Forged Fork Tines Slide Cleanly Into Pallet", "鍛鋼貨叉前伸平滑插入木質棧板底部", "Garpu Baja Masuk Mulus ke Dalam Palet", "鍛造フォーク爪がパレット下へ滑らかに進入", "Les fourches forgées glissent sous la palette"],
      ["With the mast leveled vertically by the tilt cylinders, the operator drives forward on the front drive axle so both forged fork tines slide squarely into the pallet openings.",
       "先以傾斜缸將門架調至垂直水平位置，再由前驅動輪平緩前進，使兩支鍛鋼貨叉臂筆直插入木質棧板底部插槽。",
       "Dengan tiang ditegakkan lurus oleh silinder miring, forklift maju perlahan agar kedua garpu baja masuk rapi ke celah palet.",
       "チルトシリンダーでマストを垂直に保ったまま前進し、2本の鍛造フォーク爪を木製パレットの差込口へ真っ直ぐ差し込みます。",
       "Mât parfaitement vertical grâce aux vérins d'inclinaison, le chariot avance pour engager les deux fourches forgées dans les entrées de palette."]),
    S(["Lift Cylinder & 2:1 Chains Lift Carriage at 2× Speed", "主舉升缸伸出、鏈條繞過鏈輪以 2 倍速拉升貨叉架", "Silinder Angkat & Rantai 2:1 Mengangkat 2× Lebih Cepat", "リフトシリンダーと2:1チェーンが2倍速で上昇", "Le vérin et les chaînes 2:1 lèvent le tablier à vitesse double"],
      ["Pressurized oil extends the central hydraulic lift cylinder; twin leaf chains running over the rising chain sheaves pull the fork carriage and load backrest upward at twice the ram speed.",
       "高壓油推動中央主舉升油壓缸伸出，繞過頂端動滑輪鏈輪的雙條板式鏈條隨即以油壓缸 2 倍速度拉起貨叉架與擋貨架。",
       "Oli bertekanan memanjangkan silinder angkat tengah; dua rantai pelat di atas puli menarik kereta garpu naik dengan kecepatan dua kali lipat piston.",
       "圧油で中央リフトシリンダーが伸びると、上昇するシーブを介した2本のリーフチェーンがフォークキャリッジをピストンの2倍速で引き上げます。",
       "L'huile allonge le vérin central ; les deux chaînes passant sur les poulies mobiles tirent le tablier et le dosseret deux fois plus vite que la tige."]),
    S(["Inner Mast Telescopes Upward for High Stacking", "內門架沿滾輪軌道向上伸縮以利高架堆疊", "Tiang Dalam Memanjang untuk Penumpukan Tinggi", "内マストがローラー軌道に沿って伸縮し高所積付", "Le mât intérieur se déploie pour le gerbage en hauteur"],
      ["As the lift ram continues extending, mast rollers guide the inner telescoping mast smoothly out of the outer steel channels so the pallet reaches high warehouse stacking racks.",
       "主油壓缸持續伸長時，耐磨導向滾輪引導內伸縮門架沿外門架槽鋼平順向上滑出，讓棧板順利舉升至高層倉儲貨架。",
       "Saat silinder terus memanjang, rol tiang memandu tiang dalam meluncur keluar dari kanal tiang luar untuk mencapai rak penyimpanan tinggi.",
       "シリンダーがさらに伸びるとガイドローラーが内マストを外マストから滑らかに押し出し、パレットを高層ラックの高さまで持ち上げます。",
       "Tandis que le vérin poursuit sa course, les galets guident le déploiement du mât intérieur hors des profilés externes pour atteindre les rayonnages hauts."]),
    S(["Tilt Cylinders Cradle Load · Rear Counterweight Balances", "雙傾斜缸後傾門架穩托貨物、後配重以前軸為支點平衡", "Silinder Miring Menahan Beban · Pemberat Menyeimbangkan", "チルト後傾で荷を安定保持・後部ウェイトで釣合い", "Les vérins inclinent la charge · le contrepoids équilibre"],
      ["Twin base tilt cylinders retract to lean the mast backward and cradle the cargo against the backrest, while the rear counterweight balances the forward load moment around the front-axle fulcrum.",
       "門架底部的雙傾斜油壓缸收縮，使整座門架向後微傾將貨物穩穩托靠在擋貨架上；車尾鑄鐵配重同時以前驅動軸為支點平衡載重力矩。",
       "Silinder miring di dasar tiang memendek untuk mencondongkan muatan ke sandaran, sementara pemberat belakang mengimbangi momen beban di poros depan.",
       "根元のチルトシリンダーが縮んでマストを後傾させ荷をバックレストへ安定保持し、後部カウンターウェイトが前輪支点のモーメントを釣り合わせます。",
       "Les vérins d'inclinaison se rétractent pour caler la charge contre le dosseret tandis que le contrepoids arrière équilibre le moment autour de l'essieu avant."]),
    S(["Rear-Wheel Steering Turns Tightly & Lowers Pallet", "後輪大角度轉向靈活迴轉並將棧板平穩降放貨架", "Kemudi Roda Belakang Berbelok Tajam & Menurunkan Palet", "後輪大舵角で小回り旋回しパレットを静かに降下", "La direction arrière braque court et dépose la palette"],
      ["The rear hydraulic steering cylinder pivots the rear knuckles sharply to align the forklift in tight aisles, then the control valve meters return oil to lower the pallet gently into place.",
       "後轉向油壓缸推動轉向節讓後輪大角度偏轉，於狹窄通道靈活對正貨位，隨後控制閥節流回油將棧板平穩緩降就位。",
       "Silinder kemudi belakang memutar roda belakang secara tajam untuk bermanuver di lorong sempit, lalu katup mengalirkan oli balik agar palet turun mulus.",
       "後部ステアリングシリンダーが後輪を大きく操舵して狭い通路で素早く向きを整え、戻り油を絞ってパレットを静かに降ろします。",
       "Le vérin de direction arrière braque fortement les fusées dans l'allée étroite, puis le distributeur freine le retour d'huile pour poser la palette en douceur."]),
  ],
  bi: {
    analogy: [
      "把配重式堆高機想像成「一台裝了動滑輪電梯、用後輪拐彎的液壓蹺蹺板」：前大輪就是蹺蹺板正中央的支點，前面叉起沉重棧板、後面就靠一整塊鑄鐵大配重壓住不翹尾；前面門架的鏈條繞過頂端滑輪，油壓缸只推一半高度，貨叉卻能跑出兩倍高！最後用後輪大幅度轉向，就像賣場推車倒著轉彎一樣靈活。",
      "Picture a counterbalance forklift as a hydraulic seesaw carrying a pulley elevator that steers from behind: the big front drive wheels are the seesaw fulcrum, with heavy pallets out front balanced by a solid cast-iron block out back; the mast's 2:1 leaf chains act like an inverted pulley so the forks climb twice as fast as the cylinder; and steering with the rear wheels lets it pivot cleanly inside narrow warehouse aisles!",
    ],
    glossary: [
      ["配重式堆高機", "counterbalance forklift", "以前軸為支點、靠車尾厚重鑄鐵配重平衡前方貨叉載重的倉儲搬運車", "lift truck using a heavy rear counterweight to balance forward pallet loads around the front axle"],
      ["平衡支點（前驅動軸）", "fulcrum (front axle)", "堆高機承受整車與貨物總重並決定前後傾覆力矩平衡的支撐軸線", "front drive axle acting as the seesaw pivot between the pallet load moment and rear counterweight"],
      ["2:1 舉升板式鏈條", "2:1 leaf lift chains", "一端固定於門架、繞過上升鏈輪以油壓缸 2 倍速度拉升貨叉架的高強度鏈條", "high-tensile flat-link chains over rising sheaves lifting the carriage at twice cylinder speed"],
      ["伸縮門架與滾輪", "telescoping mast & rollers", "由外槽鋼與內伸縮梁組成、透過滾輪滑動向上延伸高架堆疊的垂直導軌", "nested outer and inner vertical steel channels extending on rollers for high rack stacking"],
      ["貨叉臂（叉齒）", "fork tines", "插進木質棧板底部承托重物的雙支 L 型鍛鋼長臂", "twin forged L-shaped steel prongs sliding beneath pallets to carry rated loads"],
      ["擋貨架（載重靠背）", "load backrest", "裝於貨叉架上方的柵欄式鋼架，防止堆疊貨物在後傾或煞車時向後滑落", "vertical barred steel guard on the carriage keeping stacked cargo from falling backward"],
      ["雙傾斜油壓缸", "mast tilt cylinders", "連接底盤與外門架底座、讓門架後傾穩托貨物或前傾對準棧板的雙作用液壓缸", "twin hydraulic cylinders pitching the mast back to cradle loads or forward to level forks"],
      ["後輪轉向橋", "rear steer axle", "配置液壓轉向缸與大角度轉向節的後軸，使堆高機在狹窄通道內擁有極小轉彎半徑", "steerable rear axle with hydraulic cylinder and knuckles enabling tight warehouse turns"],
      ["防落物頂棚護架", "FOPS overhead guard", "包圍駕駛座上方四柱式高強度鋼管護籠，保護操作員免受高處掉落貨物砸傷", "four-post steel cage protecting the operator from falling objects during high stacking"],
      ["載重力矩", "load moment", "貨物重量乘以重心到前軸支點距離的乘積，決定堆高機是否會向前傾覆", "product of cargo weight and distance from the front-axle fulcrum governing tipping stability"],
    ],
  },
  parts: {
    chassis: P("#334155",
      ["Welded Chassis & Front Drive Axle (Fulcrum)", "鋼製底盤與前驅動橋（支點）", "Sasis Baja & Poros Penggerak Depan", "車体フレーム・前部駆動軸（支点）", "Châssis soudé et essieu moteur avant"],
      ["Heavy welded steel unibody frame and wide-tread front drive axle supporting the mast mounts and serving as the tipping fulcrum for every lifted load.",
       "厚鋼板焊接一體式車架與寬胎前驅動橋，承載整個門架結構並作為配重式堆高機前後力矩平衡的支點。",
       "Rangka baja las kokoh dan poros penggerak depan berban lebar yang menopang tiang sekaligus menjadi titik tumpu keseimbangan beban.",
       "マスト基部を支える高剛性鋼板フレームと大径フロント駆動軸。全荷重のシーソー支点を担います。",
       "Châssis acier soudé robuste et essieu moteur avant à gros pneus servant de point d'appui pour toute charge levée."],
      [["Larger front drive tires carry over 80% of the combined truck and cargo weight when lifting a full pallet.", "舉起滿載棧板時，較大的前驅動輪會承受超過 80% 的車身加貨物總重量。", "Ban penggerak depan yang besar menanggung lebih dari 80% bobot total saat mengangkat palet penuh.", "満載パレット上昇時には車体と荷の総重量の80%以上を前輪が支えます。", "À pleine charge, les gros pneus avant supportent plus de 80 % du poids total chariot plus palette."]]),
    steerAxle: P("#18181b",
      ["Rear Steer Axle, Knuckles & Cylinder", "後輪轉向橋、轉向節與轉向缸", "Poros Kemudi Belakang & Silinder", "後輪操舵軸・ナックル・操舵シリンダー", "Essieu arrière directeur et vérin"],
      ["Compact rear steering axle with double-acting hydraulic steering cylinder and high-angle steering knuckles turning up to 60–80° for ultra-tight aisle turns.",
       "緊湊型後輪轉向橋搭配雙作用液壓轉向缸與大角度轉向節，轉向角可達 60–80° 以上，實現狹窄倉庫通道原地迴轉。",
       "Poros kemudi belakang ringkas dengan silinder hidrolik dan knuckle bersudut lebar hingga 60–80° untuk belokan lorong sempit.",
       "複動油圧ステアリングシリンダーと大舵角ナックルを備え、60〜80°の切れ角で狭い通路を小回り旋回します。",
       "Essieu arrière compact à vérin double effet et fusées braquant à 60–80° pour pivoter dans les allées étroites."],
      [["Pivoting the rear axle center pin keeps all four wheels firmly planted on uneven dock plates.", "後轉向橋中央擺動銷可讓車輪在凹凸碼頭跳板上依然四輪貼地不懸空。", "Poros tengah yang dapat berayun menjaga keempat roda tetap menapak di permukaan dermaga tak rata.", "センターピン支持の揺動式後軸により、段差のあるドックでも4輪接地を保ちます。", "L'oscillation centrale de l'essieu arrière garde les quatre roues en contact sur les quais irréguliers."]]),
    powertrain: P("#0284c7",
      ["Drive Motor / Engine & Differential Transaxle", "驅動馬達／引擎與差速傳動橋", "Motor Penggerak & Transaxle Diferensial", "駆動ユニット・差動トランスアクスル", "Groupe moteur et pont différentiel"],
      ["Compact high-torque drive motor or industrial engine bolted directly to a front differential transaxle providing smooth inching control during pallet docking.",
       "高扭力工業引擎或電動馬達直聯前差速傳動橋，在對準棧板與進出貨架時提供極為平順的微動（inching）控制。",
       "Motor penggerak bertorsi tinggi yang terhubung langsung ke transaxle diferensial depan untuk gerakan merayap presisi saat mengambil palet.",
       "高トルク駆動ユニットと前輪デフ付きトランスアクスルが直結し、荷役時の微速インチング制御を実現します。",
       "Moteur coupleux accouplé au pont différentiel avant offrant un contrôle millimétré d'approche face aux palettes."],
      [["An inching pedal lets the operator rev the hydraulic lift pump fast while creeping the wheels forward slowly.", "微動踏板可讓操作員在慢速微調前進的同時，仍能維持高引擎轉速快速舉升貨叉。", "Pedal inching memungkinkan pompa hidrolik bekerja cepat saat roda bergerak maju sangat pelan.", "インチングペダルを使えば走行を微速に抑えつつ油圧ポンプを高速回転できます。", "La pédale d'approche lente permet d'accélérer le levage hydraulique tout en avançant au ralenti."]]),
    hydSystem: P("#64748b",
      ["Hydraulic Pump, Tank & 3-Lever Valve", "液壓泵、油箱與三桿控制閥", "Pompa Hidrolik, Tangki & Katup 3-Tuas", "油圧ポンプ・タンク・3連操作バルブ", "Pompe hydraulique, réservoir et distributeur"],
      ["Gear hydraulic pump, side-frame oil reservoir, and three-lever directional control valve console giving independent proportional control of lift, tilt, and side-shift.",
       "齒輪式液壓泵、側置液壓油箱與三桿比例方向控制閥座，讓操作員獨立精準控制舉升高度、門架傾角與貨叉側移。",
       "Pompa roda gigi hidrolik, tangki oli samping, dan katup tiga tuas untuk kontrol proporsional angkat, miring, dan geser samping.",
       "ギヤ式油圧ポンプ・作動油タンク・3本レバー制御バルブにより、昇降・チルト・サイドシフトを独立操作します。",
       "Pompe à engrenages, réservoir latéral et distributeur à trois leviers pilotant levage, inclinaison et déplacement latéral."],
      [["Built-in pressure relief valves stop the lift cylinder automatically if an operator tries to lift an overload.", "內建安全溢流閥會在嘗試舉起超重貨物時自動洩壓保護，避免結構損壞或翻覆。", "Katup pelepas tekanan otomatis mencegah silinder mengangkat beban berlebih yang berbahaya.", "内蔵リリーフバルブが過負荷時の油圧上昇を逃がし、破損や転倒を防ぎます。", "Des limiteurs de pression intégrés protègent le circuit si la charge dépasse la capacité nominale."]]),
    overheadGuard: P("#eab308",
      ["Operator Compartment & FOPS Overhead Guard", "駕駛座艙與防落物頂棚護架", "Kompartemen Operator & Pelindung FOPS", "運転席・FOPSヘッドガード", "Poste de conduite et protège-conducteur FOPS"],
      ["Suspended operator seat, tilt steering column, foot pedals, and four-pillar high-strength tubular steel FOPS overhead guard with slatted skylight grate.",
       "避震駕駛座、方向盤柱、踏板與四柱高強度鋼管防落物（FOPS）頂棚護架，頂部格柵兼顧仰視高架視野與防落物安全。",
       "Kursi suspensi, setir, pedal, dan rangka pelindung atas FOPS empat pilar berkisi baja agar operator aman sekaligus jelas melihat ke atas.",
       "サスペンションシートと4本柱の高強度鋼管FOPSヘッドガード。格子天井が視界と落下物保護を両立します。",
       "Siège suspendu, direction assistée et cage FOPS à quatre montants munie d'une grille supérieure protégeant des chutes de colis."],
      [["Slatted overhead roof bars are angled parallel to the operator's line of sight so high racks remain clearly visible.", "頂棚鋼條依駕駛員仰視視線角度排列，能在攔截掉落貨箱的同時保持高空視線清晰。", "Kisi atap sejajar garis pandang operator agar rak tinggi tetap terlihat jelas sambil menahan jatuhan barang.", "ヘッドガードの桟は運転者の視線角度に合わせて配置され、高所ラックの視認性を損ないません。", "Les barreaux du toit suivent la ligne de vision du cariste pour voir les palettes hautes sans angle mort."]]),
    counterweight: P("#1e293b",
      ["Cast-Iron Rear Counterweight", "車尾鑄鐵配重塊", "Pemberat Besi Cor Belakang", "後部鋳鉄カウンターウェイト", "Contrepoids arrière en fonte"],
      ["Massive curved cast-iron ballast bolted behind the rear steer axle, generating an opposing moment that counterbalances heavy pallet loads on the front forks.",
       "鎖固於後轉向軸尾端的厚重弧形鑄鐵配重塊，以前驅動軸為支點產生反向力矩，穩穩抵銷前方滿載棧板的傾覆趨勢。",
       "Pemberat besi cor melengkung masif di belakang poros kemudi yang menciptakan momen lawan penyeimbang beban palet di garpu depan.",
       "後部操舵軸のさらに後方に固定された巨大な鋳鉄ウェイト。前輪支点に対する前方荷重モーメントを相殺します。",
       "Masse galbée en fonte boulonnée derrière l'essieu arrière afin d'opposer un moment stabilisateur à la charge des fourches."],
      [["On a 3-ton forklift, the rear cast-iron counterweight alone accounts for nearly half of the entire truck's weight.", "在 3 噸級堆高機上，單是這塊車尾鑄鐵配重就占了整車空重將近一半。", "Pada forklift 3 ton, pemberat besi cor belakang saja menyumbang hampir separuh bobot total kendaraan.", "3トン級フォークリフトでは後部カウンターウェイトだけで車体自重の約半分を占めます。", "Sur un chariot de 3 tonnes, le seul contrepoids arrière représente près de la moitié du poids à vide."]]),
    outerMast: P("#475569",
      ["Outer Mast Channels & Guide Rollers", "外門架槽鋼與導向滾輪", "Tiang Luar & Rol Pemandu", "アウターマスト・ガイドローラー", "Mât extérieur et galets de guidage"],
      ["Twin heavy C-channel vertical steel uprights pivoted directly on the front drive axle housing, forming the rigid track for the telescoping inner mast.",
       "直接樞接於前驅動橋殼上的雙立柱高強度槽鋼外門架，以多道橫樑補強並構成內門架上下滑動的剛性導軌。",
       "Dua kanal baja vertikal berbentuk C yang berporos pada poros depan sebagai jalur kaku bagi tiang dalam teleskopik.",
       "前車軸ハウジングにピン支持された2本のC型鋼アウターマスト。内マストが昇降する高剛性ガイドとなります。",
       "Deux montants verticaux en acier en U articulés sur l'essieu avant, guidant le déploiement du mât intérieur."],
      [["Pivoting the outer mast on the front axle channels vertical pallet forces straight into the drive tires.", "將外門架直接鉸接於前驅動橋上，可把貨物的垂直下壓力直接導入前輪胎而不壓彎車架。", "Menumpu tiang luar di poros depan menyalurkan beban vertikal langsung ke ban tanpa membengkokkan sasis.", "アウターマストを前車軸で直接支えることで垂直荷重をフレームを介さず前輪へ伝えます。", "Articuler le mât sur l'essieu avant transmet la charge verticale directement aux pneus moteurs."]]),
    innerMast: P("#ea580c",
      ["Inner Telescoping Mast & Mast Rollers", "內伸縮門架與滾輪組", "Tiang Dalam Teleskopik & Rol", "インナーマスト（伸縮部）・ローラー", "Mât intérieur télescopique et galets"],
      ["Nested H-channel steel inner uprights riding on sealed thrust rollers inside the outer mast, telescoping upward smoothly to double total lift height.",
       "嵌套於外門架內的 H 型鋼伸縮內門架，透過密封式承載滾輪沿軌道平順上升，將整體舉升高度大幅延伸至高層貨架。",
       "Tiang baja dalam berbentuk H yang meluncur naik mulus di atas rol bantalan di dalam tiang luar untuk menggandakan tinggi angkat.",
       "アウターマスト内部を密封ローラーで滑らかに昇降するH型鋼インナーマスト。揚高を大幅に拡大します。",
       "Montants intérieurs en H coulissant sur galets étanches à l'intérieur du mât externe pour doubler la hauteur de levée."],
      [["Low-profile nested masts let the same forklift pass through standard warehouse doorways and still stack 4+ meters high.", "低矮嵌套式門架讓堆高機既能順利通過標準貨櫃與倉庫門框，又可向上伸展堆疊至 4 公尺以上高架。", "Tiang bersarang rendah memungkinkan forklift masuk pintu kontainer standar namun tetap mampu menumpuk di atas 4 meter.", "格納高さが低い伸縮構造により、コンテナや低い出入口を通りながら4 m以上の高所積付が可能です。", "Le mât rentré franchit les portes standard tout en déployant les fourches à plus de 4 mètres de haut."]]),
    liftCyl: P("#0ea5e9",
      ["Main Hydraulic Lift Cylinder", "主舉升油壓缸", "Silinder Angkat Hidrolik Utama", "メインリフトシリンダー", "Vérin de levage hydraulique principal"],
      ["Central single-acting vertical hydraulic ram bolted to the outer mast base; pressurized oil extends the chrome plunger to push up the inner mast and chain sheaves.",
       "固定於外門架底部的中央單作用立式液壓缸；高壓油推動鍍鉻柱塞上升，頂起內門架橫樑與雙動滑輪鏈輪。",
       "Silinder hidrolik vertikal kerja tunggal di tengah tiang; oli bertekanan mendorong piston krom naik untuk mengangkat tiang dalam dan puli rantai.",
       "外マスト基部に固定された単動垂直油圧シリンダー。圧油でクロームロッドを押し上げ、内マストとシーブを上昇させます。",
       "Vérin vertical simple effet ancré au pied du mât : l'huile pousse la tige chromée qui soulève mât intérieur et poulies."],
      [["A velocity fuse at the cylinder base locks oil flow automatically if a hydraulic hose bursts, preventing free-fall.", "油壓缸底部的防爆流量鎖止閥會在油管破裂時瞬間鎖死回油，防止貨叉高速墜落。", "Katup pengaman kecepatan di dasar silinder langsung mengunci aliran jika selang pecah agar garpu tidak jatuh bebas.", "シリンダー根元の落下防止バルブがホース破損時の急降下を自動阻止します。", "Un parachute hydraulique en pied de vérin bloque le débit en cas de rupture de flexible pour éviter toute chute libre."]]),
    liftChains: P("#d97706",
      ["Leaf Lift Chains & Chain Sheaves (2:1)", "2:1 舉升板式鏈條與動滑輪鏈輪", "Rantai Angkat Pelat & Puli (2:1)", "2:1 リーフチェーン・チェーンシーブ", "Chaînes de levage à mailles et poulies (2:1)"],
      ["Twin high-tensile leaf chains anchored at the outer mast, looped over grooved chain sheaves on the rising crosshead, and pinned to the carriage for 2:1 lift multiplication.",
       "雙條高張力板式舉升鏈條，一端錨固於外門架，中段繞過隨內門架上升的溝槽鏈輪，另一端拉動貨叉架，形成 2:1 倍速倍程舉升。",
       "Dua rantai pelat berkekuatan tinggi yang ditambatkan ke tiang luar, melewati puli naik, lalu menarik kereta garpu dengan rasio 2:1.",
       "外マストに一端を固定し昇降シーブを介してキャリッジを吊る2本の高強度リーフチェーン。2:1倍速昇降を実現します。",
       "Deux chaînes haute résistance ancrées au mât fixe, passant sur les poulies mobiles pour tirer le tablier selon un rapport 2:1."],
      [["Twin parallel leaf chains provide built-in redundancy with a static safety factor exceeding 5:1.", "雙條並聯板式鏈條具備雙重冗餘安全設計，靜載安全係數高達 5 倍以上。", "Dua rantai pelat sejajar memberi keamanan ganda dengan faktor keselamatan statis lebih dari 5 kali lipat.", "2本並列リーフチェーンは静的安全率5倍以上の冗長安全設計です。", "Les deux chaînes parallèles offrent une redondance de sécurité avec un facteur statique supérieur à 5."]]),
    tiltCyls: P("#0284c7",
      ["Twin Mast Tilt Cylinders", "雙門架傾斜油壓缸", "Silinder Miring Tiang Ganda", "2連マストチルトシリンダー", "Vérins d'inclinaison de mât"],
      ["Two horizontal double-acting hydraulic cylinders linking the chassis frame to the lower outer mast, tilting the mast backward to cradle loads or forward to drop pallets.",
       "兩支水平雙作用液壓缸連接車身主架與外門架下部耳板，縮回時使門架後傾穩托貨物，伸出時微幅前傾以便進叉與卸放棧板。",
       "Dua silinder hidrolik horizontal kerja ganda yang memiringkan tiang ke belakang untuk mengamankan muatan atau ke depan saat meletakkan palet.",
       "車体と外マスト下部を結ぶ2本の水平複動シリンダー。マストを後傾させて荷を保持し、前傾させて荷下ろしします。",
       "Deux vérins horizontaux double effet reliant le châssis au mât pour l'incliner vers l'arrière en transport ou vers l'avant au dépôt."],
      [["Counterbalance lock valves inside the tilt circuit keep the mast from drifting forward under heavy loads.", "傾斜迴路內建平衡鎖止閥，可防止滿載重貨時門架在重力下自行前傾滑動。", "Katup pengunci mencegah tiang meluncur miring ke depan sendiri saat menahan beban berat.", "チルトロックバルブが重量物保持中のマストの自然前傾を防止します。", "Des clapets pilotés empêchent le mât de basculer vers l'avant sous le poids de la charge."]]),
    carriageForks: P("#f97316",
      ["Carriage, Load Backrest, Tines & Pallet", "貨叉架、擋貨架、鍛鋼貨叉與棧板", "Kereta Garpu, Sandaran, Garpu & Palet", "フォークキャリッジ・バックレスト・爪・パレット", "Tablier, dosseret, fourches et palette"],
      ["Roller-guided steel carriage carrying a vertical barred load backrest, twin adjustable forged L-shaped steel fork tines, and a strapped palletized cargo load.",
       "由導向滾輪支撐的鋼製貨叉架，結合立式擋貨架、可調間距的雙支 L 型鍛鋼貨叉臂，穩固托舉滿載貨箱的木質棧板。",
       "Kereta garpu beroda rol dengan sandaran beban berjeruji, dua garpu baja tempa berbentuk L yang dapat digeser, serta muatan palet kayu.",
       "ローラー支持のキャリッジ、格子状ロードバックレスト、間隔調整できる鍛造L型フォーク爪、そして木製パレット荷物です。",
       "Tablier sur galets portant le dosseret de charge, deux fourches forgées réglables en L et la palette de colis cerclés."],
      [["Forged fork heels are thickened at the 90° bend where bending stress peaks under rated pallet loads.", "鍛鋼貨叉在 90° 彎折根部經過特別加厚強化，以承受滿載棧板時最大的彎曲應力。", "Siku 90° pada garpu baja tempa dipertebal khusus untuk menahan tegangan lentur terbesar saat mengangkat beban.", "鍛造フォークは曲げ応力が集中する90°のヒール部をとくに肉厚強化してあります。", "Le talon coudé à 90° des fourches forgées est renforcé là où la contrainte de flexion est maximale."]]),
  },
};


// v89: Transportation — dump truck / rear tipper (傾卸車・砂石車)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("dumpTruck")) cat.mechanisms.push("dumpTruck");
}
MECHS.dumpTruck = {
  icon: "🚚", color: "#d97706",
  name: L(
    "Dump Truck (Rear Tipper)",
    "傾卸車・砂石車（三軸後傾式）",
    "Truk Jungkit (Dump Truck 3 Poros)",
    "ダンプトラック（後方ダンプ）",
    "Camion-benne basculante"
  ),
  sub: L(
    "3-axle tandem bogie · PTO hydraulic gear pump · 4-stage telescopic hoist · Rear hinge & auto-swing tailgate",
    "三軸雙後軸平衡懸吊・PTO 液壓齒輪泵・多節伸縮舉升缸・車尾樞軸與自動擺開尾門",
    "3 poros tandem bogie · Pompa roda gigi PTO · Silinder teleskopik 4 tahap · Engsel belakang & pintu ayun otomatis",
    "3軸タンデムボギー・PTO油圧ギアポンプ・多段テレスコピックホイスト・後端ヒンジ＆自動開閉テールゲート",
    "Châssis 3 essieux tandem · Pompe à engrenages PTO · Vérin télescopique 4 étages · Benne à porte oscillante"
  ),
  summary: L(
    "A three-axle rear tipper dump truck hauls heavy loads of gravel, sand, and aggregate between quarries and job sites, then unloads them in seconds using a front-mounted telescopic hydraulic hoist. A rugged ladder frame carries the forward-control cab, front steer axle, and dual-wheel tandem rear drive axles linked by a load-sharing leaf-spring bogie suspension. Once gravel fills the ribbed steel dump body—with its overhanging cab protector canopy and roll-up tarp—the driver engages a gearbox Power Take-Off (PTO) that drives a hydraulic gear pump. Pressurized oil from the side tank flows through the tipping control valve into a four-stage telescopic hoist cylinder bolted between the subframe and body front. As nested chrome stages extend sequentially, the body pivots up to 48 degrees around heavy rear hinge pins, automatic lower latches release the top-hinged tailgate to swing open under gravity, and the gravel slides smoothly out before the valve returns oil to lower and relatch the bed.",
    "三軸後傾式傾卸車（砂石車）在採石場與工地之間大量載運砂石與骨料，並靠前置多節伸縮液壓舉升缸在短短幾十秒內完成卸料。厚實的階梯式主大樑與副車架承載平頭駕駛室、前轉向軸，以及由鋼板彈簧平衡懸吊串聯的雙後驅動軸八輪配置。裝載機將砂石倒入肋條強化鋼製貨斗（配駕駛室護頂遮棚與防塵帆布）後，司機接合變速箱動力分導器（PTO）驅動高壓液壓齒輪泵。來自側置油箱的高壓液壓油經舉升控制閥進入四節式伸縮舉升缸，逐節伸出頂起貨斗前端，使整座貨斗繞車尾樞軸翻揚至約 48°；尾門底部自動鎖扣隨即釋放、上鉸鏈尾門靠重力向外擺開，砂石順勢滑落地面，最後舉升閥洩壓回油，貨斗靠自重緩降歸位並自動鎖緊尾門。",
    "Truk jungkit tiga poros mengangkut tonase kerikil dan pasir dari tambang ke proyek lalu membongkarnya dalam hitungan detik memakai silinder hidrolik teleskopik di depan bak. Rangka tangga baja menopang kabin depan, poros kemudi, serta poros penggerak tandem belakang beroda ganda dengan suspensi bogie pegas daun. Setelah bak baja berrusuk terisi kerikil, pengemudi mengaktifkan PTO pada transmisi untuk memutar pompa roda gigi hidrolik. Oli bertekanan mengalir melalui katup pengatur menuju silinder teleskopik empat tahap yang terpasang antara subrangka dan dinding depan bak. Saat setiap tahap krom memanjang berurutan, bak terangkat hingga 48 derajat pada poros engsel belakang, kait bawah terbuka otomatis agar pintu belakang berengsel atas mengayun bebas sehingga kerikil meluncur keluar, lalu katup mengembalikan oli agar bak turun perlahan dan terkunci kembali.",
    "3軸後方ダンプトラックは砕石や砂を大量運搬し、荷台前部の多段テレスコピック油圧ホイストで数十秒のうちに一括荷下ろしします。ラダーフレームとサブフレームが前部キャブ、前操舵軸、リーフスプリング式ボギー懸架のダブルタイヤ後2軸駆動を支えます。補強リブ付き鋼製ベッセルに砕石を積み込むと、運転手がミッションのPTOを接続して油圧ギアポンプを駆動。作動油が制御弁を経て4段伸縮シリンダーへ送られ、各段が順に伸びて荷台前部を持ち上げます。荷台は後端ヒンジピンを中心に約48度まで傾き、自動ロック解除された上ヒンジ式テールゲートが自重で開いて砕石が滑り落ち、最後に弁が油を戻して荷台が静かに下降・再ロックします。",
    "Un camion-benne basculante à trois essieux transporte des tonnes de gravier et de sable puis décharge sa cargaison en quelques secondes grâce à un vérin télescopique frontal. Le châssis échelle et le faux-châssis soutiennent la cabine avancée, l'essieu directeur et le tandem moteur arrière à roues jumelées sur suspension bogie à lames. Une fois la benne nervurée remplie, le conducteur enclenche la prise de force (PTO) qui entraîne une pompe à engrenages hydraulique. L'huile sous pression alimente le vérin télescopique à quatre étages qui soulève l'avant de la benne jusqu'à 48 degrés autour des axes de pivot arrière ; les crochets inférieurs libèrent la porte oscillante articulée en haut, le gravier glisse au sol, puis la vanne renvoie l'huile au réservoir pour abaisser et reverrouiller la benne."
  ),
  facts: [
    L(
      "Front-mounted multi-stage telescopic cylinders achieve over 3× their collapsed length in a compact vertical space behind the cab, tipping the body to 45°–50° for clean aggregate discharge.",
      "前置多節式伸縮油壓缸在駕駛室後方極小的垂直空間內，能伸出收縮長度 3 倍以上的行程，將貨斗舉升至 45°–50° 讓砂石徹底滑淨。",
      "Silinder teleskopik depan memanjang lebih dari tiga kali panjang terlipatnya di ruang sempit belakang kabin hingga sudut jungkit 45–50 derajat.",
      "キャブ背後の狭いスペースに収まる前置き多段テレスコピックシリンダーは縮長時の3倍以上に伸び、45〜50度のダンプ角で砕石を滑らかに排出します。",
      "Le vérin télescopique frontal se déploie sur plus de trois fois sa longueur repliée derrière la cabine pour atteindre un angle de bennage de 45 à 50 degrés."
    ),
    L(
      "As each smaller inner stage extends, the effective piston area shrinks—so hydraulic pressure rises in steps during lifting unless the center of gravity shifts far enough rearward.",
      "隨著較細的內節柱塞逐節伸出，有效受壓面積遞減，因此系統液壓壓力會隨舉升階段呈現階梯變化，直到重心移向後方支點才逐漸下降。",
      "Saat tahap dalam yang berdiameter lebih kecil mulai memanjang, luas penampang piston mengecil sehingga tekanan oli naik bertahap sebelum titik berat bergeser ke belakang.",
      "細い内段へ切り替わるたび受圧面積が小さくなるため、重心が後方ヒンジ側へ移るまでは油圧が段階的に変化します。",
      "Lorsque chaque étage intérieur plus fin sort à son tour, la surface utile du piston diminue, faisant varier la pression hydraulique par paliers."
    ),
    L(
      "A full-length steel subframe transfers concentrated rear hinge and hoist forces evenly into both ladder rails, while tandem leaf-spring bogie axles balance wheel loads on rough quarry terrain.",
      "貫穿式副車架將尾端樞軸與舉升缸集中載荷均勻分散到左右階梯大樑，而雙後軸平衡懸吊則在崎嶇採石場維持八輪均衡著地。",
      "Subrangka baja menyalurkan beban engsel belakang secara merata ke rangka tangga, sementara suspensi bogie tandem menyeimbangkan beban roda di jalan tambang.",
      "全長サブフレームが後端ヒンジとホイストの集中荷重をラダーフレームへ分散し、タンデムボギー懸架が砕石場の凹凸でも接地圧を均等化します。",
      "Le faux-châssis répartit les efforts du pivot arrière sur les longerons, tandis que le bogie tandem équilibre la charge sur terrain accidenté."
    ),
  ],
  steps: [
    S(
      ["Load Gravel & Retract Tarp", "裝載砂石骨料入斗、防塵帆布捲收開啟", "Muat Kerikil & Gulung Terpal Penutup", "砕石を積込・防塵シート巻取り", "Chargement du gravier et bâche repliée"],
      ["With the electric tarp rolled forward onto its front roller, crushed gravel and sand fill the ribbed steel dump body evenly beneath the cab protector canopy.",
       "電動防塵帆布捲收至車頭捲筒後，碎石與河砂均勻裝入肋條強化鋼製貨斗中，車頭護頂遮棚保護駕駛室免受落石撞擊。",
       "Terpal jaring digulung rapi ke depan agar kerikil dan pasir memenuhi bak baja berrusuk sementara kanopi pelindung menjaga atap kabin.",
       "電動シートを前部ローラーへ巻き取り、キャブプロテクターで運転席を守りながら補強鋼製ベッセルへ砕石を均一に積み込みます。",
       "La bâche électrique étant enroulée à l'avant, le gravier remplit uniformément la benne nervurée sous la casquette protège-cabine."]
    ),
    S(
      ["PTO Engages & Pump Pressurizes Hoist", "動力分導器接合、齒輪泵加壓液壓油送往舉升閥", "PTO Aktif & Pompa Tekan Oli ke Katup", "PTO接続・油圧ギアポンプがホイストへ加圧", "Enclenchement PTO et mise en pression"],
      ["The driver engages the gearbox Power Take-Off (PTO); the hydraulic gear pump draws oil from the side tank and pressurizes the tipping control valve up to 160 bar.",
       "司機接合變速箱動力分導器（PTO），高壓液壓齒輪泵從側置油箱吸油並加壓至 160 bar，透過舉升控制閥送往伸縮缸底座。",
       "Pengemudi mengaktifkan PTO transmisi sehingga pompa roda gigi menyedot oli dari tangki samping dan mengirim tekanan hingga 160 bar ke katup jungkit.",
       "運転手がミッションPTOを接続すると、油圧ギアポンプがサイドタンクから作動油を吸い上げ、制御弁経由で最大160 barに加圧供給します。",
       "Le conducteur enclenche la PTO ; la pompe à engrenages aspire l'huile du réservoir latéral et pressurise la vanne de bennage jusqu'à 160 bar."]
    ),
    S(
      ["Telescopic Hoist Stages Extend Sequentially", "多節伸縮油壓缸逐節伸出頂升貨斗前端", "Tahap Silinder Teleskopik Memanjang Berurutan", "多段テレスコピックシリンダーが順次伸長", "Déploiement séquentiel du vérin télescopique"],
      ["High-pressure oil extends the largest outer telescopic stage first, followed sequentially by the inner chrome plungers, steadily lifting the heavy front of the dump body.",
       "高壓液壓油先推動外徑最大的第一節套筒伸出，隨後較細的鍍鉻內節柱塞依序頂出，穩定抬升滿載砂石的貨斗前端。",
       "Oli bertekanan mendorong tahap tabung terluar terbesar lebih dulu lalu plunger krom di dalamnya memanjang berurutan mengangkat bagian depan bak.",
       "高圧油がまず最大径の外段を押し出し、続いて細いクローム内段が順に伸びて重量のある荷台前部を力強く持ち上げます。",
       "L'huile pousse d'abord l'étage de plus grand diamètre, puis les tubes chromés intérieurs se déploient l'un après l'autre pour soulever la benne."]
    ),
    S(
      ["Rear Hinge Pivots & Tailgate Unlatches", "貨斗繞尾端樞軸舉升、尾門鎖扣自動釋放擺開", "Engsel Belakang Berputar & Kait Pintu Terbuka", "後端ヒンジで傾倒・テールゲート自動解錠", "Pivotement arrière et déverrouillage de porte"],
      ["As the steel body pivots upward around the rear subframe hinge pins, automatic lower cam latches release so the top-hinged tailgate begins swinging open under gravity.",
       "當貨斗繞車尾副車架樞軸銷繼續上揚時，底部自動凸輪鎖扣連桿釋放掛鉤，上鉸鏈尾門靠自身重力向外擺開。",
       "Saat bak terus menanjak pada poros engsel belakang, tuas kait bawah otomatis terlepas sehingga pintu belakang berengsel atas mulai mengayun terbuka.",
       "荷台が後端ヒンジピンを中心にさらに起き上がると、下部自動ロック機構が外れ、上ヒンジ式テールゲートが自重で開き始めます。",
       "La benne pivote sur les axes arrière, les crochets inférieurs se libèrent automatiquement et la porte supérieure s'ouvre par gravité."]
    ),
    S(
      ["Gravel Slides Out at 48° Tipping Angle", "貨斗舉升至 48° 傾角、砂石順勢滑落卸料", "Kerikil Meluncur Keluar pada Sudut 48 Derajat", "傾角48度で砕石が一気に滑落排出", "Déchargement du gravier à 48° d'inclinaison"],
      ["At the 48° peak tipping angle, gravity overcomes floor friction and the entire load of crushed gravel slides swiftly beneath the swinging tailgate onto the job site.",
       "當貨斗抵達約 48° 最大傾角時，重力克服底板摩擦，成堆砂石沿傾斜鋼板順勢從擺開的尾門下方快速滑落卸料。",
       "Pada sudut jungkit puncak 48 derajat, gaya gravitasi mengatasi gesekan lantai sehingga seluruh muatan kerikil meluncur lancar keluar dari bawah pintu.",
       "最大48度のダンプ角に達すると重力が床摩擦を上回り、積載された砕石が揺動テールゲートの下から現場へ一気に滑り落ちます。",
       "À l'angle maximal de 48 degrés, la gravité vainc le frottement du fond et tout le gravier glisse rapidement sous la porte oscillante."]
    ),
    S(
      ["Valve Returns Oil, Body Lowers & Latches", "舉升閥洩壓回油、貨斗自重下降並自動鎖緊尾門", "Katup Kembalikan Oli, Bak Turun & Terkunci", "制御弁が戻油し荷台下降・尾門自動ロック", "Retour d'huile, descente et verrouillage"],
      ["Shifting the tipping valve to lower vents hoist oil smoothly back to the tank; the empty body descends under its own weight, the tailgate snaps shut, and the tarp rolls closed.",
       "操作員將舉升閥切換至下降位，液壓油平穩流回油箱；空貨斗靠自重收縮降回副車架，尾門擺回自動鎖緊、防塵帆布歸位。",
       "Katup jungkit dialihkan ke posisi turun agar oli mengalir kembali ke tangki; bak kosong turun perlahan oleh bobotnya sendiri lalu pintu terkunci rapat.",
       "制御弁を下げ位置へ切り替えると作動油がタンクへ戻り、空荷台が自重で下降してテールゲートが自動ロックされ、シートも閉じます。",
       "La vanne en position descente renvoie l'huile au réservoir ; la benne vide redescend par gravité, la porte se verrouille et la bâche se referme."]
    ),
  ],
  bi: {
    analogy: L(
      "Think of a three-axle dump truck as a giant motorized dustpan balanced on twin rear hinges: a collapsible four-stage hydraulic telescope tucked behind the cab pushes the front edge skyward to 48 degrees, a top-hung flap swings open automatically at the back so tons of gravel slide right off, and releasing the oil lets gravity fold the whole steel pan smoothly back into place!",
      "把三軸傾卸車想像成一座裝在卡車上的巨型電動畚箕：藏在駕駛室後方的四節伸縮液壓望遠鏡把貨斗前端推上 48 度高空，車尾上吊式尾門自動解鎖擺開讓成噸砂石一口氣滑光，最後打開洩壓閥就能讓整座鋼斗靠重力平順降回鎖緊！",
      "Bayangkan truk jungkit tiga poros seperti pengki baja raksasa di atas roda: teleskop hidrolik empat tahap di belakang kabin mendorong ujung depan naik hingga 48 derajat, pintu gantung belakang terbuka otomatis agar tonase kerikil meluncur keluar, lalu membuka katup oli membuat bak turun rapi oleh gravitasi!",
      "3軸ダンプトラックは巨大な電動ちり取りのようなものです。キャブ後ろの4段伸縮油圧シリンダーが荷台の前を48度まで押し上げ、後ろの上吊り扉が自動で開いて砕石が滑り落ち、油を戻せば重力で静かに元へ戻ります！",
      "Imaginez un camion-benne comme une pelle géante sur roues : un télescope hydraulique à quatre étages derrière la cabine lève l'avant à 48 degrés, la porte suspendue s'ouvre seule pour laisser glisser le gravier, puis le retour d'huile repose la benne en douceur !"
    ),
    glossary: [
      ["傾卸車／砂石車", "dump truck / rear tipper", "靠液壓舉升貨斗向後傾倒砂石與土方骨料的重型工程卡車", "heavy haul truck that tilts its steel body backward to dump bulk aggregate"],
      ["多節伸縮舉升缸", "multi-stage telescopic hoist", "由多層同心套筒嵌套而成、可在有限高度內提供超長舉升行程的單作用液壓缸", "nested multi-stage hydraulic cylinder delivering long lift stroke from a compact base"],
      ["動力分導器", "Power Take-Off (PTO)", "從變速箱側邊分出引擎動力以驅動液壓齒輪泵的齒輪接合機構", "gearbox-mounted auxiliary drive shaft powering the hydraulic tipping pump"],
      ["副車架", "tipping subframe", "鎖固在主階梯大樑上方、專門承受車尾傾卸樞軸與舉升缸反力的強化鋼樑", "secondary steel frame rails carrying the rear tipping hinge and hoist stresses"],
      ["車尾傾卸樞軸", "rear hinge pivot pins", "貨斗與副車架尾端的重型鉸鏈軸銷，全斗重物舉升時的旋轉支點", "heavy steel rear pivot pins around which the dump body tilts upward"],
      ["雙後軸平衡懸吊", "tandem bogie suspension", "以倒置鋼板彈簧耳軸連結前後雙驅動軸、使八條後輪均勻分擔重載的懸吊", "load-sharing trunnion leaf-spring suspension linking twin dual-wheel drive axles"],
      ["自動擺動尾門", "top-hinged swinging tailgate", "鉸接於貨斗上緣、解鎖後隨車斗傾角靠重力自動向外擺開卸料的鋼製尾門", "rear gate hung from upper hinges that swings open vertically under gravity when tipped"],
      ["尾門自動鎖扣", "tailgate latch linkage", "位於貨斗底部尾端、舉升時自動解開並於降斗歸位時自動扣鎖尾門的連桿鉤鎖", "lower mechanical/air cam hooks that automatically unlatch on lift and lock on lowering"],
      ["駕駛室護頂遮棚", "cab protector / canopy", "從貨斗前端向前延伸覆蓋在駕駛室頂部上方、防止裝料落石砸傷車頂的鋼棚", "overhanging steel shield projecting from the dump body over the cab roof"],
      ["防塵帆布捲筒", "roll-up tarp roller", "裝於貨斗前端、可捲收展開網布以防止行駛時砂石揚塵散落的電動捲軸機構", "motorized front roller deploying a mesh cover over aggregate loads on highways"]
    ],
  },
  parts: {
    chassis: P("#334155",
      ["Ladder Frame Rails & Subframe", "階梯式主大樑與副車架", "Rangka Tangga & Subrangka", "ラダーフレーム・サブフレーム", "Châssis échelle et faux-châssis"],
      ["Twin heavy C-channel steel main ladder rails with riveted crossmembers, front steel bumper, rear underride guard, and full-length tipping subframe rails.",
       "雙條重型 C 型槽鋼主階梯大樑與鉚接橫樑、前保險桿、後防捲入桿，以及上方承載舉升載荷的貫穿式副車架鋼樑。",
       "Dua rel baja kanal-C rangka tangga utama dengan palang melintang, bemper depan, serta subrangka baja penuh penopang bak jungkit.",
       "高張力Cチャンネル鋼のラダーフレーム、クロスメンバー、前後バンパー、そしてダンプ荷重を支える全長サブフレームです。",
       "Deux longerons en C entretoisés, pare-chocs avant, barre anti-encastrement arrière et faux-châssis pleine longueur."],
      [["A full-length subframe prevents bending fatigue along the main chassis rails when 20+ tons pivot at the rear hinge.", "貫穿式副車架可防止 20 噸以上重載在車尾樞軸翻揚時對主大樑造成彎矩疲勞。", "Subrangka penuh mencegah kelelahan tekuk pada rangka utama saat muatan lebih dari 20 ton diungkit.", "全長サブフレームにより20トン超のダンプ荷重がメインフレームへ集中するのを防ぎます。", "Le faux-châssis évite la fatigue en flexion des longerons lors du basculement de plus de 20 tonnes."]]),
    cab: P("#1d4ed8",
      ["Forward-Control Steel Cab", "平頭式鋼製駕駛室", "Kabin Baja Kontrol Depan", "キャブオーバー運転室", "Cabine avancée en acier"],
      ["Taiwan-style cab-over-engine (COE) commercial truck cab positioned above the front axle, with panoramic windshield, chrome grille, side mirrors, and entry steps.",
       "台灣與亞洲常見的平頭式商用重車駕駛室，座落於前軸上方以縮短車長、增大貨斗容積並提供開闊工地視野。",
       "Kabin truk niaga model rata di atas poros depan untuk memperpendek panjang kendaraan sekaligus memberi pandangan luas di lokasi proyek.",
       "前軸上に配置されたキャブオーバー型運転室。全長を抑えつつ荷台長を確保し、狭い現場でも良好な視界を得ます。",
       "Cabine avancée placée au-dessus de l'essieu avant pour maximiser la longueur utile de la benne et la visibilité sur chantier."],
      [["Cab-over-engine packaging lets 3-axle dump trucks turn tightly on narrow urban and mountain construction roads.", "平頭駕駛室設計讓三軸砂石車在狹窄市區與山區工程道路上擁有更短軸距與更小迴轉半徑。", "Desain kabin di atas mesin membuat truk 3 poros lebih lincah berbelok di jalan proyek yang sempit.", "キャブオーバー構造によりホイールベースが短縮され、狭い現場道路での小回り性能が向上します。", "La cabine avancée réduit l'empattement et améliore la maniabilité sur les chantiers exigus."]]),
    frontAxle: P("#475569",
      ["Front Steer Axle & Leaf Springs", "前轉向軸與鋼板彈簧懸吊", "Poros Kemudi Depan & Pegas Daun", "前操舵軸・リーフスプリング", "Essieu directeur avant et lames"],
      ["Forged dropped I-beam front steer axle with steering knuckles, tie rod, multi-leaf parabolic springs, and heavy-duty single steer tires.",
       "鍛造下凹工字樑前轉向軸、轉向節與拉桿、多片式鋼板彈簧，以及承受前軸重載的寬面單輪轉向胎。",
       "Poros depan balok-I tempa dengan buku kemudi, batang pengikat, pegas daun berlapis, dan ban kemudi tunggal tugas berat.",
       "鍛造Iビーム前車軸、ナックル、タイロッド、多板リーフスプリングと高荷重用フロントシングルタイヤです。",
       "Essieu avant forgé en I avec fusées, barre d'accouplement, ressorts à lames et pneus directeurs grand format."],
      [["Wide-base steer tires and power-assisted knuckles handle full cab weight plus loaded front axle transfer during braking.", "高載重前轉向輪與動力輔助轉向節可承受滿載急煞時向前轉移的龐大動態軸重。", "Ban kemudi berbeban tinggi menahan bobot kabin dan perpindahan berat saat pengereman mendadak.", "重荷重対応のフロントタイヤが満積載時の制動荷重移動をしっかり受け止めます。", "Les pneus directeurs renforcés supportent le transfert de charge au freinage à pleine charge."]]),
    tandemAxles: P("#1e293b",
      ["Tandem Rear Drive Axles & Bogie", "雙後驅動軸與平衡懸吊（八輪）", "Poros Penggerak Tandem & Bogie", "後2軸タンデム駆動・ボギー懸架", "Tandem moteur arrière à roues jumelées"],
      ["Two heavy-duty rear drive axles with differential housings and eight dual tires, linked by a central trunnion inverted leaf-spring bogie suspension.",
       "兩組配差速器殼的重型後驅動軸共八條雙胎配置，中央以倒置鋼板彈簧平衡耳軸懸吊串聯，均勻分配載重。",
       "Dua poros penggerak belakang lengkap dengan gardan dan delapan ban ganda yang dihubungkan suspensi bogie pegas daun terbalik.",
       "デフ付き駆動軸2本（計8輪のダブルタイヤ）を中央トラニオン式倒立リーフスプリングで連結したボギー懸架です。",
       "Deux ponts moteurs arrière à roues jumelées (huit pneus) reliés par une suspension bogie à ressorts à lames inversés."],
      [["During tipping, nearly 100% of the cargo weight shifts onto the tandem rear bogie—making firm, level ground essential.", "傾卸舉斗時幾乎全部貨重都會移向雙後驅動軸，因此必須在堅實平坦地面作業以防側翻。", "Saat bak diungkit, hampir seluruh beban berpindah ke poros tandem belakang sehingga tanah harus keras dan rata.", "ダンプアップ時は積載重量のほぼ全量が後2軸へ集中するため、堅固で水平な地盤での作業が必須です。", "Lors du bennage, presque toute la charge repose sur le tandem arrière, exigeant un sol ferme et plat."]]),
    ptoHyd: P("#0284c7",
      ["PTO, Gear Pump, Oil Tank & Valve", "動力分導器、齒輪泵、油箱與舉升閥", "PTO, Pompa Roda Gigi, Tangki & Katup", "PTO・油圧ギアポンプ・タンク・制御弁", "PTO, pompe, réservoir et distributeur"],
      ["Gearbox-mounted Power Take-Off (PTO) driving a high-pressure hydraulic gear pump, side steel oil tank with return filter, and proportional tipping control valve.",
       "安裝於變速箱側邊的動力分導器（PTO）帶動高壓液壓齒輪泵，搭配側置鋼製液壓油箱與三段式比例舉升控制閥。",
       "PTO pada transmisi yang memutar pompa roda gigi bertekanan tinggi, tangki oli baja di sisi sasis, serta katup kontrol jungkit.",
       "ミッション側面PTOで駆動する高圧ギアポンプ、サイド油圧タンク、上げ・保持・下げを切り替える制御弁です。",
       "Prise de force sur boîte entraînant la pompe à engrenages, réservoir latéral d'huile et distributeur de bennage."],
      [["A relief valve caps hydraulic pressure around 190–210 bar to protect hoses and seals if the body jams or overloads.", "溢流閥將系統最高油壓限制在約 190–210 bar，若貨斗卡滯或超載時可保護油管與油封免於爆裂。", "Katup pelepas membatasi tekanan oli sekitar 190 hingga 210 bar untuk melindungi selang saat beban berlebih.", "リリーフ弁が油圧上限を約190〜210 barに制限し、過積載時の配管破損を防ぎます。", "Un limiteur de pression plafonne le circuit vers 190-210 bar pour protéger flexibles et joints."]]),
    hoistCyl: P("#0ea5e9",
      ["4-Stage Telescopic Hoist Cylinder", "四節式伸縮液壓舉升缸", "Silinder Angkat Teleskopik 4 Tahap", "4段テレスコピック油圧ホイスト", "Vérin télescopique 4 étages"],
      ["Front-mounted single-acting multi-stage telescopic hydraulic cylinder pinned between the chassis cradle and body front; four nested chrome stages extend sequentially.",
       "前置單作用四節式伸縮液壓舉升缸，下端鉸接副車架耳座、上端頂推貨斗前壁，四層同心鍍鉻套筒逐節伸出達 3 倍以上行程。",
       "Silinder hidrolik teleskopik empat tahap kerja tunggal di depan bak; empat tabung krom bersarang memanjang berurutan mengangkat bak.",
       "荷台前部の単動4段テレスコピック油圧シリンダー。入れ子状のクローム段が太い順に伸びて48度まで押し上げます。",
       "Vérin hydraulique télescopique frontal simple effet à quatre étages chromés emboîtés se déployant séquentiellement."],
      [["Because it is single-acting, oil only pushes the stages up; gravity lowers the empty body smoothly as oil drains back through a metering orifice.", "由於屬單作用液壓缸，高壓油只負責頂升，降斗時靠貨斗自重經節流孔平緩排油回油箱。", "Karena bekerja tunggal, oli hanya mendorong ke atas; bobot bak sendiri menurunkan silinder perlahan saat oli kembali ke tangki.", "単動式のため上昇のみ油圧で行い、下降時は荷台自重と絞り弁の制御で穏やかに油を戻します。", "Simple effet, l'huile pousse à la montée et le poids de la benne assure une descente régulée au retour d'huile."]]),
    rearHinge: P("#b45309",
      ["Rear Tipping Hinge & Pivot Pins", "車尾傾卸樞軸與插銷座", "Engsel Jungkit & Pin Poros Belakang", "後端ダンプヒンジ・ピボットピン", "Articulation arrière et axes de pivot"],
      ["Massive gusseted steel hinge brackets welded to the rear subframe ends with heavy hardened steel pivot pins forming the tipping fulcrum.",
       "焊接於副車架尾端的厚重加強筋鉸鏈座與高強度硬化鋼樞軸銷，構成整座滿載貨斗翻揚 48° 的旋轉支點。",
       "Braket engsel baja tebal berpenguat di ujung belakang subrangka dengan pin baja keras sebagai titik tumpu jungkit.",
       "サブフレーム後端に溶接された肉厚ヒンジブラケットと焼入れピボットピン。荷台傾倒時の回転支点です。",
       "Chapes arrière renforcées soudées au faux-châssis avec axes en acier trempé formant le pivot de basculement."],
      [["Greaseable bronze bushings inside the rear hinge pins withstand massive shear forces throughout thousands of daily dump cycles.", "車尾樞軸內建可注油青銅襯套，能承受每日數十次滿載傾卸的龐大剪力與衝擊載荷。", "Bushing perunggu berpelumas di dalam engsel belakang menahan gaya geser besar selama ribuan siklus bongkar.", "グリース給脂式ブッシュが日々の激しいダンプサイクルのせん断荷重に耐えます。", "Des bagues en bronze graissées encaissent les forts efforts de cisaillement sur des milliers de cycles."]]),
    dumpBody: P("#f59e0b",
      ["Ribbed Steel Dump Body & Canopy", "肋條強化鋼製貨斗與駕駛室護棚", "Bak Baja Berrusuk & Kanopi Kabin", "補強リブ鋼製荷台・キャブプロテクター", "Benne acier nervurée et casquette"],
      ["Wear-resistant steel dump bed reinforced with exterior vertical side ribs, angled lower chines, and an overhanging forward cab protector canopy.",
       "採用高耐磨鋼板製成的傾卸貨斗，外壁焊有直立加強肋條與斜角防積料底邊，前端延伸覆蓋駕駛室的鋼製護頂遮棚。",
       "Bak baja tahan aus dengan rusuk penguat vertikal di sisi luar serta kanopi pelindung yang menjorok di atas atap kabin.",
       "耐摩耗鋼板製の荷台に垂直補強リブを溶接し、前方に運転席を守るキャブプロテクター（鳥居）を備えます。",
       "Benne en acier anti-abrasion renforcée par des nervures verticales et prolongée par une casquette protège-cabine."],
      [["Wear-resistant HARDOX steel plates resist abrasion from sharp granite and basalt rocks sliding down the floor every trip.", "耐磨鋼板（如 HARDOX）能抵抗尖銳花崗岩與玄武岩砂石每次傾卸滑落造成的劇烈磨損。", "Pelat baja tahan aus melindungi lantai bak dari gesekan batu tajam yang meluncur setiap kali bongkar muatan.", "耐摩耗鋼板が毎回の積込・排出で砕石が擦れる床面摩耗を大幅に抑えます。", "Les tôles anti-abrasion résistent au frottement répété des roches concassées lors de chaque déchargement."]]),
    tailgate: P("#ea580c",
      ["Top-Hinged Auto-Swinging Tailgate", "上鉸鏈自動擺動尾門", "Pintu Belakang Ayun Engsel Atas", "上ヒンジ式自動揺動テールゲート", "Porte arrière oscillante articulée en haut"],
      ["Heavy reinforced steel rear tailgate suspended from upper corner hinge pins; hangs vertically open under gravity once unlatched during tipping.",
       "由貨斗後上角雙耳軸懸吊的重型強化鋼製尾門，舉斗解鎖後會靠自身重力垂直向外擺開，讓砂石從門底全寬暢通滑出。",
       "Pintu belakang baja yang digantung pada engsel sudut atas; mengayun terbuka oleh gravitasi saat bak menanjak agar kerikil mengalir lancar.",
       "荷台後部上端のヒンジから吊り下げられた鋼製テールゲート。解錠して荷台が傾くと自重で垂直に開きます。",
       "Porte arrière renforcée suspendue par deux axes supérieurs, s'ouvrant verticalement par gravité au basculement."],
      [["Top-hinged gates clear large boulders automatically without requiring an extra hydraulic cylinder at the dusty rear end.", "上鉸鏈擺動設計無需在多塵易撞的車尾加裝額外液壓缸，大塊石料也能順暢頂開通過。", "Pintu berengsel atas memungkinkan batu besar lewat lancar tanpa silinder hidrolik tambahan di belakang.", "上ヒンジ方式は粉塵の多い後部に専用シリンダーを置かずとも大塊砕石をスムーズに通せます。", "L'articulation haute laisse passer les gros blocs sans vérin supplémentaire exposé aux chocs arrière."]]),
    tailgateLatch: P("#dc2626",
      ["Automatic Tailgate Lock & Linkage", "自動尾門鎖扣與連桿機構", "Kait Kunci Pintu Belakang Otomatis", "自動テールゲートロック機構", "Verrouillage automatique de porte"],
      ["Lower rear cam hooks, release linkage rod, and air/mechanical actuator that automatically unlatch the tailgate as tipping starts and lock it when lowered.",
       "位於貨斗尾端下緣的雙側鎖鉤、釋放連桿與氣壓／機械自動觸發機構，舉斗時自動解鎖尾門、降斗歸位時自動重新扣鎖。",
       "Kait pengunci bawah, batang penghubung, serta tuas pelepas otomatis yang membuka pintu saat jungkit dan menguncinya kembali saat turun.",
       "荷台後端下部のロックフックと連動リンク機構。ダンプ開始で自動解錠し、着座時に確実へ再ロックします。",
       "Crochets inférieurs, tringlerie et commande automatique qui déverrouillent la porte à la levée et la bloquent à la descente."],
      [["Positive mechanical lower locks keep the heavy tailgate sealed tightly against gravel surge during highway acceleration and uphill climbs.", "強制機械式下鎖鉤可確保高速起步或爬坡時尾門緊密鎖死，防止砂石衝開滲漏道路。", "Kunci mekanis bawah menjaga pintu tetap rapat menahan dorongan kerikil saat truk menanjak atau melaju.", "確実な下部機械ロックにより登坂時や発進時の砕石荷重でも尾門の開きを防止します。", "Les crochets mécaniques maintiennent la porte étanche face à la poussée du gravier en côte."]]),
    tarpRoller: P("#16a34a",
      ["Electric Roll-Up Tarp System", "電動捲收防塵帆布系統", "Sistem Terpal Gulung Elektrik", "電動巻取り式防塵シート", "Bâche enroulable électrique"],
      ["Front header motorized roller drum, side pivot arms, and retractable heavy-duty mesh tarp that rolls over the dump body to prevent highway dust and spill.",
       "安裝在護頂遮棚前緣的電動捲軸、兩側擺臂與高強度網眼防塵帆布，行駛前展開覆蓋砂石以防揚塵飛石，裝卸時自動捲收。",
       "Rol bermotor di bagian depan, lengan ayun samping, dan terpal jaring kuat untuk menutup muatan agar debu tidak beterbangan di jalan.",
       "前部電動巻取りドラム、側面アーム、防塵メッシュシートで構成され、走行中の飛散防止と現場での自動開閉を両立します。",
       "Tambour motorisé frontal, bras latéraux et filet rétractable recouvrant la benne pour éviter poussières et projections sur route."],
      [["In Taiwan and most regions, dump trucks are legally required to deploy a full tarp cover whenever hauling loose sand or gravel on public roads.", "台灣與多國法規強制規定砂石車上路載運砂石土方時必須完全覆蓋防塵帆布，避免掉落危害用路人安全。", "Aturan jalan mewajibkan truk pasir menutup muatan dengan terpal penuh agar kerikil tidak jatuh ke jalan raya.", "公道走行時は砕石や砂の飛散落下を防ぐため、電動シート等で荷台全面を覆うことが義務付けられています。", "La réglementation impose le bâchage complet des granulats sur route afin d'éviter toute projection."]]),
    gravelLoad: P("#a8a29e",
      ["Gravel & Aggregate Load", "砂石骨料載重", "Muatan Kerikil & Pasir", "積載砕石・砂利", "Chargement de gravier et sable"],
      ["Multi-ton bulk load of crushed gravel and sand seated inside the steel bed that shifts rearward and slides out beneath the open tailgate at steep tilt.",
       "裝載於鋼製貨斗內的成噸碎石與河砂骨料，隨貨斗舉升至 48° 時重心後移並從尾門下方順暢滑落形成料堆。",
       "Muatan kerikil pecah dan pasir berton-ton di dalam bak baja yang bergeser ke belakang lalu meluncur keluar saat bak miring curam.",
       "荷台内に積まれた数トンの砕石・砂利。傾角48度で摩擦限界を超えてテールゲート下から一気に滑り落ちます。",
       "Charge de plusieurs tonnes de gravier concassé qui glisse vers l'arrière et s'écoule sous la porte à forte inclinaison."],
      [["Dry crushed gravel begins sliding around 32°–38°, whereas damp clay or wet sand requires up to 48°–50° to clear the floor cleanly.", "乾燥碎石約在 32°–38° 即開始滑落，但潮濕黏土或含水河砂往往需舉升至 48°–50° 才能徹底卸淨。", "Kerikil kering mulai meluncur di sudut 32 hingga 38 derajat, sedangkan pasir basah butuh sudut hingga 48 derajat agar bersih.", "乾いた砕石は32〜38度で滑り出しますが、湿った砂や粘土は48〜50度の急角度が必要です。", "Le gravier sec glisse dès 32-38°, mais le sable humide exige 48 à 50° pour vider complètement la benne."]]),
  },
};


// v90: Transportation — aerial ladder fire truck (雲梯消防車)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("ladderTruck")) cat.mechanisms.push("ladderTruck");
}
MECHS.ladderTruck = {
  icon: "🚒", color: "#dc2626",
  name: L(
    "Aerial Ladder Fire Truck",
    "雲梯消防車（後置轉盤高空救生車）",
    "Truk Pemadam Tangga Udara (Aerial Ladder)",
    "はしご付き消防車（ターンテーブル式）",
    "Camion-échelle de pompiers"
  ),
  sub: L(
    "4 H-type outriggers · 360° slewing turntable · 4-section telescoping truss ladder · Auto-leveling cage & waterway monitor",
    "四支 H 型外伸支腳・360° 迴轉轉盤・四節鋼索伸縮桁架雲梯・自動水平救生吊籃與高壓水砲",
    "4 kaki penopang H · Meja putar 360° · Tangga rangka teleskopik 4 seksi · Keranjang rata otomatis & meriam air",
    "H型アウトリガー4基・360°旋回ターンテーブル・4段伸縮トラスはしご・自動水平バスケット＆放水砲",
    "4 stabilisateurs en H · Tourelle 360° · Échelle télescopique 4 plans · Nacelle auto-nivelante et lance monitor"
  ),
  summary: L(
    "An aerial ladder fire truck is a specialized high-rise rescue and firefighting apparatus built around a rear-mounted slewing turntable and a four-section telescoping steel lattice ladder. Before the ladder can move, four lateral H-type outrigger beams extend and vertical hydraulic jacks level the chassis, releasing the safety interlock. From the turntable operator console, twin hydraulic elevation cylinders lift the ladder pedestal, a planetary slew drive rotates the 360-degree slewing ring toward the building, and a hydraulic extension winch pulls wire-rope cables over pulleys to telescope the nested truss sections smoothly outward. At the ladder tip, an auto-leveling rescue cage stays perfectly horizontal at any elevation angle while firefighters evacuate trapped residents—and a mid-body PTO-driven centrifugal fire pump drives pressurized water up a telescoping waterway pipe to the cage monitor nozzle.",
    "雲梯消防車是專為高樓火災搶救與高空滅火設計的特種消防重車，以車尾 360° 迴轉轉盤與四節伸縮鋼製桁架雲梯為核心。作業前，四支側向 H 型外伸支腳先水平伸出並由液壓千斤頂將車身調平撐穩，同時解除安全互鎖系統。操作員於轉盤主控台啟動雙仰角舉升油壓缸抬起梯座，再由行星齒輪迴轉馬達旋轉轉盤對準火場窗台，並透過液壓伸縮捲揚機拉動鋼索滑輪組將四節內嵌桁架子梯同步伸長至高樓層。雲梯頂端的救生吊籃具備自動水平補償機制，不論仰角如何變化都維持地板水平以便安全接駁受困者；車腹 PTO 離心消防泵則經伸縮輸水幹管將高壓水柱直送吊籃遙控水砲噴射滅火。",
    "Truk pemadam tangga udara adalah kendaraan penyelamat gedung bertingkat yang mengandalkan meja putar belakang 360 derajat dan tangga rangka baja teleskopik empat seksi. Sebelum tangga diangkat, empat balok penopang tipe-H memanjang ke samping dan dongkrak hidrolik meratakan sasis untuk membuka kunci pengaman interlock. Dari konsol meja putar, dua silinder elevasi mengangkat rangka tangga, motor putar mengarahkan cincin roda gigi ke arah bangunan, lalu derek hidrolik menarik kabel baja melewati katrol agar seksi tangga memanjang serentak. Di ujung tangga, keranjang penyelamat otomatis menjaga lantai tetap datar pada sudut mana pun, sementara pompa pemadam PTO di tengah bodi mengalirkan air bertekanan melalui pipa air teleskopik ke nosel meriam air.",
    "はしご付き消防車は、後部360度旋回ターンテーブルと4段伸縮鋼製トラスはしごを備えた高層救助・消火車両です。作動前に左右4基のH型アウトリガーを張り出して油圧ジャッキで車体を水平支持し、安全インターロックを解除します。ターンテーブル操作席から2本の起伏シリンダーではしごを起こし、旋回駆動装置で建物へ向け、油圧伸縮ウインチがワイヤーロープ滑車で入れ子式のトラスはしごを連動伸長させます。先端の救出用バスケットは仰角変化に合わせて自動水平を保ち、車体中央のPTO駆動消防ポンプが伸縮放水管を通じて先端モニターノズルから高圧放水します。",
    "Un camion-échelle de pompiers est un engin de sauvetage en hauteur articulé autour d'une tourelle arrière pivotant à 360 degrés et d'une échelle métallique en treillis à quatre plans télescopiques. Avant toute manœuvre, quatre stabilisateurs en H se déploient et leurs vérins mettent le châssis de niveau pour libérer le verrouillage de sécurité. Depuis le poste de commande, deux vérins de dressage élèvent l'échelle, le moteur d'orientation fait pivoter la couronne vers l'immeuble et le treuil hydraulique tire les câbles sur poulies pour déployer les plans emboîtés. Au sommet, la nacelle auto-nivelante reste parfaitement horizontale pour le sauvetage, tandis que la pompe centrifuge PTO alimente la colonne d'eau télescopique et sa lance monitor."
  ),
  facts: [
    L(
      "Electronic outrigger interlocks prevent the aerial ladder from elevating until all four H-type stabilizer jacks carry firm ground pressure and level the turntable within 0.5 degrees.",
      "電子安全互鎖系統強制要求四支 H 型外伸支腳完全展開且千斤頂確實接地調平至 0.5° 以內，才會允許雲梯舉升展開。",
      "Sistem interlock elektronik mencegah tangga naik sebelum keempat dongkrak penopang menapak kuat dan meratakan meja putar dalam batas 0,5 derajat.",
      "電子インターロックにより、4基のアウトリガーが接地しターンテーブルが0.5度以内に水平化されるまではしごは上昇しません。",
      "Un verrouillage électronique interdit le dressage de l'échelle tant que les quatre stabilisateurs ne sont pas calés au sol à moins de 0,5 degré."
    ),
    L(
      "A single hydraulic extension winch drives synchronized wire-rope pulley loops so all three inner truss sections extend simultaneously at proportional speeds.",
      "單組液壓伸縮捲揚機透過同步鋼索滑輪迴路，帶動三節內嵌桁架子梯依比例同步滑出與收回，大幅縮短高樓救援架設時間。",
      "Satu derek hidrolik menarik rangkaian kabel baja dan katrol tersinkronisasi sehingga seluruh seksi tangga dalam memanjang bersamaan.",
      "1基の油圧伸縮ウインチが同期ワイヤーロープ滑車を介して3段の内はしごを同時に比例伸長させ、展開時間を大幅に短縮します。",
      "Un seul treuil hydraulique entraîne des boucles de câbles synchronisées pour déployer simultanément tous les plans télescopiques."
    ),
    L(
      "Closed-loop hydraulic leveling keeps the rescue cage floor horizontal across the entire 0°–75° elevation range so firefighters and evacuees never tilt.",
      "閉迴路液壓自動水平系統在 0°–75° 全仰角範圍內即時補償傾角，確保救生吊籃地板始終水平，讓消防員與受困民眾安全進出。",
      "Sistem perata hidrolik menjaga lantai keranjang penyelamat tetap datar sempurna sepanjang rentang elevasi 0 hingga 75 derajat.",
      "閉ループ油圧レベリング装置が0〜75度の全仰角範囲でバスケット床面を自動水平制御し、安全な救出活動を支えます。",
      "Le nivellement hydraulique en boucle fermée maintient le plancher de la nacelle horizontal de 0 à 75 degrés d'élévation."
    ),
  ],
  steps: [
    S(
      ["Outriggers Extend & Jacks Level Truck", "四支 H 型支腳展開、千斤頂調平並解除互鎖", "Kaki Penopang H Memanjang & Meratakan Truk", "H型アウトリガー張出し・水平支持とインターロック解除", "Déploiement des stabilisateurs en H et mise à niveau"],
      ["Four H-type stabilizer beams slide laterally out from the chassis and hydraulic jacks press firmly onto the ground, leveling the truck and releasing the safety interlock.",
       "四支 H 型外伸支腳自底盤兩側水平伸展，液壓千斤頂隨即向下撐地將車體調平穩固，同時解除高空作業安全互鎖。",
       "Empat balok penopang tipe-H meluncur keluar ke samping lalu dongkrak hidrolik menekan tanah untuk meratakan truk dan membuka kunci pengaman.",
       "4基のH型アウトリガーが車体左右へ張り出し、油圧ジャッキが接地して車体を水平支持すると安全インターロックが解除されます。",
       "Les quatre poutres en H se déploient latéralement et les vérins stabilisent le châssis de niveau, libérant l'interverrouillage de sécurité."]
    ),
    S(
      ["Elevation Cylinders Raise Lattice Ladder", "雙仰角舉升油壓缸抬升桁架雲梯", "Silinder Elevasi Mengangkat Tangga Rangka", "2本の起伏シリンダーがトラスはしごを起立", "Les vérins de dressage élèvent l'échelle en treillis"],
      ["Twin heavy double-acting hydraulic elevation cylinders extend from the rear turntable pedestal, smoothly raising the nested steel lattice ladder to working elevation.",
       "轉盤梯座上的兩支雙作用液壓仰角缸同步伸長，將四節折疊鋼製桁架雲梯平順抬升至目標作業仰角。",
       "Dua silinder elevasi hidrolik kerja ganda di atas meja putar memanjang halus mengangkat rangkaian tangga baja ke sudut kerja.",
       "後部ターンテーブル上の2本の複動油圧起伏シリンダーが伸び、格納状態の鋼製トラスはしごを作業仰角まで滑らかに起こします。",
       "Deux vérins hydrauliques double effet sur la tourelle s'allongent pour dresser en douceur l'échelle métallique à l'angle voulu."]
    ),
    S(
      ["Turntable Slews Toward the Building", "後置迴轉轉盤旋轉對準火場建築", "Meja Putar Berotasi Menghadap Bangunan", "ターンテーブルが建物方向へ旋回照準", "La tourelle pivote vers la façade du bâtiment"],
      ["A hydraulic planetary slew drive rotates the 360-degree toothed slewing ring, swinging the raised aerial ladder smoothly around to face the high-rise facade.",
       "液壓行星齒輪迴轉馬達驅動 360° 齒圈迴轉支承，將已舉起的雲梯平穩旋轉對準起火建築的救援窗台。",
       "Motor putar hidrolik memutar cincin roda gigi 360 derajat agar tangga yang terangkat menghadap tepat ke jendela gedung.",
       "油圧遊星旋回モーターが360度旋回輪を駆動し、起立したはしごを高層建物の窓面へ正確に正対させます。",
       "Le moteur d'orientation entraîne la couronne dentée à 360 degrés pour aligner l'échelle face aux fenêtres de l'immeuble."]
    ),
    S(
      ["Extension Winch Telescopes Lattice Sections", "液壓捲揚機拉動鋼索同步伸長四節雲梯", "Derek Kabel Memanjangkan Seksi Tangga Teleskopik", "伸縮ウインチがワイヤー滑車で多段はしごを伸長", "Le treuil déploie les plans télescopiques par câbles"],
      ["The base hydraulic extension winch winds tensioned wire-rope cables over pulley sheaves, telescoping all nested steel truss sections smoothly outward to full reach.",
       "梯座液壓伸縮捲揚機收拉張緊鋼索繞過滑輪組，將三節內嵌鋼製桁架子梯依比例同步向外伸展至高樓救援高度。",
       "Derek hidrolik di pangkal tangga menarik kabel baja melewati katrol sehingga seluruh seksi rangka baja memanjang serentak mencapai lantai atas.",
       "基部の油圧伸縮ウインチがワイヤーロープを滑車越しに巻き取り、入れ子状の鋼製トラス各段を高層階まで連動伸長させます。",
       "Le treuil hydraulique enroule les câbles sur poulies pour déployer simultanément les plans métalliques jusqu'aux étages élevés."]
    ),
    S(
      ["Rescue Cage Auto-Levels for Evacuation", "救生吊籃自動水平調平進行高空救援", "Keranjang Penyelamat Rata Otomatis untuk Evakuasi", "救出バスケットが自動水平制御で安全救助", "Nivellement automatique de la nacelle pour le sauvetage"],
      ["An automatic leveling mechanism continuously tilts the tip rescue cage opposite to ladder elevation so the basket floor stays flat while firefighters rescue occupants.",
       "頂端救生吊籃的自動水平補償機構隨雲梯仰角變化即時反向微調，讓吊籃地板始終維持水平，方便消防員穩定接駁受困者。",
       "Mekanisme perata otomatis menyesuaikan kemiringan keranjang ujung berlawanan arah sudut tangga agar lantai tetap datar saat evakuasi korban.",
       "先端の自動水平機構がはしご仰角と逆方向にバスケットを補正し、床面を常に水平に保って要救助者を安全に収容します。",
       "Le système de nivellement compense l'angle de l'échelle afin que le plancher de la nacelle reste plat durant l'évacuation."]
    ),
    S(
      ["Fire Pump Feeds Waterway & Monitor Nozzle", "PTO 消防泵經伸縮輸水幹管由水砲高壓射水", "Pompa Pemadam Alirkan Air ke Pipa & Nosel Meriam", "PTO消防ポンプが放水管とモニターノズルへ高圧送水", "La pompe alimente la colonne d'eau et la lance monitor"],
      ["The mid-body PTO centrifugal fire pump forces high-pressure water through the turntable swivel and telescoping waterway up to the cage monitor nozzle to douse flames.",
       "車腹 PTO 離心消防泵將高壓消防水經轉盤旋轉接頭與伸縮輸水幹管直送吊籃遙控水砲，噴出強勁高壓水柱撲滅高樓火勢。",
       "Pompa sentrifugal PTO di tengah bodi memompa air bertekanan melewati pipa teleskopik menuju nosel meriam di keranjang untuk memadamkan api.",
       "車体中央のPTO離心消防ポンプが高圧水を旋回継手と伸縮放水管から先端モニターノズルへ送り、高所火点へ強力放水します。",
       "La pompe centrifuge PTO refoule l'eau sous pression via le joint tournant et la colonne télescopique jusqu'à la lance monitor de la nacelle."]
    ),
  ],
  bi: {
    analogy: L(
      "Picture an aerial ladder fire truck as a giant motorized fishing rod with a self-leveling elevator balcony and a fire hose built right into its spine: first it plants four wide steel feet to lock onto the street like a tripod, then hydraulic muscles lift and spin the collapsible truss bridge up to a tenth-floor window—keeping the rescue basket flat as a floor while pumping a river of water straight to the tip!",
      "把雲梯消防車想像成一支裝在卡車上的巨型液壓伸縮釣竿，頂端還掛著一座永遠保持水平的空中陽台與內建高壓水槍：先伸出四隻寬大鋼腳像三腳架般鎖死地面，再用雙油壓臂舉起轉向並透過鋼索把四節桁架天橋伸上十樓窗台，讓救生籃像平地一樣穩，同時將高壓消防水直送高空滅火！",
      "Bayangkan truk tangga udara seperti joran raksasa bermotor dengan balkon rata otomatis dan selang air terpasang di punggungnya: empat kaki baja menancap kuat ke jalan, silinder hidrolik mengangkat dan memutar jembatan rangka ke jendela lantai atas, menjaga keranjang tetap datar sambil menyemprotkan air bertekanan langsung dari ujungnya!",
      "はしご付き消防車は、自動水平バルコニーと放水砲を内蔵した巨大な伸縮ロボット橋のようなものです。まず4本の鋼製脚で路面にしっかり踏ん張り、油圧の腕ではしごを起こして旋回させ、ワイヤーで高層階の窓へ伸ばして水平なカゴで救助しながら先端から強力放水します！",
      "Imaginez un camion-échelle comme une immense canne télescopique dotée d'un balcon auto-nivelant et d'une lance intégrée : quatre pieds d'acier l'ancrent au sol, des vérins dressent et orientent le pont en treillis jusqu'aux fenêtres tout en gardant la nacelle plate et en projetant un jet d'eau puissant au sommet !"
    ),
    glossary: [
      ["雲梯消防車", "aerial ladder fire truck", "配備後置迴轉轉盤與多節伸縮桁架雲梯的高樓救生與高空滅火消防車", "high-rise firefighting vehicle with a rear turntable and telescoping steel rescue ladder"],
      ["H 型外伸支腳", "H-type outriggers", "從底盤兩側水平伸出並以垂直液壓千斤頂撐地調平車體的四支防傾覆支撐腳", "four lateral stabilizer beams with vertical hydraulic jacks that level and anchor the chassis"],
      ["安全互鎖系統", "outrigger safety interlock", "確認四支支腳確實展開接地調平前禁止雲梯舉升的電子液壓安全保護", "electronic safety lock preventing ladder elevation until all outriggers are firmly grounded"],
      ["後置迴轉轉盤", "rear slewing turntable", "裝設於車尾、可透過齒圈與液壓馬達 360° 連續旋轉的雲梯支撐基座", "360-degree rotary base mounted on a toothed slewing ring at the rear of the truck"],
      ["雙仰角舉升缸", "twin elevation cylinders", "推動雲梯梯座從水平收納位置平順舉升至 70° 以上高仰角的雙作用液壓缸", "pair of heavy hydraulic luffing cylinders that raise the ladder from stowed to steep elevation"],
      ["鋼製桁架雲梯", "telescoping lattice truss", "由三角形鋼骨腹桿與防滑梯階構成、可逐節嵌套伸縮的輕量高剛性雲梯", "nested triangular steel truss sections with anti-slip rungs that telescope outward"],
      ["液壓伸縮捲揚機", "hydraulic extension winch", "捲收鋼索並繞過滑輪組同步驅動各節子梯伸長與收回的液壓捲筒機構", "base-mounted hydraulic drum winch pulling wire-rope pulley loops to extend ladder sections"],
      ["自動水平救生吊籃", "auto-leveling rescue cage", "安裝在雲梯頂端、隨仰角變化自動補償使地板始終保持水平的鋁製救生籃", "tip-mounted rescue basket kept continuously horizontal across all ladder elevation angles"],
      ["伸縮輸水幹管", "telescoping waterway", "沿雲梯底部隨梯身同步伸縮、將消防泵高壓水直送頂端水砲的金屬水管", "telescoping rigid pipe along the ladder carrying pressurized pump water to the tip"],
      ["遙控消防水砲", "remote monitor nozzle", "裝設在救生吊籃前方、可遠端調整俯仰與掃射角度的高流量高壓消防噴嘴", "high-flow directional water cannon mounted on the rescue cage for elevated firefighting"]
    ],
  },
  parts: {
    chassisCab: P("#dc2626",
      ["Heavy Fire Chassis & Crew Cab", "消防重車底盤與雙排乘員室", "Sasis Pemadam & Kabin Kru", "消防車シャシー・ダブルキャブ", "Châssis lourd et cabine double"],
      ["Three-axle heavy-duty fire apparatus chassis with crimson crew cab, reflective white stripe, panoramic windshield, roof LED lightbar, and tandem rear dual wheels.",
       "三軸重型消防車底盤與大紅色雙排乘員室，配有白色反光條、車頂紅藍警示燈排、前保險桿警報器與雙後驅動八輪。",
       "Sasis truk pemadam tiga poros dengan kabin kru merah, garis reflektif putih, lampu strobo atap, serta poros belakang tandem beroda ganda.",
       "赤色ダブルキャブ、白色反射ライン、ルーフ赤色警光灯、前操舵軸と後2軸ダブルタイヤを備えた3軸大型消防シャシーです。",
       "Châssis trois essieux rouge incendie avec cabine double, bande réfléchissante blanche, rampe lumineuse LED et tandem arrière jumelé."],
      [["Crew cabs seat up to six firefighters with integrated SCBA air-pack brackets built right into the seatbacks so crews arrive ready to enter.", "雙排乘員室可容納六名消防員，椅背內建空氣呼吸器背架，讓隊員抵達火場即可立即投入搶救。", "Kabin kru memuat hingga enam petugas dengan dudukan tabung oksigen di sandaran kursi agar siap segera bertindak.", "ダブルキャブは隊員6名が乗車でき、シート背面の空気呼吸器ホルダーにより到着直後から活動可能です。", "La cabine double accueille six pompiers avec supports d'appareils respiratoires intégrés aux dossiers."]]),
    compartments: P("#cbd5e1",
      ["Equipment Lockers & Roll-Up Shutters", "器材箱與捲簾鋁門", "Kompartemen Peralatan & Pintu Gulung", "資機材庫・アルミシャッター", "Coffres matériel à rideaux"],
      ["Mid-body aluminum equipment compartments with slatted roll-up shutters along both sides, storing rescue tools, hoses, and nozzles beneath a non-slip walkway deck.",
       "車身兩側配備輕量鋁合金捲簾門的多格消防器材箱，整齊收納水帶、破壞器材與瞄子，上方鋪設防滑巡檢甲板。",
       "Kompartemen samping berpintu gulung aluminium untuk menyimpan selang, alat potong penyelamat, dan nosel di bawah dek antiselip.",
       "車体両側にアルミ製巻き上げシャッターを備えた資機材庫。ホースや救助器具を収納し、上部は滑り止めデッキです。",
       "Coffres latéraux à rideaux aluminium enroulables rangeant tuyaux et matériel de désincarcération sous un pont antidérapant."],
      [["Roll-up aluminum shutters open straight upward without swinging into narrow city lanes where traffic or parked cars crowd the fireground.", "直上捲收式鋁門不會向外敞開佔用空間，在狹窄市區巷道或緊鄰車輛的火場環境中更便於快速取用器材。", "Pintu gulung membuka lurus ke atas tanpa memakan ruang jalan sempit saat truk parkir di gang kota.", "巻き上げ式シャッターは開閉時に横へ張り出さないため、狭い市街地道路でも安全に資機材を取り出せます。", "Les rideaux coulissants s'ouvrent verticalement sans empiéter sur les rues étroites encombrées."]]),
    outriggers: P("#f59e0b",
      ["4 H-Type Outriggers & Jacks", "四支 H 型外伸支腳與液壓千斤頂", "4 Kaki Penopang H & Dongkrak Hidrolik", "H型アウトリガー4基・油圧ジャッキ", "4 stabilisateurs en H et vérins"],
      ["Four telescopic H-type steel stabilizer beams extending laterally from the frame with vertical hydraulic leveling jacks, ground footpads, and electronic interlock sensors.",
       "四支自底盤左右橫向伸出的 H 型鋼製支腳樑，末端配垂直液壓千斤頂、支撐底板與壓力感測互鎖開關，大幅擴大防傾覆支撐面。",
       "Empat balok penopang baja tipe-H yang memanjang ke samping lengkap dengan dongkrak hidrolik vertikal, pelat kaki, dan sensor interlock.",
       "車体左右へ張り出す4基のH型伸縮ビームと垂直油圧ジャッキ、接地パッド、安全インターロックセンサーです。",
       "Quatre poutres latérales en H équipées de vérins hydrauliques verticaux, patins d'appui et capteurs d'interverrouillage."],
      [["Variable H-type outriggers can deploy wider on the fire side and tighter on the curb side, automatically computing the safe reach envelope.", "可變式 H 型支腳能在火場側全展開、路邊側半展開，並由電腦自動計算該支撐寬度下的最大安全伸展半徑。", "Kaki penopang tipe-H dapat dibuka asimetris sesuai ruang jalan sambil menghitung batas jangkauan aman secara otomatis.", "左右非対称の張り出しにも対応し、張り出し幅に応じて安全なはしご作業範囲を自動演算します。", "Les stabilisateurs en H à déploiement variable adaptent automatiquement l'enveloppe de travail en rue étroite."]]),
    turntable: P("#475569",
      ["Rear Turntable & 360° Slewing Ring", "後置轉盤、迴轉支承環與迴轉驅動", "Meja Putar Belakang & Cincin Putar 360°", "後部ターンテーブル・360°旋回輪", "Tourelle arrière et couronne 360°"],
      ["Rear-mounted rotary steel turntable rotating on a large toothed slewing ring bearing driven by a hydraulic planetary slew motor for continuous 360-degree aiming.",
       "位於車尾的重型鋼製旋轉轉盤，坐落於大直徑齒圈迴轉支承軸承上，由液壓行星齒輪迴轉馬達驅動實現 360° 連續旋轉對準。",
       "Meja putar baja di belakang truk yang berputar 360 derajat di atas bantalan cincin bergigi digerakkan motor putar hidrolik.",
       "車体後部に搭載された鋼製ターンテーブル。大径歯車付き旋回ベアリングと油圧旋回モーターで360度連続旋回します。",
       "Tourelle rotative arrière montée sur couronne dentée de grand diamètre entraînée par un moteur hydraulique sur 360 degrés."],
      [["A central hydraulic and water rotary swivel passes both pressurized oil and fire-pump water smoothly across the rotating 360° joint.", "轉盤中央內建多通道液壓與消防水旋轉接頭，讓高壓油路與消防水管在 360° 無限旋轉時絕不纏繞打結。", "Sambungan putar di pusat meja mengalirkan oli hidrolik dan air pemadam sekaligus tanpa selang melilit saat berputar penuh.", "中央のロータリージョイントにより、360度旋回中も作動油と高圧消火水がホースのねじれなく連続供給されます。", "Un joint tournant central transmet à la fois l'huile hydraulique et l'eau incendie sans torsion sur 360 degrés."]]),
    controlConsole: P("#0284c7",
      ["Turntable Operator Control Console", "轉盤主控操作台與座椅", "Konsol Kontrol Operator Meja Putar", "ターンテーブル操作盤・運転席", "Pupitre de commande de tourelle"],
      ["Ergonomic operator station rotating with the turntable, equipped with dual proportional joysticks, backlit load-envelope monitor, emergency stop, and folding seat.",
       "隨轉盤同步旋轉的人體工學主控操作台，配有雙比例搖桿、背光負載包絡線顯示幕、緊急停止鈕與折疊式操作員座椅。",
       "Stasiun operator yang ikut berputar bersama meja putar, dilengkapi tuas kendali ganda, layar batas beban, tombol darurat, dan kursi lipat.",
       "ターンテーブルと一緒に旋回する主操作席。比例ジョイスティック、作業範囲モニター、非常停止スイッチを備えます。",
       "Poste opérateur solidaire de la tourelle avec manipulateurs proportionnels, écran d'enveloppe de charge, arrêt d'urgence et siège."],
      [["Dual redundant controls—one at the turntable and one inside the rescue cage—let either operator guide the tip smoothly up to a window.", "轉盤主控台與頂端救生吊籃內各設一組雙重冗餘操縱桿，讓地面主操作員或高空消防員都能精準微調吊籃貼近窗台。", "Kendali ganda di meja putar dan di dalam keranjang memudahkan penempatan ujung tangga secara presisi ke jendela gedung.", "ターンテーブル側とバスケット側の二重操作盤により、高所窓面への微細な接近操作を安全に行えます。", "Les doubles commandes en tourelle et en nacelle permettent un positionnement précis au ras des fenêtres."]]),
    pedestalElev: P("#1e293b",
      ["Ladder Pedestal & Elevation Cylinders", "梯座框架與雙仰角舉升油壓缸", "Pedestal Tangga & Silinder Elevasi Ganda", "はしご基台・2連起伏シリンダー", "Berceau et vérins de dressage"],
      ["Welded steel A-frame elevation pedestal and twin heavy double-acting hydraulic elevation cylinders lifting the entire nested ladder assembly from 0° up to 75°.",
       "厚鋼板焊接 A 型梯座框架與兩支重型雙作用液壓仰角舉升缸，負責將整組四節雲梯從 0° 水平收納平順舉升至最高 75°。",
       "Rangka pedestal baja las dan dua silinder hidrolik elevasi kerja ganda yang mengangkat seluruh tangga dari 0 hingga 75 derajat.",
       "溶接鋼製Aフレーム基台と2本の大口径複動油圧起伏シリンダー。はしご全体を0度から最大75度まで起立させます。",
       "Berceau mécano-soudé et deux puissants vérins de dressage double effet élevant l'échelle de 0 à 75 degrés."],
      [["Load-holding counterbalance valves bolted directly onto each cylinder port lock the ladder safely in place even if a hydraulic hose ruptures.", "直接鎖固在兩支仰角缸油口上的防爆平衡保持閥，即使液壓軟管意外破裂也能瞬間鎖死油壓，防止雲梯下墜。", "Katup penahan beban di tiap silinder langsung mengunci posisi tangga dengan aman seandainya selang hidrolik pecah.", "各シリンダー直結のホールディングバルブにより、万一油圧ホースが破損してもはしごの落下を防ぎます。", "Des clapets parachutes montés sur chaque vérin bloquent instantanément l'échelle en cas de rupture de flexible."]]),
    baseLadder: P("#e2e8f0",
      ["Base Lattice Truss Ladder Section", "第一節主桁架母梯與樞軸座", "Seksi Dasar Tangga Rangka Baja", "第1段ベース・トラスはしご", "Plan de base en treillis d'acier"],
      ["Largest outer high-strength steel lattice truss section with upper handrails, diagonal webbing struts, and anti-slip rungs hinged directly to the rear pedestal.",
       "最外層的高強度鋼製三角形桁架母梯，兩側具連續扶手與斜向加強腹桿，中央排列防滑梯階並直接鉸接於車尾梯座。",
       "Seksi tangga terluar dari rangka baja berkekuatan tinggi dengan pegangan tangan, penguat diagonal, dan anak tangga antiselip.",
       "最高強度鋼の大型トラス外段はしご。手すり、斜材トラス、滑り止め横桟を備え基台ヒンジに支持されます。",
       "Plan inférieur en treillis d'acier haute résistance avec mains courantes, diagonales et échelons antidérapants articulé sur le berceau."],
      [["Open triangular truss geometry resists both vertical bending and sideways wind torsion far better than solid box beams of equal weight.", "開放式三角形網格桁架在同等重量下，抗垂直彎矩與高空側風扭轉的剛性遠優於實心箱型樑。", "Struktur rangka segitiga terbuka menahan tekukan dan puntiran angin kencang jauh lebih baik dibanding balok pejal seberat sama.", "開放型トラス構造は同重量の箱型桁より曲げ剛性と横風ねじれ剛性に優れ、高所でも揺れを抑えます。", "Le treillis triangulaire ouvert résiste bien mieux à la flexion et au vent latéral qu'une poutre pleine de même masse."]]),
    teleSections: P("#94a3b8",
      ["3 Nested Telescoping Lattice Sections", "三節內嵌伸縮桁架子梯", "3 Seksi Tangga Teleskopik Bersarang", "3段入れ子式伸縮トラスはしご", "3 plans télescopiques en treillis"],
      ["Three progressively narrower steel lattice ladder sections riding on low-friction wear pads inside the base truss, telescoping smoothly to reach upper floors.",
       "三節寬度逐層縮小的內嵌式鋼製桁架子梯，沿低摩擦耐磨導塊於母梯軌道內滑行，依序同步伸出以抵達高樓層救援點。",
       "Tiga seksi tangga rangka baja yang semakin ramping meluncur di atas bantalan gesek rendah untuk menjangkau lantai gedung tinggi.",
       "低摩擦ガイドパッド上を滑動する3段の入れ子式鋼製トラス子梯子。連動伸長して高層階へ到達します。",
       "Trois plans métalliques de largeur décroissante coulissant sur patins basse friction pour atteindre les étages supérieurs."],
      [["Automatic rung-alignment stops ensure that when climbing, overlapping ladder rungs line up evenly so firefighters never misstep.", "自動梯階對齊定位機構能確保梯節伸縮停止時，重疊處的梯階等距對齊，讓消防員上下攀爬絕不踩空。", "Penghenti penyelarasan memastikan anak tangga di bagian tumpang tindih sejajar rapi agar petugas tidak salah pijak.", "自動横桟整合機能により、伸縮停止時に各段のステップ間隔が揃い、隊員が安全に昇降できます。", "L'indexation automatique aligne les échelons entre plans pour une montée sûre sans faux pas."]]),
    extWinch: P("#0ea5e9",
      ["Hydraulic Extension Winch & Pulleys", "液壓伸縮捲揚機與鋼索滑輪組", "Derek Pemanjang Hidrolik & Katrol Kabel", "油圧伸縮ウインチ・ワイヤー滑車", "Treuil d'extension hydraulique et poulies"],
      ["Base-mounted hydraulic drum winch with twin steel wire-rope cables routed over crown and heel sheaves to extend and retract all nested ladder sections in sync.",
       "裝設於母梯底部的液壓鋼索捲揚機，透過雙組高強度鋼索繞過頂端與尾端滑輪組，同步拉出或收回全部伸縮子梯。",
       "Derek drum hidrolik di pangkal tangga dengan kabel baja ganda melewati katrol untuk memanjangkan dan menarik seluruh seksi secara serempak.",
       "基部の油圧ドラムウインチと2系統ワイヤーロープ滑車。全伸縮段を同期して滑らかに伸長・格納します。",
       "Treuil hydraulique en pied d'échelle entraînant des câbles d'acier sur poulies pour déployer et rétracter les plans en synchronisation."],
      [["Dual redundant wire ropes with spring-applied fail-safe brakes arrest ladder retraction instantly if cable tension ever slackens.", "雙迴路冗餘鋼索搭配彈簧常閉失效安全煞車，一旦偵測鋼索鬆弛即瞬間鎖死梯節，防止高空滑落。", "Kabel baja ganda berpengaman rem pegas langsung mengunci tangga seketika bila tegangan kabel mendadak kendur.", "二重ワイヤーとスプリング式フェイルセーフブレーキにより、万一の張力低下時も瞬時に各段を保持します。", "Des câbles doublés avec freins à manque de pression immobilisent immédiatement l'échelle en cas de mou."]]),
    rescueCage: P("#ea580c",
      ["Auto-Leveling Rescue Cage / Basket", "自動水平救生吊籃", "Keranjang Penyelamat Rata Otomatis", "自動水平救出バスケット", "Nacelle de sauvetage auto-nivelante"],
      ["High-capacity aluminum rescue basket hinged at the ladder tip with safety guardrails, front entry gate, and automatic hydraulic leveling keeping the floor flat.",
       "鉸接於雲梯最頂端的高載重鋁合金救生吊籃，具四周防墜護欄、前開式救援門與自動液壓水平機構，於任何仰角皆保持平穩。",
       "Keranjang penyelamat aluminium berkapasitas besar di ujung tangga dengan pagar pengaman, pintu depan, dan perata hidrolik otomatis.",
       "はしご先端に装着された大容量アルミ製救出バスケット。安全柵、前面ゲート、自動油圧水平装置を備えます。",
       "Nacelle aluminium grande capacité en sommet d'échelle avec garde-corps, portillon frontal et nivellement hydraulique automatique."],
      [["Modern 500 kg rescue cages comfortably carry four firefighters or two rescuers plus a stretcher directly from a smoke-filled balcony.", "現代 500 公斤級高載重救生吊籃可一次乘載四名消防員，或兩名隊員加一具傷患擔架自濃煙陽台撤離。", "Keranjang modern berkapasitas 500 kg mampu membawa empat petugas atau tim medis bersama tandu dari balkon gedung.", "最新の500 kg級バスケットは隊員4名、または隊員2名と担架を同時に乗せて高層バルコニーから救出できます。", "Les nacelles modernes de 500 kg accueillent quatre pompiers ou une équipe médicale avec brancard."]]),
    firePump: P("#1d4ed8",
      ["Mid-Body PTO Centrifugal Fire Pump", "車腹 PTO 驅動離心消防泵", "Pompa Air Pemadam Kebakaran Sentrifugal", "車体中央PTO駆動離心消防ポンプ", "Pompe incendie centrifuge PTO"],
      ["High-output mid-ship centrifugal fire pump driven by the chassis gearbox PTO, with suction inlets, discharge manifold, pressure gauges, and riser pipe to the turntable.",
       "由底盤變速箱動力分導器（PTO）驅動的高流量車腹離心消防泵，配進水吸口、出水匯流排、壓力錶組與通往轉盤的供水立管。",
       "Pompa sentrifugal berkapasitas tinggi di tengah sasis yang digerakkan PTO transmisi lengkap dengan katup hisap, pengukur tekanan, dan pipa naik.",
       "ミッションPTO駆動の大容量車載離心消防ポンプ。吸水口、放水マニホールド、圧力計、ターンテーブル昇圧管を備えます。",
       "Pompe centrifuge haute capacité entraînée par la PTO avec orifices d'aspiration, collecteur de refoulement et colonne montante."],
      [["A single mid-ship fire pump delivers 3,000–4,000 liters per minute at 10 bar—enough to push a solid stream 30+ meters straight up the ladder.", "車腹離心消防泵在 10 bar 壓力下每分鐘可輸出 3,000 至 4,000 公升消防水，足以克服 30 公尺以上高樓揚程。", "Pompa pemadam tunggal mampu mengalirkan 3.000 hingga 4.000 liter per menit pada 10 bar hingga ketinggian di atas 30 meter.", "10 barで毎分3,000〜4,000リットルを送水し、30 m超の高層先端まで十分な放水圧を維持します。", "La pompe débite 3 000 à 4 000 litres par minute à 10 bar pour alimenter la lance à plus de 30 mètres de haut."]]),
    waterway: P("#06b6d4",
      ["Telescoping Waterway & Monitor Nozzle", "伸縮輸水幹管與遙控消防水砲", "Pipa Air Teleskopik & Nosel Meriam", "伸縮放水管・リモートモニターノズル", "Colonne d'eau télescopique et lance monitor"],
      ["Telescoping metallic water pipe running along the ladder underside from the turntable swivel to a remote-controlled high-flow monitor nozzle on the rescue cage.",
       "沿雲梯底側隨梯節同步伸縮的鋁合金輸水幹管，自轉盤旋轉接頭直通救生吊籃前端的遙控高壓消防水砲，可遠端調整射水方向。",
       "Pipa air logam teleskopik di bawah tangga yang mengalirkan air dari meja putar menuju nosel meriam kendali jarak jauh di keranjang.",
       "はしご下面に沿って伸縮するアルミ放水管とバスケット先端の遠隔操作モニターノズル。高所火災へ直上から放水します。",
       "Conduite d'eau métallique télescopique longeant l'échelle jusqu'à la lance monitor télécommandée de la nacelle."],
      [["Remote joystick aiming lets crews attack raging upper-story fires from a safe distance without putting a firefighter right over the flames.", "遠端搖桿瞄準功能讓消防隊員無需站在烈焰正上方，即可從安全距離精準操控高空水砲壓制猛烈火勢。", "Kendali nosel jarak jauh memungkinkan petugas menyemprot titik api ganas lantai atas dari posisi yang jauh lebih aman.", "遠隔操作モニターノズルにより、隊員を火炎直上へ危険に晒さず安全な位置から高所消火を行えます。", "La télécommande de la lance monitor permet d'attaquer un feu violent en hauteur sans exposer d'équipier en nacelle."]]),
  },
};

// ── v91: Truck-Mounted Concrete Boom Pump (混凝土泵浦車 / 泵送車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("boomPump")) cat.mechanisms.push("boomPump");
}
MECHS.boomPump = {
  icon: "🏗️", color: "#f97316",
  name: L("Concrete Boom Pump Truck", "混凝土泵浦車（泵送車）", "Truk Pompa Beton Boom", "コンクリートポンプ車（ブーム式）", "Camion-Pompe à Béton à Flèche"),
  summary: L(
    "A truck-mounted concrete boom pump combines a heavy four-axle chassis, deployable outriggers, a twin-cylinder S-tube piston pump, and a four-section articulated Z-fold placing boom to deliver wet concrete slurry directly to high-rise slabs and distant pours. Once X-style front and swing-out rear outriggers level the truck, hydraulic knuckle cylinders unfold the Z-fold boom and a 360-degree slewing turret positions the flexible end hose above the formwork. At the rear receiving hopper, rotating agitator paddles prevent aggregate segregation while alternating hydraulic pistons draw concrete from the hopper and force it through a swinging S-tube valve, up the clamped steel conduit pipeline and swivel elbows, and out the end hose at steady pressure.",
    "混凝土泵浦車（又稱壓送車／泵送車）結合四軸重型卡車底盤、外伸液壓支腿、雙缸 S 閥往復活塞泵與四節 Z 型折疊布料臂，能將新鮮預拌混凝土漿液直接高壓輸送至高樓樓板或遠距工區。作業前由前 X 型與後擺出支腿撐起調平車身，再以各關節液壓缸與四連桿依序展開 Z 型折臂，由 360 度迴轉轉台將末端軟管定位於澆置點上方。車尾料斗內攪拌葉片持續翻攪防止骨材離析，雙支往復混凝土活塞一吸一壓交替動作，配合高速切換的 S 型擺動閥管，將高黏度混凝土沿折臂鋼管導管與旋轉彎頭平順壓送至末端軟管連續澆置。",
    "Truk pompa beton boom menggabungkan sasis empat poros, kaki penstabil hidrolik, pompa piston silinder ganda berkatup tabung ayun, serta lengan penuang empat ruas lipat Z untuk menyalurkan adukan beton basah langsung ke lantai tinggi atau area pengecoran jauh. Setelah kaki penstabil depan tipe silang dan belakang ayun meratakan truk, silinder engsel membuka lengan lipat Z dan menara putar mengarahkan selang ujung ke atas cetakan. Di corong belakang, bilah pengaduk mencegah pemisahan kerikil sementara kedua piston bergantian menyedot dan mendorong beton melewati katup ayun naik sepanjang pipa baja menuju selang ujung.",
    "ブーム式コンクリートポンプ車は、4軸大型トラックシャシ、張出し式アウトリガー、Sチューブ揺動弁付き2連ピストンポンプ、4段Z型屈折ブームを一体化し、生コンクリートのスラリーを高層階や遠方打設箇所へ直接圧送する作業車です。前部X型と後部スイング式アウトリガーで車体を水平支持した後、各関節の油圧シリンダーとリンク機構がZ型ブームを順次展開し、360度旋回ターレットが先端ホースを型枠上へ位置決めします。後部ホッパーでは撹拌羽根が骨材分離を防ぎ、2本のピストンが交互に吸入と圧送を切り替え、Sチューブ弁を経てブーム沿いの圧送鋼管とスイベルエルボから連続吐出します。",
    "Le camion-pompe à béton à flèche réunit un châssis lourd à quatre essieux, des stabilisateurs déployables, une pompe à deux pistons avec tube en S oscillant et une flèche articulée en Z à quatre sections pour acheminer le béton frais directement vers les dalles en hauteur ou les coulages éloignés. Une fois les stabilisateurs avant en X et arrière pivotants mis à niveau, les vérins d'articulation déplient la flèche en Z et la tourelle rotative positionne le tuyau souple terminal au-dessus du coffrage. Dans la trémie arrière, l'agitateur évite la ségrégation des granulats tandis que les deux pistons alternent aspiration et refoulement à travers le tube en S jusque dans la conduite en acier et ses coudes pivotants."
  ),
  facts: [
    L(
      "Alternating twin pistons and a swinging S-tube valve deliver up to 160 m³/h of high-viscosity concrete slurry at 70–85 bar.",
      "雙缸交替活塞搭配 S 型擺動閥，每小時可輸送高達 160 立方公尺、壓力達 70–85 bar 的高黏度混凝土漿液。",
      "Dua piston bergantian dan katup tabung ayun menyalurkan hingga 160 meter kubik beton kental per jam pada tekanan 70 hingga 85 bar.",
      "2連交互ピストンとSチューブ揺動弁により、高粘度コンクリートを70〜85 barで毎時最大160立方メートル圧送できます。",
      "Les deux pistons alternés et le tube en S débitent jusqu'à 160 m³/h de béton très visqueux entre 70 et 85 bar."
    ),
    L(
      "Z-fold boom knuckles use four-bar linkages to fold four steel sections tightly over the cab and unfold smoothly under low roofs.",
      "Z 型折臂關節採用四連桿放大轉角，可將四節鋼臂緊湊折疊於車頂，並在低淨空室內平滑展開。",
      "Engsel lengan lipat Z memakai rangkaian batang empat tuas agar keempat ruas melipat ringkas dan mudah dibuka di ruang berplafon rendah.",
      "Z型ブーム関節は4節リンク機構により4段の鋼製ブームを車体上へコンパクトに収納し、低天井下でも展開できます。",
      "Les articulations en Z utilisent des biellettes à quatre barres pour replier quatre sections compactement et les déplier sous faible hauteur."
    ),
    L(
      "Between the hydraulic drive cylinders and concrete cylinders sits a flushing water box that cools rods and washes away cement paste.",
      "液壓主油缸與混凝土輸送缸之間設有沖洗水箱，可持續冷卻活塞桿並沖洗沾附的水泥漿，保護密封圈。",
      "Di antara silinder hidrolik dan silinder beton terdapat kotak air pembilas yang mendinginkan batang piston dan membersihkan sisa semen.",
      "油圧主シリンダーとコンクリートシリンダーの間の水箱がピストンロッドを冷却し、付着したセメント分を常時洗浄します。",
      "Entre les vérins hydrauliques et les cylindres à béton, la boîte à eau refroidit les tiges et rince les résidus de laitance."
    ),
  ],
  steps: [
    S(
      ["Outriggers Deploy & Level Chassis", "前 X 型與後擺出支腿展開調平", "Kaki Penstabil Mengembang dan Meratakan Truk", "アウトリガー張出しと車体水平支持", "Déploiement et nivellement des stabilisateurs"],
      ["Front X-style telescopic outriggers and rear swing-out legs extend outward, then vertical hydraulic jacks lift and level the four-axle chassis.",
       "前部 X 型伸縮支腿與後部擺出支腿向外全展開，垂直液壓千斤頂隨即下壓撐起並調平四軸車身，解除布料臂安全互鎖。",
       "Kaki penstabil depan tipe silang dan kaki belakang ayun memanjang keluar, lalu dongkrak hidrolik vertikal mengangkat dan meratakan sasis empat poros.",
       "前部X型伸縮アウトリガーと後部スイング脚が張り出し、垂直油圧ジャッキが4軸車体を水平に支持して安全インターロックを解除します。",
       "Les stabilisateurs avant en X et arrière pivotants s'étendent, puis les vérins verticaux soulèvent et nivellent le châssis à quatre essieux."]
    ),
    S(
      ["Z-Fold Boom Unfolds Section by Section", "四節 Z 型折疊布料臂依序展開", "Lengan Lipat Z Terbuka Ruas demi Ruas", "Z型4段ブームの順次展開", "Dépliage séquentiel de la flèche en Z"],
      ["Hydraulic cylinders and knuckle linkages unfold the four-section Z-fold steel placing boom smoothly upward and outward over the site.",
       "各關節液壓缸驅動四連桿機構，將四節 Z 型折疊鋼製布料臂依序向上向外展開至作業高度與跨距。",
       "Silinder hidrolik dan tautan engsel membuka keempat ruas lengan baja lipat Z secara berurutan ke atas dan ke depan area pengecoran.",
       "各関節の油圧シリンダーとリンク機構が、Z型4段鋼製ブームを打設現場の上空へ順次滑らかに展開します。",
       "Les vérins hydrauliques et biellettes d'articulation déplient successivement les quatre sections de la flèche en Z au-dessus du chantier."]
    ),
    S(
      ["Turret Slews Toward the Pour Zone", "360° 轉台迴轉對準澆置區域", "Menara Putar Berotasi Menuju Area Pengecoran", "旋回ターレットの打設位置合わせ", "Orientation de la tourelle vers le coulage"],
      ["The hydraulic slew motor rotates the 360-degree slewing ring and turret, aiming the unfolded boom and flexible end hose right over the formwork.",
       "液壓迴轉馬達驅動 360 度齒圈與轉台旋轉，將展開的布料臂與末端橡膠軟管精準定位於目標模板正上方。",
       "Motor putar hidrolik menggerakkan cincin roda gigi 360 derajat agar lengan terbuka dan selang ujung tepat berada di atas bekisting.",
       "油圧旋回モーターが360度旋回輪とターレットを回転させ、展開済みブームと先端ホースを型枠の真上へ合わせます。",
       "Le moteur d'orientation entraîne la couronne à 360 degrés pour placer la flèche dépliée et le tuyau terminal juste au-dessus du coffrage."]
    ),
    S(
      ["Mixer Discharges Into Hopper & Agitator Stirs", "預拌車卸料入斗與攪拌葉片翻攪", "Beton Masuk ke Corong dan Diaduk Merata", "ホッパー投入とアジテーター撹拌", "Alimentation de la trémie et brassage"],
      ["Fresh concrete slurry pours into the rear receiving hopper while the hydraulic agitator shaft spins paddles continuously to prevent segregation.",
       "新鮮混凝土漿液倒入車尾受料斗，液壓攪拌軸帶動葉片持續旋轉翻攪，防止粗骨材離析並將漿液推向吸料口。",
       "Adukan beton segar dituangkan ke corong belakang sementara poros pengaduk hidrolik memutar bilah terus-menerus agar kerikil tidak terpisah.",
       "生コンクリートのスラリーが後部ホッパーへ投入され、油圧アジテーター羽根が常時撹拌して骨材分離を防ぎます。",
       "Le béton frais se déverse dans la trémie arrière tandis que l'arbre agitateur brasse continuellement le mélange pour éviter toute ségrégation."]
    ),
    S(
      ["Twin Pistons Alternate & S-Tube Swings", "雙缸活塞交替吸壓與 S 閥高速切換", "Dua Piston Bergantian dan Katup Tabung Mengayun", "2連ピストン交互作動とSチューブ切替え", "Alternance des deux pistons et bascule du tube en S"],
      ["One delivery piston retracts to suck concrete from the hopper while the opposite piston pushes through the swinging S-tube valve, reversing each stroke.",
       "一支混凝土活塞後縮從料斗吸入漿液，另一支同時前推經由 S 型擺動閥壓入出口；行程結束瞬間 S 閥迅速切換對接另一缸。",
       "Satu piston mundur menyedot beton dari corong saat piston lain mendorong beton melewati katup tabung ayun, lalu keduanya bertukar peran tiap langkah.",
       "片側のピストンが後退してホッパーから吸入する間、反対側がSチューブ弁へ圧送し、行程ごとにSチューブが瞬時に切り替わります。",
       "Un piston recule pour aspirer le béton de la trémie pendant que l'autre pousse à travers le tube en S, qui bascule à chaque fin de course."]
    ),
    S(
      ["Concrete Flows Up Pipeline & Out End Hose", "混凝土沿臂架鋼管導管壓送至末端軟管", "Beton Mengalir Naik di Pipa dan Keluar dari Selang", "圧送鋼管から先端ホースへの連続打設", "Refoulement dans la conduite jusqu'au tuyau terminal"],
      ["Pressurized concrete travels up the clamped steel conduit pipeline and swivel elbows along every boom section, pouring out the flexible end hose.",
       "高壓混凝土沿四節折臂上的高壓鋼管導管與關節旋轉彎頭一路向上推進，由末端橡膠軟管穩定澆置入模。",
       "Beton bertekanan melaju naik melalui pipa baja berpenjepit dan siku putar di sepanjang lengan, lalu mengalir keluar dari selang karet ujung.",
       "加圧されたコンクリートがブーム沿いの鋼製圧送管とスイベルエルボを通って先端まで昇り、可撓ホースから型枠へ打設されます。",
       "Le béton sous pression remonte toute la conduite en acier bridée et ses coudes pivotants avant de se déverser par le tuyau souple terminal."]
    ),
  ],
  bi: {
    analogy: [
      "把混凝土泵浦車想像成「會展開的長臂大針筒」：四支支腿先像蜘蛛腳站穩，Z 型折臂伸過障礙物，車尾兩支大針筒輪流抽料與推料，S 型鐵管像鐵路道岔般左右切換，讓高黏度混凝土沿著鋼管一路送上高樓。",
      "Think of a concrete boom pump as a giant unfolded syringe on stilts: four outriggers plant firmly, the Z-fold boom reaches over obstacles, two rear pistons alternate sucking and pushing while the S-tube valve switches like a railway turnout, driving thick slurry up the steel conduit to the end hose.",
    ],
    glossary: [
      ["Z 型折疊布料臂", "Z-fold placing boom", "四節以相反方向折疊、透過四連桿液壓關節展開的鋼製臂架", "four-section steel boom folded in a Z pattern and unfolded by hydraulic knuckle linkages"],
      ["S 型擺動閥管", "S-tube swing valve", "位於料斗內呈 S 形的耐磨鋼管，在兩支輸送缸之間高速切換連通出口", "S-shaped cast steel pipe inside the hopper that swings between twin cylinders to connect the delivery stroke"],
      ["雙缸往復活塞泵", "twin-cylinder piston pump", "兩支並排交替吸料與壓送的液壓混凝土輸送缸", "two side-by-side delivery cylinders alternating suction and pressure strokes"],
      ["受料斗與攪拌器", "receiving hopper & agitator", "承接預拌車混凝土並以旋轉葉片防止骨材離析的尾端料槽", "rear trough receiving mixer discharge with rotating paddles that prevent aggregate segregation"],
      ["混凝土漿液", "concrete slurry", "由水泥、水、砂與粗骨材混合而成的可泵送半流體", "pumpable semi-liquid mixture of cement paste, water, sand, and stone aggregates"],
      ["骨材離析", "aggregate segregation", "粗石子與水泥漿分離而導致堵管的現象", "separation of coarse stone from cement paste that causes pipeline blockages"],
      ["高壓輸送導管", "delivery conduit pipeline", "以管夾固定於折臂側邊並以旋轉彎頭跨越關節的耐磨鋼管", "clamped wear-resistant steel pipe with swivel elbows running along the placing boom"],
      ["沖洗水箱", "flushing water box", "位於液壓主缸與混凝土缸之間、冷卻活塞桿並沖洗殘漿的水槽", "water-filled chamber between hydraulic and concrete cylinders that cools rods and flushes cement residue"],
      ["黏度", "viscosity", "混凝土漿液抵抗高壓流動的內部阻力", "internal flow resistance of fresh concrete slurry under pumping pressure"],
      ["無線比例遙控盒", "wireless proportional remote", "操作員背掛於胸前、同時精細控制折臂關節與泵送速度的遙控器", "chest-mounted radio transmitter giving the operator smooth proportional control of boom joints and pump rate"],
    ],
  },
  parts: {
    chassisCab: P("#f59e0b",
      ["4-Axle Heavy Chassis & Cab", "四軸重型底盤與駕駛室", "Sasis Empat Poros dan Kabin", "4軸大型シャシとキャブ", "Châssis lourd 4 essieux et cabine"],
      ["Reinforced four-axle truck frame supporting the heavy boom turret, hydraulic power pack, and rear pumping unit on public roads.",
       "高強度四軸重型卡車車架與駕駛室，承載沉重的轉台折臂、液壓動力站與車尾泵送主機於道路行駛。",
       "Rangka truk empat poros berkekuatan tinggi yang menopang menara lengan, sistem hidrolik, serta unit pompa di bagian belakang.",
       "重量級の旋回ブーム、油圧パワーパック、後部ポンプユニットを公道走行時に支える4軸高剛性トラックフレームです。",
       "Châssis renforcé à quatre essieux supportant la tourelle de flèche, la centrale hydraulique et le groupe de pompage arrière."],
      [["Two steerable front axles and tandem rear drive axles distribute the 32-tonne boom pump load legally across bridges and site roads.",
        "前雙轉向軸與後雙驅動軸將 32 噸重的泵浦車載重均勻分散，合法通行橋梁與工地道路。",
        "Dua poros kemudi depan dan dua poros penggerak belakang membagi beban truk pompa 32 ton secara merata di jalan raya.",
        "前2軸操舵と後2軸駆動により32トン級の重量を均等分散し、橋梁や現場道路を安全に走行します。",
        "Deux essieux avant directeurs et un tandem arrière moteur répartissent les 32 tonnes du camion sur routes et ponts."]]
    ),
    outriggers: P("#eab308",
      ["Front X-Style & Rear Swing-Out Outriggers", "前 X 型與後擺出液壓支腿", "Kaki Penstabil Depan Silang dan Belakang Ayun", "前部X型・後部スイング式アウトリガー", "Stabilisateurs avant en X et arrière pivotants"],
      ["Four hydraulic stabilizer legs—telescoping X-beams in front and swing-out beams in back—with vertical jacks that level the truck and resist boom tipping moments.",
       "四支液壓支腿（前側 X 型伸縮樑與後側擺出樑）搭配垂直千斤頂，在展開布料臂前撐起並調平車身以抵抗傾覆力矩。",
       "Empat kaki penstabil hidrolik berbentuk silang di depan dan ayun di belakang dengan dongkrak vertikal untuk menahan momen guling lengan.",
       "前部X型伸縮脚と後部スイング脚の4本のアウトリガーと垂直ジャッキが車体を水平支持し、ブームの転倒モーメントを支えます。",
       "Quatre stabilisateurs hydrauliques—poutres en X télescopiques à l'avant et bras pivotants à l'arrière—à vérins verticaux équilibrant le camion."],
      [["Diagonal X-outriggers maximize front span in narrow urban sites while transferring full boom overturning loads into ground mats.",
        "斜向 X 型前支腿在狹窄市區工地仍能撐出最大跨距，並將布料臂傾覆力矩穩固傳遞至墊板地面。",
        "Kaki silang depan memaksimalkan bentang tumpuan di lokasi sempit sambil menyalurkan beban lengan ke bantalan tanah.",
        "斜めX型前脚は狭小都市現場でも広い支持スパンを確保し、ブームの転倒荷重を敷板へ確実に逃がします。",
        "Les stabilisateurs avant en X maximisent l'empattement en site étroit tout en reportant les efforts de basculement au sol."]]
    ),
    turret: P("#475569",
      ["Slewing Turret Pedestal & Ring Gear", "迴轉支承轉台與齒圈", "Menara Putar dan Cincin Roda Gigi", "旋回ターレット台座と旋回歯車", "Tourelle rotative et couronne d'orientation"],
      ["Heavy box-section pedestal mounted on a 360-degree slewing ring gear, driven by a planetary hydraulic slew motor to aim the boom over the pour.",
       "安裝於 360 度迴轉支承齒圈上的箱形鋼結構轉台，由行星液壓迴轉馬達驅動，帶動整組布料臂精準對準澆置區。",
       "Dudukan menara baja di atas cincin bantalan 360 derajat yang digerakkan motor hidrolik untuk mengarahkan lengan ke titik pengecoran.",
       "360度旋回輪と歯車の上に載る箱型鋼製ターレットで、遊星油圧モーターがブーム全体を打設位置へ旋回させます。",
       "Fût mécano-soudé monté sur couronne d'orientation à 360 degrés, entraîné par un moteur hydraulique planétaire."],
      [["A vertical swivel pipe passes right up the center of the slewing ring so concrete flows continuously while the turret rotates 360 degrees.",
        "垂直旋轉中心管貫穿轉台迴轉中心，讓轉台在 360 度旋轉同時仍能持續輸送高壓混凝土。",
        "Pipa putar vertikal melewati tepat di tengah cincin bantalan agar beton terus mengalir saat menara berputar penuh.",
        "旋回中心を貫く垂直スイベル管により、ターレットが360度旋回してもコンクリート圧送が途切れません。",
        "Un tuyau pivotant vertical traverse le centre de la couronne pour maintenir le flux de béton durant la rotation."]]
    ),
    boomSec12: P("#f97316",
      ["Boom Sections 1–2 & Lift Cylinders", "折臂第 1–2 節與主舉升油壓缸", "Lengan Ruas Satu Dua dan Silinder Angkat", "第1・第2ブームと起伏油圧シリンダー", "Sections de flèche 1–2 et vérins de relevage"],
      ["Primary lower steel box-boom sections pivoted on the turret, raised and unfolded by high-force hydraulic cylinders and knuckle linkages.",
       "樞接於轉台上的第 1 與第 2 節箱型高強度鋼臂，由大推力主舉升油壓缸與關節連桿舉升展開。",
       "Dua ruas utama lengan baja kotak yang berporos di menara putar, diangkat dan dibuka oleh silinder hidrolik bertenaga besar.",
       "ターレットに枢支された高張力鋼製ボックス断面の第1・第2ブームで、大推力油圧シリンダーとリンクで起伏展開します。",
       "Deux premières sections en caisson d'acier articulées sur la tourelle, relevées et dépliées par de puissants vérins hydrauliques."],
      [["Holding valves bolted directly to each boom cylinder lock the arm immediately if a hydraulic hose ever loses pressure.",
        "直接鎖固於每支臂架油壓缸上的平衡保持閥，在油管失壓瞬間會立即鎖死油路防止臂架下墜。",
        "Katup penahan yang terpasang langsung di setiap silinder segera mengunci lengan bila selang hidrolik kehilangan tekanan.",
        "各ブームシリンダー直付けのホールディングバルブが、油圧低下時にブームの落下を即座に防止します。",
        "Des clapets pilotés montés directement sur chaque vérin verrouillent instantanément la flèche en cas de rupture de flexible."]]
    ),
    boomSec34: P("#fb923c",
      ["Z-Fold Boom Sections 3–4 & Linkages", "Z 型折臂第 3–4 節與關節四連桿", "Lengan Lipat Z Ruas Tiga Empat dan Tautan", "Z型第3・第4ブームと4節リンク関節", "Sections en Z 3–4 et biellettes d'articulation"],
      ["Outer two articulated boom sections with four-bar knuckle linkages that unfold cleanly from the compact Z-fold stack to extend reach.",
       "外側第 3 與第 4 節折疊鋼臂，透過四連桿關節從緊湊的 Z 型收合狀態平滑展開，大幅延伸水平與高空布料半徑。",
       "Dua ruas terluar dengan tautan engsel empat batang yang membuka mulus dari lipatan Z ringkas untuk menjangkau titik pengecoran jauh.",
       "4節リンク機構を備えた外側の第3・第4ブームで、コンパクトなZ型収納状態から滑らかに展開して到達距離を伸ばします。",
       "Deux sections extérieures à biellettes quatre barres qui se déplient en douceur depuis l'empilement en Z pour allonger la portée."],
      [["Z-fold kinematics let the outer sections unfold with minimal vertical clearance, ideal for pouring inside parking structures and tunnels.",
        "Z 型折疊幾何能在極低淨空下平滑展開外節臂架，特別適合地下室、停車場與隧道內部澆置。",
        "Kinematika lipat Z memungkinkan ruas luar dibuka dengan ruang vertikal rendah, cocok untuk gedung parkir dan terowongan.",
        "Z型屈折機構は低い展開高さで外段ブームを開けるため、屋内駐車場やトンネル内打設に最適です。",
        "La cinématique en Z déploie les sections extérieures sous très faible hauteur libre, idéale en parking ou tunnel."]]
    ),
    pipeline: P("#0ea5e9",
      ["Delivery Pipeline, Clamps & Swivel Elbows", "混凝土輸送鋼管、管夾與旋轉彎頭", "Pipa Penyalur Baja, Penjepit, dan Siku Putar", "圧送鋼管・クランプ・スイベルエルボ", "Conduite de refoulement, colliers et coudes pivotants"],
      ["High-pressure abrasion-resistant steel conduit clamped along every boom section, linked across knuckles by hardened swivel elbows.",
       "以高壓管夾固定於每節折臂側邊的耐磨鋼製輸送導管，在每個關節處透過硬化旋轉彎頭連接，隨臂架彎折不斷流。",
       "Pipa baja tahan aus bertekanan tinggi yang dijepit di sepanjang lengan dan disambung siku putar di setiap engsel agar beton tetap mengalir.",
       "各ブームに沿ってクランプ固定された耐摩耗高圧鋼管で、各関節を硬化スイベルエルボで結び屈折時も圧送を維持します。",
       "Conduite en acier anti-abrasion haute pression bridée le long de chaque section et reliée aux articulations par des coudes pivotants."],
      [["Twin-wall hardened steel pipes resist abrasive gravel scouring over tens of thousands of cubic meters of concrete pumping.",
        "雙層硬化耐磨鋼管可抵禦粗骨材長期高速沖刷，壽命可達數萬立方公尺以上混凝土壓送量。",
        "Pipa baja berdinding ganda tahan terhadap gesekan kerikil tajam selama puluhan ribu meter kubik pengecoran.",
        "二重硬化耐摩耗鋼管が粗骨材の激しい摩耗に耐え、数万立方メートルの圧送寿命を実現します。",
        "Les tuyaux double paroi trempés résistent à l'abrasion des graviers sur des dizaines de milliers de mètres cubes."]]
    ),
    endHose: P("#334155",
      ["Flexible Rubber End Hose", "末端橡膠布料軟管", "Selang Ujung Karet Fleksibel", "先端フレキシブルゴムホース", "Tuyau souple terminal en caoutchouc"],
      ["Steel-braided flexible rubber discharge hose hanging from the boom tip, allowing the hoseman to guide concrete accurately into formwork.",
       "懸掛於折臂末端的鋼絲編織耐磨橡膠軟管，讓現場人員能輕鬆引導混凝土精準澆置入柱牆與樓板模板。",
       "Selang karet fleksibel berpenguat kawat baja di ujung lengan agar pekerja dapat mengarahkan aliran beton tepat ke dalam cetakan.",
       "ブーム先端から吊り下がるワイヤー補強ゴムホースで、作業員が型枠内へ生コンクリートを正確に流し込めます。",
       "Tuyau flexible en caoutchouc armé suspendu au bout de la flèche, permettant au porte-lance de guider le béton dans le coffrage."],
      [["A safety sling anchors the rubber end hose to the boom tip, and crews keep the hose length under four meters to prevent whipping.",
        "安全防墜吊索將軟管固定於臂尖，並依規範限制軟管長度以避免泵送脈動造成甩動危險。",
        "Tali pengaman menambatkan selang ke ujung lengan, sementara panjangnya dibatasi agar tidak mengayun berbahaya saat dipompa.",
        "落下防止スリングで先端へ固定し、脈動による危険な振り回しを防ぐため規定長さに制限して使用します。",
        "Une élingue de sécurité retient le tuyau en tête de flèche, dont la longueur reste limitée contre tout coup de fouet."]]
    ),
    hopper: P("#64748b",
      ["Rear Receiving Hopper & Agitator", "車尾受料斗與液壓攪拌器", "Corong Penerima Belakang dan Pengaduk", "後部ホッパーと油圧アジテーター", "Trémie arrière et agitateur hydraulique"],
      ["Wide rear concrete hopper topped with a safety grate and fitted with a rotating hydraulic agitator shaft that keeps slurry homogeneous.",
       "車尾大型受料斗上方設有防護格柵，內部裝設液壓驅動旋轉攪拌軸與葉片，持續翻攪混凝土漿液防止骨材離析。",
       "Corong belakang berkapasitas besar dengan kisi pengaman dan poros pengaduk hidrolik yang menjaga adukan beton tetap homogen.",
       "安全グリッドを備えた後部の大型ホッパーで、内部の油圧撹拌軸がスラリーを常に均一に保ち骨材分離を防ぎます。",
       "Large trémie arrière équipée d'une grille de sécurité et d'un arbre agitateur hydraulique maintenant l'homogénéité du béton."],
      [["Lifting the hopper safety grate automatically stops the agitator and S-tube via a magnetic interlock switch to protect operators.",
        "掀開料斗防護格柵時，磁簧安全開關會立即停止攪拌軸與 S 閥動作以確保人員安全。",
        "Membuka kisi pengaman corong otomatis menghentikan pengaduk dan katup ayun melalui sakelar pengaman magnetik.",
        "ホッパー安全グリッドを開くと磁気インターロックがアジテーターとSチューブを即停止させ作業員を守ります。",
        "L'ouverture de la grille de sécurité coupe aussitôt l'agitateur et le tube en S par interrupteur magnétique."]]
    ),
    pistonPump: P("#2563eb",
      ["Twin-Cylinder Concrete Piston Pump", "雙缸往復混凝土活塞泵", "Pompa Piston Beton Silinder Ganda", "2連シリンダー往復ピストンポンプ", "Pompe à béton à deux pistons alternés"],
      ["Two parallel chrome-lined concrete delivery cylinders driven by main hydraulic cylinders in opposite phase for continuous alternating suction and pumping.",
       "兩支並排的鍍鉻耐磨混凝土輸送缸，由液壓主缸反向聯動驅動，實現一缸吸料、另一缸高壓泵送的連續往復循環。",
       "Dua silinder beton berlapis krom sejajar yang digerakkan silinder hidrolik utama secara berlawanan fase untuk penyedotan dan pemompaan kontinu.",
       "2本のクロムメッキ圧送シリンダーを主油圧シリンダーが逆位相で駆動し、吸入と高圧圧送を連続交互に行います。",
       "Deux cylindres de pompage parallèles chromés, actionnés en opposition de phase par les vérins hydrauliques principaux."],
      [["Proximity sensors at each end of the hydraulic stroke trigger the S-tube switch and reverse oil flow so pumping stays smooth.",
        "液壓缸兩端的近接感測器在行程終點觸發 S 閥切換與主油路換向，讓雙缸交替平順銜接。",
        "Sensor jarak di ujung langkah hidrolik memicu ayunan katup dan membalik arah oli agar aliran beton tetap halus.",
        "油圧シリンダー両端の近接センサーが行程終端でSチューブ切替えと油圧反転を指令し、滑らかに連続圧送します。",
        "Des capteurs de fin de course déclenchent la bascule du tube en S et l'inversion hydraulique pour un débit régulier."]]
    ),
    sTubeValve: P("#dc2626",
      ["S-Tube Swing Valve & Wear Plate", "S 型擺動閥管與耐磨眼鏡板", "Katup Ayun Tabung S dan Pelat Aus", "Sチューブ揺動弁とウェアプレート", "Tube en S oscillant et plaque d'usure"],
      ["Heavy cast S-shaped steel valve tube inside the hopper driven by twin plunger cylinders, swinging rapidly across a hardened wear plate between the two pump ports.",
       "安裝於料斗內部的重型鑄鋼 S 型閥管，由雙擺缸驅動在硬化耐磨眼鏡板上高速左右切換，輪流對接兩支混凝土缸出口。",
       "Pipa katup baja cor berbentuk huruf S di dalam corong yang berayun cepat di atas pelat tahan aus untuk menghubungkan kedua lubang silinder secara bergantian.",
       "ホッパー内で2本の揺動シリンダーにより硬化ウェアプレート上を高速往復するS字型鋳鋼管で、2つの圧送口を瞬時に切り替えます。",
       "Tube coudé en S en acier moulé oscillant rapidement sur une plaque d'usure durcie entre les deux orifices des cylindres."],
      [["A carbide-faced wear ring presses tightly against the spectacle wear plate under concrete pressure, sealing out leaks at 85 bar.",
        "碳化鎢切割環在混凝土高壓下緊貼耐磨眼鏡板形成自緊密封，85 bar 高壓下仍不洩漿。",
        "Cincin pemotong karbida menekan rapat pelat aus akibat tekanan beton sehingga tetap kedap pada tekanan 85 bar.",
        "超硬カッティングリングがコンクリート圧力でウェアプレートへ密着し、85 barでも確実なシールを保ちます。",
        "Une bague d'usure en carbure se plaque contre la lunette sous la pression du béton, assurant l'étanchéité à 85 bar."]]
    ),
    waterBox: P("#06b6d4",
      ["Flushing Water Box & Hydraulic Tank", "沖洗水箱與液壓油箱", "Kotak Air Pembilas dan Tangki Hidrolik", "洗浄水箱と油圧オイルタンク", "Boîte à eau de rinçage et réservoir hydraulique"],
      ["Open flushing water box bridging the hydraulic and concrete cylinders to cool piston rods and rinse cement paste, paired with the main hydraulic oil reservoir and cooler.",
       "位於液壓主缸與混凝土缸之間的沖洗水箱，持續冷卻活塞桿並沖洗水泥殘漿，並搭配主液壓油箱與散熱器供應全車油壓。",
       "Kotak air pembilas di antara silinder hidrolik dan beton untuk mendinginkan serta mencuci batang piston, dipadukan dengan tangki oli hidrolik utama.",
       "油圧主シリンダーと圧送シリンダーの間でロッドを冷却・洗浄する水箱と、全油圧系へ作動油を供給する油圧タンクです。",
       "Boîte à eau refroidissant et rinçant les tiges entre vérins hydrauliques et cylindres à béton, associée au réservoir d'huile principal."],
      [["Operators inspect the water box during pours: cloudy water signals worn concrete piston cups that need quick replacement.",
        "操作員在澆置時可觀察水箱水色，若水質混濁即代表混凝土活塞皮碗磨損，可即時更換。",
        "Operator memantau kejernihan air di kotak pembilas: air keruh menandakan karet piston beton aus dan perlu diganti.",
        "水箱の濁りを監視することでコンクリートピストンカップの摩耗を早期発見し、迅速に交換できます。",
        "La turbidité de l'eau dans la boîte signale immédiatement l'usure des pistons béton avant toute panne."]]
    ),
    remoteBox: P("#16a34a",
      ["Wireless Remote Box & Proportional Valves", "無線遙控盒與比例閥組", "Kotak Kendali Jarak Jauh dan Katup Proporsional", "無線リモコン操作箱と比例制御弁", "Radiocommande sans fil et distributeurs proportionnels"],
      ["Side-mounted proportional hydraulic valve bank and wireless joystick remote box letting the operator control boom folding, slewing, and pump output from the pour site.",
       "車側比例液壓控制閥組與無線雙搖桿遙控盒，讓操作員能站在澆置點旁精準控制折臂展開、轉台迴轉與泵送排量。",
       "Blok katup hidrolik proporsional di sisi truk serta kotak kendali nirkabel agar operator dapat mengatur lengan dan laju pompa dari dekat area cor.",
       "車体側面の比例油圧制御弁と携帯無線ジョイスティック操作箱で、打設現場からブーム姿勢・旋回・吐出量を精密操作します。",
       "Bloc de distributeurs proportionnels latéral et boîtier de radiocommande permettant de piloter flèche, tourelle et débit depuis le coulage."],
      [["Proportional valves ramp boom acceleration smoothly so heavy concrete-filled sections never bounce or shock the formwork.",
        "比例閥平順控制油量加減速，確保滿載混凝土的重型折臂移動時不晃動、不撞擊模板。",
        "Katup proporsional mengatur percepatan lengan secara halus agar ruas berisi beton tidak menghentak bekisting.",
        "比例制御弁がブームの加減速を滑らかに制御し、コンクリート満管時の振動や型枠への衝撃を防ぎます。",
        "Les distributeurs proportionnels lissent les accélérations de la flèche pleine de béton sans à-coups sur le coffrage."]]
    ),
  },
};

// ── v92: Hammerhead Tower Crane (塔式起重機) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("towerCrane")) cat.mechanisms.push("towerCrane");
}
MECHS.towerCrane = {
  icon: "🏗️", color: "#eab308",
  name: L("Tower Crane (Hammerhead)", "塔式起重機（平頭／錘頭式塔吊）", "Derek Menara (Tower Crane)", "タワークレーン（ハンマーヘッド式）", "Grue à Tour (Marteau)"),
  summary: L(
    "A hammerhead tower crane lifts heavy steel beams and precast panels across high-rise construction sites using a tall bolted lattice mast anchored to a massive concrete foundation pad. High above, a 360-degree slewing unit rotates the horizontal lattice jib, counter-jib, operator cab, and A-frame tower head together, while steel pendant tie bars suspend both arms in tension. A cable-driven trolley handles traversing along the jib rails, the hoist winch reels multi-part wire rope reeving to raise the swivel hook block, concrete counterweight blocks balance overturning moments, and a hydraulic climbing frame performs self-erecting jacking to insert new mast sections as the building grows taller.",
    "錘頭式塔式起重機（塔吊）廣泛應用於高層建築工地，透過深埋混凝土基礎的地腳錨固與高強螺栓拼接的桁架塔身承載垂直與傾覆載重。塔頂的 360 度迴轉支承帶動水平桁架主臂、平衡臂、高空駕駛室與 A 型塔帽同步旋轉，並以鋼製拉桿承受主臂與平衡臂拉力。鋼索驅動的變幅小車沿主臂軌道水平橫移，起升捲揚機透過多倍率鋼索滑輪組升降吊鉤與重物，後方配重塊平衡吊重彎矩；隨著大樓長高，液壓頂升套架可自行頂升上部結構並插入新的塔身標準節完成爬升增高。",
    "Derek menara mengangkat balok baja dan panel beton berat di proyek gedung tinggi menggunakan menara rangka baja berlubang yang tertanam kuat pada pondasi beton. Di puncaknya, unit putar 360 derajat memutar lengan utama horizontal, lengan penyeimbang, kabin operator, dan menara puncak berbentuk huruf A yang ditopang batang tarik baja. Troli berpenggerak kabel meluncur sepanjang rel lengan, mesin derek menggulung tali baja untuk menaikkan kait, balok pemberat beton menyeimbangkan momen beban, dan rangka panjat hidrolik mengangkat struktur atas untuk menyisipkan ruas menara baru saat gedung bertambah tinggi.",
    "ハンマーヘッド式タワークレーンは、巨大なコンクリート基礎にアンカー固定されたトラスマストで高層建築現場の重量資材を揚重します。頂部の360度旋回装置が水平ジブ、カウンタージブ、運転室、Aフレーム塔頂（キャットヘッド）を一体旋回させ、鋼製ペンダントタイバーが両翼を張力支持します。トロリーがジブレール上を横行し、巻上ウインチがワイヤロープ掛け回しでフックブロックを昇降、カウンターウェイトが転倒モーメントを釣り合わせ、油圧クライミングフレームがマスト標準節を継ぎ足しながら自己上昇します。",
    "La grue à tour marteau lève poutres d'acier et éléments préfabriqués sur les chantiers de grande hauteur grâce à un mât en treillis boulonné ancré dans un massif en béton. Au sommet, la couronne d'orientation à 360 degrés fait pivoter la flèche horizontale, la contre-flèche, la cabine et le porte-flèche en A reliés par des tirants métalliques. Un chariot à câble assure la distribution le long de la flèche, le treuil de levage actionne le mouflage du crochet, les contrepoids équilibrent le moment de renversement et la cage de télescopage hydraulique insère de nouveaux éléments de mât à mesure que l'immeuble grandit."
  ),
  facts: [
    L(
      "A tower crane obeys the load-moment law (Load × Radius ≈ Constant): lifting capacity drops smoothly as the trolley traverses outward toward the jib tip.",
      "塔吊嚴格遵循力矩平衡（載重 × 作業半徑 ≈ 常數）：當變幅小車向外移向臂尖時，安全額定起重量會隨半徑增加而反比遞減。",
      "Derek menara mengikuti hukum momen beban: kapasitas angkat aman menurun bertahap saat troli bergerak semakin jauh menuju ujung lengan.",
      "タワークレーンは荷重×作業半径＝一定のモーメント則に従い、トロリーがジブ先端へ移動するほど定格荷重が低下します。",
      "La grue à tour obéit à la loi du moment de charge : la capacité maximale diminue à mesure que le chariot s'éloigne vers la pointe."
    ),
    L(
      "Self-climbing hydraulic jacking lets a tower crane grow taller with the skyscraper: it balances the jib, jacks the slewing unit up one bay, slides in a new mast section, and pins every corner splice.",
      "液壓自升爬升系統讓塔吊能隨摩天大樓同步長高：先平衡臂架、以頂升油壓缸撐起一節高度、推入新塔身標準節並鎖緊四角拼接接頭。",
      "Sistem panjat hidrolik membuat derek menara tumbuh mengikuti gedung: lengan diseimbangkan, silinder mengangkat bagian atas, lalu ruas menara baru disisipkan dan dibaut.",
      "油圧セルフクライミングにより、ジブを釣り合わせた状態で旋回部を1節分押し上げ、新マスト節を挿入してボルト締結することで高層化します。",
      "Le télescopage hydraulique permet à la grue de grandir avec la tour : équilibrage de la flèche, levage d'un étage, insertion d'un mât et boulonnage."
    ),
    L(
      "Multi-part wire rope reeving multiplies lifting force: a four-fall hook block cuts rope tension to one-quarter of the load weight at one-quarter line speed.",
      "多倍率鋼索滑輪組可倍增起升拉力：四倍率吊鉤滑輪組可將單股鋼索張力降為重物四分之一，換取穩定大噸位吊裝。",
      "Susunan katrol tali baja bertingkat melipatgandakan gaya angkat: blok kait empat jalur membagi tegangan tali menjadi seperempat berat beban.",
      "多本掛けワイヤロープのシーブ機構により、4本掛けフックブロックはロープ張力を荷重の4分の1に低減して大重量を安定吊上げします。",
      "Le mouflage à plusieurs brins multiplie l'effort : un moufle à quatre brins réduit la tension du câble au quart de la charge levée."
    ),
  ],
  steps: [
    S(
      ["Foundation & Mast Sections Carry the Load", "混凝土基礎錨固與桁架塔身承重", "Pondasi Beton dan Menara Rangka Menahan Beban", "コンクリート基礎アンカーとトラスマスト支持", "Massif béton et mât treillis portent la charge"],
      ["A reinforced concrete foundation pad with embedded steel anchorage bolts supports stacked lattice mast sections bolted at every corner splice.",
       "鋼筋混凝土基礎與深埋地腳錨固件提供穩固支撐，高強螺栓鎖固各節鋼構桁架塔身拼接接頭，承載整座塔吊載重。",
       "Pondasi beton bertulang dengan baut jangkar baja menopang ruas menara rangka baja yang disambung baut kuat di setiap sudutnya.",
       "鉄筋コンクリート基礎と埋め込みアンカーボルトが、四隅をボルト締結した鋼製トラスマスト群の垂直・曲げ荷重を支えます。",
       "Un massif en béton armé muni de tiges d'ancrage supporte les éléments de mât en treillis boulonnés à chaque éclisse d'angle."]
    ),
    S(
      ["Hoist Winch Raises Hook Block & Load", "起升捲揚機收索吊升吊鉤與重物", "Mesin Derek Mengangkat Blok Kait dan Beban", "巻上ウインチがフックブロックと荷を揚重", "Le treuil de levage hisse le crochet et la charge"],
      ["The counter-jib hoist winch winds steel wire rope through multi-part reeving sheaves on the trolley and swivel hook block, hoisting the heavy steel beam.",
       "位於平衡臂的起升捲揚機收捲鋼索，透過變幅小車與旋轉吊鉤的多倍率滑輪組，將沉重鋼梁平穩垂直吊離地面。",
       "Mesin derek di lengan belakang menggulung tali baja melewati katrol troli dan blok kait putar untuk mengangkat balok baja dengan stabil.",
       "カウンタージブの巻上ウインチがワイヤロープを巻き取り、トロリーとフックブロックの多本掛けシーブで重量鋼材を垂直揚重します。",
       "Le treuil en contre-flèche enroule le câble dans le mouflage du chariot et du crochet pivotant pour lever la poutre en douceur."]
    ),
    S(
      ["Trolley Traverses Outward Along the Jib", "變幅小車沿水平桁架主臂軌道外移", "Troli Bergerak Keluar Sepanjang Rel Lengan", "トロリーが水平ジブレール上を横行移動", "Le chariot se déplace le long de la flèche"],
      ["The trolley winch pulls traction ropes so the wheeled trolley handles smooth traversing outward along the lower lattice jib rails to the target radius.",
       "變幅小車捲揚機拉動牽引鋼索，帶動滾輪小車沿水平桁架主臂下弦軌道平滑外移至目標作業半徑。",
       "Winch troli menarik kabel penggerak agar troli beroda meluncur mulus keluar sepanjang rel bawah lengan menuju radius kerja target.",
       "トロリーウインチが牽引ロープを駆動し、車輪付きトロリーが水平ジブ下弦レール上を目標作業半径まで滑らかに横行します。",
       "Le treuil de distribution tire les câbles pour faire rouler le chariot sur les membrures inférieures de la flèche jusqu'à la portée voulue."]
    ),
    S(
      ["Slewing Ring Rotates Jib & Counter-Jib", "360° 迴轉支承驅動主臂與平衡臂旋轉", "Cincin Putar Memutar Lengan Utama dan Penyeimbang", "旋回輪がジブとカウンタージブを360度旋回", "La couronne oriente flèche et contre-flèche"],
      ["Electric slew motors drive pinions against the 360-degree slewing ring gear, rotating the jib, counter-jib, tower head, and operator cab over the drop zone.",
       "電動迴轉馬達帶動小齒輪嚙合 360 度迴轉支承大齒圈，平順旋轉主臂、平衡臂、塔帽與駕駛室至精準卸載位置。",
       "Motor putar listrik memutar roda gigi cincin 360 derajat sehingga lengan utama, penyeimbang, puncak menara, dan kabin berotasi ke titik penurunan.",
       "電動旋回モーターが360度旋回歯車を駆動し、ジブ・カウンタージブ・塔頂・運転室を荷下ろし位置の上空へ滑らかに旋回させます。",
       "Les moteurs d'orientation entraînent la couronne à 360 degrés pour faire pivoter flèche, contre-flèche, pointe et cabine au-dessus de la zone de pose."]
    ),
    S(
      ["Counterweight Balances the Load Moment", "混凝土配重塊平衡吊重傾覆力矩", "Pemberat Beton Menyeimbangkan Momen Beban", "カウンターウェイトが荷重モーメントを釣合い", "Les contrepoids équilibrent le moment de charge"],
      ["Heavy precast concrete counterweight blocks on the counter-jib generate an opposing torque through the steel pendant tie bars, keeping mast bending within limits.",
       "平衡臂末端的混凝土配重塊透過鋼製拉桿產生反向力矩，抵銷主臂吊重彎矩，使安全載重曲線（載重 vs 半徑）維持在安全包絡內。",
       "Balok pemberat beton di lengan belakang menghasilkan torsi lawan melalui batang tarik baja agar momen lentur menara tetap dalam batas aman.",
       "カウンタージブ後端のコンクリート製カウンターウェイトがペンダントタイバーを介して逆モーメントを生み、マストの曲げを許容範囲内に保ちます。",
       "Les blocs de contrepoids en béton créent un couple opposé via les tirants métalliques, maintenant la flexion du mât dans la courbe de charge."]
    ),
    S(
      ["Climbing Frame Jacks Up & Inserts Mast Section", "液壓頂升套架頂升並插入新塔身標準節", "Rangka Panjat Mengangkat dan Menyisipkan Ruas Menara", "クライミングフレーム油圧頂昇とマスト標準節挿入", "La cage de télescopage lève et insère un mât"],
      ["The climbing frame's hydraulic cylinder performs jacking to lift the slewing unit one full bay, then a new lattice mast section slides in and bolts to the splice.",
       "液壓頂升套架內的主油壓缸伸長將迴轉總成以上整組頂升一節高度，再將新的桁架塔身節橫向推入對位並鎖緊拼接螺栓完成增高。",
       "Silinder hidrolik pada rangka panjat mengangkat unit putar setinggi satu ruas, lalu ruas menara baru didorong masuk dan dibaut pada sambungan sudut.",
       "クライミングフレームの油圧シリンダーが旋回部以上を1節分ジャッキアップし、新しいマスト標準節をスライド挿入してボルト締結します。",
       "Le vérin hydraulique de la cage lève la partie tournante d'un étage, puis un nouvel élément de mât est glissé dans l'ouverture et boulonné."]
    ),
  ],
  bi: {
    analogy: [
      "把塔式起重機想像成「站在高蹺上的巨型天平」：混凝土基礎像腳底板釘死地面，後方配重塊跟前方吊物像翹翹板兩端互相平衡，小車在長臂上滑動決定力臂長短，最神奇的是它還能自己用液壓千斤頂把自己撐高、在肚子裡塞進新積木長高。",
      "Think of a tower crane as a giant balance scale on stilts: the concrete anchorage bolts it to the ground, rear counterweights balance the front load like a seesaw, the traversing trolley sets the lever arm, and its hydraulic climbing frame literally jacks itself upward to insert new mast blocks.",
    ],
    glossary: [
      ["混凝土基礎與錨固", "concrete foundation & anchorage", "深埋地腳螺栓與固定角鋼的大型鋼筋混凝土底座", "reinforced concrete pad with cast-in steel fixing angles resisting wind and tipping moments"],
      ["桁架塔身節與拼接", "lattice mast & splice", "四角以高強度螺栓鎖固堆疊而成的鋼構桁架立柱", "modular steel truss tower sections bolted end-to-end at corner splices"],
      ["液壓頂升套架", "hydraulic climbing frame", "包覆塔身外部、以液壓頂升油壓缸抬起上部並插入新塔節的爬升籠", "external steel jacking cage with hydraulic cylinder that lifts the crane to insert a new mast section"],
      ["360° 迴轉支承與轉台", "slewing unit & turntable", "位於塔頂由電動馬達驅動齒圈旋轉主臂與平衡臂的軸承總成", "top ring gear and electric slew motors rotating the entire upper crane 360 degrees"],
      ["塔帽與鋼製拉桿", "tower head & pendant tie bars", "塔頂 A 型鋼架與斜向拉桿，將水平主臂與平衡臂重量轉為張力", "top A-frame cat head and steel tension pendants suspending the jib and counter-jib"],
      ["水平桁架主臂", "horizontal lattice jib", "三角形鋼桁架構成的長工作臂，下弦設有變幅小車軌道", "triangular steel truss boom whose bottom chords serve as traversing trolley rails"],
      ["平衡臂與配重塊", "counter-jib & counterweights", "後方載有混凝土配重塊、起升捲揚機與電控櫃的平衡臂", "rear arm carrying precast concrete counterweight blocks, hoist winch, and electrical cabinet"],
      ["變幅小車", "traversing trolley", "沿主臂軌道水平前後移動以調整吊鉤作業半徑的滾輪小車", "cable-driven wheeled carriage moving along the jib to adjust lifting radius"],
      ["多倍率滑輪組", "multi-part hoist reeving", "鋼索往復繞行於小車與吊鉤滑輪之間以倍增起升力的系統", "wire rope looped between trolley and hook sheaves to multiply lifting force"],
      ["載重半徑曲線", "load-radius chart", "顯示不同作業半徑下安全最大起重量的力矩限制曲線", "load-moment curve showing how maximum safe lifting capacity decreases with radius"],
    ],
  },
  parts: {
    foundation: P("#64748b",
      ["Concrete Foundation & Anchor Bolts", "混凝土基礎座與地腳錨固", "Pondasi Beton dan Baut Jangkar", "コンクリート基礎とアンカーボルト", "Massif en béton et tiges d'ancrage"],
      ["Massive steel-reinforced concrete pad with embedded anchorage fixing angles that absorb the crane's full weight and overturning wind moments.",
       "大型鋼筋混凝土基礎座與預埋鋼製地腳錨固件，承受整座塔吊自重、吊重以及強風產生的傾覆力矩。",
       "Blok pondasi beton bertulang besar dengan besi jangkar tanam yang menahan seluruh berat derek dan momen guling akibat angin.",
       "クレーン全重量と強風・吊荷による転倒モーメントを地盤へ確実に伝達する鉄筋コンクリート基礎と埋込アンカーです。",
       "Massif massif en béton armé muni de cornières d'ancrage noyées reprenant le poids total et les moments de renversement."],
      [["A typical freestanding tower crane foundation uses 100 to 200 tonnes of poured reinforced concrete before the first mast section is bolted down.",
        "一座獨立式塔吊基礎通常需澆置 100 至 200 噸鋼筋混凝土，才能在無牆體附著下穩固支撐高塔。",
        "Pondasi derek menara berdiri bebas biasanya memakai 100 hingga 200 ton beton bertulang sebelum menara pertama dipasang.",
        "自立式タワークレーンの基礎には通常100〜200トンもの鉄筋コンクリートが打設されます。",
        "Un massif de grue autonome mobilise couramment 100 à 200 tonnes de béton armé avant le montage du premier mât."]]
    ),
    mastSections: P("#eab308",
      ["Lattice Mast Sections & Bolted Splices", "桁架塔身標準節與螺栓拼接", "Ruas Menara Rangka dan Sambungan Baut", "トラスマスト標準節とボルト継手", "Éléments de mât en treillis et éclisses"],
      ["Modular square steel lattice tower bays joined corner-to-corner by high-tensile splice bolts, giving high stiffness with low wind drag.",
       "模組化方形鋼構桁架塔身標準節，四角以高強度拼接螺栓串接，兼具極高抗彎剛性與低受風阻力。",
       "Ruas menara rangka baja berbentuk persegi yang disambung baut berkekuatan tinggi di keempat sudut agar kaku namun ringan diterpa angin.",
       "四隅を高力ボルト継手で連結する正方形鋼製トラスマストで、高い曲げ剛性と低い風圧抵抗を両立します。",
       "Tronçons modulaires de mât en treillis d'acier assemblés par boulons haute résistance aux angles, alliant rigidité et faible prise au vent."],
      [["Open diagonal lattice bracing lets strong gusts pass right through the mast instead of pushing against a solid wall.",
        "開放式斜撐桁架結構讓高空強風直接穿過塔身，大幅降低風阻傾覆力。",
        "Rangka silang terbuka membiarkan angin kencang lewat menembus menara sehingga gaya dorong angin jauh lebih kecil.",
        "開放型斜材トラス構造により強風がマストを吹き抜け、風荷重による転倒モーメントを大幅に抑えます。",
        "Le treillis ajouré laisse passer les rafales de vent sans offrir de paroi pleine."]]
    ),
    climbingFrame: P("#f97316",
      ["Hydraulic Climbing Frame (Jacking Cage)", "液壓頂升套架（爬升籠）", "Rangka Panjat Hidrolik (Sangkar Dongkrak)", "油圧クライミングフレーム（頂昇ケージ）", "Cage de télescopage hydraulique"],
      ["External steel jacking cage wrapping the upper mast with a central hydraulic climbing cylinder and guide rollers that raise the slewing unit to insert a new mast section.",
       "包覆於上層塔身外的鋼製頂升套架，內建大型液壓頂升油壓缸與導向滾輪，可抬升迴轉總成並從側面開口推入新塔身節。",
       "Sangkar baja luar yang melingkupi menara atas lengkap dengan silinder dongkrak hidrolik untuk mengangkat bagian atas saat menambah ruas menara.",
       "上部マストを囲む鋼製ケージと油圧ジャッキシリンダーで、旋回部以上を押し上げて新マスト標準節を挿入します。",
       "Cage métallique extérieure entourant le mât avec vérin hydraulique central levant la partie tournante pour insérer un nouvel élément."],
      [["Climbing pins engage stepped lugs on the mast corners so the crane climbs step by step like a climber ascending a ladder.",
        "頂升爬爪逐級扣住塔身角鋼踏步，讓塔吊能像爬梯子般一格一格安全向上爬升。",
        "Pasak panjat mengait dudukan bertingkat di sudut menara sehingga derek naik bertahap dengan aman.",
        "クライミング爪がマスト角材のステップに順次掛かることで、梯子を登るように安全に1節ずつ上昇します。",
        "Des linguets d'appui s'engagent sur les crans du mât pour une montée sûre étage par étage."]]
    ),
    slewingUnit: P("#475569",
      ["Slewing Ring, Motors & Turntable", "360° 迴轉支承、馬達與轉台", "Cincin Putar, Motor, dan Meja Putar", "旋回輪・旋回モーター・ターンテーブル", "Couronne d'orientation, moteurs et tourelle"],
      ["Large-diameter 360-degree slewing bearing ring and geared electric slew motors rotating the jib, counter-jib, and cab smoothly in either direction.",
       "大直徑 360 度迴轉支承軸承齒圈與減速電動迴轉馬達，可雙向平順旋轉整組主臂、平衡臂、塔帽與駕駛室。",
       "Bantalan cincin putar 360 derajat berdiameter besar dengan motor listrik bergigi yang memutar seluruh bagian atas derek secara halus.",
       "大径360度旋回ベアリング歯車と減速機付き電動旋回モーターが、ジブと運転室全体を左右へ滑らかに旋回させます。",
       "Couronne à billes grand diamètre à 360 degrés et motoréducteurs électriques orientant toute la partie supérieure sans à-coups."],
      [["When unattended overnight, tower cranes release their slew brakes to weathervane freely into the wind like a giant wind vane.",
        "夜間無人停工時，塔吊會釋放迴轉煞車讓主臂隨風自由順風偏轉，避免側風折斷塔身。",
        "Saat tidak beroperasi malam hari, rem putar dilepas agar lengan bebas mengikuti arah angin seperti penunjuk angin raksasa.",
        "夜間休止時は旋回ブレーキを解放し、風見鶏のようにジブが風下へ自然に向くことで強風荷重を逃がします。",
        "À l'arrêt hors service, le frein d'orientation est libéré afin que la flèche se mette librement en girouette dans le vent."]]
    ),
    operatorCab: P("#0ea5e9",
      ["Operator Cabin & Joystick Console", "高空操作駕駛室與搖桿控台", "Kabin Operator dan Konsol Tuas Kendali", "高所運転室とジョイスティック操作台", "Cabine de conduite et pupitre de commande"],
      ["Panoramic glazed cabin mounted beside the slewing turntable with dual joysticks, load-moment indicator display, and wind-speed monitor.",
       "安裝於迴轉轉台側邊的全景玻璃駕駛室，配有雙軸主令搖桿、力矩限制器顯示幕與即時風速監測儀。",
       "Kabin berkaca panorama di samping meja putar yang dilengkapi dua tuas kendali, layar indikator momen beban, dan pemantau kecepatan angin.",
       "旋回台座横に設置された全面ガラス張りの運転室で、2本レバー操作台・モーメントリミッター計器・風速計を備えます。",
       "Cabine vitrée panoramique fixée près de la tourelle, équipée de manipulateurs, limiteur de moment et anémomètre."],
      [["Operators climb internal mast ladders or ride a compact mast hoist up to 100 meters high to reach the cab before each shift.",
        "操作員每班開工前需沿塔身內梯攀爬或搭乘小型塔身電梯，登上數十至上百公尺高空駕駛室。",
        "Operator menaiki tangga dalam menara atau lift kecil hingga puluhan meter untuk mencapai kabin sebelum bekerja.",
        "オペレーターは始業前にマスト内梯子や専用エレベーターで地上数十〜100mの運転室へ昇ります。",
        "Le grutier accède à sa cabine par les échelles intérieures du mât ou un ascenseur de chantier jusqu'à grande hauteur."]]
    ),
    towerHead: P("#dc2626",
      ["Tower Head A-Frame & Pendant Tie Bars", "塔帽 A 型架與鋼製拉桿", "Menara Puncak A dan Batang Tarik", "塔頂Aフレーム（キャットヘッド）とペンダント", "Porte-flèche en A et tirants métalliques"],
      ["Pyramidal A-frame steel mast top (cat head) anchoring high-tensile front and rear pendant tie bars that suspend both the jib and counter-jib.",
       "位於迴轉總成正上方的金字塔形 A 型鋼製塔帽，錨固前後高強度鋼製拉桿，將水平主臂與平衡臂重量轉為軸向拉力。",
       "Rangka puncak berbentuk huruf A yang menambatkan batang tarik baja depan dan belakang untuk menggantung lengan utama serta lengan penyeimbang.",
       "旋回部真上に聳えるA型鋼製塔頂（キャットヘッド）で、前後の高張力ペンダントタイバーを定着して両ジブを吊り支えます。",
       "Pyramide métallique sommitale (porte-flèche) ancrant les tirants avant et arrière qui suspendent flèche et contre-flèche."],
      [["Raising the A-frame height increases the pendant angle, sharply reducing axial tension and steel weight in the long horizontal jib.",
        "提高塔帽高度可加大拉桿傾角，大幅降低長水平主臂的軸向拉力與鋼材自重。",
        "Meninggikan puncak rangka A memperbesar sudut tarik sehingga tegangan batang dan bobot baja lengan utama jauh berkurang.",
        "塔頂を高くしてペンダント角度を稼ぐことで、水平ジブの引張力と鋼材重量を大幅に低減できます。",
        "La hauteur du porte-flèche augmente l'angle des tirants, réduisant nettement les efforts dans la flèche horizontale."]]
    ),
    latticeJib: P("#f59e0b",
      ["Horizontal Lattice Jib & Trolley Rails", "水平桁架主臂與小車軌道", "Lengan Utama Rangka dan Rel Troli", "水平トラスジブとトロリーレール", "Flèche horizontale en treillis et rails"],
      ["Long triangular-section steel lattice boom cantilevered horizontally from the turntable, with twin lower chord rails guiding the traversing trolley.",
       "由三角形鋼桁架構成的長懸臂水平主臂，下弦雙軌道引導變幅小車平順前後橫移以覆蓋整個工地半徑。",
       "Lengan rangka baja segitiga yang menjulur horizontal dari meja putar dengan sepasang rel bawah sebagai jalur luncur troli.",
       "三角断面トラス構造の水平カンチレバージブで、下弦の2本レール上をトロリーが先端まで横行します。",
       "Longue flèche triangulaire en treillis en porte-à-faux, dont les deux membrures inférieures forment les rails du chariot."],
      [["Triangular lattice jibs resist both vertical bending and sideways slewing inertia while keeping dead weight minimal at the far tip.",
        "三角形桁架主臂同時具備垂直抗彎與水平迴轉抗扭剛性，並使臂尖自重降至最低。",
        "Rangka segitiga menahan lentur vertikal sekaligus torsi saat berputar sambil menjaga bobot ujung lengan tetap ringan.",
        "三角トラス断面は上下の曲げと旋回時の横慣性に強く、先端部の自重を最小限に抑えます。",
        "La section triangulaire résiste à la flexion verticale et aux efforts latéraux d'orientation tout en allégeant la pointe."]]
    ),
    counterJib: P("#334155",
      ["Counter-Jib, Counterweights & Hoist Winch", "平衡臂、配重塊與起升捲揚機", "Lengan Penyeimbang, Pemberat, dan Mesin Derek", "カウンタージブ・ウェイト・巻上ウインチ", "Contre-flèche, contrepoids et treuil de levage"],
      ["Rear lattice arm carrying precast concrete counterweight blocks, the electric hoist winch drum, and the main electrical control cabinet.",
       "後方桁架平衡臂載有預鑄混凝土配重塊、主電動起升捲揚機滾筒以及主變頻電控櫃，用以平衡前方主臂吊重力矩。",
       "Lengan belakang yang membawa balok pemberat beton, drum mesin derek pengangkat listrik, serta lemari panel listrik utama.",
       "後部トラス腕にプレキャストコンクリート製カウンターウェイト、電動巻上ウインチ、制御盤を搭載して前方のモーメントを釣り合わせます。",
       "Bras arrière portant les blocs de contrepoids en béton, le tambour du treuil de levage électrique et l'armoire de commande."],
      [["Placing the heavy hoist winch and electrical cabinet far out on the counter-jib turns machinery weight into useful counterbalance.",
        "將沉重的起升捲揚機與電控櫃置於平衡臂後段，可把設備自重直接轉化為有效平衡配重。",
        "Meletakkan mesin derek dan panel listrik di bagian belakang memanfaatkan bobot mesin sendiri sebagai penyeimbang tambahan.",
        "重量物の巻上ウインチや制御盤を後端側へ配置することで、機器自重そのものをカウンターウェイトとして活用します。",
        "Installer le treuil et l'armoire électrique sur la contre-flèche transforme leur masse propre en contrepoids utile."]]
    ),
    trolley: P("#2563eb",
      ["Traversing Trolley & Drive Ropes", "變幅小車與牽引鋼索", "Troli Penggerak dan Kabel Tarik", "横行トロリーと牽引ロープ", "Chariot de distribution et câbles"],
      ["Four-wheeled steel carriage rolling along the bottom chords of the lattice jib, pulled inward and outward by a dedicated trolley winch and wire ropes.",
       "沿主臂下弦軌道滾動的四輪鋼製變幅小車，由專用變幅捲揚機與雙向牽引鋼索拉動，精準控制吊鉤作業半徑。",
       "Kereta baja beroda empat yang meluncur di rel bawah lengan utama, ditarik maju mundur oleh kabel winch khusus untuk mengatur radius.",
       "ジブ下弦レール上を走行する4輪鋼製トロリーで、専用の横行ウインチとロープにより作業半径を精密調整します。",
       "Chariot métallique à quatre galets roulant sous la flèche, tracté en va-et-vient par un treuil de distribution dédié."],
      [["Twin guide sheaves inside the trolley route the hoist rope straight down to the hook block regardless of trolley position.",
        "小車內建雙導向滑輪組，無論小車移至任何半徑都能讓起升鋼索垂直下放至吊鉤。",
        "Dua katrol pengarah di dalam troli menjaga tali derek selalu turun tegak lurus ke blok kait di segala posisi.",
        "トロリー内の2個のガイドシーブにより、横行位置にかかわらず巻上ロープがフックブロックへ垂直に導かれます。",
        "Deux poulies de renvoi dans le chariot maintiennent les brins de levage verticaux quelle que soit la portée."]]
    ),
    hoistReeving: P("#06b6d4",
      ["Hoist Wire Rope Reeving & Sheaves", "起升鋼索滑輪組倍率系統", "Susunan Tali Baja dan Katrol Derek", "巻上ワイヤロープ掛け回しとシーブ", "Mouflage de câble de levage et poulies"],
      ["High-strength steel hoist wire rope running from the counter-jib winch drum over tower head and trolley sheaves down to the hook block pulleys.",
       "高強度鋼絲起升鋼索由平衡臂捲揚機滾筒出發，經塔帽與變幅小車滑輪繞行至吊鉤滑輪組，形成省力多倍率起升系統。",
       "Tali baja pengangkat berkekuatan tinggi yang berjalan dari drum belakang melalui katrol puncak dan troli turun ke puli blok kait.",
       "後部ウインチから塔頂・トロリーシーブを経てフックブロック滑車へ多本掛けされる高強度巻上ワイヤロープ系統です。",
       "Câble de levage haute résistance cheminant du treuil arrière via les poulies de pointe et du chariot jusqu'au moufle du crochet."],
      [["Anti-rotation braided steel wire rope resists twisting so suspended steel beams do not spin uncontrollably in mid-air.",
        "不旋轉鋼絲繩結構能抵抗負載扭轉，確保吊掛在百米高空的鋼梁不會失控自轉。",
        "Tali baja anyaman anti-putar mencegah beban balok baja berputar tak terkendali saat digantung tinggi di udara.",
        "非自転性ワイヤロープを採用することで、高空吊り上げ時に荷が勝手に回転するのを防ぎます。",
        "Le câble antigiratoire empêche la charge suspendue de tourner sur elle-même pendant le levage."]]
    ),
    hookBlock: P("#16a34a",
      ["Swivel Hook Block & Safety Latch", "旋轉吊鉤滑輪組與防脫舌片", "Blok Kait Putar dan Pengunci Aman", "スイベルフックブロックと外れ止め", "Moufle de crochet pivotant et linguet"],
      ["Weighted steel sheave casing and forged swivel crane hook with spring-loaded safety latch, painted high-visibility warning stripes.",
       "配重鋼製滑輪外殼與鍛造旋轉吊鉤，配有彈簧防脫安全舌片與高識別度警示塗裝，供吊索安全掛載。",
       "Rumah katrol berpemberat dengan kait baja tempa yang dapat berputar serta pengunci pegas agar tali pengikat beban tidak terlepas.",
       "重錘入りシーブケースと鍛造スイベルフックにバネ式外れ止めラッチを備え、玉掛けワイヤを確実に保持します。",
       "Moufle lesté à poulies et crochet forgé pivotant muni d'un linguet de sécurité à ressort évitant le décrochage."],
      [["Heavy steel cheek weights keep the empty hook block taut so hoist wire ropes never go slack or jump off the sheaves.",
        "吊鉤兩側配重鋼板確保空鉤時鋼索仍維持張緊，避免亂繩或跳槽。",
        "Pemberat baja di sisi blok kait menjaga tali tetap tegang saat kosong agar tidak kendur atau keluar dari alur katrol.",
        "フックブロックの自重により空荷時でもロープ張力を保ち、シーブからの脱線を防ぎます。",
        "Les flasques lestés maintiennent les câbles tendus à vide afin d'éviter tout déraillement sur les poulies."]]
    ),
    load: P("#ef4444",
      ["Suspended Steel Beam Load", "吊掛鋼梁／預鑄重物", "Beban Balok Baja Gantung", "吊り荷（鉄骨梁・プレキャスト部材）", "Charge suspendue (poutre d'acier)"],
      ["Rigged structural steel I-beam suspended by twin wire-rope slings from the swivel hook block, hoisted and positioned across the building footprint.",
       "以雙鋼索吊帶掛載於旋轉吊鉤下的結構工字鋼梁，隨起升、變幅與迴轉精準吊裝至高層樓板安裝位置。",
       "Balok baja struktural yang diikat dua tali sling pada kait putar untuk diangkat dan diposisikan tepat di lantai bangunan.",
       "2本掛け玉掛けスリングでフックに吊られた建築用H形鋼梁で、巻上・横行・旋回により所定階へ精密搬入されます。",
       "Poutre en acier en I élinguée au crochet pivotant, levée puis positionnée avec précision sur la structure du bâtiment."],
      [["Taglines held by ground riggers steady long steel beams against wind gusts during final alignment onto column bolts.",
        "地面吊裝人員拉住牽引溜繩，在鋼梁對準柱頭螺栓就位時穩定抗風避免擺動。",
        "Tali pemandu yang dipegang pekerja bawah membantu menstabilkan balok baja panjang dari hembusan angin saat pemasangan.",
        "地上作業員が介錯ロープで長尺鉄骨の振れを抑え、柱ボルト位置へ安全に誘導します。",
        "Des cordes de guidage tenues au sol stabilisent les longues poutres face au vent lors de la mise en place."]]
    ),
  },
};

// ── v93: Articulating Aerial Ladder Fire Truck (曲折雲梯車 — Magirus M32L-AS style) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("articulatingLadder")) cat.mechanisms.push("articulatingLadder");
}
MECHS.articulatingLadder = {
  icon: "🚒", color: "#ef4444",
  name: L("Articulating Aerial Ladder Truck", "曲折雲梯消防車（關節折臂雲梯車）", "Truk Tangga Udara Artikulasi", "屈折はしご付消防車", "Camion-Échelle Articulée"),
  summary: L(
    "An articulating aerial ladder fire truck (such as the Magirus M32L-AS) upgrades a straight turntable ladder with a hinged upper ladder arm and dedicated hydraulic articulation cylinder. After Vario H-type outriggers level the three-axle chassis and twin elevation cylinders raise the telescoping lower truss ladder above roof height, the operator bends the articulating upper arm downward up to 75 degrees around its knuckle joint. This bending fly section reaches cleanly over tall roof parapets, steep gable roofs, deep overhangs, and overhead obstructions to lower the auto-leveling rescue cage into narrow inner courtyards or recessed windows while a mid-ship PTO pump feeds high-pressure water through an articulating swivel waterway to the cage monitor.",
    "曲折雲梯消防車（如 Magirus M32L-AS 構型）在傳統直臂伸縮雲梯頂端增設一節可向下彎折高達 75 度的曲折上節梯臂與專用液壓俯仰油壓缸。作業時先由 Vario 變距 H 型支腿調平三軸底盤，雙仰角缸舉升並伸展三節主桁架雲梯越過屋簷，接著曲折油壓缸驅動上節梯臂繞高強度鉸接關節向下彎折，輕鬆跨越女兒牆、山牆坡屋頂、凸出屋簷與電線障礙，將自動水平救生吊籃精準送入狹窄中庭或退縮陽台；同時車腹 PTO 消防泵經曲折旋轉輸水管供水至吊籃遙控水砲高空射水。",
    "Truk tangga udara artikulasi menyempurnakan tangga putar lurus dengan menambahkan ruas tangga atas berengsel serta silinder hidrolik tekuk tersendiri. Setelah kaki penstabil tipe H meratakan sasis tiga poros dan silinder elevasi mengangkat rangka tangga utama melewati tepi atap, operator menekuk ruas atas ke bawah hingga 75 derajat mengelilingi engsel sendinya. Lengan tekuk ini mampu melampaui tembok pembatas atap, atap miring, dan halangan kabel untuk menurunkan keranjang penyelamat rata otomatis ke halaman dalam, sementara pompa sentrifugal mengalirkan air bertekanan melalui pipa putar menuju nosel semprot keranjang.",
    "屈折はしご付消防車（マギルスM32L-AS型など）は、直進伸縮はしごの先端に関節ヒンジと専用屈折油圧シリンダーを備えた屈折先端はしごを組み合わせた高所救助車です。Vario H型アウトリガーで3軸車体を水平支持し、2本の起伏シリンダーで主トラスはしごを屋根上まで伸ばした後、屈折先端アームを最大75度下方へ折り曲げます。これにより屋上パラペットや勾配屋根、電線などの障害物を越えて中庭や奥まった窓へ自動水平バスケットを接近させ、車体中央のPTO消防ポンプから屈折放水管経由で高圧放水できます。",
    "Le camion-échelle articulée (type Magirus M32L-AS) complète une échelle pivotante télescopique par un bras supérieur articulé muni de son propre vérin hydraulique. Une fois les stabilisateurs en H mis à niveau et l'échelle principale élevée au-dessus du toit, le bras articulé s'incline jusqu'à 75 degrés vers le bas autour de son articulation. Cette flèche brisée franchit acrotères, toitures en pente, avant-toits et obstacles aériens pour descendre la nacelle auto-nivelante dans une cour intérieure, tandis que la pompe centrale alimente la lance monitor via une colonne d'eau articulée."
  ),
  facts: [
    L(
      "A 4.7-meter articulating upper arm bends up to 75 degrees downward, letting crews reach over roof parapets and down into courtyards impossible for straight ladders.",
      "長達 4.7 公尺的曲折上節臂可向下彎折高達 75 度，讓消防員能越過屋頂女兒牆並深入直臂雲梯無法觸及的內側中庭。",
      "Lengan tangga atas sepanjang empat koma tujuh meter dapat menekuk ke bawah hingga 75 derajat untuk menjangkau halaman dalam di balik tembok atap.",
      "長さ4.7mの屈折先端アームが最大75度下方へ折れ曲がり、直進はしごでは届かない屋上パラペット越しや中庭の救助を可能にします。",
      "Le bras articulé de 4,7 m s'incline jusqu'à 75 degrés vers le bas pour franchir les acrotères et descendre dans les cours intérieures."
    ),
    L(
      "Vario jacking outriggers measure each leg's exact lateral extension independently so the truck can set up tightly against parked cars on narrow urban streets.",
      "Vario 變距液壓支腿可個別偵測四支支腿的實際外伸寬度並即時調整安全作業包絡，讓車輛在狹窄巷道緊貼路旁車輛仍能安全架設。",
      "Kaki penstabil variabel mengukur bentang tiap kaki secara mandiri agar truk tetap aman dipasang di jalan kota sempit.",
      "Vario式アウトリガーが各脚の張出し幅を個別計測して作業範囲を自動制御するため、狭い都市道路でも迅速に展開できます。",
      "Les stabilisateurs Vario mesurent chaque portée indépendamment pour sécuriser le déploiement dans les rues urbaines étroites."
    ),
    L(
      "Even when the upper arm bends downward to negative angles, closed-loop hydraulic cage leveling keeps the 500 kg rescue basket floor dead level.",
      "即使上節梯臂向下彎折至負仰角進入屋頂後方或河岸下方，閉迴路液壓自動水平系統仍讓 500 公斤救生吊籃地板維持絕對水平。",
      "Meskipun lengan atas menekuk tajam ke bawah, sistem perata hidrolik menjaga lantai keranjang penyelamat 500 kilogram tetap datar sempurna.",
      "先端アームが下方へ大きく屈折しても、閉ループ油圧レベリングが500kg級バスケット床面を常に水平に維持します。",
      "Même lorsque le bras supérieur plonge en angle négatif, le nivellement hydraulique garde la nacelle de 500 kg parfaitement horizontale."
    ),
  ],
  steps: [
    S(
      ["Vario Outriggers Extend & Level Chassis", "Vario H 型變距支腿展開並調平車身", "Kaki Penstabil Variabel Mengembang dan Meratakan Truk", "Vario H型アウトリガー張出しと車体水平支持", "Déploiement et nivellement des stabilisateurs Vario"],
      ["Four Vario H-type stabilizer beams slide out laterally and vertical hydraulic jacks level the three-axle chassis, unlocking the turntable interlock.",
       "四支 Vario 變距 H 型支腿向兩側伸展，垂直液壓千斤頂隨即撐地調平三軸消防車底盤，並解除轉盤高空作業安全互鎖。",
       "Empat balok penstabil tipe H meluncur keluar ke samping lalu dongkrak hidrolik meratakan sasis tiga poros dan membuka kunci pengaman.",
       "4基のVario H型アウトリガーが左右に張り出し、垂直油圧ジャッキが3軸車体を水平支持して旋回インターロックを解除します。",
       "Les quatre poutres Vario en H se déploient latéralement et les vérins nivellent le châssis trois essieux, libérant la tourelle."]
    ),
    S(
      ["Elevation Cylinders Raise Main Truss Ladder", "雙仰角舉升油壓缸抬升主桁架雲梯", "Silinder Elevasi Mengangkat Tangga Rangka Utama", "2本の起伏シリンダーが主トラスはしごを起立", "Les vérins de dressage élèvent l'échelle principale"],
      ["Twin double-acting hydraulic elevation cylinders on the turntable pedestal lift the nested three-section steel lattice ladder smoothly upward.",
       "轉盤梯座上的兩支雙作用液壓仰角缸同步伸長，將三節折疊鋼製主桁架雲梯與頂端曲折臂平順舉升至屋頂作業仰角。",
       "Dua silinder elevasi hidrolik kerja ganda di dudukan meja putar memanjang halus mengangkat rangkaian tangga rangka baja utama ke atas.",
       "ターンテーブル上の2本の複動起伏油圧シリンダーが伸長し、3段伸縮主トラスはしごと先端屈折部を高所作業角へ起立させます。",
       "Les deux vérins hydrauliques de dressage relèvent en douceur les trois plans télescopiques de l'échelle principale en treillis."]
    ),
    S(
      ["Turntable Slews & Main Ladder Telescopes Up", "360° 轉盤迴轉並伸展主桁架雲梯越過屋簷", "Meja Putar Berotasi dan Tangga Utama Memanjang", "360度旋回と主はしごの屋根上への伸縮展開", "Orientation à 360° et déploiement télescopique"],
      ["The 360-degree slewing drive turns the ladder toward the building while the telescoping lower truss sections extend cleanly above the roof parapet.",
       "360 度迴轉馬達將雲梯旋轉對準建物，同時三節主桁架雲梯平順向上伸展，使頂端曲折關節高度越過屋頂女兒牆與障礙物。",
       "Penggerak putar 360 derajat mengarahkan tangga ke gedung sementara ruas rangka utama memanjang mulus melampaui tinggi tembok atap.",
       "360度旋回装置がはしごを建物へ向け、同時に主トラスはしごが屋上パラペットや障害物の上空まで滑らかに伸長します。",
       "L'orientation à 360 degrés aligne l'échelle vers le bâtiment pendant que les plans principaux se déploient au-dessus de l'acrotère."]
    ),
    S(
      ["Articulation Cylinder Bends Upper Arm Downward", "曲折液壓缸驅動上節梯臂向下彎折 75°", "Silinder Artikulasi Menekuk Lengan Atas ke Bawah", "屈折シリンダーが先端アームを下方へ大きく屈折", "Le vérin d'articulation plie le bras supérieur"],
      ["The dedicated hydraulic articulation cylinder at the knuckle joint retracts, bending the hinged upper ladder arm sharply downward over the parapet and overhang.",
       "位於主梯頂端鉸接關節的專用曲折液壓缸收縮，帶動上節曲折梯臂向下彎折，精準跨越女兒牆、山牆坡屋頂與高空障礙物。",
       "Silinder hidrolik artikulasi di engsel sendi bekerja menekuk ruas tangga atas tajam ke bawah melampaui tembok atap dan atap menjorok.",
       "関節ヒンジ部の専用屈折油圧シリンダーが作動し、先端はしごアームを下方へ大きく折り曲げてパラペットや庇の奥へ進入させます。",
       "Le vérin hydraulique d'articulation incline nettement le bras supérieur vers le bas pour franchir l'acrotère et les débords de toiture."]
    ),
    S(
      ["Rescue Cage Auto-Levels Into Courtyard", "救生吊籃自動水平維持、深入中庭窗戶救援", "Keranjang Penyelamat Rata Otomatis di Halaman Dalam", "救出バスケット自動水平維持と中庭・窓への接近", "Nivellement automatique de la nacelle en cour intérieure"],
      ["As the articulating upper arm bends downward, closed-loop leveling keeps the 500 kg rescue cage floor completely flat for safe window and courtyard evacuation.",
       "隨曲折上節臂向下彎折，閉迴路自動水平機構即時補償傾角，讓 500 公斤救生吊籃地板始終水平，安全貼近中庭與退縮窗戶救人。",
       "Saat lengan atas menekuk ke bawah, sistem perata menjaga lantai keranjang 500 kilogram tetap datar sempurna untuk evakuasi jendela dan halaman dalam.",
       "先端アームが下方へ曲がる間も閉ループ水平制御が500kgバスケット床面を完全に水平に保ち、中庭や奥まった窓から安全に救出します。",
       "Pendant l'inclinaison du bras, le nivellement maintient le plancher de la nacelle parfaitement horizontal pour évacuer fenêtres et cours."]
    ),
    S(
      ["PTO Fire Pump Feeds Articulating Waterway & Monitor", "PTO 消防泵經曲折輸水管由吊籃水砲高壓射水", "Pompa Pemadam Mengalirkan Air ke Nosel Keranjang", "PTO消防ポンプから屈折放水管経由で高圧放水", "La pompe alimente la colonne articulée et la lance"],
      ["The mid-ship PTO centrifugal fire pump forces high-pressure water through the turntable swivel and articulating knuckle pipe right to the cage monitor nozzle.",
       "車腹 PTO 離心消防泵將高壓消防水經轉盤旋轉接頭與曲折關節活接輸水幹管直送吊籃遙控水砲，精準壓制屋頂後方與中庭火勢。",
       "Pompa sentrifugal di tengah truk mendorong air bertekanan melalui sambungan putar dan pipa sendi langsung ke nosel semprot keranjang.",
       "車体中央のPTO遠心消防ポンプが旋回スイベルと屈折関節配管を通して高圧水を送り、バスケットのモニターノズルから的確に放水します。",
       "La pompe centrifuge centrale refoule l'eau sous pression par la colonne articulée jusqu'à la lance monitor de la nacelle."]
    ),
  ],
  bi: {
    analogy: [
      "把曲折雲梯車想像成「長了手腕關節的消防長臂」：一般直臂雲梯像伸直的手臂，遇到屋頂女兒牆或凸出屋簷就卡住；曲折雲梯在頂端多了一個能向下彎 75 度的手腕，可以輕鬆翻過牆頭把救生吊籃送進大樓中庭。",
      "Think of an articulating aerial ladder as a rescue arm with a flexible wrist: a straight ladder gets blocked by tall roof parapets or overhangs, whereas the hinged upper arm bends downward like a wrist to dip the level rescue cage right into a hidden courtyard.",
    ],
    glossary: [
      ["曲折上節雲梯臂", "articulating upper ladder arm", "安裝於主雲梯頂端、可向下彎折高達 75 度的鉸接式上節梯臂", "hinged top ladder fly section that bends up to 75 degrees downward to clear roof barriers"],
      ["鉸接曲折關節", "knuckle hinge joint", "連接主桁架雲梯與曲折上節臂的高強度雙耳銷軸關節", "heavy clevis-and-pin hinge joining the main telescoping truss to the bending upper arm"],
      ["曲折俯仰油壓缸", "articulation hydraulic cylinder", "專責驅動上節雲梯臂向上展開或向下彎折的雙作用液壓缸", "dedicated double-acting hydraulic cylinder driving the upper ladder section's bending angle"],
      ["屋頂女兒牆", "roof parapet", "平屋頂邊緣凸起的矮牆，直臂雲梯接近時常受其阻擋", "low protective wall along a flat roof edge that obstructs straight ladder approaches"],
      ["內側中庭", "inner courtyard", "被建築群包圍的內部天井或院落，需由曲折臂越過屋頂才能抵達", "enclosed open court inside a building block reached by bending over the roofline"],
      ["建築懸挑屋簷", "architectural overhang", "向外凸出的屋簷或陽台結構，需以曲折關節閃避進入下方窗戶", "projecting eaves or balcony requiring an articulated approach to reach windows beneath"],
      ["山牆坡屋頂", "gable roof", "斜向人字形屋頂，曲折臂可彎折貼合坡度接近天窗", "pitched triangular roof that an articulating jib parallels for safe skylight access"],
      ["Vario 變距 H 型支腿", "Vario H-type outriggers", "可依巷道寬度獨立設定外伸距離並自動調平車身的液壓支腿", "variable-span lateral stabilizer beams that adapt to tight streets and level the truck"],
      ["自動水平救生吊籃", "auto-leveling rescue cage", "在正負仰角下皆自動維持地板水平的 500 kg 救生籃", "500 kg tip basket that stays strictly horizontal even when the upper arm bends downward"],
      ["曲折旋轉輸水幹管", "articulating swivel waterway", "於曲折關節處設有高壓旋轉彎頭、隨梯臂彎折不斷水的消防幹管", "pressurized ladder water pipe with swivel elbow across the knuckle feeding the cage monitor"],
    ],
  },
  parts: {
    chassisCab: P("#dc2626",
      ["3-Axle Fire Chassis & Crew Cab", "三軸消防車底盤與乘員駕駛室", "Sasis Tiga Poros dan Kabin Kru", "3軸消防車シャシとキャブ", "Châssis 3 essieux et cabine d'équipage"],
      ["Heavy three-axle fire apparatus chassis with crimson crew cab, reflective white safety stripe, and LED emergency lightbar carrying firefighters rapidly to the scene.",
       "重型三軸消防車底盤與鮮紅乘員駕駛室，配有白色反光識別條與紅藍 LED 警示燈排，迅速載運搶救隊員抵達高樓火場。",
       "Sasis truk pemadam tiga poros dengan kabin kru merah, garis reflektif putih, dan lampu darurat untuk membawa petugas cepat ke lokasi.",
       "高強度3軸消防車シャシに赤色の乗員キャブ、白色反射帯、LED警光灯を備え、隊員を迅速に現場へ輸送します。",
       "Châssis incendie trois essieux à cabine d'équipage rouge, bande réfléchissante blanche et rampe lumineuse d'urgence."],
      [["Low-entry cab geometry lets the folded articulating ladder sit compactly over the roof for clearing low urban bridges and firehouse doors.",
        "低頂駕駛室設計讓收合後的曲折雲梯緊貼車頂，輕鬆通過市區限高涵洞與消防分隊車庫門。",
        "Desain kabin rendah membuat tangga lipat duduk ringkas di atas atap agar mudah melewati jembatan kota rendah.",
        "低全高キャブ設計により格納時の屈折はしご全高を抑え、都市部の高架下や車庫出入口を容易に通過できます。",
        "La cabine surbaissée garde la hauteur hors tout compacte pour franchir ponts urbains et portes de caserne."]]
    ),
    equipmentBody: P("#cbd5e1",
      ["Roll-Up Shutter Lockers & Deck", "鋁製捲簾器材廂與車頂通道", "Kompartemen Rol Aluminium dan Dek", "アルミシャッター資機材庫とデッキ", "Coffres à rideaux aluminium et pont"],
      ["Anodized aluminum equipment compartments with weather-sealed roll-up shutters housing hoses, breathing apparatus, and rescue tools beneath a non-slip walkway deck.",
       "車身兩側氣密式陽極氧化鋁捲簾器材廂，收納水帶、空氣呼吸器與破壞救援器材，上方為防滑鋁花紋板作業通道。",
       "Kompartemen aluminium berpintu gulung rapat di kedua sisi truk untuk menyimpan selang, alat bantu napas, serta peralatan penyelamatan.",
       "ホース・空気呼吸器・救助資機材を格納するアルミロールシャッター式資機材庫と滑り止めデッキ通路です。",
       "Coffres latéraux à rideaux aluminium étanches renfermant tuyaux, appareils respiratoires et matériel de sauvetage."],
      [["Roll-up shutters open straight upward inside the body footprint so crews never swing doors into passing traffic or deployed outriggers.",
        "捲簾門垂直向上收進廂體內，開門不佔用車側空間，避免碰撞鄰近車道或已展開的支腿。",
        "Pintu gulung membuka lurus ke atas sehingga tidak mengganggu lalu lintas atau kaki penstabil di samping truk.",
        "垂直巻き上げ式シャッターにより開閉時に側方へ張り出さず、狭い道路や展開中のアウトリガーに干渉しません。",
        "Les rideaux coulissent verticalement sans déborder dans la circulation ni gêner les stabilisateurs déployés."]]
    ),
    outriggers: P("#eab308",
      ["Vario H-Type Outriggers & Jacks", "Vario 變距 H 型液壓支腿與千斤頂", "Kaki Penstabil Variabel H dan Dongkrak", "Vario H型アウトリガーとジャッキ", "Stabilisateurs Vario en H et vérins"],
      ["Four laterally sliding yellow H-type stabilizer beams with vertical hydraulic jack cylinders and wide ground pads that level the truck on uneven or narrow streets.",
       "四支橫向伸縮黃色 H 型液壓支腿與垂直調平千斤頂及寬大墊板，可在不平路面或狹窄巷道自動調平車身並提供穩固反傾覆支撐。",
       "Empat balok penstabil kuning tipe H yang meluncur menyamping dengan dongkrak hidrolik vertikal untuk meratakan truk di jalan sempit.",
       "左右へ張り出す4基の黄色H型アウトリガーと垂直油圧ジャッキが、狭隘路や傾斜地でも車体を水平支持します。",
       "Quatre poutres jaunes en H à déploiement latéral et vérins verticaux nivelant le camion sur voirie étroite ou en pente."],
      [["Independent jack sensors automatically compensate for up to 10 degrees of street slope before releasing the aerial ladder safety interlock.",
        "四支千斤頂獨立感測並自動補償高達 10 度的路面坡度，調平完成後才解除雲梯操作安全互鎖。",
        "Sensor dongkrak mandiri mengompensasi kemiringan jalan hingga 10 derajat sebelum membuka kunci pengaman tangga.",
        "独立ジャッキセンサーが最大10度の路面傾斜を自動補正し、水平確認後にインターロックを解除します。",
        "Des capteurs indépendants compensent jusqu'à 10 degrés de pente de chaussée avant d'autoriser le déploiement."]]
    ),
    turntable: P("#475569",
      ["360° Slewing Ring, Turntable & Seat", "360° 迴轉支承轉盤與操作座椅", "Cincin Putar 360° dan Kursi Operator", "360度旋回輪・ターンテーブル・操作席", "Couronne 360°, tourelle et poste opérateur"],
      ["Rear-mounted 360-degree slewing bearing ring, planetary hydraulic slew drive, and main operator control seat with dual proportional joysticks.",
       "後置 360 度大直徑迴轉支承軸承齒圈、行星液壓迴轉驅動器以及附帶雙比例搖桿與顯示螢幕的主轉盤操作座椅。",
       "Bantalan cincin putar 360 derajat di belakang truk dengan penggerak hidrolik serta kursi operator utama bertuas proporsional.",
       "車体後部の360度旋回ベアリング歯車、遊星油圧旋回装置、比例ジョイスティック付きメイン操作席です。",
       "Couronne d'orientation arrière à 360 degrés, entraînement planétaire et siège opérateur à manipulateurs proportionnels."],
      [["Continuous 360-degree hydraulic and electrical rotary unions let the turntable rotate endlessly without twisting hoses or cables.",
        "中央液壓與電氣旋轉接頭讓轉盤可 360 度無限連續旋轉而不會絞斷油管或電纜。",
        "Sambungan putar hidrolik dan listrik di pusat meja memungkinkan rotasi penuh terus-menerus tanpa melilit selang.",
        "中心スイベルジョイントにより油圧ホースや配線をねじらず360度連続旋回が可能です。",
        "Un joint tournant hydraulique et électrique autorise une rotation continue à 360 degrés sans vriller les flexibles."]]
    ),
    elevationCyls: P("#0284c7",
      ["Pedestal Frame & Twin Elevation Cylinders", "梯座耳板與雙仰角舉升油壓缸", "Dudukan Tangga dan Silinder Elevasi Ganda", "ペデスタル枠と2本起伏シリンダー", "Berceau et doubles vérins de dressage"],
      ["Heavy welded steel pedestal cheek plates and twin double-acting hydraulic elevation cylinders pivoting the main ladder set from stowed horizontal to 75 degrees.",
       "高強度焊接鋼板梯座耳板與兩支雙作用液壓仰角油壓缸，將整組主桁架雲梯從車頂水平收合狀態平順舉升至 75 度作業仰角。",
       "Pelat dudukan baja las berat dan sepasang silinder elevasi hidrolik kerja ganda yang mengangkat rangkaian tangga dari datar hingga 75 derajat.",
       "高剛性鋼板ペデスタルと2本の複動起伏油圧シリンダーで、主はしご全体を格納状態から最大75度まで起立させます。",
       "Flasques soudés robustes et deux vérins hydrauliques de dressage élevant l'échelle de l'horizontale jusqu'à 75 degrés."],
      [["Load-holding counterbalance valves mounted directly on both cylinder ports lock the ladder rock-steady if hydraulic pressure ever drops.",
        "直接鎖固於雙缸油口的平衡鎖定閥，在液壓管路萬一失壓時立即鎖死油缸防止雲梯下墜。",
        "Katup penahan beban di kedua lubang silinder mengunci tangga seketika bila tekanan hidrolik turun.",
        "両シリンダー直付けのロードホールディングバルブが油圧喪失時にもはしごの落下を確実に防ぎます。",
        "Des clapets d'équilibrage montés sur chaque vérin bloquent l'échelle instantanément en cas de chute de pression."]]
    ),
    mainLadder: P("#94a3b8",
      ["3-Section Telescoping Main Truss Ladder", "三節伸縮主桁架雲梯與踏棍", "Tangga Rangka Utama Teleskopik Tiga Ruas", "3段伸縮主トラスはしごと踏桟", "Échelle principale télescopique en treillis"],
      ["Three nested open steel lattice truss ladder sections with non-slip climbing rungs, handrails, and synchronized wire-rope extension reaching over tall rooftops.",
       "三節內嵌式開放鋼構桁架主雲梯，附防滑攀爬踏棍、兩側扶手與同步鋼索伸縮機構，將頂端曲折關節舉升至屋頂上方。",
       "Tiga ruas tangga rangka baja bersarang dengan anak tangga anti-slip, pegangan tangan, dan sistem ulur kabel sinkron menuju ketinggian atap.",
       "滑り止め踏桟と手すりを備えた3段入れ子式鋼製トラス主はしごで、同期ワイヤロープにより屋根上まで伸長します。",
       "Trois plans télescopiques en treillis d'acier à échelons antidérapants et mains courantes s'élevant au-dessus des toitures."]
      ,
      [["Computer-damped active oscillation control counters wind gusts and sudden joystick stops so the extended truss stays steady at 32 meters.",
        "電腦主動減振控制系統即時抑制強風與急停晃動，讓 32 公尺高空伸展的鋼構桁架雲梯維持平穩。",
        "Sistem peredam getaran komputer meredam goyangan angin agar rangka baja 32 meter tetap tenang saat penyelamatan.",
        "電子アクティブ制振制御が突風や操作停止時の揺れを抑え、地上32mでも安定した作業性を保ちます。",
        "Un amortissement actif électronique neutralise les oscillations dues au vent ou aux arrêts brusques jusqu'à 32 mètres."]]
    ),
    knuckleJoint: P("#f59e0b",
      ["Articulating Knuckle Hinge & Pivot Pins", "曲折臂鉸接關節與高強銷軸", "Engsel Sendi Artikulasi dan Pin Poros", "屈折ナックルヒンジと高強度ピン", "Articulation à chape et axes haute résistance"],
      ["Heavy forged steel clevis hinge with hardened pivot pins and bronze bushings linking the tip of the main telescoping ladder to the bending upper arm.",
       "位於主雲梯最前端的高強度鍛鋼雙耳鉸接關節、硬化合金銷軸與青銅襯套，負責承載曲折上節梯臂與救生吊籃的全部彎矩。",
       "Engsel baja tempa berat berpin poros keras yang menghubungkan ujung tangga utama dengan ruas lengan atas yang dapat menekuk.",
       "主はしご先端と屈折先端アームを連結する高強度鍛造クレビスヒンジと焼入れピン・軸受ブッシュです。",
       "Chape forgée robuste à axes trempés et bagues bronze reliant l'extrémité de l'échelle principale au bras articulé."],
      [["Dual angle encoders inside the knuckle hinge report the exact bend angle continuously to the crane stability computer.",
        "鉸接關節內建雙重角度編碼器，即時將精確彎折角度回傳給全車穩定度控制電腦。",
        "Sensor sudut ganda di dalam engsel melaporkan sudut tekukan tepat secara terus-menerus ke komputer stabilitas.",
        "ヒンジ内蔵の二重角度エンコーダーが屈折角を常時検出し、安定制御コンピュータへフィードバックします。",
        "Des codeurs d'angle redondants dans l'articulation transmettent en continu l'inclinaison au calculateur de stabilité."]]
    ),
    articCyl: P("#2563eb",
      ["Hydraulic Articulation Cylinder & Linkage", "曲折臂液壓俯仰油壓缸與連桿", "Silinder Hidrolik Artikulasi dan Tautan", "屈折用油圧シリンダーとリンク機構", "Vérin hydraulique d'articulation et biellette"],
      ["Dedicated double-acting hydraulic cylinder and steel clevis linkage mounted across the knuckle joint, smoothly folding the upper ladder arm up to 75 degrees downward.",
       "橫跨於曲折關節的專用雙作用液壓俯仰油壓缸與高強鋼連桿，平順驅動上節梯臂向下彎折達 75 度或伸直對齊主梯。",
       "Silinder hidrolik kerja ganda khusus beserta tautan baja di engsel sendi yang menekuk lengan tangga atas hingga 75 derajat ke bawah secara mulus.",
       "関節部を跨ぐ専用複動油圧シリンダーとリンク機構が、先端アームを最大75度下方へ滑らかに屈折させます。",
       "Vérin double effet dédié et biellette acier franchissant l'articulation pour incliner le bras supérieur jusqu'à 75 degrés vers le bas."],
      [["Internal pressure relief and dual check valves hold the bent upper arm locked rigidly against firefighters climbing down into a courtyard.",
        "內建雙向液壓鎖與溢流保護閥，當消防員沿彎折上節梯臂下行進入中庭時牢牢鎖定關節角度。",
        "Katup pengaman ganda mengunci sudut lengan atas dengan kokoh saat petugas menuruni tangga menuju halaman dalam.",
        "内蔵チェックバルブが屈折角度を確実に保持し、隊員が中庭へ降りる際も微動だにしません。",
        "Des clapets pilotés verrouillent rigidement l'angle du bras pendant la descente des secouristes vers la cour."]]
    ),
    articJib: P("#f97316",
      ["Articulating Upper Ladder Arm", "曲折上節雲梯臂（可彎折頂節）", "Lengan Tangga Atas Artikulasi", "屈折先端はしごアーム", "Bras supérieur articulé de l'échelle"],
      ["Hinged 4.7-meter orange-accented upper lattice ladder section with continuous side handrails and rungs that bends downward over parapets, gables, and overhangs.",
       "長 4.7 公尺、具高識別度橘色鋼構的鉸接曲折上節雲梯臂，附連續踏棍與護欄，能向下彎折跨越女兒牆、坡屋頂與屋簷障礙。",
       "Ruas tangga rangka atas berengsel sepanjang 4,7 meter berwarna oranye dengan anak tangga dan pegangan yang menekuk ke bawah melampaui tepi atap.",
       "踏桟と手すりを備えた全長4.7mのオレンジ塗装屈折先端トラスアームで、パラペットや勾配屋根を越えて下方へ伸びます。",
       "Section supérieure articulée de 4,7 m en treillis orange avec échelons et garde-corps plongeant derrière les acrotères."],
      [["Even when folded down over a roof parapet, the continuous rung spacing lets firefighters climb seamlessly from the main truss into the rescue cage.",
        "即使向下彎折越過屋頂女兒牆，連續均勻的踏棍間距仍讓消防員能從主梯無縫攀行至救生吊籃。",
        "Jarak anak tangga yang seragam memungkinkan petugas berpindah mulus dari tangga utama ke keranjang meski lengan menekuk.",
        "屈折状態でも踏桟ピッチが連続しているため、隊員は主はしごからバスケットへスムーズに行き来できます。",
        "Même plié par-dessus un acrotère, l'espacement continu des échelons assure un passage fluide vers la nacelle."]]
    ),
    rescueCage: P("#ea580c",
      ["Auto-Leveling 500 kg Rescue Cage", "自動水平 500 kg 救生吊籃與折門", "Keranjang Penyelamat 500 kg Rata Otomatis", "自動水平500kg救出バスケット", "Nacelle de sauvetage 500 kg auto-nivelante"],
      ["High-capacity 5-person rescue basket at the articulating tip with front swing-open entry gates, stretcher mount, operator joystick console, and closed-loop horizontal leveling.",
       "掛載於曲折臂最頂端的 5 人／500 公斤大容量救生吊籃，設有前開折門、擔架固定座、籃內遙控操縱台與全角度自動水平機構。",
       "Keranjang penyelamat berkapasitas lima orang di ujung lengan tekuk dengan pintu depan lipat, dudukan tandu, serta perata otomatis.",
       "先端に取り付けられた5名・500kg対応救出バスケットで、前面開閉扉・担架架台・籃内操作盤・自動水平機構を備えます。",
       "Nacelle 5 personnes (500 kg) en bout de bras avec portillons frontaux, support brancard, pupitre et nivellement automatique."],
      [["Front fold-down boarding doors let evacuees step directly from a narrow apartment balcony or inner courtyard straight onto the flat cage floor.",
        "前側可調式登籃折門讓受困民眾能從狹窄陽台或中庭平穩直接跨入水平吊籃地板。",
        "Pintu depan yang dapat dibuka memudahkan korban melangkah langsung dari balkon sempit ke lantai keranjang yang datar.",
        "前面の開閉式搭乗扉により、狭いバルコニーや中庭から段差なく水平なバスケット床へ乗り込めます。",
        "Les portillons frontaux permettent aux personnes évacuées d'entrer de plain-pied depuis un balcon étroit ou une cour."]]
    ),
    waterMonitor: P("#06b6d4",
      ["Articulating Waterway & Cage Monitor", "曲折輸水幹管與吊籃遙控水砲", "Pipa Air Artikulasi dan Nosel Keranjang", "屈折放水配管とバスケット放水銃", "Colonne d'eau articulée et lance monitor"],
      ["Telescoping aluminum waterway clamped to the main truss, bridged across the knuckle joint by a high-pressure swivel elbow pipe feeding the remote cage water monitor.",
       "固定於主桁架側邊的伸縮鋁合金輸水幹管，在曲折關節處以高壓旋轉彎頭銜接上節管路，直供吊籃前端遙控消防水砲高壓射水。",
       "Pipa air aluminium teleskopik di sisi tangga utama yang tersambung siku putar bertekanan di sendi untuk memasok nosel semprot keranjang.",
       "主はしご沿いの伸縮放水管を屈折関節のスイベルエルボで先端へ繋ぎ、バスケット先端の遠隔モニターノズルへ高圧送水します。",
       "Colonne télescopique en aluminium raccordée à l'articulation par un coude pivotant haute pression alimentant la lance monitor."],
      [["Bending the upper arm downward aims the cage monitor straight over a roof parapet to douse attic or courtyard fires from above.",
        "將曲折臂向下彎折即可讓水砲越過屋頂女兒牆，從正上方精準撲滅閣樓或中庭火源。",
        "Menekuk lengan atas ke bawah mengarahkan nosel melampaui tembok atap untuk memadamkan api halaman dalam dari atas.",
        "先端アームを下方へ曲げることでパラペット越しに屋根裏や中庭の火点へ真上から的確に注水できます。",
        "L'inclinaison du bras dirige la lance par-dessus l'acrotère pour attaquer par le haut un feu de toiture ou de cour."]]
    ),
    pumpPanel: P("#16a34a",
      ["Mid-Ship PTO Fire Pump & Control Panel", "車腹 PTO 離心消防泵與控水面板", "Pompa Pemadam Tengah dan Panel Kontrol", "中央PTO遠心消防ポンプと操作盤", "Pompe centrifuge centrale et tableau"],
      ["Mid-body centrifugal fire pump driven by the chassis power take-off with side-mounted pressure gauges, intake couplings, and discharge valves feeding the ladder waterway.",
       "安裝於底盤中段由變速箱 PTO 驅動的高壓離心消防泵，車側設有壓力錶、進水口與出水控制閥面板，穩定供應雲梯輸水幹管。",
       "Pompa sentrifugal bertekanan di tengah truk yang digerakkan transmisi lengkap dengan pengukur tekanan serta katup keluaran di sisi bodi.",
       "車体中央のPTO駆動遠心消防ポンプと側面圧力計・吐出弁操作盤で、はしご放水管へ高圧消防水を安定供給します。",
       "Pompe centrifuge centrale entraînée par prise de force avec manomètres et vannes latérales alimentant la colonne d'eau."]
      ,
      [["An electronic pressure governor holds steady 10-bar nozzle pressure automatically even if hydrant supply pressure fluctuates.",
        "電子壓力調速器在消防栓進水壓力波動時，仍自動將水砲出口穩定維持於 10 bar。",
        "Pengatur tekanan elektronik menjaga tekanan nosel stabil di 10 bar meski tekanan pasokan hidran berubah.",
        "電子圧力調速装置が消火栓の水圧変動を自動補正し、ノズル圧を10 barで一定に保ちます。",
        "Un régulateur électronique maintient automatiquement 10 bar à la lance malgré les variations du réseau d'eau."]]
    ),
  },
};

// ── v94: Tandem Vibratory Road Roller (壓路機 — HAMM HD / BOMAG BW style) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("roadRoller")) cat.mechanisms.push("roadRoller");
}
MECHS.roadRoller = {
  icon: "🚧", color: "#eab308",
  name: L("Tandem Vibratory Road Roller", "雙鋼輪振動壓路機（壓路機）", "Mesin Gilas Getar Tandem", "タンデム振動ローラー（ロードローラー）", "Compacteur tandem vibrant"),
  summary: L("A tandem vibratory road roller (HAMM HD / BOMAG BW style) compacts fresh asphalt with two wide steel drums. Its heavy drums provide ballast, and repeated passes raise the compaction of the asphalt and of the subgrade below it. A diesel engine drives hydrostatic pumps, and hydraulic drum motors turn the drums to move the machine. Steering is done at an articulated centre joint pushed by two hydraulic cylinders. Inside the front drum an eccentric shaft spins fast, so the drum vibrates and shakes the asphalt grains into a dense, smooth layer, while water spray and scrapers keep the drums clean.", "雙鋼輪振動壓路機（如 HAMM HD、BOMAG BW 構型）用前後兩個寬鋼輪壓實剛鋪好的瀝青。柴油引擎驅動靜液壓泵，再由鋼輪旁的液壓馬達帶動鋼輪前進。轉向靠車身中間的鉸接關節，由兩支轉向油壓缸推動前後車架折轉。前鋼輪內有一根偏心軸高速旋轉，使鋼輪振動，把瀝青顆粒震緊成密實平整的路面；灑水系統和刮泥板則讓鋼輪保持乾淨、不黏料。", "Mesin gilas getar tandem (tipe HAMM HD / BOMAG BW) memadatkan aspal baru dengan dua drum baja lebar. Mesin diesel menggerakkan pompa hidrostatik, dan motor hidrolik memutar drum untuk menjalankan mesin. Kemudi dilakukan pada sambungan artikulasi tengah yang didorong dua silinder hidrolik. Di dalam drum depan, poros eksentrik berputar cepat sehingga drum bergetar dan memadatkan butiran aspal, sementara semprotan air dan pengikis menjaga drum tetap bersih.", "タンデム振動ローラー（HAMM HD / BOMAG BW 型）は、前後2本の幅広スチール・ドラムで舗装したてのアスファルトを締め固めます。ディーゼルエンジンが油圧ポンプを駆動し、ドラムの油圧モーターがドラムを回して走行します。操舵は車体中央の中折れ関節を2本の油圧シリンダーで曲げて行います。前ドラム内の偏心軸が高速回転してドラムを振動させ、アスファルトの粒を密に締め固めます。散水とスクレーパーがドラムをきれいに保ちます。", "Un compacteur tandem vibrant (type HAMM HD / BOMAG BW) compacte l'enrobé frais avec deux larges billes en acier. Un moteur diesel entraîne des pompes hydrostatiques, et des moteurs hydrauliques font tourner les billes pour déplacer la machine. La direction se fait par une articulation centrale poussée par deux vérins. Dans la bille avant, un arbre excentrique tourne vite et fait vibrer la bille, ce qui serre les grains d'enrobé en une couche dense, tandis que l'arrosage et les racleurs gardent les billes propres."),
  facts: [
    L("Both drums are driven and both can vibrate on many tandem rollers, so the asphalt is compacted evenly from the front and the rear, and ballast inside the drums can add weight. Extra ballast raises the static load, and a firm subgrade helps every layer above it. Good compaction matters most on the subgrade and base layers below the asphalt.", "許多雙鋼輪壓路機的前後鋼輪都能驅動也能振動，讓瀝青從前後兩端都被均勻壓實。", "Pada banyak mesin gilas tandem, kedua drum digerakkan dan dapat bergetar sehingga aspal dipadatkan merata dari depan dan belakang.", "多くのタンデムローラーでは前後のドラムがともに駆動・振動でき、アスファルトを前後から均一に締め固めます。", "Sur beaucoup de compacteurs tandem, les deux billes sont motrices et peuvent vibrer, ce qui compacte l'enrobé uniformément à l'avant et à l'arrière."),
    L("Changing the position of the movable eccentric weight switches between a large amplitude for thick layers and a small amplitude for thin surface layers.", "改變可動偏心配重的位置，就能在厚層用的大振幅和薄面層用的小振幅之間切換。", "Mengubah posisi beban eksentrik yang dapat digerakkan beralih antara amplitudo besar untuk lapisan tebal dan amplitudo kecil untuk lapisan permukaan tipis.", "可動偏心ウェイトの位置を変えることで、厚い層向けの大振幅と薄い表層向けの小振幅を切り替えられます。", "Changer la position de la masse excentrique mobile fait passer d'une grande amplitude pour les couches épaisses à une petite amplitude pour les couches minces."),
    L("Water sprayed on the drums stops hot asphalt from sticking, and spring-loaded scrapers wipe off anything that still clings.", "噴在鋼輪上的水能防止熱瀝青黏住鋼輪，彈簧壓緊的刮泥板再把仍然黏上的料刮掉。", "Air yang disemprotkan ke drum mencegah aspal panas menempel, dan pengikis berpegas menyeka sisa yang masih melekat.", "ドラムに噴霧される水が熱いアスファルトの付着を防ぎ、ばねで押し付けられたスクレーパーが残った付着材をかき落とします。", "L'eau pulvérisée sur les billes empêche l'enrobé chaud de coller, et des racleurs à ressort enlèvent ce qui adhère encore.")
  ],
  steps: [
    S(
      ["Diesel Engine Drives the Hydrostatic Pumps", "柴油引擎驅動靜液壓泵", "Mesin Diesel Menggerakkan Pompa Hidrostatik", "ディーゼルエンジンが油圧ポンプを駆動", "Le moteur diesel entraîne les pompes hydrostatiques"],
      ["The diesel engine under the rear hood turns the hydrostatic travel pump and the vibration pump, sending high-pressure oil to the drum motors and the exciter motor.", "後引擎蓋下的柴油引擎帶動靜液壓行走泵和振動泵，把高壓油送到鋼輪馬達和起振馬達。", "Mesin diesel di bawah kap belakang memutar pompa jalan hidrostatik dan pompa getar, mengalirkan oli bertekanan tinggi ke motor drum dan motor eksiter.", "後部ボンネット下のディーゼルエンジンが走行用油圧ポンプと起振用ポンプを回し、高圧油をドラムモーターと起振モーターへ送ります。", "Le moteur diesel sous le capot arrière entraîne la pompe hydrostatique d'avancement et la pompe de vibration, qui envoient l'huile sous pression aux moteurs de bille et au moteur d'excitateur."]
    ),
    S(
      ["Hydrostatic Drum Motors Move the Roller", "靜液壓鋼輪馬達驅動壓路機前進", "Motor Drum Hidrostatik Menjalankan Mesin Gilas", "油圧ドラムモーターで走行", "Les moteurs hydrostatiques font avancer le compacteur"],
      ["Hydraulic drum motors bolted to the yoke cheeks turn the drums smoothly. Changing the oil flow changes speed, and reversing the flow makes the roller go backwards without jerks.", "鎖在輪架側板上的液壓鋼輪馬達平順地轉動鋼輪。改變油流量就能改變速度，反向送油則讓壓路機平順倒退。", "Motor drum hidrolik yang dibaut pada pipi rangka memutar drum dengan halus. Mengubah aliran oli mengubah kecepatan, dan membalik aliran membuat mesin mundur tanpa sentakan.", "ヨーク側板にボルト止めされた油圧ドラムモーターがドラムを滑らかに回します。油の流量で速度が変わり、流れを逆にすると衝撃なく後退します。", "Des moteurs hydrauliques boulonnés sur les joues des chapes font tourner les billes en douceur. Le débit d'huile règle la vitesse, et l'inversion du flux fait reculer le compacteur sans à-coups."]
    ),
    S(
      ["Articulated Steering at the Centre Joint", "中間鉸接關節轉向", "Kemudi Artikulasi pada Sambungan Tengah", "中央関節の中折れ操舵", "Direction articulée par l'articulation centrale"],
      ["Good maneuverability comes from the articulated joint: two steering cylinders between the front and rear frames push and pull, so the frames pivot around the vertical pin of the centre joint and the roller turns, giving it high maneuverability.", "前後車架之間的兩支轉向油壓缸一推一拉，讓車架繞著中間關節的垂直銷軸折轉，壓路機就能轉彎。", "Dua silinder kemudi di antara rangka depan dan belakang mendorong dan menarik, sehingga rangka berputar pada pin vertikal sambungan tengah dan mesin gilas berbelok.", "前後フレーム間の2本のステアリングシリンダーが押し引きし、フレームが中央関節の垂直ピンを中心に折れ曲がって旋回します。", "Deux vérins de direction entre les châssis avant et arrière poussent et tirent, de sorte que les châssis pivotent autour de l'axe vertical de l'articulation centrale et que le compacteur tourne."]
    ),
    S(
      ["Eccentric Shaft Vibrates the Drum", "偏心軸使鋼輪振動", "Poros Eksentrik Menggetarkan Drum", "偏心軸がドラムを振動させる", "L'arbre excentrique fait vibrer la bille"],
      ["A hydraulic motor spins the eccentric shaft inside the front drum at about 50 Hz. The off-centre weights create a centrifugal force that makes the drum bounce rapidly, while rubber mounts keep the vibration away from the frame and driver.", "液壓馬達讓前鋼輪內的偏心軸以約 50 Hz 旋轉。偏心配重產生離心力，使鋼輪快速上下振動；橡膠避震座則把振動和車架、駕駛隔開。", "Motor hidrolik memutar poros eksentrik di dalam drum depan sekitar 50 Hz. Beban yang tidak berada di pusat menghasilkan gaya sentrifugal yang membuat drum bergetar cepat, sementara dudukan karet menjauhkan getaran dari rangka dan pengemudi.", "油圧モーターが前ドラム内の偏心軸を約50 Hzで回します。中心からずれたウェイトが遠心力を生み、ドラムを速く振動させます。ゴムマウントが振動をフレームや運転者に伝えないようにします。", "Un moteur hydraulique fait tourner l'arbre excentrique dans la bille avant à environ 50 Hz. Les masses décentrées créent une force centrifuge qui fait vibrer rapidement la bille, tandis que des supports en caoutchouc isolent le châssis et le conducteur."]
    ),
    S(
      ["Water Spray and Drum Scrapers", "灑水與鋼輪刮泥板", "Semprotan Air dan Pengikis Drum", "散水とスクレーパー", "Arrosage et racleurs de bille"],
      ["The water pump feeds spray bars that wet each drum, and spring-loaded polyurethane scrapers wipe the drum surface so hot asphalt does not stick and mark the mat.", "水泵把水送到灑水管淋濕每個鋼輪，彈簧壓緊的聚氨酯刮泥板刮淨輪面，避免熱瀝青黏住而在路面留下痕跡。", "Pompa air mengalirkan air ke pipa semprot yang membasahi tiap drum, dan pengikis poliuretan berpegas menyeka permukaan drum agar aspal panas tidak menempel dan merusak permukaan.", "水ポンプが散水パイプに水を送り各ドラムを濡らし、ばね付きポリウレタン・スクレーパーがドラム表面をぬぐって、熱いアスファルトの付着や路面の傷を防ぎます。", "La pompe à eau alimente des rampes qui mouillent chaque bille, et des racleurs en polyuréthane à ressort essuient la surface pour que l'enrobé chaud ne colle pas et ne marque pas le revêtement."]
    ),
    S(
      ["Several Passes Compact the Asphalt Dense", "多次來回把瀝青壓實", "Beberapa Lintasan Memadatkan Aspal", "複数回の転圧で密に締め固め", "Plusieurs passes compactent l'enrobé"],
      ["The roller drives back and forth over the mat, and earlier it compacted the subgrade, so the finished compaction meets the specification. With each pass the vibrating drum rearranges the aggregate, air voids shrink, and the asphalt reaches its target density with a smooth surface.", "壓路機在路面上來回行駛。每壓過一遍，振動的鋼輪就讓骨材重新排列、空隙變小，瀝青達到目標壓實度並形成平整表面。", "Mesin gilas berjalan maju mundur di atas hamparan. Setiap lintasan, drum yang bergetar menyusun ulang agregat, rongga udara mengecil, dan aspal mencapai kepadatan target dengan permukaan rata.", "ローラーは舗装面を前後に走行します。通過するたびに振動するドラムが骨材を並べ替え、空隙が減り、アスファルトは目標の締固め度に達して平らな表面になります。", "Le compacteur fait des allers-retours sur le revêtement. À chaque passe, la bille vibrante réarrange les granulats, les vides d'air diminuent, et l'enrobé atteint la densité visée avec une surface lisse."]
    )
  ],
  bi: {
    analogy: [
      "把壓路機想像成「一邊抖一邊壓的大擀麵棍」：媽媽擀麵團時來回滾動，麵團就被壓平；壓路機的鋼輪像兩根很重的擀麵棍，再加上裡面偏心配重快速旋轉帶來的抖動，把鬆鬆的瀝青抖緊、壓平。",
      "Think of a road roller as a heavy rolling pin that also shakes: when you roll dough back and forth it gets flat, and the roller's drums are two very heavy rolling pins whose spinning eccentric weights add a rapid shake that packs the loose asphalt tight and smooth."
    ],
    glossary: [
      ["雙鋼輪壓路機", "tandem roller", "前後各有一個鋼輪的壓路機", "road roller with a steel drum at the front and another at the rear"],
      ["振動鋼輪", "vibratory drum", "內部有偏心軸、能振動的鋼輪", "steel drum that vibrates thanks to an internal eccentric shaft"],
      ["偏心軸", "eccentric shaft", "配重偏離軸心、旋轉時產生離心力的軸", "shaft carrying off-centre weights that create centrifugal force when spinning"],
      ["振幅", "amplitude", "鋼輪振動時上下移動的距離", "distance the drum moves up and down while vibrating"],
      ["振動頻率", "vibration frequency", "鋼輪每秒振動的次數，以赫茲表示", "number of drum vibrations per second, measured in hertz"],
      ["鉸接關節", "articulated joint", "連接前後車架、讓車身中間折轉的垂直銷軸關節", "vertical-pin joint between front and rear frames that lets the machine bend to steer"],
      ["靜液壓傳動", "hydrostatic drive", "用液壓泵和液壓馬達傳遞動力的無段傳動", "transmission that transfers power through a hydraulic pump and motors"],
      ["刮泥板", "drum scraper", "刮除鋼輪表面黏附瀝青的刮板", "blade that wipes asphalt stuck to the drum surface"],
      ["灑水桿", "spray bar", "在鋼輪上方把水均勻噴到輪面的多孔水管", "pipe with nozzles that sprays water evenly onto the drum"],
      ["壓實度", "degree of compaction", "壓實後密度與最大密度的百分比", "density after compaction expressed as a percentage of maximum density"]
    ],
  },
  parts: {
    frontDrum: P("#b8c0c9",
      ["Front Vibratory Drum", "前振動鋼輪", "Drum Getar Depan", "前部振動ドラム", "Bille vibrante avant"],
      ["Smooth wide steel drum at the front, carried in bearings in the yoke cheeks through rubber shock mounts, with the vibration exciter inside.", "前方寬而平滑的鋼輪，透過橡膠避震座裝在輪架側板的軸承上，內部裝有起振器。", "Drum baja lebar dan halus di depan, ditumpu bantalan pada pipi rangka melalui dudukan karet, dengan eksiter getar di dalamnya.", "前方の幅広で滑らかなスチールドラム。ゴムマウントを介してヨーク側板の軸受に支えられ、内部に起振装置があります。", "Large bille avant lisse en acier, portée par des paliers dans les joues via des supports en caoutchouc, avec l'excitateur de vibration à l'intérieur."],
      [
        ["Smooth wide steel drum at the front, carried in bearings in the yoke cheeks through rubber shock mounts, with the vibration exciter inside.", "前方寬而平滑的鋼輪，透過橡膠避震座裝在輪架側板的軸承上，內部裝有起振器。"],
        ["Drum baja lebar dan halus di depan, ditumpu bantalan pada pipi rangka melalui dudukan karet, dengan eksiter getar di dalamnya.", "前方の幅広で滑らかなスチールドラム。ゴムマウントを介してヨーク側板の軸受に支えられ、内部に起振装置があります。"]
      ]
    ),
    rearDrum: P("#b8c0c9",
      ["Rear Drum", "後鋼輪", "Drum Belakang", "後部ドラム", "Bille arrière"],
      ["The rear steel drum follows in the track of the front drum, driven by its own hydrostatic motor, and gives the mat a second compaction and a smooth finish.", "後鋼輪沿著前鋼輪的軌跡前進，由自己的靜液壓馬達驅動，對路面再壓一次並收平成光滑表面。", "Drum baja belakang mengikuti jejak drum depan, digerakkan motor hidrostatik sendiri, dan memberi pemadatan kedua serta hasil akhir yang halus.", "後部スチールドラムは前ドラムの跡を追い、専用の油圧モーターで駆動され、二度目の締固めと平滑な仕上げを行います。", "La bille arrière en acier suit la trace de la bille avant, entraînée par son propre moteur hydrostatique, et donne un second compactage et une finition lisse."],
      [
        ["The rear steel drum follows in the track of the front drum, driven by its own hydrostatic motor, and gives the mat a second compaction and a smooth finish.", "後鋼輪沿著前鋼輪的軌跡前進，由自己的靜液壓馬達驅動，對路面再壓一次並收平成光滑表面。"],
        ["Drum baja belakang mengikuti jejak drum depan, digerakkan motor hidrostatik sendiri, dan memberi pemadatan kedua serta hasil akhir yang halus.", "後部スチールドラムは前ドラムの跡を追い、専用の油圧モーターで駆動され、二度目の締固めと平滑な仕上げを行います。"]
      ]
    ),
    centerJoint: P("#e5e7eb",
      ["Articulated Centre Joint", "中間鉸接關節", "Sambungan Artikulasi Tengah", "中央中折れ関節", "Articulation centrale"],
      ["Vertical pivot pin with upper and lower bearings joining the front and rear frames, plus an oscillation bearing that lets the frames roll relative to each other.", "以垂直銷軸和上下軸承連接前後車架，另有擺動軸承讓前後車架能相對左右傾斜。", "Pin pivot vertikal dengan bantalan atas dan bawah yang menyambung rangka depan dan belakang, serta bantalan osilasi yang memungkinkan rangka miring relatif.", "前後フレームをつなぐ垂直ピボットピンと上下の軸受、さらにフレーム同士の相対的な傾きを許すオシレーション軸受。", "Axe de pivot vertical avec paliers haut et bas reliant les châssis avant et arrière, plus un palier d'oscillation qui permet aux châssis de rouler l'un par rapport à l'autre."],
      [
        ["Vertical pivot pin with upper and lower bearings joining the front and rear frames, plus an oscillation bearing that lets the frames roll relative to each other.", "以垂直銷軸和上下軸承連接前後車架，另有擺動軸承讓前後車架能相對左右傾斜。"],
        ["Pin pivot vertikal dengan bantalan atas dan bawah yang menyambung rangka depan dan belakang, serta bantalan osilasi yang memungkinkan rangka miring relatif.", "前後フレームをつなぐ垂直ピボットピンと上下の軸受、さらにフレーム同士の相対的な傾きを許すオシレーション軸受。"]
      ]
    ),
    steeringCyls: P("#2563eb",
      ["Steering Cylinders", "轉向油壓缸", "Silinder Kemudi", "ステアリングシリンダー", "Vérins de direction"],
      ["Two double-acting hydraulic cylinders mounted on each side of the centre joint; extending one and retracting the other bends the machine to steer.", "裝在中間關節兩側的兩支雙作用油壓缸；一支伸出、另一支縮回，車身就折轉而轉向。", "Dua silinder hidrolik kerja ganda di kedua sisi sambungan tengah; satu memanjang dan lainnya memendek sehingga mesin menekuk untuk berbelok.", "中央関節の両側に取り付けられた2本の複動油圧シリンダー。一方が伸び他方が縮むことで車体が折れ曲がり操舵します。", "Deux vérins hydrauliques à double effet montés de chaque côté de l'articulation centrale ; l'un s'allonge et l'autre se rétracte pour plier la machine et la diriger."],
      [
        ["Two double-acting hydraulic cylinders mounted on each side of the centre joint; extending one and retracting the other bends the machine to steer.", "裝在中間關節兩側的兩支雙作用油壓缸；一支伸出、另一支縮回，車身就折轉而轉向。"],
        ["Dua silinder hidrolik kerja ganda di kedua sisi sambungan tengah; satu memanjang dan lainnya memendek sehingga mesin menekuk untuk berbelok.", "中央関節の両側に取り付けられた2本の複動油圧シリンダー。一方が伸び他方が縮むことで車体が折れ曲がり操舵します。"]
      ]
    ),
    vibExciter: P("#ea580c",
      ["Vibration Exciter (Eccentric Shaft)", "振動起振器（偏心軸）", "Eksiter Getar (Poros Eksentrik)", "起振装置（偏心軸）", "Excitateur de vibration (arbre excentrique)"],
      ["Eccentric shaft inside the front drum with fixed and movable weights, spun by a hydraulic motor; the centrifugal force vibrates the drum at about 50 Hz.", "前鋼輪內的偏心軸，帶有固定和可動配重，由液壓馬達帶動旋轉；離心力使鋼輪以約 50 Hz 振動。", "Poros eksentrik di dalam drum depan dengan beban tetap dan bergerak, diputar motor hidrolik; gaya sentrifugal menggetarkan drum sekitar 50 Hz.", "前ドラム内の偏心軸で、固定と可動のウェイトを持ち、油圧モーターで回転します。遠心力によりドラムが約50 Hzで振動します。", "Arbre excentrique dans la bille avant avec masses fixes et mobiles, entraîné par un moteur hydraulique ; la force centrifuge fait vibrer la bille à environ 50 Hz."],
      [
        ["Eccentric shaft inside the front drum with fixed and movable weights, spun by a hydraulic motor; the centrifugal force vibrates the drum at about 50 Hz.", "前鋼輪內的偏心軸，帶有固定和可動配重，由液壓馬達帶動旋轉；離心力使鋼輪以約 50 Hz 振動。"],
        ["Poros eksentrik di dalam drum depan dengan beban tetap dan bergerak, diputar motor hidrolik; gaya sentrifugal menggetarkan drum sekitar 50 Hz.", "前ドラム内の偏心軸で、固定と可動のウェイトを持ち、油圧モーターで回転します。遠心力によりドラムが約50 Hzで振動します。"]
      ]
    ),
    drumScrapers: P("#f97316",
      ["Drum Scrapers", "鋼輪刮泥板", "Pengikis Drum", "ドラムスクレーパー", "Racleurs de bille"],
      ["Spring-loaded polyurethane scraper blades in front of and behind each drum, held on arms bolted to the yoke cheeks, wiping asphalt off the drum surface.", "每個鋼輪前後各有彈簧壓緊的聚氨酯刮板，由鎖在輪架側板上的支臂固定，刮除輪面黏附的瀝青。", "Bilah pengikis poliuretan berpegas di depan dan belakang tiap drum, ditahan lengan yang dibaut pada pipi rangka, menyeka aspal dari permukaan drum.", "各ドラムの前後にあるばね付きポリウレタン製スクレーパー。ヨーク側板にボルト止めされたアームで支えられ、ドラム表面のアスファルトをかき落とします。", "Lames racleuses en polyuréthane à ressort devant et derrière chaque bille, tenues par des bras boulonnés aux joues, qui essuient l'enrobé de la surface."],
      [
        ["Spring-loaded polyurethane scraper blades in front of and behind each drum, held on arms bolted to the yoke cheeks, wiping asphalt off the drum surface.", "每個鋼輪前後各有彈簧壓緊的聚氨酯刮板，由鎖在輪架側板上的支臂固定，刮除輪面黏附的瀝青。"],
        ["Bilah pengikis poliuretan berpegas di depan dan belakang tiap drum, ditahan lengan yang dibaut pada pipi rangka, menyeka aspal dari permukaan drum.", "各ドラムの前後にあるばね付きポリウレタン製スクレーパー。ヨーク側板にボルト止めされたアームで支えられ、ドラム表面のアスファルトをかき落とします。"]
      ]
    ),
    waterSpray: P("#38bdf8",
      ["Water Tank, Pump & Spray Bars", "水箱、水泵與灑水管", "Tangki Air, Pompa & Pipa Semprot", "水タンク・ポンプ・散水パイプ", "Réservoir, pompe et rampes d'arrosage"],
      ["Plastic water tank at the rear, a water pump, and spray bars with brass nozzles above each drum that keep the drums wet so asphalt does not stick.", "車尾的塑膠水箱、水泵，以及每個鋼輪上方帶銅噴嘴的灑水管，讓鋼輪保持濕潤、瀝青不黏輪。", "Tangki air plastik di belakang, pompa air, dan pipa semprot dengan nosel kuningan di atas tiap drum yang menjaga drum tetap basah agar aspal tidak menempel.", "後部の樹脂製水タンク、水ポンプ、各ドラム上の真ちゅうノズル付き散水パイプがドラムを湿らせ、アスファルトの付着を防ぎます。", "Réservoir d'eau en plastique à l'arrière, pompe à eau et rampes à buses en laiton au-dessus de chaque bille qui gardent les billes humides pour que l'enrobé ne colle pas."],
      [
        ["Plastic water tank at the rear, a water pump, and spray bars with brass nozzles above each drum that keep the drums wet so asphalt does not stick.", "車尾的塑膠水箱、水泵，以及每個鋼輪上方帶銅噴嘴的灑水管，讓鋼輪保持濕潤、瀝青不黏輪。"],
        ["Tangki air plastik di belakang, pompa air, dan pipa semprot dengan nosel kuningan di atas tiap drum yang menjaga drum tetap basah agar aspal tidak menempel.", "後部の樹脂製水タンク、水ポンプ、各ドラム上の真ちゅうノズル付き散水パイプがドラムを湿らせ、アスファルトの付着を防ぎます。"]
      ]
    ),
    ropsCab: P("#f2b705",
      ["ROPS Frame & Operator Platform", "ROPS 防滾架與操作平台", "Rangka ROPS & Platform Operator", "ROPSフレームと運転台", "Arceau ROPS et plateforme de conduite"],
      ["Operator platform with floor plate, handrails and access steps, protected by a bolted rollover protective structure (ROPS) with a roof.", "操作平台有地板、扶手和踏階，上方是用螺栓固定、附頂棚的防滾保護架（ROPS）。", "Platform operator dengan lantai, pegangan, dan tangga akses, dilindungi struktur pelindung terguling (ROPS) beratap yang dibaut.", "床板・手すり・昇降ステップを備えた運転台で、屋根付きの転倒時保護構造（ROPS）がボルトで固定されています。", "Plateforme de conduite avec plancher, mains courantes et marches, protégée par un arceau de sécurité (ROPS) boulonné avec toit."],
      [
        ["Operator platform with floor plate, handrails and access steps, protected by a bolted rollover protective structure (ROPS) with a roof.", "操作平台有地板、扶手和踏階，上方是用螺栓固定、附頂棚的防滾保護架（ROPS）。"],
        ["Platform operator dengan lantai, pegangan, dan tangga akses, dilindungi struktur pelindung terguling (ROPS) beratap yang dibaut.", "床板・手すり・昇降ステップを備えた運転台で、屋根付きの転倒時保護構造（ROPS）がボルトで固定されています。"]
      ]
    ),
    engineHood: P("#d99a04",
      ["Engine Hood & Diesel Engine", "引擎蓋與柴油引擎", "Kap Mesin & Mesin Diesel", "エンジンフードとディーゼルエンジン", "Capot et moteur diesel"],
      ["Hinged rear hood with cooling louvres covering the diesel engine, radiator and fan, with the exhaust stack on top.", "鉸接式後引擎蓋，有散熱百葉，蓋住柴油引擎、水箱和風扇，頂部有排氣管。", "Kap belakang berengsel dengan kisi pendingin yang menutupi mesin diesel, radiator, dan kipas, dengan pipa knalpot di atasnya.", "冷却ルーバー付きの後開きフードがディーゼルエンジン、ラジエーター、ファンを覆い、上部に排気管があります。", "Capot arrière à charnières avec ouïes de refroidissement couvrant le moteur diesel, le radiateur et le ventilateur, avec l'échappement sur le dessus."],
      [
        ["Hinged rear hood with cooling louvres covering the diesel engine, radiator and fan, with the exhaust stack on top.", "鉸接式後引擎蓋，有散熱百葉，蓋住柴油引擎、水箱和風扇，頂部有排氣管。"],
        ["Kap belakang berengsel dengan kisi pendingin yang menutupi mesin diesel, radiator, dan kipas, dengan pipa knalpot di atasnya.", "冷却ルーバー付きの後開きフードがディーゼルエンジン、ラジエーター、ファンを覆い、上部に排気管があります。"]
      ]
    ),
    hydroMotor: P("#1f2937",
      ["Hydrostatic Drive Motors & Pump", "靜液壓驅動馬達與泵", "Motor & Pompa Penggerak Hidrostatik", "油圧駆動モーターとポンプ", "Moteurs et pompe hydrostatiques"],
      ["Hydraulic drum-drive motors flanged to the yoke cheeks and coupled to the drum hubs, fed by the hydrostatic travel pump through hoses.", "以法蘭鎖在輪架側板上、連到鋼輪輪轂的液壓驅動馬達，由靜液壓行走泵經油管供油。", "Motor penggerak drum hidrolik yang dipasang flensa pada pipi rangka dan dikopel ke hub drum, disuplai pompa jalan hidrostatik melalui selang.", "ヨーク側板にフランジ止めされドラムハブに連結された油圧ドラム駆動モーター。ホースを通じて走行用油圧ポンプから油が供給されます。", "Moteurs hydrauliques d'entraînement des billes bridés sur les joues et accouplés aux moyeux, alimentés par la pompe hydrostatique via des flexibles."],
      [
        ["Hydraulic drum-drive motors flanged to the yoke cheeks and coupled to the drum hubs, fed by the hydrostatic travel pump through hoses.", "以法蘭鎖在輪架側板上、連到鋼輪輪轂的液壓驅動馬達，由靜液壓行走泵經油管供油。"],
        ["Motor penggerak drum hidrolik yang dipasang flensa pada pipi rangka dan dikopel ke hub drum, disuplai pompa jalan hidrostatik melalui selang.", "ヨーク側板にフランジ止めされドラムハブに連結された油圧ドラム駆動モーター。ホースを通じて走行用油圧ポンプから油が供給されます。"]
      ]
    ),
    drumYokes: P("#f2b705",
      ["Front & Rear Frames and Drum Yokes", "前後車架與鋼輪輪架", "Rangka Depan & Belakang dan Rangka Drum", "前後フレームとドラムヨーク", "Châssis avant et arrière et chapes de bille"],
      ["Welded steel front and rear frames with fork-shaped yokes whose side cheeks carry the drum bearings, cross beams, bumpers and tow eyes.", "焊接鋼製前後車架，叉形輪架的側板承載鋼輪軸承，並有橫樑、保險桿和拖曳環。", "Rangka baja las depan dan belakang dengan rangka garpu yang pipi sampingnya menumpu bantalan drum, balok silang, bemper, dan mata derek.", "溶接鋼製の前後フレームとフォーク状ヨーク。側板がドラム軸受を支え、クロスビーム、バンパー、牽引フックを備えます。", "Châssis avant et arrière en acier soudé avec chapes en fourche dont les joues portent les paliers de bille, traverses, pare-chocs et anneaux de remorquage."],
      [
        ["Welded steel front and rear frames with fork-shaped yokes whose side cheeks carry the drum bearings, cross beams, bumpers and tow eyes.", "焊接鋼製前後車架，叉形輪架的側板承載鋼輪軸承，並有橫樑、保險桿和拖曳環。"],
        ["Rangka baja las depan dan belakang dengan rangka garpu yang pipi sampingnya menumpu bantalan drum, balok silang, bemper, dan mata derek.", "溶接鋼製の前後フレームとフォーク状ヨーク。側板がドラム軸受を支え、クロスビーム、バンパー、牽引フックを備えます。"]
      ]
    ),
    operatorStation: P("#334155",
      ["Operator Seat, Steering Wheel & Controls", "駕駛座、方向盤與操縱裝置", "Kursi Operator, Roda Kemudi & Kontrol", "運転席・ステアリング・操作レバー", "Siège, volant et commandes"],
      ["Cushioned seat on slide rails, steering wheel on a column, travel lever and console; turning the wheel moves the steering cylinders at the centre joint.", "滑軌上的軟墊座椅、轉向柱上的方向盤、行走操縱桿和控制台；轉動方向盤就會推動中間關節的轉向油壓缸。", "Kursi empuk di atas rel geser, roda kemudi pada kolom, tuas jalan, dan konsol; memutar roda menggerakkan silinder kemudi di sambungan tengah.", "スライドレール上のクッション付き座席、コラム上のステアリングホイール、走行レバーとコンソール。ハンドルを回すと中央関節のステアリングシリンダーが動きます。", "Siège rembourré sur glissières, volant sur colonne, levier d'avancement et console ; tourner le volant actionne les vérins de direction de l'articulation centrale."],
      [
        ["Cushioned seat on slide rails, steering wheel on a column, travel lever and console; turning the wheel moves the steering cylinders at the centre joint.", "滑軌上的軟墊座椅、轉向柱上的方向盤、行走操縱桿和控制台；轉動方向盤就會推動中間關節的轉向油壓缸。"],
        ["Kursi empuk di atas rel geser, roda kemudi pada kolom, tuas jalan, dan konsol; memutar roda menggerakkan silinder kemudi di sambungan tengah.", "スライドレール上のクッション付き座席、コラム上のステアリングホイール、走行レバーとコンソール。ハンドルを回すと中央関節のステアリングシリンダーが動きます。"]
      ]
    )
  },
};
// ── v95: Motor Grader (平地機 — CAT 140 style articulated motor grader) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("motorGrader")) cat.mechanisms.push("motorGrader");
}
MECHS.motorGrader = {
  icon: "🚜", color: "#eab308",
  name: L("Motor Grader", "平地機", "Motor Grader", "モーターグレーダー（平地機）", "Niveleuse"),
  summary: L("A motor grader (CAT 140 style) shapes roads with a long moldboard hung under an arched gooseneck frame. The rear engine drives tandem bogies, the front wheels steer and lean, and the frame bends at an articulation joint. A circle drive turns the blade to set its angle, while lift, side-shift and pitch cylinders set the cutting depth and cross slope. A front scarifier loosens hard surfaces and a rear ripper breaks up compacted ground. The angled blade rolls cut material sideways into a windrow, the front wheels steer around kingpins, and the finished surface gets the camber and gradient set by the design.", "平地機（如 CAT 140 構型）用懸掛在拱形鵝頸主樑下的長刮刀整平路面。後置引擎驅動後串聯驅動輪，前輪負責轉向並可傾斜，車架在鉸接關節處折轉。迴轉驅動裝置轉動轉盤，設定刮刀角度；升降、側移和俯仰油壓缸則決定切削深度與橫坡。前方的耙土器鬆開堅硬路面，後方的鬆土器翻開壓實的地面。", "Motor grader (tipe CAT 140) membentuk jalan dengan bilah panjang yang digantung di bawah rangka leher angsa melengkung. Mesin belakang menggerakkan bogie tandem, roda depan membelok dan miring, dan rangka menekuk pada sambungan artikulasi. Penggerak lingkaran memutar bilah untuk mengatur sudutnya, sedangkan silinder angkat, geser samping, dan pitch mengatur kedalaman potong dan kemiringan melintang. Scarifier depan menggemburkan permukaan keras dan ripper belakang membongkar tanah padat.", "モーターグレーダー（CAT 140 型）は、アーチ状のグースネック・フレームの下に吊られた長いモールドボードで道路を整形します。後部エンジンがタンデム装置を駆動し、前輪は操舵と傾斜を行い、フレームはアーティキュレート関節で折れ曲がります。サークル駆動がブレードを回して角度を決め、昇降・横送り・ピッチのシリンダーが切削深さと横断勾配を決めます。前部スカリファイアが硬い路面をほぐし、後部リッパーが締め固まった地面を砕きます。", "Une niveleuse (type CAT 140) façonne les routes avec une longue lame suspendue sous un châssis en col de cygne arqué. Le moteur arrière entraîne les bogies tandem, les roues avant braquent et s'inclinent, et le châssis se plie à une articulation. L'entraînement de la couronne fait tourner la lame pour régler son angle, tandis que les vérins de levage, de déport et d'inclinaison règlent la profondeur de coupe et le dévers. Un scarificateur avant ameublit les surfaces dures et un ripper arrière casse le sol compacté."),
  facts: [
    L("Leaning the front wheels toward the turn offsets the side force from the angled blade, so the grader holds a straight line.", "把前輪往轉彎方向傾斜，可以抵消斜置刮刀產生的側向力，讓平地機保持直線行駛。", "Memiringkan roda depan ke arah belokan mengimbangi gaya samping dari bilah miring, sehingga grader tetap berjalan lurus.", "前輪を曲がる方向へ傾けると、斜めのブレードによる横力が打ち消され、グレーダーは直進を保てます。", "Incliner les roues avant vers le virage compense la force latérale de la lame oblique, et la niveleuse garde une trajectoire droite."),
    L("Articulating the frame lets the tandem wheels track inside the front wheels, which tightens the turning radius and allows crab steering.", "車架鉸接後，後串聯輪可以走在前輪內側，縮小轉彎半徑，也能進行蟹行。", "Mengartikulasikan rangka membuat roda tandem melacak di dalam roda depan, memperkecil radius belok dan memungkinkan kemudi kepiting.", "フレームをアーティキュレートすると、タンデム輪が前輪より内側を通り、回転半径が小さくなり、クラブ走行もできます。", "L'articulation du châssis permet aux roues tandem de passer à l'intérieur des roues avant, ce qui réduit le rayon de braquage et permet la marche en crabe."),
    L("The moldboard can be turned, lifted, shifted sideways and pitched, so one machine can cut ditches, spread gravel and finish a crown.", "刮刀可以旋轉、升降、側移和俯仰，所以一台平地機就能挖溝、鋪平礫石並整出路面拱度。", "Bilah dapat diputar, diangkat, digeser ke samping, dan dimiringkan, sehingga satu mesin dapat menggali parit, menyebar kerikil, dan membentuk mahkota jalan.", "モールドボードは回転・昇降・横送り・ピッチができるので、1台で溝掘り、砂利の敷きならし、路面クラウンの仕上げができます。", "La lame peut tourner, monter, se déporter et s'incliner, si bien qu'une seule machine peut creuser des fossés, étaler le gravier et finir un bombement.")
  ],
  steps: [
    S(
      ["Engine Drives the Tandem Wheels", "引擎驅動後串聯輪", "Mesin Menggerakkan Roda Tandem", "エンジンがタンデム輪を駆動", "Le moteur entraîne les roues tandem"],
      ["The diesel engine at the rear drives the transmission and the tandem bogies. Chains inside each tandem case turn both wheels on that side, giving traction on loose ground.", "後方的柴油引擎驅動變速箱和後串聯輪架，每個串聯箱內的鏈條帶動同側的兩個車輪，在鬆軟地面上提供牽引力。", "Mesin diesel di belakang menggerakkan transmisi dan bogie tandem. Rantai di dalam setiap kotak tandem memutar kedua roda di sisi itu, memberi traksi di tanah gembur.", "後部のディーゼルエンジンが変速機とタンデム装置を駆動します。各タンデムケース内のチェーンが同じ側の2輪を回し、柔らかい地面でも牽引力を生みます。", "Le moteur diesel arrière entraîne la transmission et les bogies tandem. Des chaînes dans chaque carter tandem font tourner les deux roues de ce côté, ce qui donne de l'adhérence sur sol meuble."]
    ),
    S(
      ["Front Wheels Steer and Lean", "前輪轉向並傾斜", "Roda Depan Membelok dan Miring", "前輪の操舵と傾斜", "Les roues avant braquent et s'inclinent"],
      ["The front wheels steer on kingpins, and a lean cylinder tilts them sideways. Leaning the wheels counters the side push of the angled blade.", "前輪繞著主銷轉向，傾斜油壓缸讓前輪向側邊傾斜。車輪傾斜可以抵消斜置刮刀的側向推力。", "Roda depan membelok pada kingpin, dan silinder kemiringan memiringkannya ke samping. Memiringkan roda mengimbangi dorongan samping bilah miring.", "前輪はキングピンを軸に操舵し、傾斜シリンダーが前輪を横に傾けます。車輪を傾けることで、斜めのブレードの横押しに対抗します。", "Les roues avant braquent autour des pivots de fusée, et un vérin d'inclinaison les penche latéralement. Cette inclinaison contre la poussée latérale de la lame oblique."]
    ),
    S(
      ["Articulated Frame Steering", "鉸接車架轉向", "Kemudi Rangka Artikulasi", "アーティキュレート・フレーム操舵", "Direction par châssis articulé"],
      ["Two hydraulic cylinders bend the frame at the vertical articulation pin behind the cab. The rear tandems then follow inside the front-wheel track, so the long machine turns tightly.", "兩支油壓缸讓車架在駕駛室後方的垂直鉸接銷處折轉。後串聯輪因此走在前輪軌跡內側，讓這台長車能小半徑轉彎。", "Dua silinder hidrolik menekuk rangka pada pin artikulasi vertikal di belakang kabin. Bogie tandem belakang lalu mengikuti di dalam jejak roda depan, sehingga mesin panjang ini berbelok tajam.", "2本の油圧シリンダーが、キャブ後方の垂直なアーティキュレート・ピンでフレームを曲げます。後部タンデムは前輪の軌跡の内側を通るので、長い車体でも小さく曲がれます。", "Deux vérins hydrauliques plient le châssis autour de l'axe d'articulation vertical derrière la cabine. Les tandems arrière suivent alors à l'intérieur de la trace des roues avant, et la longue machine tourne court."]
    ),
    S(
      ["Circle Drive Angles the Blade", "迴轉驅動裝置調整刮刀角度", "Penggerak Lingkaran Mengatur Sudut Bilah", "サークル駆動でブレード角度を調整", "La couronne règle l'angle de la lame"],
      ["A hydraulic motor turns a pinion that drives the internal teeth of the circle. The moldboard, carried by the circle, rotates to set the blade angle that rolls material sideways.", "液壓馬達轉動小齒輪，帶動轉盤的內齒。由轉盤承載的刮刀隨之旋轉，設定把材料推向側邊的刮刀角度。", "Motor hidrolik memutar pinion yang menggerakkan gigi dalam lingkaran. Bilah yang ditumpu lingkaran ikut berputar untuk mengatur sudut bilah yang menggulung material ke samping.", "油圧モーターがピニオンを回し、サークルの内歯を駆動します。サークルに支えられたモールドボードが回転し、材料を横へ転がすブレード角度を決めます。", "Un moteur hydraulique fait tourner un pignon qui entraîne la denture intérieure de la couronne. La lame, portée par la couronne, pivote pour régler l'angle qui fait rouler le matériau sur le côté."]
    ),
    S(
      ["Lift, Side-Shift and Pitch", "升降、側移與俯仰", "Angkat, Geser Samping, dan Pitch", "昇降・横送り・ピッチ", "Levage, déport et inclinaison"],
      ["Two blade-lift cylinders raise or lower each end of the blade to set depth and cross slope. A side-shift cylinder moves the blade along its rails, and the pitch linkage tips it forward or back.", "兩支刮刀升降油壓缸分別升降刮刀兩端，設定切削深度與橫坡。側移油壓缸讓刮刀沿滑軌左右移動，俯仰連桿則讓刮刀向前或向後傾。", "Dua silinder angkat bilah menaikkan atau menurunkan tiap ujung bilah untuk mengatur kedalaman dan kemiringan melintang. Silinder geser samping menggerakkan bilah di sepanjang relnya, dan linkage pitch memiringkannya ke depan atau belakang.", "2本のブレード昇降シリンダーがブレードの両端を上下させ、切削深さと横断勾配を決めます。横送りシリンダーがブレードをレールに沿って動かし、ピッチリンクが前後に傾けます。", "Deux vérins de levage montent ou descendent chaque extrémité de la lame pour régler la profondeur et le dévers. Un vérin de déport déplace la lame le long de ses rails, et la tringlerie d'inclinaison la bascule vers l'avant ou l'arrière."]
    ),
    S(
      ["Scarifier, Ripper and Final Grade", "耙土器、鬆土器與最終整平", "Scarifier, Ripper, dan Perataan Akhir", "スカリファイア、リッパーと仕上げ整地", "Scarificateur, ripper et nivellement final"],
      ["The front scarifier drops its teeth to loosen hard-packed surfaces, and the rear ripper breaks compacted ground. The moldboard then spreads the loose material into a smooth grade.", "前方耙土器放下耙齒，鬆開壓實的路面；後方鬆土器翻開堅硬的地面。接著刮刀把鬆散的材料鋪成平整的坡面。", "Scarifier depan menurunkan giginya untuk menggemburkan permukaan padat, dan ripper belakang membongkar tanah yang memadat. Bilah lalu menyebar material lepas menjadi permukaan yang rata.", "前部スカリファイアが爪を下ろして固い路面をほぐし、後部リッパーが締め固まった地面を砕きます。その後モールドボードがほぐれた材料を広げ、滑らかな勾配に仕上げます。", "Le scarificateur avant abaisse ses dents pour ameublir les surfaces tassées, et le ripper arrière casse le sol compacté. La lame étale ensuite le matériau meuble en un nivellement régulier."]
    )
  ],
  bi: {
    analogy: ["把平地機想像成「一把可以轉角度的大刮刀」：就像用尺把桌上一堆沙子刮平，尺斜著推，沙子就會往旁邊滾；平地機的刮刀也能轉向、升降和側移，把路面刮成平整的斜坡。", "Think of a motor grader as a big scraper blade that can turn: like using a ruler to level a pile of sand on a table, tilting the ruler makes the sand roll sideways, and the grader's blade can also turn, lift and shift to scrape the road into a smooth slope."],
    glossary: [["平地機", "motor grader", "用中間刮刀整平路面的工程車", "construction machine that levels roads with a blade mounted between its axles"], ["刮刀", "moldboard", "平地機中間用來切削和推送土料的長弧形刀板", "long curved blade under a grader that cuts and moves material"], ["鵝頸主樑", "gooseneck frame", "從前軸拱起跨過刮刀的長主樑", "long arched main frame that rises over the blade from the front axle"], ["轉盤", "circle", "承載刮刀、可旋轉以改變刀板角度的大圓環", "large ring that carries the blade and rotates to change its angle"], ["鉸接關節", "articulation joint", "連接前後車架、讓車身折轉的垂直銷軸", "vertical-pin joint between front and rear frames that lets the machine bend"], ["串聯驅動輪", "tandem drive", "車尾兩側各有兩個車輪、以鏈條連動的驅動裝置", "rear drive unit with two chain-linked wheels on each side"], ["車輪傾斜", "wheel lean", "前輪向側邊傾斜以抵消刮刀側向力", "sideways tilt of the front wheels that counters the blade's side force"], ["側移", "side-shift", "刮刀沿滑軌向左或向右移動", "moving the blade left or right along its slide rails"], ["橫坡", "cross slope", "路面橫向的傾斜度，用來排水", "sideways slope of a road surface, used for drainage"], ["鬆土器", "ripper", "裝在車尾、用鋼齒翻開堅硬地面的裝置", "rear-mounted set of steel shanks that breaks up hard ground"]],
  },
  parts: {
    frontAxle: P("#d99a04",
      ["Front Steer Axle & Leaning Wheels", "前轉向軸與傾斜車輪", "Gandar Kemudi Depan & Roda Miring", "前部ステアリング車軸と傾斜輪", "Essieu directeur avant et roues inclinables"],
      ["The front axle beam pivots under the nose of the gooseneck. Kingpins let the wheels steer, and a lean linkage tilts both wheels sideways.", "前軸樑在鵝頸主樑前端下方擺動。主銷讓車輪轉向，傾斜連桿讓兩個前輪向側邊傾斜。", "Balok gandar depan berputar di bawah hidung leher angsa. Kingpin membuat roda membelok, dan linkage kemiringan memiringkan kedua roda ke samping.", "前車軸ビームはグースネック前端の下で揺れます。キングピンで車輪が操舵し、傾斜リンクが両前輪を横に傾けます。", "La poutre d'essieu avant pivote sous le nez du col de cygne. Les pivots de fusée permettent aux roues de braquer, et une tringlerie incline les deux roues latéralement."],
      [
        ["The front axle beam pivots under the nose of the gooseneck. Kingpins let the wheels steer, and a lean linkage tilts both wheels sideways.", "前軸樑在鵝頸主樑前端下方擺動。主銷讓車輪轉向，傾斜連桿讓兩個前輪向側邊傾斜。"],
        ["Balok gandar depan berputar di bawah hidung leher angsa. Kingpin membuat roda membelok, dan linkage kemiringan memiringkan kedua roda ke samping.", "前軸樑在鵝頸主樑前端下方擺動。主銷讓車輪轉向，傾斜連桿讓兩個前輪向側邊傾斜。"]
      ]
    ),
    mainframe: P("#f2b705",
      ["Arched Gooseneck Mainframe", "拱形鵝頸主樑", "Rangka Utama Leher Angsa", "アーチ状グースネック・メインフレーム", "Châssis principal en col de cygne"],
      ["The long mainframe arches up from the articulation joint, spans over the blade and drops to the front axle, leaving room for the circle and moldboard.", "長主樑從鉸接關節向上拱起，跨過刮刀後下降到前軸，為轉盤和刮刀留下空間。", "Rangka utama yang panjang melengkung naik dari sambungan artikulasi, melintasi bilah dan turun ke gandar depan, menyisakan ruang untuk lingkaran dan bilah.", "長いメインフレームはアーティキュレート関節からアーチ状に立ち上がり、ブレードの上をまたいで前車軸へ下がるので、サークルとモールドボードの空間が確保されます。", "Le long châssis principal monte en arc depuis l'articulation, passe au-dessus de la lame et redescend vers l'essieu avant, laissant la place à la couronne et à la lame."],
      [
        ["The long mainframe arches up from the articulation joint, spans over the blade and drops to the front axle, leaving room for the circle and moldboard.", "長主樑從鉸接關節向上拱起，跨過刮刀後下降到前軸，為轉盤和刮刀留下空間。"],
        ["Rangka utama yang panjang melengkung naik dari sambungan artikulasi, melintasi bilah dan turun ke gandar depan, menyisakan ruang untuk lingkaran dan bilah.", "長主樑從鉸接關節向上拱起，跨過刮刀後下降到前軸，為轉盤和刮刀留下空間。"]
      ]
    ),
    articulationJoint: P("#e5e7eb",
      ["Articulation Joint", "鉸接關節", "Sambungan Artikulasi", "アーティキュレート関節", "Articulation"],
      ["A vertical pin with spherical bearings joins the front and rear frames. Two hydraulic cylinders push the frames to bend left or right.", "垂直銷軸配合球面軸承連接前後車架，兩支油壓缸推動車架向左或向右折轉。", "Pin vertikal dengan bantalan sferis menghubungkan rangka depan dan belakang. Dua silinder hidrolik mendorong rangka untuk menekuk ke kiri atau kanan.", "球面軸受を備えた垂直ピンが前後のフレームをつなぎます。2本の油圧シリンダーがフレームを押して左右に曲げます。", "Un axe vertical à rotules relie les châssis avant et arrière. Deux vérins poussent les châssis pour les plier à gauche ou à droite."],
      [
        ["A vertical pin with spherical bearings joins the front and rear frames. Two hydraulic cylinders push the frames to bend left or right.", "垂直銷軸配合球面軸承連接前後車架，兩支油壓缸推動車架向左或向右折轉。"],
        ["Pin vertikal dengan bantalan sferis menghubungkan rangka depan dan belakang. Dua silinder hidrolik mendorong rangka untuk menekuk ke kiri atau kanan.", "垂直銷軸配合球面軸承連接前後車架，兩支油壓缸推動車架向左或向右折轉。"]
      ]
    ),
    tandemDrives: P("#27272a",
      ["Tandem Rear Drive Bogies", "後串聯驅動輪", "Bogie Penggerak Tandem Belakang", "後部タンデム駆動装置", "Bogies tandem arrière"],
      ["Each side has a tandem case with two driven wheels linked by chains, pivoting on the rear axle housing so the wheels follow uneven ground.", "兩側各有一個串聯箱，內有兩個以鏈條連動的驅動輪；串聯箱繞後軸殼擺動，讓車輪貼合不平地面。", "Setiap sisi memiliki kotak tandem dengan dua roda penggerak yang dihubungkan rantai, berputar pada rumah gandar belakang agar roda mengikuti tanah yang tidak rata.", "両側にチェーンで連動する2つの駆動輪を収めたタンデムケースがあり、後車軸ハウジングを軸に揺動して凹凸に追従します。", "Chaque côté a un carter tandem avec deux roues motrices reliées par chaînes, pivotant sur le carter de pont arrière pour suivre un sol irrégulier."],
      [
        ["Each side has a tandem case with two driven wheels linked by chains, pivoting on the rear axle housing so the wheels follow uneven ground.", "兩側各有一個串聯箱，內有兩個以鏈條連動的驅動輪；串聯箱繞後軸殼擺動，讓車輪貼合不平地面。"],
        ["Setiap sisi memiliki kotak tandem dengan dua roda penggerak yang dihubungkan rantai, berputar pada rumah gandar belakang agar roda mengikuti tanah yang tidak rata.", "兩側各有一個串聯箱，內有兩個以鏈條連動的驅動輪；串聯箱繞後軸殼擺動，讓車輪貼合不平地面。"]
      ]
    ),
    engineHood: P("#f2b705",
      ["Diesel Engine", "柴油引擎", "Mesin Diesel", "ディーゼルエンジン", "Moteur diesel"],
      ["The diesel engine sits under the rear hood behind the cab, with side louvres, a rear grille, an exhaust stack and an air precleaner.", "柴油引擎位於駕駛室後方的引擎蓋下，配有側面百葉、後格柵、排氣管和空氣預濾器。", "Mesin diesel berada di bawah kap belakang di belakang kabin, dengan kisi samping, gril belakang, pipa knalpot, dan pra-pembersih udara.", "ディーゼルエンジンはキャブ後方のフード下にあり、側面ルーバー、後部グリル、排気管、エア・プレクリーナーを備えます。", "Le moteur diesel se trouve sous le capot arrière derrière la cabine, avec des persiennes latérales, une grille arrière, un échappement et un préfiltre à air."],
      [
        ["The diesel engine sits under the rear hood behind the cab, with side louvres, a rear grille, an exhaust stack and an air precleaner.", "柴油引擎位於駕駛室後方的引擎蓋下，配有側面百葉、後格柵、排氣管和空氣預濾器。"],
        ["Mesin diesel berada di bawah kap belakang di belakang kabin, dengan kisi samping, gril belakang, pipa knalpot, dan pra-pembersih udara.", "柴油引擎位於駕駛室後方的引擎蓋下，配有側面百葉、後格柵、排氣管和空氣預濾器。"]
      ]
    ),
    ropsCab: P("#334155",
      ["ROPS Cab", "ROPS 駕駛室", "Kabin ROPS", "ROPS キャブ", "Cabine ROPS"],
      ["The enclosed cab has a rollover-protective frame, glass all round, a seat, steering wheel and control levers for the blade.", "封閉式駕駛室有防翻滾保護架、四周玻璃、座椅、方向盤和刮刀控制桿。", "Kabin tertutup memiliki rangka pelindung terguling, kaca di sekeliling, kursi, roda kemudi, dan tuas kontrol bilah.", "密閉キャブには転倒時保護構造、周囲のガラス、座席、ハンドル、ブレード操作用レバーがあります。", "La cabine fermée a une structure de protection contre le retournement, des vitres tout autour, un siège, un volant et des leviers de commande de la lame."],
      [
        ["The enclosed cab has a rollover-protective frame, glass all round, a seat, steering wheel and control levers for the blade.", "封閉式駕駛室有防翻滾保護架、四周玻璃、座椅、方向盤和刮刀控制桿。"],
        ["Kabin tertutup memiliki rangka pelindung terguling, kaca di sekeliling, kursi, roda kemudi, dan tuas kontrol bilah.", "封閉式駕駛室有防翻滾保護架、四周玻璃、座椅、方向盤和刮刀控制桿。"]
      ]
    ),
    drawbar: P("#f2b705",
      ["Drawbar", "牽引架", "Drawbar", "ドローバー", "Barre de traction"],
      ["The A-shaped drawbar hangs from a ball joint at the front of the frame and carries the circle and blade below the gooseneck.", "A 字形牽引架懸掛在車架前端的球接頭上，在鵝頸主樑下方承載轉盤和刮刀。", "Drawbar berbentuk A menggantung dari sambungan bola di depan rangka dan menumpu lingkaran serta bilah di bawah leher angsa.", "A 形のドローバーはフレーム前部のボールジョイントから吊り下がり、グースネックの下でサークルとブレードを支えます。", "La barre de traction en A est suspendue à une rotule à l'avant du châssis et porte la couronne et la lame sous le col de cygne."],
      [
        ["The A-shaped drawbar hangs from a ball joint at the front of the frame and carries the circle and blade below the gooseneck.", "A 字形牽引架懸掛在車架前端的球接頭上，在鵝頸主樑下方承載轉盤和刮刀。"],
        ["Drawbar berbentuk A menggantung dari sambungan bola di depan rangka dan menumpu lingkaran serta bilah di bawah leher angsa.", "A 字形牽引架懸掛在車架前端的球接頭上，在鵝頸主樑下方承載轉盤和刮刀。"]
      ]
    ),
    circleDrive: P("#b45309",
      ["Circle & Circle Drive", "轉盤與迴轉驅動裝置", "Lingkaran & Penggerak Lingkaran", "サークルとサークル駆動", "Couronne et entraînement"],
      ["The circle is a large ring with internal gear teeth, held by shoes on the drawbar. A hydraulic motor and pinion rotate it to angle the blade.", "轉盤是帶內齒的大圓環，由牽引架上的滑座固定。液壓馬達和小齒輪使它旋轉，調整刮刀角度。", "Lingkaran adalah cincin besar dengan gigi dalam, ditahan sepatu pada drawbar. Motor hidrolik dan pinion memutarnya untuk mengatur sudut bilah.", "サークルは内歯を持つ大きなリングで、ドローバーのシューで保持されます。油圧モーターとピニオンがこれを回してブレード角度を変えます。", "La couronne est un grand anneau à denture intérieure, maintenu par des patins sur la barre de traction. Un moteur hydraulique et un pignon la font tourner pour orienter la lame."],
      [
        ["The circle is a large ring with internal gear teeth, held by shoes on the drawbar. A hydraulic motor and pinion rotate it to angle the blade.", "轉盤是帶內齒的大圓環，由牽引架上的滑座固定。液壓馬達和小齒輪使它旋轉，調整刮刀角度。"],
        ["Lingkaran adalah cincin besar dengan gigi dalam, ditahan sepatu pada drawbar. Motor hidrolik dan pinion memutarnya untuk mengatur sudut bilah.", "轉盤是帶內齒的大圓環，由牽引架上的滑座固定。液壓馬達和小齒輪使它旋轉，調整刮刀角度。"]
      ]
    ),
    moldboard: P("#a8b2bd",
      ["Moldboard", "刮刀（刀板）", "Bilah (Moldboard)", "モールドボード", "Lame"],
      ["The curved moldboard has a replaceable cutting edge and slides sideways on rails. Pitch brackets let it tip forward or back.", "弧形刮刀裝有可更換的刀刃，可沿滑軌左右滑動；俯仰支架讓它向前或向後傾。", "Bilah melengkung memiliki mata pisau yang dapat diganti dan bergeser ke samping pada rel. Braket pitch membuatnya miring ke depan atau belakang.", "湾曲したモールドボードには交換式のカッティングエッジがあり、レール上を横にスライドします。ピッチブラケットで前後に傾きます。", "La lame courbe a un bord de coupe remplaçable et coulisse latéralement sur des rails. Des supports d'inclinaison la font basculer vers l'avant ou l'arrière."],
      [
        ["The curved moldboard has a replaceable cutting edge and slides sideways on rails. Pitch brackets let it tip forward or back.", "弧形刮刀裝有可更換的刀刃，可沿滑軌左右滑動；俯仰支架讓它向前或向後傾。"],
        ["Bilah melengkung memiliki mata pisau yang dapat diganti dan bergeser ke samping pada rel. Braket pitch membuatnya miring ke depan atau belakang.", "弧形刮刀裝有可更換的刀刃，可沿滑軌左右滑動；俯仰支架讓它向前或向後傾。"]
      ]
    ),
    bladeLiftCyls: P("#2563eb",
      ["Blade Lift & Side-Shift Cylinders", "刮刀升降與側移油壓缸", "Silinder Angkat & Geser Bilah", "ブレード昇降・横送りシリンダー", "Vérins de levage et de déport"],
      ["Two lift cylinders hang from the saddle on the gooseneck to the circle, and a centre-shift cylinder moves the drawbar sideways.", "兩支升降油壓缸從鵝頸主樑上的鞍座垂下連到轉盤，中央側移油壓缸則讓牽引架左右移動。", "Dua silinder angkat menggantung dari sadel pada leher angsa ke lingkaran, dan silinder geser tengah menggerakkan drawbar ke samping.", "2本の昇降シリンダーがグースネック上のサドルからサークルへ下がり、センターシフト・シリンダーがドローバーを横に動かします。", "Deux vérins de levage descendent de la selle du col de cygne vers la couronne, et un vérin de déport central déplace la barre de traction latéralement."],
      [
        ["Two lift cylinders hang from the saddle on the gooseneck to the circle, and a centre-shift cylinder moves the drawbar sideways.", "兩支升降油壓缸從鵝頸主樑上的鞍座垂下連到轉盤，中央側移油壓缸則讓牽引架左右移動。"],
        ["Dua silinder angkat menggantung dari sadel pada leher angsa ke lingkaran, dan silinder geser tengah menggerakkan drawbar ke samping.", "兩支升降油壓缸從鵝頸主樑上的鞍座垂下連到轉盤，中央側移油壓缸則讓牽引架左右移動。"]
      ]
    ),
    scarifier: P("#ea580c",
      ["Front Scarifier", "前耙土器", "Scarifier Depan", "前部スカリファイア", "Scarificateur avant"],
      ["The scarifier hangs under the gooseneck ahead of the blade. Its row of steel teeth drops to break up hard-packed surfaces.", "耙土器懸掛在刮刀前方的鵝頸主樑下，一排鋼齒放下後可破碎壓實的路面。", "Scarifier menggantung di bawah leher angsa di depan bilah. Deretan gigi bajanya turun untuk menghancurkan permukaan yang padat.", "スカリファイアはブレード前方のグースネック下に吊られ、鋼の爪の列を下ろして固い路面を砕きます。", "Le scarificateur est suspendu sous le col de cygne devant la lame. Sa rangée de dents en acier descend pour briser les surfaces tassées."],
      [
        ["The scarifier hangs under the gooseneck ahead of the blade. Its row of steel teeth drops to break up hard-packed surfaces.", "耙土器懸掛在刮刀前方的鵝頸主樑下，一排鋼齒放下後可破碎壓實的路面。"],
        ["Scarifier menggantung di bawah leher angsa di depan bilah. Deretan gigi bajanya turun untuk menghancurkan permukaan yang padat.", "耙土器懸掛在刮刀前方的鵝頸主樑下，一排鋼齒放下後可破碎壓實的路面。"]
      ]
    ),
    rearRipper: P("#f97316",
      ["Rear Ripper", "後鬆土器", "Ripper Belakang", "後部リッパー", "Ripper arrière"],
      ["The rear ripper is carried on a linkage behind the engine. Hydraulic cylinders lower its shanks to tear up compacted ground.", "後鬆土器裝在引擎後方的連桿上，油壓缸放下鬆土齒，翻開壓實的地面。", "Ripper belakang ditumpu linkage di belakang mesin. Silinder hidrolik menurunkan shank-nya untuk merobek tanah yang padat.", "後部リッパーはエンジン後方のリンクに取り付けられ、油圧シリンダーがシャンクを下ろして締め固まった地面を裂きます。", "Le ripper arrière est porté par une tringlerie derrière le moteur. Des vérins abaissent ses dents pour déchirer le sol compacté."],
      [
        ["The rear ripper is carried on a linkage behind the engine. Hydraulic cylinders lower its shanks to tear up compacted ground.", "後鬆土器裝在引擎後方的連桿上，油壓缸放下鬆土齒，翻開壓實的地面。"],
        ["Ripper belakang ditumpu linkage di belakang mesin. Silinder hidrolik menurunkan shank-nya untuk merobek tanah yang padat.", "後鬆土器裝在引擎後方的連桿上，油壓缸放下鬆土齒，翻開壓實的地面。"]
      ]
    )
  },
};
// ── v96: Roadside Recovery Tow Truck (道路救援拖吊車 — integrated wrecker) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("towTruck")) cat.mechanisms.push("towTruck");
}
MECHS.towTruck = {
  icon: "🛻", color: "#dc2626",
  name: L("Roadside Recovery Tow Truck", "道路救援拖吊車", "Truk Derek Penyelamat Jalan", "ロードサービス・レッカー車（道路救援拖吊車）", "Dépanneuse de bord de route"),
  summary: L("An integrated wrecker (Jerr-Dan / Miller style) recovers a broken-down car by lifting it by its wheels. A truck chassis carries a body with toolboxes, a boom with a winch and hook, and a telescoping underlift at the rear. Rear stabilizer spade legs brace the truck, the underlift slides under the car, and L-arm wheel grids cradle the front wheels. The underlift then raises the front of the car so the wrecker can tow it away. The boom and winch handle recovery pulls, and a snatch block can double the pulling force.", "一體式拖吊車（如 Jerr-Dan、Miller 構型）把故障車的車輪托起來拖走。卡車底盤上裝有帶工具箱的車身、配絞盤和吊鉤的吊臂，以及車尾可伸縮的托臂。後支撐腳先撐住車身，托臂伸到故障車底下，L 型輪架托住前輪，再由托臂抬起車頭，拖吊車就能把故障車拖走。吊臂和絞盤用來拖救陷入溝中的車輛，搭配滑輪組還能加倍拉力。", "Truk derek terintegrasi (tipe Jerr-Dan / Miller) mengevakuasi mobil mogok dengan mengangkat rodanya. Sasis truk membawa bodi dengan kotak perkakas, boom dengan winch dan kait, serta underlift teleskopik di belakang. Kaki penopang belakang menahan truk, underlift masuk ke bawah mobil, dan kisi roda berlengan L menopang roda depan. Underlift lalu mengangkat bagian depan mobil sehingga truk derek dapat menariknya. Boom dan winch menangani penarikan penyelamatan, dan blok snatch dapat menggandakan gaya tarik.", "一体型レッカー車（Jerr-Dan / Miller 型）は、故障車を車輪ごと持ち上げて回収します。トラックのシャシーに工具箱付きのボディ、ウインチとフックを備えたブーム、後部の伸縮式アンダーリフトを搭載します。後部のスパッツ脚で車体を支え、アンダーリフトを車の下に差し込み、L アームのホイールグリッドで前輪を抱えます。その後アンダーリフトが車の前部を持ち上げ、レッカー車が故障車をけん引します。ブームとウインチは引き上げ作業に使い、スナッチブロックで引力を2倍にできます。", "Une dépanneuse intégrée (type Jerr-Dan / Miller) récupère une voiture en panne en la soulevant par ses roues. Le châssis porte une carrosserie à coffres, une flèche avec treuil et crochet, et un bras de levage télescopique à l'arrière. Des bêches arrière calent le camion, le bras passe sous la voiture et des fourches en L enserrent les roues avant. Le bras soulève alors l'avant de la voiture pour la remorquer. La flèche et le treuil servent aux tractions de dégagement, et une poulie ouvrante peut doubler la force de traction."),
  facts: [
    L("Lifting the car by its wheels avoids damage to bumpers and body panels, and the wheel straps keep the tyres seated in the L-arms.", "從車輪把車托起來，可以避免保險桿和車身鈑件受損，車輪束帶則讓輪胎穩穩固定在 L 型輪架上。", "Mengangkat mobil pada rodanya menghindari kerusakan bumper dan panel bodi, dan tali roda menjaga ban tetap duduk di lengan L.", "車輪ごと持ち上げることでバンパーやボディパネルを傷つけず、ホイールストラップがタイヤを L アームに固定します。", "Soulever la voiture par ses roues évite d'abîmer les pare-chocs et la carrosserie, et les sangles maintiennent les pneus dans les bras en L."),
    L("The rear spades take the load off the rear suspension and stop the truck from tipping when the car is lifted or the winch pulls.", "後支撐腳分擔後懸吊的負荷，在托起故障車或絞盤拖拉時防止拖吊車翹起。", "Kaki penopang belakang mengurangi beban suspensi belakang dan mencegah truk terangkat saat mobil diangkat atau winch menarik.", "後部スパッツ脚はリアサスペンションの負荷を減らし、車を持ち上げたりウインチで引いたりするときにレッカー車が傾くのを防ぎます。", "Les bêches arrière soulagent la suspension arrière et empêchent le camion de basculer quand la voiture est levée ou que le treuil tire."),
    L("A snatch block is a pulley that opens at the side; reeving the rope through it halves the load on the winch and lets the rope pull from a new direction.", "滑輪組是側面可以打開的滑輪；鋼索繞過它之後，絞盤的負荷減半，也能改變鋼索的拖拉方向。", "Blok snatch adalah katrol yang terbuka di samping; melilitkan tali melaluinya mengurangi separuh beban winch dan memungkinkan tali menarik dari arah baru.", "スナッチブロックは横から開く滑車で、ロープを通すとウインチの負荷が半分になり、ロープを別の方向から引けます。", "Une poulie ouvrante s'ouvre sur le côté ; y passer le câble divise par deux la charge du treuil et permet de tirer depuis une nouvelle direction.")
  ],
  steps: [
    S(
      ["Arrive and Switch On the Light Bar", "抵達現場並開啟警示燈", "Tiba dan Menyalakan Lampu Peringatan", "到着して警告灯を点灯", "Arriver et allumer les gyrophares"],
      ["The wrecker stops in front of the stranded car and switches on its amber light bar, warning other drivers to slow down and keep clear.", "拖吊車停在故障車前方，開啟琥珀色警示燈，提醒其他駕駛減速並保持距離。", "Truk derek berhenti di depan mobil yang mogok dan menyalakan lampu peringatan kuning, memperingatkan pengemudi lain untuk melambat dan menjauh.", "レッカー車は立ち往生した車の前に止まり、琥珀色の警告灯を点灯して、他のドライバーに減速と注意を促します。", "La dépanneuse s'arrête devant la voiture en panne et allume sa rampe de gyrophares orange, pour avertir les autres conducteurs de ralentir et de s'écarter."]
    ),
    S(
      ["Rear Spades Brace the Truck", "後支撐腳撐住車身", "Kaki Penopang Belakang Menahan Truk", "後部スパッツ脚で車体を支える", "Les bêches arrière calent le camion"],
      ["Hydraulic cylinders push the two rear spade legs down until their foot pads press on the road, bracing the truck before any lifting.", "油壓缸把兩支後支撐腳往下推，直到腳墊壓住路面，在開始托舉前先撐穩車身。", "Silinder hidrolik mendorong dua kaki penopang belakang ke bawah sampai alas kakinya menekan jalan, menahan truk sebelum pengangkatan.", "油圧シリンダーが2本の後部スパッツ脚を押し下げ、脚のパッドが路面を押して、持ち上げる前に車体を支えます。", "Des vérins poussent les deux bêches arrière vers le bas jusqu'à ce que leurs patins appuient sur la route, calant le camion avant tout levage."]
    ),
    S(
      ["Underlift Extends and Lowers", "托臂伸出並放下", "Underlift Memanjang dan Turun", "アンダーリフトを伸ばして下げる", "Le bras s'allonge et descend"],
      ["The telescoping underlift slides out from under the tail and tilts down, so its crossbar reaches under the front of the car, just ahead of the front wheels.", "伸縮式托臂從車尾下方伸出並向下傾斜，讓橫桿到達故障車前方、前輪前面的位置。", "Underlift teleskopik keluar dari bawah bagian belakang dan miring ke bawah, sehingga palang melintangnya mencapai bawah bagian depan mobil, tepat di depan roda depan.", "伸縮式アンダーリフトが後部の下から伸びて下に傾き、クロスバーが前輪のすぐ前、車の前部の下に届きます。", "Le bras télescopique sort de sous l'arrière et s'incline vers le bas, pour que sa traverse arrive sous l'avant de la voiture, juste devant les roues avant."]
    ),
    S(
      ["L-Arm Wheel Grids Cradle the Wheels", "L 型輪架托住前輪", "Kisi Roda Lengan-L Menopang Roda", "L アームのホイールグリッドで前輪を抱える", "Les fourches en L enserrent les roues"],
      ["The L-arms slide out sideways from the crossbar, and each L-shaped receiver cradles one front tyre from behind. Straps over the tyres hold them in place.", "L 型輪架從橫桿向兩側滑出，每個 L 形托架從後方托住一個前輪，輪胎上方的束帶再把它們固定住。", "Lengan L meluncur ke samping dari palang, dan setiap dudukan berbentuk L menopang satu ban depan dari belakang. Tali di atas ban menahannya.", "L アームがクロスバーから左右にスライドし、それぞれの L 字受けが前輪を後ろから抱えます。タイヤの上のストラップが固定します。", "Les bras en L coulissent latéralement depuis la traverse, et chaque logement en L enserre un pneu avant par l'arrière. Des sangles sur les pneus les maintiennent."]
    ),
    S(
      ["Underlift Raises the Car", "托臂抬起故障車", "Underlift Mengangkat Mobil", "アンダーリフトが車を持ち上げる", "Le bras soulève la voiture"],
      ["The tilt cylinder raises the underlift, lifting the front wheels off the road. The car now rests on its rear wheels and can be towed away.", "傾斜油壓缸抬起托臂，把前輪抬離路面。故障車此時靠後輪支撐，就能被拖走。", "Silinder kemiringan menaikkan underlift, mengangkat roda depan dari jalan. Mobil kini bertumpu pada roda belakangnya dan dapat ditarik.", "チルトシリンダーがアンダーリフトを上げ、前輪を路面から持ち上げます。車は後輪で支えられ、けん引できるようになります。", "Le vérin d'inclinaison relève le bras, soulevant les roues avant de la route. La voiture repose alors sur ses roues arrière et peut être remorquée."]
    ),
    S(
      ["Boom, Winch and Hook for Recovery", "吊臂、絞盤與吊鉤進行拖救", "Boom, Winch, dan Kait untuk Penyelamatan", "ブーム、ウインチ、フックで引き上げ", "Flèche, treuil et crochet pour le dégagement"],
      ["For a car that is stuck off the road, the boom rises and extends, and the winch pays out wire rope through the boom-head sheave to the hook or snatch block, which pulls the car back.", "遇到滑出路面卡住的車，吊臂升起並伸出，絞盤放出鋼索，經吊臂頂端的滑輪連到吊鉤或滑輪組，把車拉回來。", "Untuk mobil yang terjebak di luar jalan, boom naik dan memanjang, dan winch mengulur tali kawat melalui katrol kepala boom ke kait atau blok snatch, yang menarik mobil kembali.", "道路から外れて動けない車には、ブームを上げて伸ばし、ウインチがワイヤーロープをブーム先端の滑車を通してフックやスナッチブロックへ繰り出し、車を引き戻します。", "Pour une voiture bloquée hors de la route, la flèche se lève et s'allonge, et le treuil déroule le câble par la poulie de tête de flèche jusqu'au crochet ou à la poulie ouvrante, qui ramène la voiture."]
    )
  ],
  bi: {
    analogy: ["把拖吊車想像成「用一支大湯匙把車子舀起來」：湯匙伸到碗底把食物舀起，拖吊車的托臂伸到故障車前輪下方，用 L 型輪架托住輪胎，再把車頭抬起來拖走。", "Think of a tow truck as using a big spoon to scoop up a car: a spoon slides under the food and lifts it, and the tow truck's underlift slides under the front wheels, cradles the tyres with its L-arms, and lifts the front of the car so it can be towed."],
    glossary: [["拖吊車", "tow truck", "把故障或違規車輛拖走的救援車", "truck that tows broken-down or illegally parked vehicles"], ["一體式拖吊車", "integrated wrecker", "吊臂和托臂裝在同一車身上的拖吊車", "wrecker with the boom and the underlift built into one body"], ["托臂", "underlift", "從車尾伸出、托住故障車車輪的伸縮臂", "telescoping arm at the rear that lifts a car by its wheels"], ["L 型輪架", "wheel grid", "托臂末端托住輪胎的 L 形支架", "L-shaped cradle at the end of the underlift that holds a tyre"], ["絞盤", "winch", "捲繞鋼索、用來拖拉重物的捲筒裝置", "drum device that winds a wire rope to pull heavy loads"], ["鋼索", "wire rope", "由多股鋼絲絞成、強度很高的繩索", "rope made of twisted steel strands, very strong"], ["吊臂", "boom", "拖吊車上可升降、伸縮的吊桿", "lifting arm on a wrecker that can be raised and extended"], ["滑輪組", "snatch block", "側面可打開、用來改變拉力方向或加倍拉力的滑輪", "pulley that opens at the side, used to redirect or multiply a pull"], ["支撐腳", "stabilizer leg", "作業時伸出撐地、防止車身傾倒的支腳", "leg extended to the ground to keep the truck steady while working"], ["警示燈", "light bar", "裝在車頂、閃爍以提醒其他駕駛的燈組", "flashing lamp unit on the roof that warns other drivers"]],
  },
  parts: {
    chassisCab: P("#d62828",
      ["Chassis & Cab", "底盤與駕駛室", "Sasis & Kabin", "シャシーとキャブ", "Châssis et cabine"],
      ["The truck chassis has steel frame rails, a front steer axle and a rear drive axle with dual wheels, and a cab with mirrors, bumper and grille.", "卡車底盤有鋼製大樑、前轉向軸和裝雙輪的後驅動軸，駕駛室配有後視鏡、保險桿和格柵。", "Sasis truk memiliki rangka baja, gandar kemudi depan dan gandar penggerak belakang dengan roda ganda, serta kabin dengan kaca spion, bemper, dan gril.", "トラックのシャシーには鋼製フレームレール、前部ステアリング車軸、ダブルタイヤの後部駆動車軸があり、キャブにはミラー、バンパー、グリルがあります。", "Le châssis a des longerons en acier, un essieu directeur avant et un essieu moteur arrière à roues jumelées, et une cabine avec rétroviseurs, pare-chocs et calandre."],
      [["The truck chassis has steel frame rails, a front steer axle and a rear drive axle with dual wheels, and a cab with mirrors, bumper and grille.", "卡車底盤有鋼製大樑、前轉向軸和裝雙輪的後驅動軸，駕駛室配有後視鏡、保險桿和格柵。", "Sasis truk memiliki rangka baja, gandar kemudi depan dan gandar penggerak belakang dengan roda ganda, serta kabin dengan kaca spion, bemper, dan gril.", "トラックのシャシーには鋼製フレームレール、前部ステアリング車軸、ダブルタイヤの後部駆動車軸があり、キャブにはミラー、バンパー、グリルがあります。", "Le châssis a des longerons en acier, un essieu directeur avant et un essieu moteur arrière à roues jumelées, et une cabine avec rétroviseurs, pare-chocs et calandre."]]
    ),
    bodyToolboxes: P("#b91c1c",
      ["Body & Toolboxes", "車身與工具箱", "Bodi & Kotak Perkakas", "ボディと工具箱", "Carrosserie et coffres"],
      ["The wrecker body has side toolboxes with hinged compartment doors, handles and locks, plus a tail panel with lights.", "拖吊車車身兩側有工具箱，配有鉸鏈式箱門、把手和鎖，車尾面板上有尾燈。", "Bodi truk derek memiliki kotak perkakas samping dengan pintu kompartemen berengsel, pegangan, dan kunci, serta panel belakang dengan lampu.", "レッカーのボディには、ヒンジ付きの扉、取っ手、鍵のある側面工具箱と、灯火付きの後部パネルがあります。", "La carrosserie a des coffres latéraux à portes sur charnières, poignées et serrures, et un panneau arrière avec feux."],
      [["The wrecker body has side toolboxes with hinged compartment doors, handles and locks, plus a tail panel with lights.", "拖吊車車身兩側有工具箱，配有鉸鏈式箱門、把手和鎖，車尾面板上有尾燈。", "Bodi truk derek memiliki kotak perkakas samping dengan pintu kompartemen berengsel, pegangan, dan kunci, serta panel belakang dengan lampu.", "レッカーのボディには、ヒンジ付きの扉、取っ手、鍵のある側面工具箱と、灯火付きの後部パネルがあります。", "La carrosserie a des coffres latéraux à portes sur charnières, poignées et serrures, et un panneau arrière avec feux."]]
    ),
    lightBar: P("#f59e0b",
      ["Light Bar", "警示燈", "Lampu Peringatan", "警告灯", "Rampe de gyrophares"],
      ["The amber light bar on the cab roof flashes to warn traffic while the wrecker works at the roadside.", "駕駛室頂的琥珀色警示燈在拖吊車於路邊作業時閃爍，提醒來往車輛。", "Lampu peringatan kuning di atap kabin berkedip untuk memperingatkan lalu lintas saat truk derek bekerja di tepi jalan.", "キャブ屋根の琥珀色の警告灯は、レッカー車が路肩で作業している間点滅して交通に注意を促します。", "La rampe orange sur le toit de la cabine clignote pour avertir la circulation pendant que la dépanneuse travaille au bord de la route."],
      [["The amber light bar on the cab roof flashes to warn traffic while the wrecker works at the roadside.", "駕駛室頂的琥珀色警示燈在拖吊車於路邊作業時閃爍，提醒來往車輛。", "Lampu peringatan kuning di atap kabin berkedip untuk memperingatkan lalu lintas saat truk derek bekerja di tepi jalan.", "キャブ屋根の琥珀色の警告灯は、レッカー車が路肩で作業している間点滅して交通に注意を促します。", "La rampe orange sur le toit de la cabine clignote pour avertir la circulation pendant que la dépanneuse travaille au bord de la route."]]
    ),
    winch: P("#9ca3af",
      ["Winch", "絞盤", "Winch", "ウインチ", "Treuil"],
      ["The winch drum sits between two side plates on the boom pedestal and is turned by a hydraulic motor to wind the wire rope.", "絞盤捲筒裝在吊臂底座上的兩片側板之間，由液壓馬達帶動捲繞鋼索。", "Drum winch berada di antara dua pelat samping pada dudukan boom dan diputar motor hidrolik untuk menggulung tali kawat.", "ウインチのドラムはブーム台座の2枚の側板の間にあり、油圧モーターで回してワイヤーロープを巻き取ります。", "Le tambour du treuil est placé entre deux plaques latérales sur le socle de la flèche et tourne grâce à un moteur hydraulique pour enrouler le câble."],
      [["The winch drum sits between two side plates on the boom pedestal and is turned by a hydraulic motor to wind the wire rope.", "絞盤捲筒裝在吊臂底座上的兩片側板之間，由液壓馬達帶動捲繞鋼索。", "Drum winch berada di antara dua pelat samping pada dudukan boom dan diputar motor hidrolik untuk menggulung tali kawat.", "ウインチのドラムはブーム台座の2枚の側板の間にあり、油圧モーターで回してワイヤーロープを巻き取ります。", "Le tambour du treuil est placé entre deux plaques latérales sur le socle de la flèche et tourne grâce à un moteur hydraulique pour enrouler le câble."]]
    ),
    boom: P("#f2b705",
      ["Recovery Boom", "拖救吊臂", "Boom Penyelamat", "回収用ブーム", "Flèche de dégagement"],
      ["The two-stage boom pivots on a pin at the pedestal and telescopes out. Its head carries a sheave that guides the wire rope.", "兩節式吊臂繞底座上的銷軸轉動並可伸縮，頂端有導引鋼索的滑輪。", "Boom dua tahap berputar pada pin di dudukan dan memanjang secara teleskopik. Kepalanya membawa katrol yang memandu tali kawat.", "2段式ブームは台座のピンを軸に回動し、伸縮します。先端にはワイヤーロープを導く滑車があります。", "La flèche en deux parties pivote sur un axe du socle et se déploie. Sa tête porte une poulie qui guide le câble."],
      [["The two-stage boom pivots on a pin at the pedestal and telescopes out. Its head carries a sheave that guides the wire rope.", "兩節式吊臂繞底座上的銷軸轉動並可伸縮，頂端有導引鋼索的滑輪。", "Boom dua tahap berputar pada pin di dudukan dan memanjang secara teleskopik. Kepalanya membawa katrol yang memandu tali kawat.", "2段式ブームは台座のピンを軸に回動し、伸縮します。先端にはワイヤーロープを導く滑車があります。", "La flèche en deux parties pivote sur un axe du socle et se déploie. Sa tête porte une poulie qui guide le câble."]]
    ),
    boomCyls: P("#2563eb",
      ["Boom Lift Cylinders", "吊臂升降油壓缸", "Silinder Angkat Boom", "ブーム起伏シリンダー", "Vérins de levage de flèche"],
      ["Two hydraulic lift cylinders pinned between the body and the boom raise and lower the boom.", "兩支油壓升降缸以銷軸連接車身和吊臂，負責升起和放下吊臂。", "Dua silinder angkat hidrolik yang dipasang dengan pin antara bodi dan boom menaikkan dan menurunkan boom.", "ボディとブームの間にピンで取り付けられた2本の油圧シリンダーがブームを上げ下げします。", "Deux vérins hydrauliques articulés entre la carrosserie et la flèche lèvent et abaissent la flèche."],
      [["Two hydraulic lift cylinders pinned between the body and the boom raise and lower the boom.", "兩支油壓升降缸以銷軸連接車身和吊臂，負責升起和放下吊臂。", "Dua silinder angkat hidrolik yang dipasang dengan pin antara bodi dan boom menaikkan dan menurunkan boom.", "ボディとブームの間にピンで取り付けられた2本の油圧シリンダーがブームを上げ下げします。", "Deux vérins hydrauliques articulés entre la carrosserie et la flèche lèvent et abaissent la flèche."]]
    ),
    wireRope: P("#6b7280",
      ["Wire Rope", "鋼索", "Tali Kawat", "ワイヤーロープ", "Câble en acier"],
      ["The steel wire rope runs from the winch drum along the boom, over the head sheave and down to the hook block.", "鋼索從絞盤捲筒沿著吊臂，經過頂端滑輪，向下連到吊鉤滑輪。", "Tali kawat baja berjalan dari drum winch sepanjang boom, melewati katrol kepala dan turun ke blok kait.", "鋼製ワイヤーロープはウインチドラムからブームに沿って伸び、先端の滑車を通ってフックブロックへ下がります。", "Le câble d'acier part du tambour, longe la flèche, passe sur la poulie de tête et descend vers la moufle."],
      [["The steel wire rope runs from the winch drum along the boom, over the head sheave and down to the hook block.", "鋼索從絞盤捲筒沿著吊臂，經過頂端滑輪，向下連到吊鉤滑輪。", "Tali kawat baja berjalan dari drum winch sepanjang boom, melewati katrol kepala dan turun ke blok kait.", "鋼製ワイヤーロープはウインチドラムからブームに沿って伸び、先端の滑車を通ってフックブロックへ下がります。", "Le câble d'acier part du tambour, longe la flèche, passe sur la poulie de tête et descend vers la moufle."]]
    ),
    hookBlock: P("#ea580c",
      ["Hook & Snatch Block", "吊鉤與滑輪組", "Kait & Blok Snatch", "フックとスナッチブロック", "Crochet et poulie ouvrante"],
      ["The hook block hangs from the rope and carries a swivel hook; a snatch block can be added to double the pulling force.", "吊鉤滑輪掛在鋼索上，帶有可旋轉的吊鉤；加上滑輪組可以把拉力加倍。", "Blok kait menggantung pada tali dan membawa kait putar; blok snatch dapat ditambahkan untuk menggandakan gaya tarik.", "フックブロックはロープから吊り下がり、スイベルフックを備えます。スナッチブロックを加えて引力を2倍にできます。", "La moufle est suspendue au câble et porte un crochet pivotant ; une poulie ouvrante peut être ajoutée pour doubler la force de traction."],
      [["The hook block hangs from the rope and carries a swivel hook; a snatch block can be added to double the pulling force.", "吊鉤滑輪掛在鋼索上，帶有可旋轉的吊鉤；加上滑輪組可以把拉力加倍。", "Blok kait menggantung pada tali dan membawa kait putar; blok snatch dapat ditambahkan untuk menggandakan gaya tarik.", "フックブロックはロープから吊り下がり、スイベルフックを備えます。スナッチブロックを加えて引力を2倍にできます。", "La moufle est suspendue au câble et porte un crochet pivotant ; une poulie ouvrante peut être ajoutée pour doubler la force de traction."]]
    ),
    underlift: P("#ea580c",
      ["Underlift (Wheel-Lift)", "托臂（車輪托舉臂）", "Underlift (Pengangkat Roda)", "アンダーリフト（ホイールリフト）", "Bras de levage sous roues"],
      ["The underlift is a telescoping arm under the tail, tilted by a hydraulic cylinder, that slides out and reaches under the car.", "托臂是車尾下方的伸縮臂，由油壓缸控制傾斜，伸出後可到達故障車底下。", "Underlift adalah lengan teleskopik di bawah bagian belakang, dimiringkan silinder hidrolik, yang keluar dan menjangkau bawah mobil.", "アンダーリフトは後部の下にある伸縮アームで、油圧シリンダーで傾き、伸びて車の下に届きます。", "Le bras de levage est un bras télescopique sous l'arrière, incliné par un vérin, qui sort et passe sous la voiture."],
      [["The underlift is a telescoping arm under the tail, tilted by a hydraulic cylinder, that slides out and reaches under the car.", "托臂是車尾下方的伸縮臂，由油壓缸控制傾斜，伸出後可到達故障車底下。", "Underlift adalah lengan teleskopik di bawah bagian belakang, dimiringkan silinder hidrolik, yang keluar dan menjangkau bawah mobil.", "アンダーリフトは後部の下にある伸縮アームで、油圧シリンダーで傾き、伸びて車の下に届きます。", "Le bras de levage est un bras télescopique sous l'arrière, incliné par un vérin, qui sort et passe sous la voiture."]]
    ),
    wheelGrids: P("#f97316",
      ["L-Arm Wheel Grids", "L 型輪架", "Kisi Roda Lengan-L", "L アーム・ホイールグリッド", "Fourches en L"],
      ["Two L-arms slide sideways on the underlift crossbar. Each L-shaped receiver cradles a tyre, and straps secure the wheels.", "兩支 L 型輪架在托臂橫桿上左右滑動，每個 L 形托架托住一個輪胎，再用束帶固定車輪。", "Dua lengan L bergeser ke samping pada palang underlift. Setiap dudukan berbentuk L menopang ban, dan tali mengamankan roda.", "2本の L アームがアンダーリフトのクロスバー上を左右にスライドします。各 L 字受けがタイヤを抱え、ストラップで車輪を固定します。", "Deux bras en L coulissent latéralement sur la traverse. Chaque logement en L enserre un pneu, et des sangles fixent les roues."],
      [["Two L-arms slide sideways on the underlift crossbar. Each L-shaped receiver cradles a tyre, and straps secure the wheels.", "兩支 L 型輪架在托臂橫桿上左右滑動，每個 L 形托架托住一個輪胎，再用束帶固定車輪。", "Dua lengan L bergeser ke samping pada palang underlift. Setiap dudukan berbentuk L menopang ban, dan tali mengamankan roda.", "2本の L アームがアンダーリフトのクロスバー上を左右にスライドします。各 L 字受けがタイヤを抱え、ストラップで車輪を固定します。", "Deux bras en L coulissent latéralement sur la traverse. Chaque logement en L enserre un pneu, et des sangles fixent les roues."]]
    ),
    stabilizers: P("#f2b705",
      ["Rear Spade Stabilizers", "後支撐腳", "Penopang Belakang", "後部スパッツ・スタビライザー", "Bêches stabilisatrices arrière"],
      ["Two spade legs at the rear corners slide down in bolted housings until their foot pads press on the road.", "車尾兩角的支撐腳在以螺栓固定的外殼中向下滑出，直到腳墊壓住路面。", "Dua kaki penopang di sudut belakang meluncur turun dalam rumah yang dibaut sampai alas kakinya menekan jalan.", "後部両隅のスパッツ脚がボルト留めのハウジング内を下がり、脚のパッドが路面を押します。", "Deux bêches aux coins arrière descendent dans des logements boulonnés jusqu'à ce que leurs patins appuient sur la route."],
      [["Two spade legs at the rear corners slide down in bolted housings until their foot pads press on the road.", "車尾兩角的支撐腳在以螺栓固定的外殼中向下滑出，直到腳墊壓住路面。", "Dua kaki penopang di sudut belakang meluncur turun dalam rumah yang dibaut sampai alas kakinya menekan jalan.", "後部両隅のスパッツ脚がボルト留めのハウジング内を下がり、脚のパッドが路面を押します。", "Deux bêches aux coins arrière descendent dans des logements boulonnés jusqu'à ce que leurs patins appuient sur la route."]]
    ),
    towedCar: P("#2563eb",
      ["Towed Car", "被拖吊的故障車", "Mobil yang Diderek", "けん引される故障車", "Voiture remorquée"],
      ["The broken-down car stands behind the wrecker. Its front wheels are cradled and lifted, while its rear wheels stay on the road.", "故障車停在拖吊車後方，前輪被托住並抬起，後輪仍留在路面上。", "Mobil mogok berdiri di belakang truk derek. Roda depannya ditopang dan diangkat, sedangkan roda belakangnya tetap di jalan.", "故障車はレッカー車の後ろにあり、前輪が抱えられて持ち上げられ、後輪は路面に残ります。", "La voiture en panne se trouve derrière la dépanneuse. Ses roues avant sont enserrées et soulevées, tandis que ses roues arrière restent sur la route."],
      [["The broken-down car stands behind the wrecker. Its front wheels are cradled and lifted, while its rear wheels stay on the road.", "故障車停在拖吊車後方，前輪被托住並抬起，後輪仍留在路面上。", "Mobil mogok berdiri di belakang truk derek. Roda depannya ditopang dan diangkat, sedangkan roda belakangnya tetap di jalan.", "故障車はレッカー車の後ろにあり、前輪が抱えられて持ち上げられ、後輪は路面に残ります。", "La voiture en panne se trouve derrière la dépanneuse. Ses roues avant sont enserrées et soulevées, tandis que ses roues arrière restent sur la route."]]
    )
  },
};

// ── v97: Car Carrier Truck (汽車運輸車 — two-deck car transporter) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("carCarrier")) cat.mechanisms.push("carCarrier");
}
MECHS.carCarrier = {
  icon: "🚛", color: "#475569",
  name: L("Car Carrier Truck", "汽車運輸車", "Truk Pengangkut Mobil", "キャリアカー（自動車運搬車）", "Camion porte-voitures"),
  summary: L("A two-deck car transporter carries several new cars at once. A cab-over tractor pulls a semi-trailer through a fifth-wheel coupling, and a deck above the cab carries one more car. The trailer's lower deck and a hydraulic tilting upper deck hold the other cars. At the loading yard the rear ramps fold down, the deck lock pins pull out, and lift cylinders tilt the upper deck until its rear end meets the lower deck. Cars drive up the ramps and onto the decks, then wheel chocks and ratchet tie-down straps hold every wheel. The upper deck returns to level, the locks engage, and the ramps stow for the trip.", "雙層汽車運輸車一次可以載運好幾輛新車。平頭曳引車透過第五輪聯結器拖著半拖車，駕駛室上方的車頂甲板還能多載一輛車。拖車的下層甲板和可用油壓傾斜的上層甲板承載其他車輛。到了裝車場，後方跳板放下，甲板鎖定銷退出，舉升油壓缸讓上層甲板傾斜，直到後端接到下層甲板。車輛沿著跳板駛上甲板，再用輪擋和棘輪綁帶固定每個車輪。上層甲板回到水平，鎖定銷扣上，跳板收起後就能出發。", "Pengangkut mobil dua dek membawa beberapa mobil baru sekaligus. Traktor kabin-depan menarik semi-trailer melalui kopling roda kelima, dan dek di atas kabin membawa satu mobil lagi. Dek bawah trailer dan dek atas yang dimiringkan secara hidrolik menampung mobil lainnya. Di tempat pemuatan, ramp belakang turun, pin pengunci dek ditarik keluar, dan silinder pengangkat memiringkan dek atas sampai ujung belakangnya bertemu dek bawah. Mobil naik melalui ramp ke dek, lalu ganjal roda dan tali pengikat ratchet menahan setiap roda. Dek atas kembali rata, pengunci terpasang, dan ramp disimpan untuk perjalanan.", "2段式のキャリアカーは、新車を一度に数台運びます。キャブオーバー型トラクターが第五輪カプラーでセミトレーラーをけん引き、キャブ上のデッキにもう1台載せます。トレーラーの下段デッキと、油圧で傾く上段デッキにほかの車を載せます。積み込み場では後部ランプが下り、デッキのロックピンが抜け、昇降シリンダーが上段デッキを傾けて後端を下段デッキに合わせます。車はランプを上がってデッキに乗り、輪止めとラチェット式の固定ベルトで各車輪を固定します。上段デッキが水平に戻り、ロックがかかり、ランプを収納して出発します。", "Un porte-voitures à deux ponts transporte plusieurs voitures neuves à la fois. Un tracteur à cabine avancée tire une semi-remorque par une sellette d'attelage, et un pont au-dessus de la cabine porte une voiture de plus. Le pont inférieur de la remorque et un pont supérieur inclinable hydrauliquement portent les autres voitures. Sur l'aire de chargement, les rampes arrière descendent, les goupilles de verrouillage du pont se retirent et des vérins de levage inclinent le pont supérieur jusqu'à ce que son extrémité arrière rejoigne le pont inférieur. Les voitures montent par les rampes sur les ponts, puis des cales et des sangles à cliquet maintiennent chaque roue. Le pont supérieur revient à l'horizontale, les verrous s'engagent et les rampes se rangent pour le trajet."),
  facts: [
    L("A car carrier deck is made of perforated steel plate on cross members, so the cars' tyres grip and rainwater drains away.", "汽車運輸車的甲板是鋪在橫樑上的沖孔鋼板，輪胎抓得住，雨水也能排掉。", "Dek pengangkut mobil terbuat dari pelat baja berlubang di atas balok melintang, sehingga ban mobil mencengkeram dan air hujan mengalir keluar.", "キャリアカーのデッキは横梁の上に敷いた穴あき鋼板で、タイヤがしっかりグリップし、雨水も抜けます。", "Le pont d'un porte-voitures est fait de tôle d'acier perforée posée sur des traverses, pour que les pneus adhèrent et que l'eau de pluie s'écoule."),
    L("Tilting the upper deck makes a gentle slope, so cars can drive up without scraping their bumpers or undersides.", "把上層甲板傾斜成緩坡，車子就能開上去，不會刮到底盤或保險桿。", "Memiringkan dek atas membuat tanjakan landai, sehingga mobil dapat naik tanpa menggores bemper atau bagian bawahnya.", "上段デッキを傾けると緩やかな坂になり、バンパーや車体の下をこすらずに車が上がれます。", "Incliner le pont supérieur crée une pente douce, pour que les voitures montent sans racler leur pare-chocs ni leur dessous."),
    L("Wheel chocks stop the wheels rolling, and ratchet straps pull the tyres down onto the deck so the cars cannot bounce during the trip.", "輪擋防止車輪滾動，棘輪綁帶把輪胎往甲板上拉緊，車子在運送途中就不會彈跳。", "Ganjal roda mencegah roda menggelinding, dan tali ratchet menarik ban ke dek sehingga mobil tidak memantul selama perjalanan.", "輪止めは車輪の転がりを防ぎ、ラチェット式ベルトがタイヤをデッキに締め付けて、輸送中に車が跳ねないようにします。", "Les cales empêchent les roues de rouler, et les sangles à cliquet plaquent les pneus sur le pont pour que les voitures ne rebondissent pas pendant le trajet."),
  ],
  steps: [
    S(
      ["Two Decks Carry the Cars", "雙層甲板載運汽車", "Dua Dek Membawa Mobil", "2段のデッキで車を運ぶ", "Deux ponts portent les voitures"],
      ["The car carrier travels with its decks level and its rear ramps folded up. Cars stand on the lower deck, the upper deck and the deck above the cab, and the fifth wheel couples the trailer to the tractor.", "汽車運輸車行駛時甲板保持水平，後方跳板收起。下層甲板、上層甲板和駕駛室上方的甲板都停著汽車，第五輪把拖車和曳引車連結在一起。", "Pengangkut mobil berjalan dengan dek rata dan ramp belakang terlipat ke atas. Mobil berdiri di dek bawah, dek atas, dan dek di atas kabin, dan roda kelima menghubungkan trailer dengan traktor.", "キャリアカーはデッキを水平にし、後部ランプを立てて収納した状態で走ります。下段デッキ、上段デッキ、キャブ上のデッキに車が載り、第五輪がトレーラーとトラクターをつないでいます。", "Le porte-voitures roule avec ses ponts à l'horizontale et ses rampes arrière repliées. Des voitures se trouvent sur le pont inférieur, le pont supérieur et le pont au-dessus de la cabine, et la sellette relie la remorque au tracteur."]
    ),
    S(
      ["Rear Ramps Fold Down", "後方跳板放下", "Ramp Belakang Turun", "後部ランプを下ろす", "Les rampes arrière descendent"],
      ["At the loading yard, hydraulic ramp cylinders lower the two loading ramps on their hinge pins until the ramp ends rest on the ground, making a slope up to the lower deck.", "到了裝車場，跳板油壓缸讓兩片裝車跳板繞著鉸鏈銷往下轉，直到跳板末端落在地面上，形成通往下層甲板的斜坡。", "Di tempat pemuatan, silinder hidrolik ramp menurunkan dua ramp pemuatan pada pin engselnya sampai ujung ramp bertumpu di tanah, membentuk tanjakan menuju dek bawah.", "積み込み場では、ランプ用油圧シリンダーが2枚の積み込みランプをヒンジピンを軸に下ろし、ランプの先端が地面に着いて下段デッキへの坂になります。", "Sur l'aire de chargement, les vérins hydrauliques des rampes abaissent les deux rampes de chargement autour de leurs axes jusqu'à ce que leurs extrémités reposent au sol, formant une pente vers le pont inférieur."]
    ),
    S(
      ["Upper Deck Tilts Down", "上層甲板向後傾斜", "Dek Atas Miring ke Bawah", "上段デッキが後ろへ傾く", "Le pont supérieur s'incline"],
      ["The deck lock pins slide out of the rear posts. The lift cylinders then retract, and the upper deck pivots on its front pins between the posts until its rear end comes down to the lower deck.", "甲板鎖定銷從後支柱退出，接著舉升油壓缸縮回，上層甲板繞著前方的銷軸在支柱之間轉動，直到後端降到下層甲板。", "Pin pengunci dek keluar dari tiang belakang. Silinder pengangkat lalu memendek, dan dek atas berputar pada pin depannya di antara tiang sampai ujung belakangnya turun ke dek bawah.", "デッキのロックピンが後部の支柱から抜けます。続いて昇降シリンダーが縮み、上段デッキが支柱の間で前側のピンを軸に回転し、後端が下段デッキまで下がります。", "Les goupilles de verrouillage sortent des montants arrière. Les vérins de levage se rétractent alors, et le pont supérieur pivote sur ses axes avant entre les montants jusqu'à ce que son extrémité arrière descende au niveau du pont inférieur."]
    ),
    S(
      ["A Car Drives up the Ramps", "汽車駛上跳板", "Mobil Naik Melalui Ramp", "車がランプを上がる", "Une voiture monte par les rampes"],
      ["A car drives up the ramps onto the lower deck, then continues up the tilted upper deck to its place. The posts guide the deck and keep it steady while the car moves.", "一輛汽車沿著跳板開上下層甲板，再繼續開上傾斜的上層甲板，停到定位。支柱引導甲板，並在車子移動時讓甲板保持穩定。", "Sebuah mobil naik melalui ramp ke dek bawah, lalu terus naik ke dek atas yang miring menuju tempatnya. Tiang memandu dek dan menjaganya tetap stabil saat mobil bergerak.", "1台の車がランプを上がって下段デッキに乗り、さらに傾いた上段デッキを上がって所定の位置に止まります。支柱がデッキを案内し、車が動く間デッキを安定させます。", "Une voiture monte par les rampes sur le pont inférieur, puis continue sur le pont supérieur incliné jusqu'à sa place. Les montants guident le pont et le maintiennent stable pendant que la voiture avance."]
    ),
    S(
      ["Wheel Chocks and Straps Hold the Wheels", "輪擋與綁帶固定車輪", "Ganjal Roda dan Tali Menahan Roda", "輪止めとベルトで車輪を固定", "Les cales et les sangles maintiennent les roues"],
      ["Yellow wheel chocks are pushed in front of and behind each tyre, and orange ratchet straps are pulled tight over the tyres and hooked to the deck, so the cars cannot roll or bounce.", "黃色輪擋塞在每個輪胎的前後，橘色棘輪綁帶拉緊壓過輪胎並鉤在甲板上，車子就不會滾動或彈跳。", "Ganjal roda kuning dipasang di depan dan di belakang setiap ban, dan tali ratchet oranye dikencangkan di atas ban dan dikaitkan ke dek, sehingga mobil tidak dapat menggelinding atau memantul.", "黄色い輪止めを各タイヤの前後に差し込み、オレンジ色のラチェット式ベルトをタイヤの上に締めてデッキに掛けるので、車が転がったり跳ねたりしません。", "Des cales jaunes sont placées devant et derrière chaque pneu, et des sangles orange à cliquet sont serrées sur les pneus et accrochées au pont, pour que les voitures ne puissent ni rouler ni rebondir."]
    ),
    S(
      ["Deck Levels and Ramps Stow", "甲板回平、跳板收起", "Dek Rata dan Ramp Disimpan", "デッキを水平に戻しランプを収納", "Le pont se remet à plat et les rampes se rangent"],
      ["The lift cylinders extend and raise the upper deck back to level, and the lock pins slide back in. The ramp cylinders fold the ramps up, and the loaded carrier is ready to drive away.", "舉升油壓缸伸出，把上層甲板升回水平，鎖定銷再插回去。跳板油壓缸把跳板收起，載滿車的運輸車就能出發。", "Silinder pengangkat memanjang dan menaikkan dek atas kembali rata, lalu pin pengunci masuk lagi. Silinder ramp melipat ramp ke atas, dan pengangkut yang sudah dimuat siap berangkat.", "昇降シリンダーが伸びて上段デッキを水平に戻し、ロックピンが再び差し込まれます。ランプ用シリンダーがランプを立てて収納し、積み込みを終えたキャリアカーは出発できます。", "Les vérins de levage s'allongent et ramènent le pont supérieur à l'horizontale, puis les goupilles de verrouillage rentrent. Les vérins des rampes replient les rampes, et le porte-voitures chargé est prêt à partir."]
    ),
  ],
  bi: {
    analogy: ["把汽車運輸車想像成停車場的雙層停車架：下面停一排車，上面再停一排，旁邊有斜坡讓車開上去。汽車運輸車也是這樣，上層甲板會像翹翹板一樣往後傾斜，變成斜坡，車子就能從後面的跳板一路開上去。", "Think of the car carrier as a two-level parking rack: one row of cars below, another row above, and a slope so cars can drive up. The upper deck tilts back like a seesaw to become that slope, so cars can drive up from the rear ramps.", "Bayangkan pengangkut mobil seperti rak parkir dua tingkat: satu baris mobil di bawah, satu baris lagi di atas, dan ada tanjakan agar mobil bisa naik. Dek atas miring ke belakang seperti jungkat-jungkit menjadi tanjakan itu, sehingga mobil bisa naik dari ramp belakang.", "キャリアカーを2段式の駐車ラックと考えるとわかりやすいです。下に1列、上にもう1列の車を置き、車が上がれる坂があります。上段デッキがシーソーのように後ろへ傾いてその坂になり、車は後部ランプから上がれます。", "Imaginez le porte-voitures comme un rack de parking à deux niveaux : une rangée de voitures en bas, une autre en haut, et une pente pour que les voitures montent. Le pont supérieur s'incline vers l'arrière comme une balançoire pour devenir cette pente, et les voitures montent par les rampes arrière."],
    glossary: [["汽車運輸車", "car carrier", "專門載運多輛汽車的雙層運輸車", "a two-deck truck that carries several cars"], ["甲板", "deck", "承載車輛的平台", "the platform that carries the vehicles"], ["車頂甲板", "over-cab deck", "駕駛室上方可載一輛車的甲板", "the deck above the cab that carries one car"], ["跳板", "loading ramp", "讓車輛從地面開上甲板的斜板", "a sloping plate that lets cars drive from the ground onto a deck"], ["第五輪", "fifth wheel", "曳引車和半拖車之間的圓盤聯結器", "the disc coupling between a tractor and a semi-trailer"], ["支柱", "stanchion", "支撐並引導上層甲板的直立柱", "an upright post that supports and guides the upper deck"], ["舉升油壓缸", "lift cylinder", "讓上層甲板升降或傾斜的油壓缸", "a hydraulic cylinder that raises, lowers or tilts the upper deck"], ["鎖定銷", "lock pin", "把上層甲板固定在水平位置的銷子", "a pin that holds the upper deck level for travel"], ["輪擋", "wheel chock", "塞在輪胎前後防止車輪滾動的楔形塊", "a wedge placed by a tyre to stop the wheel rolling"], ["綁帶", "tie-down strap", "把車輪固定在甲板上的束帶", "a strap that secures a wheel to the deck"]],
  },
  parts: {
    tractorChassis: P("#f8fafc",
      ["Tractor Chassis and Cab", "曳引車底盤與駕駛室", "Sasis dan Kabin Traktor", "トラクターのシャシーとキャブ", "Châssis et cabine du tracteur"],
      ["The cab-over tractor has a ladder frame, a front steering axle, a dual-wheel drive axle with leaf springs, and the fifth wheel at the rear.", "平頭曳引車有梯形車架、前轉向軸、裝有葉片彈簧的雙輪驅動軸，後方裝有第五輪。", "Traktor kabin-depan memiliki rangka tangga, gardan depan kemudi, gardan penggerak roda ganda dengan pegas daun, dan roda kelima di belakang.", "キャブオーバー型トラクターは、はしご形フレーム、前輪の操舵軸、リーフスプリング付きのダブルタイヤ駆動軸を備え、後部に第五輪があります。", "Le tracteur à cabine avancée possède un châssis en échelle, un essieu avant directeur, un essieu moteur à roues jumelées avec ressorts à lames, et la sellette à l'arrière."],
      [
        ["The cab-over tractor has a ladder frame, a front steering axle, a dual-wheel drive axle with leaf springs, and the fifth wheel at the rear.", "平頭曳引車有梯形車架、前轉向軸、裝有葉片彈簧的雙輪驅動軸，後方裝有第五輪。"],
        ["The cab-over tractor has a ladder frame, a front steering axle, a dual-wheel drive axle with leaf springs, and the fifth wheel at the rear.", "平頭曳引車有梯形車架、前轉向軸、裝有葉片彈簧的雙輪驅動軸，後方裝有第五輪。"]
      ]
    ),
    coupling: P("#1f2937",
      ["Fifth-Wheel Coupling", "第五輪聯結器", "Kopling Roda Kelima", "第五輪カプラー", "Sellette d'attelage"],
      ["The fifth wheel is a greased steel plate on pivot brackets bolted to the tractor frame. The trailer's kingpin locks into its slot so the trailer can swivel when turning.", "第五輪是裝在樞軸支架上、塗有潤滑脂的鋼盤，支架用螺栓固定在曳引車車架上。拖車的中心銷鎖進它的槽口，轉彎時拖車就能轉動。", "Roda kelima adalah pelat baja berpelumas pada braket pivot yang dibaut ke rangka traktor. Kingpin trailer terkunci di celahnya sehingga trailer dapat berputar saat berbelok.", "第五輪は、トラクターのフレームにボルト留めされたピボットブラケット上のグリース付き鋼板です。トレーラーのキングピンがその溝にロックされ、曲がるときにトレーラーが旋回できます。", "La sellette est une plaque d'acier graissée montée sur des supports pivotants boulonnés au châssis du tracteur. Le pivot d'attelage de la remorque se verrouille dans sa fente, ce qui permet à la remorque de pivoter dans les virages."],
      [
        ["The fifth wheel is a greased steel plate on pivot brackets bolted to the tractor frame. The trailer's kingpin locks into its slot so the trailer can swivel when turning.", "第五輪是裝在樞軸支架上、塗有潤滑脂的鋼盤，支架用螺栓固定在曳引車車架上。拖車的中心銷鎖進它的槽口，轉彎時拖車就能轉動。"],
        ["The fifth wheel is a greased steel plate on pivot brackets bolted to the tractor frame. The trailer's kingpin locks into its slot so the trailer can swivel when turning.", "第五輪是裝在樞軸支架上、塗有潤滑脂的鋼盤，支架用螺栓固定在曳引車車架上。拖車的中心銷鎖進它的槽口，轉彎時拖車就能轉動。"]
      ]
    ),
    overCabDeck: P("#64748b",
      ["Over-Cab Deck", "車頂甲板", "Dek Atas Kabin", "キャブ上デッキ", "Pont au-dessus de la cabine"],
      ["The deck above the cab rests on two posts bolted to the tractor frame, with diagonal braces, and a front headboard stops the car from sliding forward.", "駕駛室上方的甲板由兩根用螺栓固定在曳引車車架上的支柱撐住，並有斜撐加固，前方的擋板防止汽車往前滑。", "Dek di atas kabin bertumpu pada dua tiang yang dibaut ke rangka traktor, dengan penyangga diagonal, dan papan depan mencegah mobil bergeser ke depan.", "キャブ上のデッキは、トラクターのフレームにボルト留めされた2本の支柱に載り、斜めの補強材で支えられ、前部のヘッドボードが車の前方へのずれを防ぎます。", "Le pont au-dessus de la cabine repose sur deux montants boulonnés au châssis du tracteur, avec des renforts diagonaux, et une ridelle avant empêche la voiture de glisser vers l'avant."],
      [
        ["The deck above the cab rests on two posts bolted to the tractor frame, with diagonal braces, and a front headboard stops the car from sliding forward.", "駕駛室上方的甲板由兩根用螺栓固定在曳引車車架上的支柱撐住，並有斜撐加固，前方的擋板防止汽車往前滑。"],
        ["The deck above the cab rests on two posts bolted to the tractor frame, with diagonal braces, and a front headboard stops the car from sliding forward.", "駕駛室上方的甲板由兩根用螺栓固定在曳引車車架上的支柱撐住，並有斜撐加固，前方的擋板防止汽車往前滑。"]
      ]
    ),
    trailerFrame: P("#475569",
      ["Trailer Frame and Lower Deck", "拖車車架與下層甲板", "Rangka Trailer dan Dek Bawah", "トレーラーフレームと下段デッキ", "Châssis de remorque et pont inférieur"],
      ["The semi-trailer frame carries the lower deck on its main beams, with a gooseneck over the fifth wheel, tandem axles, landing legs and side underrun bars.", "半拖車車架用主樑承托下層甲板，前方有跨過第五輪的鵝頸，並有雙軸、支撐腳和側邊防護欄。", "Rangka semi-trailer menopang dek bawah pada balok utamanya, dengan leher angsa di atas roda kelima, gardan tandem, kaki penahan, dan palang pelindung samping.", "セミトレーラーのフレームは主桁で下段デッキを支え、第五輪の上にグースネック、タンデム車軸、ランディングギア、側面の突入防止バーを備えます。", "Le châssis de la semi-remorque porte le pont inférieur sur ses longerons, avec un col de cygne au-dessus de la sellette, des essieux tandem, des béquilles et des barres latérales anti-encastrement."],
      [
        ["The semi-trailer frame carries the lower deck on its main beams, with a gooseneck over the fifth wheel, tandem axles, landing legs and side underrun bars.", "半拖車車架用主樑承托下層甲板，前方有跨過第五輪的鵝頸，並有雙軸、支撐腳和側邊防護欄。"],
        ["The semi-trailer frame carries the lower deck on its main beams, with a gooseneck over the fifth wheel, tandem axles, landing legs and side underrun bars.", "半拖車車架用主樑承托下層甲板，前方有跨過第五輪的鵝頸，並有雙軸、支撐腳和側邊防護欄。"]
      ]
    ),
    upperDeck: P("#64748b",
      ["Tilting Upper Deck", "可傾斜的上層甲板", "Dek Atas yang Dapat Dimiringkan", "傾く上段デッキ", "Pont supérieur inclinable"],
      ["The upper deck pivots on pins at its front posts. A hinged bridge flap links it to the over-cab deck so cars can drive between them.", "上層甲板繞著前支柱上的銷軸轉動。鉸接的過渡板把它和車頂甲板連接起來，汽車可以在兩者之間行駛。", "Dek atas berputar pada pin di tiang depannya. Pelat jembatan berengsel menghubungkannya dengan dek atas kabin sehingga mobil dapat berpindah di antara keduanya.", "上段デッキは前側の支柱のピンを軸に回転します。ヒンジ付きの渡し板がキャブ上デッキとつなぎ、車がその間を移動できます。", "Le pont supérieur pivote sur des axes à ses montants avant. Une passerelle articulée le relie au pont au-dessus de la cabine pour que les voitures passent de l'un à l'autre."],
      [
        ["The upper deck pivots on pins at its front posts. A hinged bridge flap links it to the over-cab deck so cars can drive between them.", "上層甲板繞著前支柱上的銷軸轉動。鉸接的過渡板把它和車頂甲板連接起來，汽車可以在兩者之間行駛。"],
        ["The upper deck pivots on pins at its front posts. A hinged bridge flap links it to the over-cab deck so cars can drive between them.", "上層甲板繞著前支柱上的銷軸轉動。鉸接的過渡板把它和車頂甲板連接起來，汽車可以在兩者之間行駛。"]
      ]
    ),
    deckPosts: P("#334155",
      ["Deck Posts", "甲板支柱", "Tiang Dek", "デッキ支柱", "Montants du pont"],
      ["Steel posts bolted to the trailer sides support the upper deck, and guide rollers on the posts keep it aligned as it moves up and down.", "用螺栓固定在拖車兩側的鋼支柱支撐上層甲板，支柱上的導輪讓甲板升降時保持對齊。", "Tiang baja yang dibaut ke sisi trailer menopang dek atas, dan rol pemandu pada tiang menjaganya tetap lurus saat naik dan turun.", "トレーラー側面にボルト留めされた鋼製の支柱が上段デッキを支え、支柱のガイドローラーが昇降時にデッキの位置を保ちます。", "Des montants en acier boulonnés sur les côtés de la remorque soutiennent le pont supérieur, et des galets de guidage sur les montants le maintiennent aligné quand il monte et descend."],
      [
        ["Steel posts bolted to the trailer sides support the upper deck, and guide rollers on the posts keep it aligned as it moves up and down.", "用螺栓固定在拖車兩側的鋼支柱支撐上層甲板，支柱上的導輪讓甲板升降時保持對齊。"],
        ["Steel posts bolted to the trailer sides support the upper deck, and guide rollers on the posts keep it aligned as it moves up and down.", "用螺栓固定在拖車兩側的鋼支柱支撐上層甲板，支柱上的導輪讓甲板升降時保持對齊。"]
      ]
    ),
    deckLocks: P("#f97316",
      ["Deck Lock Pins", "甲板鎖定銷", "Pin Pengunci Dek", "デッキロックピン", "Goupilles de verrouillage du pont"],
      ["Lock pins in bolted housings on the rear posts slide into the upper deck to hold it level for travel, and slide out before the deck tilts.", "後支柱上以螺栓固定的外殼裡有鎖定銷，行駛時插入上層甲板讓它保持水平，甲板傾斜前則先退出。", "Pin pengunci dalam rumah yang dibaut pada tiang belakang masuk ke dek atas untuk menahannya rata saat berjalan, dan keluar sebelum dek miring.", "後部支柱にボルト留めされたハウジング内のロックピンが、走行中は上段デッキに差し込まれて水平を保ち、デッキが傾く前に抜けます。", "Des goupilles de verrouillage, dans des logements boulonnés sur les montants arrière, entrent dans le pont supérieur pour le maintenir à plat pendant le trajet et sortent avant qu'il s'incline."],
      [
        ["Lock pins in bolted housings on the rear posts slide into the upper deck to hold it level for travel, and slide out before the deck tilts.", "後支柱上以螺栓固定的外殼裡有鎖定銷，行駛時插入上層甲板讓它保持水平，甲板傾斜前則先退出。"],
        ["Lock pins in bolted housings on the rear posts slide into the upper deck to hold it level for travel, and slide out before the deck tilts.", "後支柱上以螺栓固定的外殼裡有鎖定銷，行駛時插入上層甲板讓它保持水平，甲板傾斜前則先退出。"]
      ]
    ),
    liftCylinders: P("#2563eb",
      ["Deck Lift Cylinders", "甲板舉升油壓缸", "Silinder Pengangkat Dek", "デッキ昇降シリンダー", "Vérins de levage du pont"],
      ["Four hydraulic cylinders stand between the lower deck and the upper deck on pinned eyes. Extending them raises the deck, and retracting them lets the rear tilt down.", "四支油壓缸直立在下層甲板和上層甲板之間，兩端用銷軸連接。伸出時把甲板升起，縮回時讓後端往下傾斜。", "Empat silinder hidrolik berdiri di antara dek bawah dan dek atas pada mata yang dipasangi pin. Saat memanjang, silinder menaikkan dek, dan saat memendek, bagian belakang dapat miring ke bawah.", "4本の油圧シリンダーが、ピン付きの端部で下段デッキと上段デッキの間に立っています。伸びるとデッキを上げ、縮むと後端が下へ傾きます。", "Quatre vérins hydrauliques se dressent entre le pont inférieur et le pont supérieur, sur des œillets goupillés. En s'allongeant, ils lèvent le pont, et en se rétractant, ils laissent l'arrière s'incliner vers le bas."],
      [
        ["Four hydraulic cylinders stand between the lower deck and the upper deck on pinned eyes. Extending them raises the deck, and retracting them lets the rear tilt down.", "四支油壓缸直立在下層甲板和上層甲板之間，兩端用銷軸連接。伸出時把甲板升起，縮回時讓後端往下傾斜。"],
        ["Four hydraulic cylinders stand between the lower deck and the upper deck on pinned eyes. Extending them raises the deck, and retracting them lets the rear tilt down.", "四支油壓缸直立在下層甲板和上層甲板之間，兩端用銷軸連接。伸出時把甲板升起，縮回時讓後端往下傾斜。"]
      ]
    ),
    loadingRamps: P("#94a3b8",
      ["Loading Ramps", "裝車跳板", "Ramp Pemuatan", "積み込みランプ", "Rampes de chargement"],
      ["Two loading ramps with cross treads hinge on pins at the rear of the lower deck. Small hydraulic cylinders fold them up for travel and lower them to the ground for loading.", "兩片有防滑橫條的裝車跳板，用銷軸鉸接在下層甲板後方。小型油壓缸在行駛時把它們收起，裝車時把它們放到地面。", "Dua ramp pemuatan dengan palang pijakan berengsel pada pin di belakang dek bawah. Silinder hidrolik kecil melipatnya ke atas saat berjalan dan menurunkannya ke tanah saat memuat.", "滑り止めの横桟が付いた2枚の積み込みランプが、下段デッキ後部のピンでヒンジ留めされています。小型の油圧シリンダーが走行時には立てて収納し、積み込み時には地面まで下ろします。", "Deux rampes de chargement à traverses antidérapantes sont articulées sur des axes à l'arrière du pont inférieur. De petits vérins hydrauliques les replient pour le trajet et les abaissent au sol pour le chargement."],
      [
        ["Two loading ramps with cross treads hinge on pins at the rear of the lower deck. Small hydraulic cylinders fold them up for travel and lower them to the ground for loading.", "兩片有防滑橫條的裝車跳板，用銷軸鉸接在下層甲板後方。小型油壓缸在行駛時把它們收起，裝車時把它們放到地面。"],
        ["Two loading ramps with cross treads hinge on pins at the rear of the lower deck. Small hydraulic cylinders fold them up for travel and lower them to the ground for loading.", "兩片有防滑橫條的裝車跳板，用銷軸鉸接在下層甲板後方。小型油壓缸在行駛時把它們收起，裝車時把它們放到地面。"]
      ]
    ),
    wheelChocks: P("#f2b705",
      ["Wheel Chocks", "輪擋", "Ganjal Roda", "輪止め", "Cales de roue"],
      ["Yellow wedge-shaped chocks sit in front of and behind the tyres and hook into the deck plate, stopping the cars from rolling.", "黃色楔形輪擋放在輪胎前後，鉤在甲板鋼板上，防止汽車滾動。", "Ganjal berbentuk baji berwarna kuning berada di depan dan di belakang ban dan terkait pada pelat dek, mencegah mobil menggelinding.", "黄色い楔形の輪止めがタイヤの前後に置かれ、デッキの板に引っ掛かって車の転がりを防ぎます。", "Des cales jaunes en forme de coin sont placées devant et derrière les pneus et s'accrochent à la tôle du pont, empêchant les voitures de rouler."],
      [
        ["Yellow wedge-shaped chocks sit in front of and behind the tyres and hook into the deck plate, stopping the cars from rolling.", "黃色楔形輪擋放在輪胎前後，鉤在甲板鋼板上，防止汽車滾動。"],
        ["Yellow wedge-shaped chocks sit in front of and behind the tyres and hook into the deck plate, stopping the cars from rolling.", "黃色楔形輪擋放在輪胎前後，鉤在甲板鋼板上，防止汽車滾動。"]
      ]
    ),
    tieDownStraps: P("#ea580c",
      ["Tie-Down Straps", "固定綁帶", "Tali Pengikat", "固定ベルト", "Sangles d'arrimage"],
      ["Orange straps pass over each tyre and are tightened with a ratchet, pulling the car down onto the deck so it cannot bounce.", "橘色綁帶跨過每個輪胎，用棘輪拉緊，把汽車往甲板上壓，讓它不會彈跳。", "Tali oranye melewati setiap ban dan dikencangkan dengan ratchet, menarik mobil ke dek sehingga tidak memantul.", "オレンジ色のベルトが各タイヤの上を通り、ラチェットで締め付けられ、車をデッキに押し付けて跳ねないようにします。", "Des sangles orange passent sur chaque pneu et sont serrées avec un cliquet, plaquant la voiture sur le pont pour qu'elle ne rebondisse pas."],
      [
        ["Orange straps pass over each tyre and are tightened with a ratchet, pulling the car down onto the deck so it cannot bounce.", "橘色綁帶跨過每個輪胎，用棘輪拉緊，把汽車往甲板上壓，讓它不會彈跳。"],
        ["Orange straps pass over each tyre and are tightened with a ratchet, pulling the car down onto the deck so it cannot bounce.", "橘色綁帶跨過每個輪胎，用棘輪拉緊，把汽車往甲板上壓，讓它不會彈跳。"]
      ]
    ),
    loadedCars: P("#dc2626",
      ["Loaded Cars", "載運的汽車", "Mobil yang Dimuat", "積載された車", "Voitures chargées"],
      ["Several cars stand on the decks: two on the lower deck, two on the upper deck and one above the cab. One more car drives up the ramps during loading.", "甲板上停著好幾輛汽車：下層甲板兩輛、上層甲板兩輛、駕駛室上方一輛。裝車時還有一輛沿著跳板開上來。", "Beberapa mobil berdiri di dek: dua di dek bawah, dua di dek atas, dan satu di atas kabin. Satu mobil lagi naik melalui ramp saat pemuatan.", "デッキには数台の車が載っています。下段デッキに2台、上段デッキに2台、キャブ上に1台です。積み込み時にはもう1台がランプを上がってきます。", "Plusieurs voitures se trouvent sur les ponts : deux sur le pont inférieur, deux sur le pont supérieur et une au-dessus de la cabine. Une autre voiture monte par les rampes pendant le chargement."],
      [
        ["Several cars stand on the decks: two on the lower deck, two on the upper deck and one above the cab. One more car drives up the ramps during loading.", "甲板上停著好幾輛汽車：下層甲板兩輛、上層甲板兩輛、駕駛室上方一輛。裝車時還有一輛沿著跳板開上來。"],
        ["Several cars stand on the decks: two on the lower deck, two on the upper deck and one above the cab. One more car drives up the ramps during loading.", "甲板上停著好幾輛汽車：下層甲板兩輛、上層甲板兩輛、駕駛室上方一輛。裝車時還有一輛沿著跳板開上來。"]
      ]
    ),
  },
};

// ── v98: Heavy Rescue Equipment Truck (救助器材車 — rescueTruck) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("rescueTruck")) cat.mechanisms.push("rescueTruck");
}
MECHS.rescueTruck = {
  icon: "🚒", color: "#dc2626",
  name: L("Rescue Equipment Truck", "救助器材車", "Truk Peralatan Penyelamatan", "救助工作車", "Camion de secours routier"),
  summary: L(
    "A heavy rescue equipment truck is a rolling toolbox built for crash extrication and disaster response. Its cab-over chassis carries an aluminum equipment body divided into organized side compartments behind roll-up shutters. On scene, hydraulic outriggers brace the truck while a telescoping floodlight mast lights the work area. Shutters roll straight up and slide-out tool trays roll forward so crews reach saws, air bags, and cribbing fast. A high-pressure hydraulic power unit feeds a twin hose reel and a hydraulic spreader to pry open jammed vehicle metal. A front bumper winch and rear knuckle-boom crane pull and lift heavy debris before everything stows for the return trip.",
    "救助器材車就像一座會移動的重型救難工具箱，專門負責車禍脫困救援與災害搶救。平頭駕駛室與底盤後方載著鋁合金器材車廂，兩側分隔成整齊的器材艙並裝上鋁合金捲門。抵達現場後，液壓外伸支腳伸出撐穩車身，伸縮投光燈塔升起照亮現場。捲門向上收起，滑軌抽拉盤滑出，讓隊員迅速拿到切割鋸、頂舉氣墊與枕木。高壓液壓動力單元透過雙管捲盤驅動液壓撐開器與剪斷器，撐開變形車體救出受困人員。車頭絞盤與車尾折臂吊桿能拖拉並吊移重型障礙物，任務完成後全數收合返隊。",
    "Truk peralatan penyelamatan berat adalah kotak perkakas berjalan untuk evakuasi kecelakaan dan tanggap bencana. Sasis kabin-depan membawa bodi aluminium yang terbagi menjadi kompartemen samping di balik pintu gulung. Di lokasi, kaki penstabil hidrolik menopang truk sementara menara lampu sorot teleskopik menerangi area kerja. Pintu gulung naik ke atas dan baki geser keluar agar tim cepat mengambil gergaji, kantong udara, dan balok penyangga. Unit daya hidrolik bertekanan tinggi mengalirkan oli melalui gulungan selang ke alat perenggang hidrolik untuk membuka logam kendaraan yang terjepit. Winch depan dan derek lipat belakang menarik serta mengangkat puing berat sebelum semuanya disimpan kembali.",
    "救助工作車は、交通事故の救出作業や災害対応のために作られた走る工具箱です。キャブオーバーシャシにアルミ製の資機材庫を載せ、両側にはシャッター付きの収納区画が並んでいます。現場に着くと油圧アウトリガーで車体を安定させ、伸縮式照明塔を上げて作業エリアを照らします。シャッターが上に開き、スライド棚が引き出されると、カッターやエアバッグ、角材をすぐに取り出せます。高圧油圧ユニットがホースリール経由で油圧スプレッダーに圧力を送り、変形した車体を押し広げます。前部ウインチと後部クレーンで重い障害物を移動させ、作業後はすべて収納して撤収します。",
    "Un camion de secours routier est une boîte à outils mobile conçue pour la désincarcération et les interventions lourdes. Son châssis à cabine avancée porte une carrosserie en aluminium divisée en compartiments latéraux fermés par des rideaux coulissants. Sur place, des stabilisateurs hydrauliques calent le camion tandis qu'un mât télescopique à projecteurs éclaire la zone. Les rideaux s'enroulent vers le haut et les plateaux coulissants sortent pour accéder vite aux scies, coussins de levage et cales. Un groupe hydraulique haute pression alimente un dévidoir et un écarteur hydraulique pour ouvrir la tôle déformée. Un treuil avant et une grue arrière dégagent les débris lourds avant le rangement complet."
  ),
  facts: [
    L("Hydraulic rescue spreaders run at around 700 bar—over 300 times car tyre pressure—so compact jaws can pry steel doors apart.", "液壓撐開器的工作壓力可達約 700 bar，是汽車胎壓的 300 倍以上，因此輕巧的夾爪就能撐開鋼製車門。", "Alat perenggang hidrolik bekerja pada sekitar 700 bar—lebih dari 300 kali tekanan ban mobil—sehingga rahang ringkas bisa membuka pintu baja.", "油圧スプレッダーの作動圧力は約700バール、車のタイヤ圧の300倍以上で、小型の爪でも鋼製ドアを押し広げられます。", "Les écarteurs hydrauliques fonctionnent vers 700 bars, plus de 300 fois la pression d'un pneu, pour écarter facilement des portières en acier."),
    L("Roll-up aluminum shutters slide straight upward inside tracks instead of swinging out, keeping narrow city lanes clear.", "鋁合金捲門沿著軌道垂直向上收起，不會向外甩開，在狹窄巷弄或車道旁也能安全拿取裝備。", "Pintu gulung aluminium meluncur lurus ke atas di dalam rel alih-alih membuka keluar, sehingga jalur sempit tetap aman.", "アルミ製シャッターは外へ開かずレール内を真上に巻き上がるため、狭い道路でも周囲の邪魔になりません。", "Les rideaux en aluminium coulissent verticalement dans leurs rails au lieu de s'ouvrir vers l'extérieur, laissant les voies étroites dégagées."),
    L("A pneumatic floodlight mast can lift four LED lamps over five meters high, eliminating harsh shadows during night rescues.", "氣壓或電動伸縮燈塔可將四盞 LED 投光燈舉升至五公尺以上，在夜間救援時大幅減少刺眼陰影。", "Menara lampu sorot pneumatik dapat mengangkat empat lampu LED lebih dari lima meter untuk mengurangi bayangan tajam saat penyelamatan malam.", "伸縮式照明塔は4灯のLED投光器を5メートル以上の高さまで上げ、夜間救助での濃い影を減らします。", "Un mât pneumatique élève quatre projecteurs LED à plus de cinq mètres, réduisant les ombres dures lors des secours nocturnes."),
  ],
  steps: [
    S(["Arrive & Flash Warning Lights", "抵達現場並開啟警示燈", "Tiba & Nyalakan Lampu Peringatan", "現場到着・警光灯点灯", "Arrivée et gyrophare"],
      ["The rescue equipment truck arrives on scene with its roof LED light bar and rear corner beacons flashing to warn traffic and protect the work zone.", "救助器材車抵達事故現場，車頂 LED 警示燈排與車尾警示燈閃爍，提醒來車並保護救援作業區。", "Truk penyelamatan tiba di lokasi dengan bilah lampu LED atap dan suar sudut belakang berkedip untuk mengamankan area kerja.", "救助工作車が現場に到着し、屋根のLED警光灯と後部ビーコンを点滅させて周囲の安全を確保します。", "Le camion de secours arrive sur zone avec sa rampe LED de toit et ses feux arrière clignotants pour sécuriser le périmètre."]),
    S(["Brace Outriggers & Raise Light Tower", "展開支腳並升起投光燈塔", "Pasang Kaki Penstabil & Naikkan Menara Lampu", "アウトリガー展開と照明塔上昇", "Stabilisateurs et mât d'éclairage"],
      ["Hydraulic outriggers slide outward and press onto the pavement to stabilize the chassis, while the telescoping floodlight mast rises and illuminates the rescue zone.", "液壓外伸支腳向外伸展並壓緊路面穩住車身，同時伸縮投光燈塔逐節升起並點亮照明現場。", "Kaki penstabil hidrolik memanjang menekan aspal untuk menstabilkan sasis, sementara menara lampu sorot naik menerangi lokasi.", "油圧アウトリガーが張り出して車体を固定し、伸縮式照明塔が伸び上がって現場を明るく照らします。", "Les stabilisateurs hydrauliques se déploient au sol pour caler le châssis tandis que le mât télescopique à projecteurs s'élève."]),
    S(["Roll Up Shutters & Slide Out Trays", "捲門開啟與抽拉盤滑出", "Buka Pintu Gulung & Tarik Baki", "シャッター開放とスライド棚引出", "Ouverture des rideaux et plateaux"],
      ["Aluminum compartment shutters roll straight up into their top drums, and heavy-duty pull-out trays glide out with rescue saws, cribbing blocks, and lifting air bags.", "側邊器材艙的鋁合金捲門向上捲收，重型滑軌抽拉盤順暢滑出，方便拿取切割鋸、枕木與頂舉氣墊。", "Pintu gulung aluminium naik ke atas dan baki geser keluar membawa gergaji penyelamatan, balok penyangga, serta kantong udara.", "アルミシャッターが上に巻き上がり、スライド棚が手前に出て切断機や角材、エアバッグが取り出せます。", "Les rideaux en aluminium s'enroulent vers le haut et les plateaux coulissants sortent avec scies, cales et coussins de levage."]),
    S(["Power Up Hydraulic Spreader & Cutter", "啟動液壓撐開器與剪斷器", "Jalankan Alat Perenggang Hidrolik", "油圧スプレッダー作動", "Mise en œuvre de l'écarteur hydraulique"],
      ["The hydraulic power unit sends 700-bar oil through the twin hose reel to the hydraulic spreader, whose twin steel jaws open and close to pry jammed metal during extrication.", "液壓動力單元經由雙管捲盤輸送高壓液壓油至撐開器，雙鋼爪強勁張合，撐開變形車體協助脫困救援。", "Unit daya hidrolik mengalirkan oli 700 bar lewat gulungan selang ke alat perenggang agar rahang bajanya membuka logam terjepit.", "油圧ユニットがホースリール経由で700バールの圧力を送り、スプレッダーの鋼製ジョーが開閉して変形した車体を押し広げます。", "Le groupe hydraulique envoie l'huile à 700 bars via le dévidoir vers l'écarteur dont les mâchoires ouvrent la tôle déformée."]),
    S(["Operate Front Winch & Rear Crane", "操作車頭絞盤與車尾折臂吊桿", "Operasikan Winch Depan & Derek Belakang", "前部ウインチと後部クレーン作業", "Treuil avant et grue arrière"],
      ["The rear knuckle-boom crane unfolds and slews to hoist heavy wreckage while the front bumper winch pays out wire rope to pull obstacles clear.", "車尾折臂吊桿展開並迴轉吊起沉重殘骸，同時車頭重型絞盤放出鋼索拖移障礙物。", "Derek lipat belakang membuka dan berputar mengangkat puing berat sementara winch bumper depan mengulur kabel penarik.", "後部の折れ曲がりクレーンが展開・旋回して重い障害物を吊り上げ、前部ウインチがワイヤーを繰り出して牽引します。", "La grue auxiliaire arrière se déploie et pivote pour lever les débris lourds tandis que le treuil avant déroule son câble."]),
    S(["Stow Tools, Mast & Outriggers", "收合器材、燈塔與支腳返隊", "Simpan Alat, Menara & Kaki Penstabil", "資機材・照明塔・アウトリガー収納", "Rangement complet"],
      ["After the rescue, the crane folds, trays and hydraulic tools slide back inside, shutters roll down, the floodlight mast lowers, and outriggers retract for departure.", "救援結束後，折臂吊桿收折、抽拉盤與液壓工具推回艙內、捲門拉下、燈塔降下、外伸支腳收回，準備返隊。", "Setelah penyelamatan selesai, derek dilipat, baki dan alat hidrolik masuk kembali, pintu ditutup, menara turun, dan kaki penstabil ditarik.", "作業完了後、クレーンを畳み、棚と油圧工具を戻してシャッターを閉め、照明塔とアウトリガーを収納して撤収します。", "Une fois l'intervention terminée, la grue se replie, outils et plateaux rentrent, les rideaux se ferment, le mât descend et les stabilisateurs se rétractent."]),
  ],
  bi: {
    analogy: [
      "把救助器材車想像成救援隊的「超級變形工具箱」：車廂兩側是一格一格裝著捲門的抽屜，打開就能滑出鋸子、氣墊和強力的「鋼鐵大剪刀」（液壓撐開器）；車頂還藏了一支會長高的巨型手電筒（投光燈塔），車尾有機械手臂（折臂吊桿），讓救難人員在黑夜或狹窄事故現場也能立刻動手救人。",
      "Think of a rescue equipment truck as a giant transforming toolbox on wheels: its sides are drawers with roll-up doors that slide out saws, air bags, and giant powered metal jaws (the hydraulic spreader); a giant flashlight pops up from the roof (the floodlight mast), and a folding robot arm at the back lifts heavy debris.",
      "Bayangkan truk penyelamatan seperti kotak perkakas raksasa beroda: sisi-sisinya adalah laci berpintu gulung yang mengeluarkan gergaji, kantong udara, dan rahang baja bertenaga hidrolik; lampu sorot raksasa naik dari atap, dan lengan derek lipat di belakang mengangkat puing berat.",
      "救助工作車を車輪のついた巨大な変形工具箱と想像してみてください。両側のシャッターを開けるとノコギリや強力な油圧のハサミが飛び出し、屋根からは背の高い懐中電灯（照明塔）が伸び、後ろのロボットアーム（クレーン）が重い障害物を持ち上げます。",
      "Imaginez le camion de secours comme une boîte à outils géante sur roues : ses côtés cachent des tiroirs à rideaux contenant scies, coussins et pinces géantes hydrauliques ; un grand phare monte du toit et un bras articulé arrière soulève les débris lourds.",
    ],
    glossary: [
      ["救助器材車", "rescue equipment truck", "載運破拆、照明與吊掛救難裝備的特種消防車", "a heavy rescue truck carrying extrication, lighting, and lifting gear"],
      ["脫困救援", "extrication", "從變形車體或倒塌結構中安全救出受困人員的作業", "safely freeing a trapped person from a wrecked vehicle or structure"],
      ["液壓撐開器", "hydraulic spreader", "以高壓液壓油驅動雙爪張開，撐開變形金屬的救難工具", "a high-pressure hydraulic tool whose twin jaws pry jammed metal apart"],
      ["捲門", "roll-up shutter", "沿軌道垂直向上捲收的鋁合金器材艙門", "a slatted aluminum compartment door that rolls straight up in tracks"],
      ["器材艙", "compartment", "車廂內分門別類收納救難工具的獨立儲物隔間", "an enclosed storage bay built into the truck body for organized gear"],
      ["抽拉器材盤", "pull-out tray", "裝在滾珠滑軌上、可向外拉出的重型工具托盤", "a heavy sliding shelf on rails that brings tools within easy reach"],
      ["投光燈塔", "floodlight mast", "可伸縮舉升至高處照亮夜間救援現場的照明燈桿", "a telescoping tower that raises powerful floodlights above the scene"],
      ["外伸支腳", "outrigger", "向外伸出並撐地以穩定車身的液壓支撐腳", "a hydraulic stabilizer leg that braces the truck against the ground"],
      ["折臂吊桿", "knuckle-boom crane", "可像手指關節般折疊收納的車載液壓吊臂", "a folding hydraulic crane mounted on the rear subframe"],
      ["重型絞盤", "front winch", "裝在車頭保險桿上、用鋼索拖拉重物的動力捲筒", "a powered drum on the front bumper that pulls heavy loads with wire rope"],
    ],
  },
  parts: {
    chassisCab: P("#dc2626",
      ["Cab-Over Crew Chassis", "平頭雙排駕駛室與底盤", "Sasis Kabin-Depan Kru", "キャブオーバー乗員室・シャシ", "Châssis cabine double"],
      ["Heavy steel ladder-frame chassis with dual rear tyres and a four-door crew cab carrying firefighters and control panels.", "重型梯形鋼架底盤配後雙輪與雙排乘員室，載運救難隊員與各系統控制面板。", "Sasis rangka tangga baja berat dengan ban belakang ganda dan kabin kru empat pintu.", "後輪ダブルタイヤの鋼製ラダーフレームと、隊員と操作盤を載せるダブルキャブ。", "Châssis robuste à roues arrière jumelées et cabine double accueillant l'équipe de secours."],
      [["Dual rear tyres spread the weight of heavy hydraulic pumps, cranes, and steel rescue gear evenly.", "後軸雙輪配置可平均分散液壓泵、吊桿與重型破拆器材的重量。", "Ban belakang ganda membagi beban pompa hidrolik, derek, dan alat penyelamatan secara merata.", "後輪ダブルタイヤが重い油圧機器やクレーンの荷重を均等に支えます。", "Les roues arrière jumelées répartissent le poids des équipements lourds et de la grue."]]),
    lightBar: P("#ef4444",
      ["Emergency Light Bar", "車頂警示燈排", "Bilah Lampu Darurat", "屋根警光灯・ビーコン", "Rampe lumineuse d'urgence"],
      ["High-intensity red, blue, and amber LED warning bar on the cab roof plus rear corner beacons that alert approaching traffic.", "駕駛室車頂的高亮度紅藍黃 LED 警示燈排與車尾警示燈，在行駛與現場作業時提醒來車。", "Bilah lampu LED merah, biru, dan kuning di atap kabin serta suar belakang untuk memperingatkan lalu lintas.", "赤・青・黄の高輝度LED警光灯と後部ビーコンで周囲の車両に注意を促します。", "Rampe LED rouge, bleue et ambre sur le toit et feux arrière avertissant la circulation."],
      [["LED light bars draw far less battery power than old halogen strobes so they can flash for hours on scene.", "LED 警示燈比傳統鹵素燈省電得多，即使在現場連續閃爍數小時也不耗電。", "Lampu LED jauh lebih hemat daya daripada strobo halogen lama sehingga bisa menyala berjam-jam.", "LED警光灯は消費電力が少なく、現場で長時間点滅し続けられます。", "Les rampes LED consomment peu d'énergie et peuvent clignoter des heures sur intervention."]]),
    frontWinch: P("#64748b",
      ["Front Bumper Winch", "車頭重型絞盤", "Winch Bumper Depan", "前部バンパーウインチ", "Treuil de pare-chocs avant"],
      ["Bumper-mounted electric/hydraulic winch drum with roller fairlead and steel wire rope for pulling wrecked cars or clearing fallen obstacles.", "裝於前保險桿的重型動力絞盤、導繩滾輪與鋼索，用於拖拉事故車輛或拉移倒塌障礙物。", "Drum winch di bumper depan dengan pemandu rol dan kabel baja untuk menarik kendaraan atau penghalang.", "バンパー内蔵のウインチドラムとローラーフェアリードで、車両牽引や障害物除去を行います。", "Treuil monté sur le pare-chocs avant avec guide-câble à rouleaux pour tracter ou dégager des obstacles."],
      [["A four-way roller fairlead guides the steel wire rope smoothly even when pulling from an angle.", "四向導繩滾輪能讓鋼索在斜向拖拉時依然平順捲繞而不磨損。", "Pemandu rol empat arah menjaga kabel baja tetap mulus bahkan saat menarik dari sudut miring.", "4方向ローラーフェアリードにより、斜め方向からの牽引でもワイヤーが傷みにくくなります。", "Un guide-câble à quatre rouleaux protège le câble même lors d'une traction en biais."]]),
    outriggers: P("#f59e0b",
      ["Hydraulic Outriggers", "液壓外伸支腳", "Kaki Penstabil Hidrolik", "油圧アウトリガー", "Stabilisateurs hydrauliques"],
      ["Telescoping horizontal beams and vertical hydraulic jacks with wide ground pads that brace the truck firmly during crane lifting.", "向外伸出的水平支臂與垂直油壓頂腳，配寬大支撐墊板，在吊桿作業時牢牢撐穩車身。", "Balok memanjang dan dongkrak hidrolik vertikal dengan bantalan lebar yang menopang truk saat derek bekerja.", "水平に張り出し地面を押さえる油圧ジャッキで、クレーン作業中の車体を安定させます。", "Poutres télescopiques et vérins verticaux à patins larges qui calent le camion pendant le levage."],
      [["Wide steel pads spread the stabilizing force so the jacks do not sink into soft asphalt or soil.", "寬大的鋼製支撐墊板能分散接地壓力，避免支腳陷入鬆軟柏油或泥土中。", "Bantalan baja lebar menyebarkan tekanan agar dongkrak tidak amblas ke aspal lunak.", "広い接地パッドが圧力を分散し、柔らかい地面への沈み込みを防ぎます。", "De larges patins répartissent la charge pour éviter l'enfoncement sur sol meuble."]]),
    equipmentBody: P("#b91c1c",
      ["Compartment Equipment Body", "器材車廂與艙格結構", "Bodi Kompartemen Peralatan", "アルミ製資機材庫ボディ", "Carrosserie à compartiments"],
      ["Reinforced aluminum rescue body bolted to the chassis frame, divided into six weather-sealed side bays with reflective safety stripes.", "固定在底盤上的強化鋁合金救難車廂，左右共隔成六個防水器材艙，車身貼有反光警示條。", "Bodi aluminium kuat di atas sasis yang terbagi menjadi enam kompartemen kedap cuaca dengan garis reflektif.", "シャシに固定されたアルミ製資機材庫。防水構造の収納区画と反射帯を備えます。", "Carrosserie en aluminium divisée en six compartiments étanches avec bandes réfléchissantes."],
      [["Building the body from extruded aluminum resists rust and saves weight for more rescue equipment.", "鋁合金車廂不僅耐鏽蝕，也能減輕車重以攜帶更多救難器材。", "Bodi aluminium tahan karat dan menghemat bobot agar truk bisa membawa lebih banyak peralatan.", "アルミ製ボディは錆びにくく軽量なため、より多くの救助資機材を積載できます。", "La carrosserie en aluminium résiste à la corrosion et augmente la charge utile."]]),
    rollShutters: P("#cbd5e1",
      ["Roll-Up Aluminum Shutters", "鋁合金捲門", "Pintu Gulung Aluminium", "アルミ製ロールシャッター", "Rideaux en aluminium"],
      ["Slatted anodized aluminum shutters running in side guide tracks; they roll straight upward so crews access compartments even in tight streets.", "由多片陽極鋁條組成的捲門，沿側軌垂直向上捲起，在狹窄道路也能無阻礙開啟取用裝備。", "Pintu berbilah aluminium yang meluncur lurus ke atas di dalam rel sehingga mudah dibuka di jalan sempit.", "アルミ製スラットがレール内を真上に巻き上がり、狭い現場でもスムーズに開閉できます。", "Rideaux à lames d'aluminium glissant verticalement dans des rails pour s'ouvrir en rue étroite."],
      [["Each shutter locks automatically when pulled down and triggers interior bay lighting as soon as it opens.", "每扇捲門拉下後自動上鎖，一拉開就會同步點亮艙內照明燈。", "Setiap pintu terkunci otomatis saat ditutup dan menyalakan lampu kompartemen saat dibuka.", "シャッターは閉じると自動ロックされ、開くと庫内灯が点灯します。", "Chaque rideau se verrouille à la fermeture et allume l'éclairage intérieur dès l'ouverture."]]),
    pullOutTrays: P("#475569",
      ["Slide-Out Tool Trays", "滑軌抽拉器材盤", "Baki Geser Peralatan", "スライド式資機材棚", "Plateaux coulissants"],
      ["Heavy-duty ball-bearing slide trays inside the compartments carrying rescue saws, step cribbing blocks, lifting air bags, and rope packs.", "裝在重型滾珠滑軌上的抽拉式托盤，整齊固定切割鋸、階梯枕木、頂舉氣墊與繩索包。", "Baki geser bantalan bola di dalam kompartemen yang memuat gergaji penyelamatan, balok ganjal, dan kantong udara.", "高耐荷重レールに載った引き出し棚。エンジンカッターや角材、エアバッグを収納します。", "Plateaux sur glissières robustes portant scies de secours, cales étagées et coussins de levage."],
      [["Spring-loaded latches lock every tray in both its stowed and fully extended positions.", "彈簧卡榫能在收納與完全拉出兩個位置牢牢鎖定托盤，防止滑動。", "Kait pegas mengunci setiap baki baik saat disimpan maupun saat ditarik penuh.", "スプリングロックが収納時と引き出し時の両方で棚を確実に固定します。", "Des loquets à ressort bloquent chaque plateau en position fermée ou sortie."]]),
    powerUnit: P("#0284c7",
      ["Hydraulic Power Unit & Reel", "液壓動力單元與捲盤", "Unit Daya Hidrolik & Gulungan", "油圧動力ユニット・ホースリール", "Groupe hydraulique et dévidoir"],
      ["High-pressure hydraulic pump, oil reservoir, pressure gauge, and twin-line hose reel delivering 700-bar fluid to rescue cutters and spreaders.", "高壓液壓泵、儲油箱、壓力錶與雙管液壓捲盤，穩定供應 700 bar 高壓油給破拆工具。", "Pompa hidrolik tekanan tinggi, tangki oli, pengukur tekanan, dan gulungan selang ganda bertekanan 700 bar.", "700バールの高圧油を供給する油圧ポンプ・タンク・圧力計とツインホースリールです。", "Pompe haute pression, réservoir, manomètre et dévidoir double fournissant 700 bars aux outils."],
      [["Quick-connect couplings let crews swap between spreader, cutter, and telescopic ram in seconds.", "快速接頭讓隊員在幾秒內就能切換撐開器、剪斷器與頂舉桿。", "Kopling cepat memungkinkan tim mengganti perenggang, pemotong, dan dongkrak dalam hitungan detik.", "クイックカプラにより、スプレッダーやカッターを数秒で交換できます。", "Des raccords rapides permettent d'échanger écarteur, cisaille et vérin en quelques secondes."]]),
    rescueTools: P("#ea580c",
      ["Hydraulic Spreader & Cutter", "液壓撐開器與剪斷器", "Perenggang & Pemotong Hidrolik", "油圧スプレッダー・カッター", "Écarteur et cisaille hydrauliques"],
      ["Twin-jaw hydraulic spreader and companion shear cutter used to pry open crushed car doors and cut pillars during vehicle extrication.", "雙爪液壓撐開器與液壓剪斷器，能強勁撐開夾死的車門或剪斷車柱，為受困傷患開闢脫困通道。", "Alat perenggang rahang ganda dan pemotong hidrolik untuk membuka pintu mobil penyok saat evakuasi korban.", "二本爪の油圧スプレッダーとカッター。変形したドアを押し広げ車柱を切断します。", "Écarteur à double mâchoire et cisaille hydraulique pour ouvrir les portières et couper les montants."],
      [["Serrated steel tips bite into slippery painted metal so the jaws do not slip while spreading.", "鋸齒狀鋼爪尖端能緊咬光滑烤漆金屬，撐開時不易打滑。", "Ujung baja bergerigi mencengkeram logam licin agar rahang tidak terpeleset saat membuka.", "ギザギザの鋼製先端が金属をしっかり噛み、押し広げ時の滑りを防ぎます。", "Les pointes dentelées mordent dans la tôle pour éviter tout glissement pendant l'écartement."]]),
    lightTower: P("#eab308",
      ["Telescoping Floodlight Mast", "伸縮投光燈塔", "Menara Lampu Sorot Teleskopik", "伸縮式照明塔", "Mât télescopique à projecteurs"],
      ["Multi-stage roof-mounted telescoping mast topped with four high-output LED floodlights that swivel and tilt to brighten night rescue sites.", "安裝於車頂的多節伸縮燈桿，頂端配四盞高亮度 LED 投光燈，可旋轉俯仰照亮夜間救援現場。", "Tiang teleskopik bertingkat di atap dengan empat lampu sorot LED terang yang dapat diarahkan saat malam.", "屋根から多段に伸びる伸縮ポールと4灯のLED投光器で、夜間現場を広範囲に照らします。", "Mât télescopique multi-étages sur le toit portant quatre projecteurs LED orientables."],
      [["An automatic interlock stops the truck from driving off if the mast is not fully stowed.", "安全聯鎖系統會在燈塔未完全收妥時提醒並限制行車，避免撞擊限高。", "Kunci pengaman mencegah truk melaju jika menara lampu belum tersimpan penuh.", "照明塔が完全に収納されていないと発進を防ぐ安全装置が備わっています。", "Un verrouillage de sécurité empêche le départ si le mât n'est pas entièrement replié."]]),
    rescueCrane: P("#f97316",
      ["Rear Knuckle-Boom Crane", "車尾折臂吊桿", "Derek Lipat Belakang", "後部折れ曲がりクレーン", "Grue auxiliaire arrière"],
      ["Slewing rear hydraulic crane with an articulated main boom, folding jib, telescoping extension, and hook for lifting heavy wreckage.", "裝在車尾副車架的液壓迴轉吊桿，具主臂、折疊副臂、伸縮節與吊鉤，可吊移沉重車輛殘骸或瓦礫。", "Derek hidrolik putar di belakang dengan lengan utama, jib lipat, perpanjangan teleskopik, dan kait angkat.", "後部フレームに搭載された旋回式クレーン。主ブーム・屈折ジブ・伸縮部で重い瓦礫を吊り上げます。", "Grue hydraulique pivotante arrière à bras articulé et flèche télescopique pour lever des charges lourdes."],
      [["Because the boom folds like a finger knuckle, the whole crane tucks compactly behind the equipment body.", "折臂能像手指關節一樣折疊，收合後緊貼在車廂後方，不佔空間。", "Karena bisa melipat seperti buku jari, seluruh derek tersimpan ringkas di belakang bodi.", "指の関節のように折り畳めるため、資機材庫の後ろにコンパクトに収まります。", "Articulée comme un doigt, la grue se replie de façon très compacte derrière la carrosserie."]]),
    ladderRack: P("#94a3b8",
      ["Roof Ladder Rack", "車頂雙節梯架", "Rak Tangga Atap", "屋根はしごラック", "Porte-échelle de toit"],
      ["Roof-mounted aluminum rack with retaining clamps holding a two-section extension ladder and long-handle pike pole for elevated access.", "車頂鋁合金梯架與固定扣具，載運雙節伸縮梯與長柄破拆鉤，供隊員攀登高處或建築窗口。", "Rak aluminium di atap dengan penjepit yang membawa tangga ekstensi dua bagian dan galah penyelamatan.", "2連はしごと長柄の鳶口を固定する屋根上のアルミ製ラックです。", "Support de toit en aluminium maintenant une échelle coulissante et une gaffe d'intervention."],
      [["Roller guides let firefighters slide the heavy extension ladder off the roof safely from ground level.", "滾輪導軌讓隊員站在地面就能平順拉下沉重的雙節伸縮梯。", "Pemandu rol memungkinkan petugas menurunkan tangga panjang dengan aman dari tanah.", "ローラーガイドにより地上から安全に2連はしごを降ろせます。", "Des guides à rouleaux permettent de descendre l'échelle en toute sécurité depuis le sol."]]),
  },
};

// ── v99: Airport Fire Truck / ARFF Crash Tender (機場專用消防車 — airportFireTruck) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("airportFireTruck")) cat.mechanisms.push("airportFireTruck");
}
MECHS.airportFireTruck = {
  icon: "🚒", color: "#84cc16",
  name: L("Airport Fire Truck (ARFF)", "機場專用消防車", "Truk Pemadam Bandara (ARFF)", "空港用化学消防車", "Camion pompier d'aéroport (ARFF)"),
  summary: L(
    "An airport fire truck, or ARFF crash tender, is a high-speed 6×6 rescue giant built to reach any runway accident within three minutes. Its low-slung panoramic cab gives the driver a wide tarmac view while a powerful rear diesel engine accelerates the heavy chassis from 0 to 80 km/h in under half a minute. Mid-mounted polypropylene tanks hold huge volumes of water and AFFF foam concentrate, feeding a centrifugal fire pump that operates even while rolling. An electronic foam proportioner blends concentrate into pressurized water to create a fire-smothering foam suppressant. Joystick-controlled roof and front bumper turrets lay thick foam blankets, a high-reach extendable turret pierces an aircraft fuselage to cool cabin fires, and under-truck deluge nozzles spray cooling mist around the tires.",
    "機場專用消防車（ARFF 泡沫化學消防車）是專為航空事故打造的高速 6×6 救火巨獸，必須在三分鐘內趕抵跑道任何角落。低重心全景駕駛室提供極廣闊的跑道視野，後置大馬力柴油引擎能在不到半分鐘內將沉重車體加速到時速 80 公里。車身中段配置大容量防晃動主水箱與泡沫原液槽，供應可邊行駛邊噴射的離心消防幫浦。電子泡沫比例混合器會將泡沫原液依精準比例混入高壓水流形成抑燃泡沫。駕駛可用搖桿操作車頂主砲塔與前保險桿砲塔噴出大片泡沫毯覆蓋燃油火焰；高空伸展穿刺臂（HRET）能刺穿飛機機身向艙內注沫降溫；車底自衛噴嘴則會噴出大量水霧保護輪胎免受燃油烈焰侵襲。",
    "Truk pemadam bandara, atau kendaraan ARFF, adalah raksasa penyelamat 6×6 berkecepatan tinggi yang dirancang mencapai kecelakaan landasan dalam tiga menit. Kabin panoramik rendah memberi pandangan luas sementara mesin diesel belakang bertenaga besar mendorong sasis dari 0 ke 80 km/jam dalam sekejap. Tangki air besar dan tangki konsentrat busa AFFF di tengah bodi memasok pompa sentrifugal yang tetap bekerja saat truk melaju. Pencampur proporsi busa menggabungkan konsentrat ke air bertekanan menjadi agen pemadam. Meriam atap dan bumper depan menyemprotkan selimut busa, lengan penusuk tinggi menembus badan pesawat untuk mendinginkan kabin, dan nosel bawah truk melindungi ban dari api bahan bakar.",
    "空港用化学消防車（ARFF）は、滑走路上の事故現場へ3分以内に急行するために作られた高速6×6消防車です。低重心パノラマキャブが広い視界を確保し、後部の大出力ディーゼルエンジンが重い車体を素早く時速80kmまで加速させます。中央の大容量水タンクと泡原液タンクから遠心消防ポンプへ供給し、走行しながらの放水も可能です。泡比例混合器が原液を正確な比率で水に混ぜて消火泡を作り、屋根とバンパーの放水銃で燃料火災を覆います。高所伸縮穿孔アーム（HRET）は航空機の機体を貫通して機内へ消火泡を注入し、車体下部の自衛散水ノズルがタイヤを炎から守ります。",
    "Un camion pompier d'aéroport (ARFF) est un géant 6×6 ultrarapide conçu pour atteindre tout accident de piste en moins de trois minutes. Sa cabine panoramique basse offre une vue dégagée tandis que son puissant moteur diesel arrière accélère le lourd châssis de 0 à 80 km/h en moins de trente secondes. De vastes cuves centrales d'eau et de concentré de mousse AFFF alimentent une pompe centrifuge capable de projeter en roulant. Un doseur proportionnel mélange le concentré à l'eau sous pression pour former une mousse extinctrice. Les lances de toit et de pare-chocs étendent un tapis de mousse, le bras articulé HRET perce le fuselage pour refroidir la cabine et les buses sous châssis protègent les pneus."
  ),
  facts: [
    L("ICAO rules require airport crash tenders to reach the farthest end of any runway within 3 minutes—so a 40-tonne ARFF truck accelerates 0–80 km/h in ~25 seconds.", "依國際民航組織規範，機場消防車須在 3 分鐘內抵達跑道最遠端，因此重達 40 公噸的車體只需約 25 秒就能從 0 加速到 80 km/h。", "Aturan ICAO mewajibkan truk ARFF mencapai ujung landasan dalam 3 menit, sehingga truk 40 ton ini berakselerasi 0–80 km/jam dalam sekitar 25 detik.", "国際民間航空機関（ICAO）の規定により3分以内の現場到達が求められ、約40トンの車体でも約25秒で時速80kmに達します。", "Les règles de l'OACI imposent d'atteindre le bout de piste en 3 minutes : ce géant de 40 tonnes passe de 0 à 80 km/h en environ 25 secondes."),
    L("Aqueous Film-Forming Foam (AFFF) forms a thin liquid blanket over burning jet fuel, cutting off oxygen and sealing flammable vapors simultaneously.", "水成膜泡沫（AFFF）會在燃燒的航空燃油表面形成一層液膜，同時隔絕氧氣並封鎖易燃蒸氣，防止復燃。", "Busa AFFF membentuk lapisan tipis di atas bahan bakar jet yang terbakar untuk memutus oksigen dan menyegel uap mudah terbakar.", "水成膜泡（AFFF）は燃えるジェット燃料の上に薄い膜を作り、酸素を遮断しながら可燃性蒸気を封じ込めます。", "La mousse AFFF forme un film liquide sur le kérosène en feu, coupant l'oxygène et bloquant les vapeurs inflammables."),
    L("Pump-and-roll capability lets the driver spray foam from the roof and bumper turrets while still driving around a burning aircraft.", "「邊行駛邊噴射（Pump-and-Roll）」設計讓駕駛能在繞行燃燒飛機的同時，持續操作車頂與車頭砲塔噴灑泡沫。", "Kemampuan pompa sambil jalan memungkinkan pengemudi menyemprotkan busa dari meriam atap dan bumper sambil tetap melaju mengelilingi pesawat.", "走行放水機能（ポンプ＆ロール）により、燃える機体の周囲を移動しながら屋根とバンパーの放水銃で連続放水できます。", "La fonction « pump-and-roll » permet de projeter la mousse avec les lances tout en continuant à rouler autour de l'avion."),
  ],
  steps: [
    S(["Runway Scramble & 0–80 km/h Dash", "緊急出動並高速衝刺跑道", "Melaju Cepat 0–80 km/jam", "滑走路へ緊急急行", "Alerte piste et sprint 0–80 km/h"],
      ["Warning strobes flash and the rear turbo-diesel engine drives all six wheels across the tarmac, accelerating the heavy crash tender to 80 km/h toward the aircraft.", "車頂警示燈爆閃，後置渦輪柴油引擎驅動六輪全時四驅底盤在跑道上高速奔馳，迅速從靜止加速到時速 80 公里趕往事故現場。", "Lampu darurat berkedip dan mesin diesel belakang menggerakkan enam roda melintasi landasan hingga 80 km/jam menuju pesawat.", "警光灯が点滅し、後部ターボディーゼルエンジンが6輪すべてを駆動して滑走路を時速80kmまで急加速します。", "Les gyrophares clignotent et le moteur diesel arrière entraîne les six roues sur le tarmac jusqu'à 80 km/h vers l'avion."]),
    S(["Engage Centrifugal Fire Pump", "接合離心消防幫浦加壓", "Aktifkan Pompa Sentrifugal", "遠心消防ポンプを接合・加圧", "Engagement de la pompe centrifuge"],
      ["The power take-off locks in and spins the high-capacity centrifugal fire pump up to 12.5 bar, pressurizing the stainless steel discharge manifold while side lockers open.", "動力分導器接合並帶動高流量離心消防幫浦升壓至 12.5 bar，將水箱清水壓入不鏽鋼出水歧管，同時側邊器材艙捲門升起備便。", "PTO mengunci dan memutar pompa sentrifugal hingga 12,5 bar untuk memberi tekanan pada pipa keluar saat pintu loker samping terbuka.", "PTOが噛み合って大容量遠心ポンプが12.5バールまで昇圧し、配管へ圧送すると同時に側面のシャッターが開きます。", "La prise de force entraîne la pompe centrifuge jusqu'à 12,5 bars, mettant le collecteur sous pression pendant l'ouverture des coffres."]),
    S(["Meter Foam Concentrate (3%–6%)", "泡沫比例混合器注入原液", "Campur Konsentrat Busa 3–6%", "泡原液を3〜6%で比例混合", "Dosage du concentré de mousse"],
      ["The around-the-pump foam proportioner draws amber AFFF concentrate from the foam tank and blends it at 3% to 6% into the water stream to make fire suppressant.", "泡沫比例混合器從原液槽抽取琥珀色 AFFF 濃縮液，依 3% 至 6% 精準比例混入高壓水流，調製出高效滅火泡沫抑燃劑。", "Pencampur proporsi menarik konsentrat busa AFFF kuning dari tangki dan mencampurnya 3–6% ke aliran air menjadi agen pemadam.", "泡比例混合器が原液タンクからAFFF原液を吸い上げ、3〜6%の比率で高圧水に混ぜて消火泡を生成します。", "Le doseur prélève le concentré AFFF ambré et le mélange de 3 % à 6 % à l'eau sous pression pour former l'agent extincteur."]),
    S(["Roof & Bumper Turrets Lay Foam Blanket", "車頂與前保險桿砲塔噴灑泡沫毯", "Meriam Atap & Bumper Semprot Busa", "屋根・バンパー放水銃で泡被覆", "Tapis de mousse par les lances"],
      ["Joystick-controlled roof and bumper turrets pan and elevate, firing high-volume foam streams over 70 meters to smother burning jet fuel as tank levels drop.", "車頂主砲塔與前保險桿砲塔由搖桿聯動俯仰掃射，噴出射程逾 70 公尺的大量泡沫水流覆蓋航空燃油火場，水箱與泡沫槽液位隨之下降。", "Meriam atap dan bumper yang dikendalikan joystick berputar menyemprotkan busa bervolume tinggi untuk memadamkan api bahan bakar jet.", "ジョイスティック操作の屋根・バンパー放水銃が旋回・仰角調整し、大量の泡でジェット燃料の炎を窒息消火します。", "Commandées par joystick, les lances de toit et de pare-chocs projettent un déluge de mousse pour étouffer le feu de kérosène."]),
    S(["HRET Boom Extends & Pierces Fuselage", "高空穿刺臂伸展並刺穿機身注沫", "Lengan HRET Menembus Badan Pesawat", "高所伸縮穿孔アームで機内放水", "Déploiement du bras HRET perforateur"],
      ["The high-reach extendable turret unfolds and telescopes forward, driving its hardened steel piercing lance through an aircraft fuselage to inject cooling foam mist inside.", "高空伸展穿刺臂（HRET）從車頂展開並向前伸縮延伸，以硬化鋼製穿刺噴槍刺穿飛機機身，直接向機艙內部注入降溫滅火泡沫霧。", "Lengan HRET terlipat terbuka dan memanjang ke depan, menusukkan tombak baja ke badan pesawat untuk menyemprotkan kabut busa pendingin.", "高所伸縮穿孔アーム（HRET）が展開・伸長し、先端の硬化鋼ノズルで航空機の機体を貫通して客室内へ冷却泡を注入します。", "Le bras articulé HRET se déploie et s'allonge pour percer le fuselage d'un avion avec sa lance et injecter un brouillard de mousse."]),
    S(["Under-Truck Deluge & Stow", "車底自衛噴淋保護並收合歸位", "Semprotan Bawah Truk & Penyimpanan", "車体下部自衛散水と収納", "Déluge sous châssis et repli"],
      ["Under-truck self-protection deluge nozzles blast cooling mist fans around all six tires to shield the truck from ground flames before the HRET boom and lockers stow.", "車底自衛噴灑噴嘴在六顆輪胎周圍噴出大片降溫水霧，保護底盤免受地面油火烘烤，隨後穿刺臂與器材艙捲門收合歸位。", "Nosel semprot bawah truk menyemburkan kabut pendingin di sekitar keenam ban untuk melindungi truk sebelum lengan HRET disimpan kembali.", "車体下部の自衛散水ノズルが6輪すべてを冷却ミストで覆って地面の炎から守り、その後HRETとシャッターを収納します。", "Les buses de déluge sous châssis pulvérisent un écran refroidissant autour des six pneus avant le repli du bras HRET et des coffres."]),
  ],
  bi: {
    analogy: [
      "把機場專用消防車想像成跑道上的「噴泡超級跑車怪獸」：雖然重達幾十噸，卻裝著超強引擎能像跑車一樣衝刺；肚子裡背著一大一小兩個飲料桶（清水與泡沫原液），經由調酒器（比例混合器）搖出厚厚的滅火奶泡，再從頭頂和嘴巴兩門大水砲狂噴；車頂還藏著一根像蚊子口器般的「高空穿刺吸管」（HRET），能直接戳進飛機機身降溫，腳底更有灑水器保護輪胎不被火烤焦！",
      "Think of an airport fire truck as a giant foam-blasting supercar of the runway: despite weighing 40 tonnes, its huge engine sprints like a sports car. Inside its belly sit two giant jugs—water and foam concentrate—blended by a precise mixer (proportioner) into fire-smothering foam shot from roof and bumper cannons. A mosquito-like roof lance (HRET) can even pierce an aircraft fuselage to cool inside, while sprinklers under its belly shield its tires from burning fuel.",
      "Bayangkan truk pemadam bandara seperti mobil balap penyemprot busa raksasa di landasan: meski berbobot puluhan ton, mesinnya melesat cepat. Di perutnya ada tangki air dan konsentrat busa yang dicampur menjadi selimut pemadam untuk ditembakkan dari meriam atap dan bumper, ditambah tombak atap untuk menembus badan pesawat dan penyemprot bawah pelindung ban.",
      "空港用化学消防車は滑走路を駆ける「泡噴射スーパーカー」のような存在です。巨大な車体でも猛ダッシュし、お腹の水タンクと泡原液をミキサーで混ぜて屋根とバンパーの大砲から発射。蚊の針のような穿孔アーム（HRET）で機体の中へ直接泡を送り込み、足元の散水ノズルでタイヤを炎から守ります。",
      "Imaginez le camion pompier d'aéroport comme un bolide géant lanceur de mousse : malgré ses 40 tonnes, il file sur la piste. Son ventre cache deux cuves d'eau et de concentré mélangées en mousse extinctrice, projetée par ses canons, tandis qu'une lance perforatrice perce le fuselage et des buses protègent les pneus.",
    ],
    glossary: [
      ["機場專用消防車", "airport fire truck (ARFF)", "專為航空燃油火災設計的高速全驅泡沫化學消防車", "a high-speed all-wheel-drive crash tender built for aircraft rescue and firefighting"],
      ["泡沫比例混合器", "foam proportioner", "依設定比例將泡沫原液混入高壓水流的計量混合裝置", "a metering device that blends foam concentrate into pressurized water at an exact ratio"],
      ["泡沫原液", "foam concentrate", "加水混合後能產生滅火水成膜泡沫的濃縮藥劑", "concentrated liquid agent diluted with water to produce firefighting foam"],
      ["抑燃劑", "suppressant", "能迅速降溫並隔絕氧氣以撲滅火焰的化學滅火劑或泡沫", "a chemical agent or foam that cools flames and cuts off oxygen"],
      ["車頂主砲塔", "roof turret (monitor)", "裝於車頂、可遙控旋轉與俯仰的高流量泡沫水砲", "a roof-mounted high-flow monitor aimed remotely to project foam long distances"],
      ["前保險桿砲塔", "bumper turret", "裝在車頭保險桿低處、負責近距離掃射地面油火的副水砲", "a low-mounted front turret that sweeps foam blankets across burning fuel pools"],
      ["高空伸展穿刺臂", "HRET piercing lance", "可折疊伸縮並以鋼製尖頭刺穿機身注沫的車頂機械臂", "a telescoping roof boom tipped with a hardened lance that pierces an aircraft fuselage"],
      ["機身", "fuselage", "飛機容納機組員、乘客與貨艙的主體結構", "the main central body of an aircraft housing cabin and cargo"],
      ["自衛噴淋噴嘴", "under-truck deluge nozzle", "裝在底盤下方、噴灑水霧保護輪胎與車體的防熱噴嘴", "downward chassis nozzles spraying a protective cooling deluge around the tires"],
      ["邊行駛邊噴射", "pump-and-roll", "車輛在移動中仍可維持高壓消防幫浦全速噴射泡沫的能力", "operating the fire pump and turrets at full pressure while driving"],
    ],
  },
  parts: {
    chassisDrivetrain: P("#334155",
      ["6×6 AWD Chassis & Suspension", "6×6 全驅底盤與獨立懸吊", "Sasis 6×6 & Suspensi Independen", "6×6全輪駆動シャシ・懸架", "Châssis 6×6 et suspension"],
      ["Heavy steel 6×6 all-wheel-drive frame with three live axles, coil-over independent suspension, and six oversized off-road tires built for tarmac sprints and unpaved airport grass.", "重型鋼構 6×6 全輪驅動車架、三組驅動軸、獨立螺旋彈簧懸吊與六顆大型越野寬胎，兼顧跑道高速奔馳與草地泥濘脫困。", "Rangka baja 6×6 penggerak semua roda dengan tiga poros, suspensi independen, dan enam ban off-road besar untuk landasan maupun rumput.", "3軸全輪駆動の重構造6×6シャシと独立懸架、大径タイヤで滑走路での高速走行と不整地走破を両立します。", "Châssis acier 6×6 à trois essieux moteurs, suspension indépendante et six gros pneus tout-terrain pour piste et herbe."],
      [["Independent suspension keeps all six giant tires planted firmly even when cornering fast with 12 tonnes of water onboard.", "獨立懸吊讓滿載 12 公噸清水的龐大車身在高速轉彎時，六顆巨輪依然緊貼地面。", "Suspensi independen menjaga keenam ban besar tetap menapak kuat saat berbelok cepat membawa 12 ton air.", "独立懸架により12トンの水を積んで高速旋回しても6輪すべてがしっかり接地します。", "La suspension indépendante maintient les six pneus au sol même en virage rapide avec 12 tonnes d'eau."]]),
    panoramicCab: P("#84cc16",
      ["Low-Slung Panoramic Cab", "低重心全景駕駛室", "Kabin Panoramik Rendah", "低重心パノラマキャブ", "Cabine panoramique basse"],
      ["Aerodynamic low-mounted cab with wrap-around panoramic windshield, central cockpit seat, dual turret joysticks, and flashing roof LED light bar for rapid runway navigation.", "低重心流線駕駛室配備環景大面積擋風玻璃、中央主駕駛座、雙砲塔搖桿與車頂爆閃 LED 警示燈，讓駕駛精準掌握跑道動態。", "Kabin aerodinamis rendah dengan kaca depan panoramik lebar, kursi tengah, joystick meriam ganda, dan bilah lampu LED atap.", "広い曲面ガラスと中央操縦席、放水銃ジョイスティック、屋根LED警光灯を備えた低重心パノラマキャブです。", "Cabine basse aérodynamique à pare-brise panoramique, poste central à joysticks et rampe LED de toit."],
      [["Placing the driver at the center of the panoramic cab lets one person steer the truck and aim both turrets simultaneously.", "將駕駛座設在全景座艙中央，讓單一駕駛就能同時操控方向盤與兩組消防砲塔搖桿。", "Menempatkan pengemudi di tengah kabin panoramik memungkinkan satu orang menyetir sekaligus membidik kedua meriam.", "操縦席を中央に配置することで、1人で運転と2基の放水銃操作を同時に行えます。", "Le poste de conduite central permet à un seul opérateur de conduire et de viser les deux lances à la fois."]]),
    rearEngine: P("#475569",
      ["Rear Turbo-Diesel Engine Pack", "後置大馬力引擎與散熱模組", "Mesin Diesel Turbo Belakang", "後部大出力エンジン・冷却部", "Moteur diesel turbo arrière"],
      ["High-output rear-mounted turbo-diesel engine (700–1,000+ hp) with side radiator louvers, twin cooling fans, exhaust stack, and power take-off driving both axles and the fire pump.", "後置 700 至 1,000 匹以上大馬力渦輪柴油引擎，整合兩側百葉散熱水箱、雙冷卻風扇、直立排氣管與動力分導器，提供驚人加速與泵浦動力。", "Mesin diesel turbo belakang bertenaga 700–1.000+ dk dengan kisi radiator samping, kipas ganda, knalpot, dan PTO untuk pompa.", "700〜1000馬力超の後部ターボディーゼルエンジンと大型冷却ファン、排気管、ポンプ用PTOを一体化しています。", "Moteur diesel turbo arrière de 700 à 1 000 ch avec radiateurs latéraux, doubles ventilateurs et prise de force."],
      [["Mounting the massive engine in the rear balances weight with the forward cab and frees the middle chassis for giant water tanks.", "將巨型引擎放在車尾可與前方駕駛室配重平衡，並把車身正中央的最佳位置留給大容量水箱。", "Meletakkan mesin besar di belakang menyeimbangkan bobot kabin depan dan menyisakan ruang tengah untuk tangki air raksasa.", "大型エンジンを後部に置くことで前後の重量配分を整え、車体中央に巨大な水タンクを収められます。", "Placer le moteur à l'arrière équilibre les masses et libère le centre du châssis pour les grandes cuves."]]),
    waterTank: P("#0284c7",
      ["Main Water Tank with Baffles", "防晃動主水箱", "Tangki Air Utama Berpenyekat", "防波板付き主水タンク", "Cuve d'eau principale cloisonnée"],
      ["Corrosion-proof polypropylene main tank holding around 12,000 liters of water, divided internally by anti-slosh baffles that stop liquid surge during high-speed turns.", "耐腐蝕聚丙烯主水箱可裝載約 12,000 公升清水，內部設有多道防波擋板，防止高速過彎或急煞時水體劇烈晃動造成翻覆。", "Tangki air polipropilena anti karat berkapasitas 12.000 liter dengan sekat internal untuk mencegah guncangan air saat berbelok cepat.", "耐食ポリプロピレン製の約12,000リットル主水タンク。内部の防波板が高速旋回時の水の揺れを抑えます。", "Cuve en polypropylène de 12 000 litres dotée de cloisons anti-ballottement stabilisant l'eau en virage rapide."],
      [["Without internal baffles, 12 tonnes of sloshing water would throw the truck off balance on the very first runway turn.", "若沒有內部防波板，12 公噸清水在第一個跑道彎道劇烈晃動就足以讓整輛車失去平衡。", "Tanpa sekat dalam, 12 ton air yang berguncang akan membuat truk kehilangan keseimbangan pada tikungan pertama.", "防波板がなければ12トンの水が一気に片寄り、最初のカーブで車体が不安定になってしまいます。", "Sans cloisons internes, 12 tonnes d'eau en mouvement déséquilibreraient le camion dès le premier virage."]]),
    foamTank: P("#f59e0b",
      ["AFFF Foam Concentrate Tank", "泡沫原液槽", "Tangki Konsentrat Busa AFFF", "泡原液タンク（AFFF）", "Cuve de concentré mousse AFFF"],
      ["Dedicated 1,500-liter chemical-resistant tank storing amber AFFF foam concentrate with a level sight gauge and stainless feed line leading directly to the proportioner.", "專用 1,500 公升耐化學腐蝕儲槽，裝載琥珀色 AFFF 泡沫原液，配有液位視窗與直通比例混合器的不鏽鋼吸液管。", "Tangki khusus 1.500 liter tahan bahan kimia untuk konsentrat busa AFFF kuning lengkap dengan kaca pantau dan pipa umpan baja.", "琥珀色のAFFF泡原液を約1,500リットル貯蔵する耐薬品タンク。液面計と混合器への供給管を備えます。", "Cuve dédiée de 1 500 litres stockant le concentré AFFF ambré avec jauge de niveau et conduite vers le doseur."],
      [["Because concentrate is mixed at only 3% to 6%, one 1,500-liter foam tank stretches across tens of thousands of liters of finished foam.", "由於原液只需以 3% 至 6% 比例稀釋，1,500 公升原液就能調製出數萬公升的滅火泡沫。", "Karena hanya dicampur 3–6%, satu tangki konsentrat 1.500 liter menghasilkan puluhan ribu liter busa pemadam.", "原液は3〜6%に希釈して使うため、1,500リットルでも膨大な量の消火泡を作り出せます。", "Dosé à seulement 3 à 6 %, ce réservoir de 1 500 litres produit des dizaines de milliers de litres de mousse."]]),
    firePump: P("#dc2626",
      ["Centrifugal Fire Pump & Manifold", "離心消防幫浦與出水歧管", "Pompa Sentrifugal & Manifold", "遠心消防ポンプ・配管", "Pompe incendie centrifuge"],
      ["High-volume mid-ship centrifugal fire pump rated up to 9,000 L/min at 12–14 bar, with spinning bronze impeller, suction valves, pressure gauges, and stainless discharge risers.", "中置高流量離心消防幫浦，每分鐘出水量可達 9,000 公升、壓力 12 至 14 bar，內含高速青銅葉輪、壓力錶組與通往各砲塔的不鏽鋼出水歧管。", "Pompa sentrifugal tengah berkapasitas hingga 9.000 L/menit pada 12–14 bar dengan impeler perunggu, pengukur tekanan, dan manifold baja.", "最大毎分9,000リットル・12〜14バールを誇る遠心ポンプ。高速羽根車と各放水銃への配管群を備えます。", "Pompe centrifuge centrale débitant jusqu'à 9 000 L/min à 12–14 bars avec turbine en bronze et collecteurs inox."],
      [["At 9,000 liters per minute, this single centrifugal pump could drain a backyard swimming pool in just a few minutes.", "以每分鐘 9,000 公升的驚人流量，這具離心幫浦只要幾分鐘就能抽乾一座庭院泳池。", "Dengan 9.000 liter per menit, satu pompa sentrifugal ini bisa menguras kolam renang rumah hanya dalam beberapa menit.", "毎分9,000リットルの吐出量なら、家庭用プールをわずか数分で空にできるほどのパワーです。", "À 9 000 litres par minute, cette pompe viderait une piscine familiale en quelques minutes seulement."]]),
    foamProportioner: P("#ea580c",
      ["Foam Proportioner System", "泡沫比例混合器", "Sistem Pencampur Proporsi Busa", "泡比例混合装置", "Doseur proportionnel de mousse"],
      ["Around-the-pump electronic metering block and venturi mixing chamber that injects exact 3% or 6% AFFF concentrate into the pressurized water stream regardless of flow changes.", "電子計量閥組與文氏管混合室，無論砲塔流量如何變化，都能精準維持 3% 或 6% 的泡沫原液混合比例。", "Blok takar elektronik dan ruang pencampur venturi yang menyuntikkan konsentrat AFFF tepat 3% atau 6% ke aliran air bertekanan.", "放水量が変化しても自動で3%または6%の泡原液を正確に注入し続ける電子比例混合装置です。", "Bloc doseur électronique et venturi injectant exactement 3 % ou 6 % de concentré quel que soit le débit."],
      [["Automatic proportioners react in milliseconds when a second turret opens so the foam quality never thins out mid-fire.", "當第二門砲塔突然開啟時，自動比例混合器能在毫秒內補加原液，確保泡沫濃度絕不變稀。", "Pencampur otomatis bereaksi dalam milidetik saat meriam kedua dibuka agar kualitas busa tidak menipis.", "2基目の放水銃を開いた瞬間にも瞬時に追従し、泡の濃さが薄まるのを防ぎます。", "Le doseur automatique réagit en quelques millisecondes à l'ouverture d'une seconde lance pour garder une mousse constante."]]),
    roofTurret: P("#ef4444",
      ["Roof Monitor (Main Turret)", "車頂主砲塔", "Meriam Utama Atap", "屋根メイン放水銃", "Lance canon de toit"],
      ["Geared roof-mounted dual-flow foam monitor with hydraulic elevation actuator and air-aspirating nozzle, shooting a 70+ meter foam arc controlled by cab joystick.", "裝於車頂的齒輪迴轉高流量主砲塔，配液壓俯仰致動器與吸氣發泡噴嘴，由駕駛室搖桿控制，泡沫射程可超過 70 公尺。", "Meriam busa utama di atap dengan roda gigi putar, aktuator hidrolik, dan nosel berjangkauan lebih dari 70 meter.", "歯車旋回と油圧仰角機構を備えた屋根の大型放水銃。キャブのジョイスティックで70m以上先へ放水できます。", "Lance canon principale sur couronne dentée à vérin d'élévation, projetant la mousse à plus de 70 mètres."],
      [["Dual-flow nozzles switch between a tight jet for maximum reach and a wide dispersed fan to blanket spilled fuel.", "雙模式噴嘴可在遠距集中水柱與廣角扇形泡沫毯之間瞬間切換，靈活應對不同火勢。", "Nosel aliran ganda bisa beralih antara semburan lurus jarak jauh dan kipas lebar untuk menutupi tumpahan bahan bakar.", "遠距離向けの棒状放水と燃料火災を広く覆う霧状・泡放水を瞬時に切り替えられます。", "La buse double débit passe d'un jet concentré longue portée à un éventail large couvrant le carburant."]]),
    bumperTurret: P("#f97316",
      ["Front Bumper Turret", "前保險桿砲塔", "Meriam Bumper Depan", "前部バンパー放水銃", "Lance de pare-chocs avant"],
      ["Low-attack gimballed monitor mounted on the heavy front bumper, sweeping foam low across burning fuel pools beneath aircraft wings and engines.", "裝設於車頭重型保險桿上的低角度萬向副砲塔，專門貼近地面掃射機翼下方與引擎周圍的燃燒燃油池。", "Meriam serangan rendah pada bumper depan yang menyapu busa rendah ke genangan bahan bakar di bawah sayap pesawat.", "前部バンパーに搭載された低位置放水銃。翼やエンジンの下に広がる燃料火災へ低い角度から泡を送り込みます。", "Lance basse sur cardan montée sur le pare-chocs, balayant la mousse sous les ailes et moteurs de l'avion."],
      [["Attacking from bumper height lets foam slide right under an aircraft belly where high roof jets cannot reach.", "從保險桿低處噴射能讓泡沫直接滑入飛機腹下，撲滅車頂主砲打不到的死角火焰。", "Menyemprot dari tinggi bumper memungkinkan busa meluncur tepat ke bawah perut pesawat yang tak terjangkau meriam atap.", "低いバンパー位置から放水することで、屋根の放水銃では届かない機体下面の炎を直接叩けます。", "Sa position basse fait glisser la mousse sous le ventre de l'avion, hors de portée de la lance de toit."]]),
    hretBoom: P("#ea580c",
      ["HRET Boom & Piercing Lance", "高空伸展穿刺臂（HRET）", "Lengan HRET & Tombak Penusuk", "高所伸縮穿孔アーム（HRET）", "Bras HRET et lance perforatrice"],
      ["Articulated telescoping roof boom with hydraulic cylinders, foam nozzle, and hardened steel piercing lance that punches through aircraft skin to douse interior cabin fires.", "可折疊並伸縮延伸的車頂液壓機械臂，前端結合泡沫噴頭與硬化鋼製穿刺長槍，能直接刺穿鋁合金機身向機艙內部滅火降溫。", "Lengan atap teleskopik berengsel dengan silinder hidrolik dan tombak baja keras untuk menembus kulit pesawat dan mendinginkan kabin.", "油圧シリンダーで展開・伸縮する屋根アーム。先端の硬化鋼穿孔ノズルで機体を貫通し、機内へ直接泡を噴霧します。", "Bras télescopique articulé de toit doté d'une lance en acier trempé perçant le fuselage pour noyer un feu de cabine."],
      [["With a thermal camera at its tip, the piercing lance can strike hidden overhead luggage or cargo fires without crews entering thick smoke.", "穿刺臂尖端常搭配熱顯像儀，讓隊員不必冒險衝入濃煙，就能精準刺穿機身撲滅貨艙或機艙暗火。", "Dengan kamera termal di ujungnya, tombak penusuk bisa memadamkan api tersembunyi di kabin tanpa kru masuk ke asap pekat.", "先端の熱画像カメラと組み合わせ、隊員が濃煙に入らずに貨物室や客室内部の炎を直接消火できます。", "Guidée par caméra thermique, la lance atteint les feux cachés en cabine sans exposer les pompiers à la fumée."]]),
    underTruckNozzles: P("#0ea5e9",
      ["Under-Truck Deluge Nozzles", "車底自衛噴灑噴嘴", "Nosel Semprot Bawah Truk", "車体下部自衛散水ノズル", "Buses de déluge sous châssis"],
      ["Four downward-facing brass deluge nozzles plumbed beneath the front, mid, and rear chassis to spray a protective cooling mist curtain around the tires over burning jet fuel.", "裝設於車頭、中段與車尾底盤下方的四組黃銅自衛噴嘴，向下噴出廣角降溫水霧幕，防止輪胎與底盤在燃燒燃油池上起火受損。", "Empat nosel kuningan menghadap ke bawah di bawah sasis yang menyemprotkan kabut pendingin pelindung di sekitar ban.", "シャシ下部の前後左右に配置された自衛散水ノズル。燃える燃料の上を通過する際にタイヤと車体下部を冷却保護します。", "Quatre buses en laiton sous le châssis projetant un rideau de brouillard refroidissant autour des pneus."],
      [["Self-protection deluge nozzles allow the crash tender to drive safely right through radiant heat and shallow fuel fires.", "車底自衛噴淋系統讓機場消防車在強烈的輻射熱與淺層油火邊緣依然能安全進出救人。", "Nosel pelindung diri memungkinkan truk melaju aman melewati panas radiasi dan genangan api bahan bakar dangkal.", "自衛散水装置のおかげで、強い輻射熱や浅い燃料火災のすぐ近くまで安全に接近できます。", "Ce déluge d'autoprotection permet au camion de rouler en sécurité à travers la chaleur radiante et les flaques enflammées."]]),
    equipmentLockers: P("#cbd5e1",
      ["Side Equipment Lockers & Hose Reel", "兩側器材艙與水帶捲盤", "Loker Peralatan & Gulungan Selang", "側面資機材庫・ホースリール", "Coffres latéraux et dévidoir"],
      ["Aluminum side equipment bays behind roll-up shutters housing a booster hose reel, handline branchpipe, breathing gear, and rescue tools, plus a rear roof access ladder.", "鋁合金捲門後的兩側器材艙，收納快速出擊水帶捲盤、手控瞄子、空氣呼吸器與破拆工具，車尾並配有登頂鋁梯。", "Kompartemen samping aluminium di balik pintu gulung berisi gulungan selang, nosel tangan, alat bantu napas, serta tangga atap belakang.", "アルミ製シャッター付きの側面収納庫に補助ホースリールや呼吸器、破壊器具を収め、後部には昇降はしごを備えます。", "Coffres latéraux à rideaux aluminium renfermant un dévidoir d'attaque rapide, lances à main, ARI et échelle arrière."],
      [["A rapid-attack booster hose reel lets firefighters step out and cool hot landing gear brakes or small wing fires up close.", "快速出擊水帶捲盤讓消防員下車後能立刻拉出管線，近距離幫過熱的飛機起落架煞車降溫或撲滅殘火。", "Gulungan selang cepat memungkinkan petugas langsung mendinginkan rem roda pesawat yang panas atau api kecil dari dekat.", "補助ホースリールを使えば、隊員が降車して過熱した着陸装置のブレーキ冷却や残火処理を素早く行えます。", "Le dévidoir d'attaque rapide permet aux pompiers de refroidir de près des freins d'atterrisseur surchauffés."]]),
  },
};

// ── v100: Smoke Exhaust Truck (排煙車 — smokeExhaustTruck) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("smokeExhaustTruck")) cat.mechanisms.push("smokeExhaustTruck");
}
MECHS.smokeExhaustTruck = {
  icon: "🚒", color: "#dc2626",
  name: L("Smoke Exhaust Truck", "排煙車", "Truk Pembuang Asap", "排煙車", "Camion de désenfumage"),
  summary: L(
    "A smoke exhaust truck is a fire-service vehicle that carries a huge axial fan on a hydraulic lift-and-slew cradle. After hydraulic outriggers stabilize the chassis, the lift arms raise the fan and the turntable slews and tilts it toward a smoke-filled doorway. A hydraulic motor spins the impeller past 1,400 rpm, pushing up to 3,200 m³/min of fresh air that drives smoke out of the far side of the building, or pulling smoke out through a flexible duct. A ring of fine nozzles sprays water mist that cools hot smoke and traps soot, and scene floodlights light the work area.",
    "排煙車是消防單位用來排除建築物濃煙的特種車輛，車上搭載一台裝在油壓升降與迴轉座上的大型軸流式排煙機。抵達現場後，油壓支撐腳先穩住底盤，升降臂再把排煙機升起，轉盤迴轉並讓風機俯仰，對準冒煙的出入口。油壓馬達帶動葉輪轉速超過每分鐘 1,400 轉，每分鐘可推動多達 3,200 立方公尺的新鮮空氣，把濃煙從建築物另一側排出；也能接上柔性風管把煙抽出。風機出口的環狀細霧噴嘴會噴出水霧，冷卻高溫濃煙並吸附煙塵，照明燈則照亮作業區。",
    "Truk pembuang asap adalah kendaraan pemadam kebakaran yang membawa kipas aksial besar di atas dudukan hidrolik yang bisa diangkat dan diputar. Setelah kaki penopang hidrolik menstabilkan sasis, lengan pengangkat menaikkan kipas, lalu meja putar mengarahkan dan memiringkannya ke pintu yang penuh asap. Motor hidrolik memutar impeller lebih dari 1.400 rpm dan mendorong hingga 3.200 m³/menit udara segar untuk mengusir asap, atau menyedot asap melalui selang saluran fleksibel. Cincin nosel menyemprotkan kabut air yang mendinginkan asap panas dan menangkap jelaga.",
    "排煙車は、油圧で昇降・旋回できる架台に大型の軸流式排煙機を載せた消防車両です。油圧アウトリガーで車体を安定させた後、リフトアームが排煙機を持ち上げ、ターンテーブルが旋回し機体を傾けて煙の出る出入口へ向けます。油圧モーターが羽根車を毎分1,400回転以上で回し、最大毎分3,200立方メートルの新鮮な空気を送り込んで煙を建物の反対側へ押し出すほか、フレキシブルダクトで煙を吸い出すこともできます。吹出口のリング状ノズルが水噴霧を出し、高温の煙を冷やして煤を捕らえます。",
    "Le camion de désenfumage est un véhicule de pompiers portant un grand ventilateur axial sur un berceau hydraulique relevable et orientable. Une fois les stabilisateurs hydrauliques déployés, les bras de levage montent le ventilateur, puis la tourelle l'oriente et l'incline vers une entrée enfumée. Un moteur hydraulique fait tourner l'hélice à plus de 1 400 tr/min et souffle jusqu'à 3 200 m³/min d'air frais pour chasser la fumée, ou l'aspire par une gaine flexible. Un anneau de buses projette un brouillard d'eau qui refroidit la fumée et piège la suie."
  ),
  facts: [
    L("Most fire deaths in buildings are caused by smoke inhalation, so clearing smoke quickly restores visibility and gives trapped people breathable air.", "建築物火災中大多數罹難者是因吸入濃煙致死，因此迅速排煙能恢復視線，並讓受困者呼吸到新鮮空氣。", "Sebagian besar korban kebakaran gedung meninggal karena menghirup asap, sehingga membuang asap dengan cepat memulihkan jarak pandang dan memberi udara untuk bernapas.", "建物火災の死者の多くは煙を吸い込んだことが原因です。素早く排煙すれば視界が戻り、逃げ遅れた人が呼吸できる空気を確保できます。", "La plupart des décès dans les incendies de bâtiments sont dus à l'inhalation de fumée ; désenfumer vite rend la visibilité et de l'air respirable."),
    L("Positive-pressure ventilation places the fan outside and blows fresh air in, while negative-pressure exhaust pulls smoke out through a duct.", "正壓排煙是把風機放在屋外往內吹送新鮮空氣；負壓排煙則是透過風管把濃煙抽出屋外。", "Ventilasi tekanan positif menempatkan kipas di luar dan meniupkan udara segar ke dalam, sedangkan pembuangan tekanan negatif menyedot asap keluar melalui selang.", "正圧排煙は排煙機を屋外に置いて新鮮な空気を送り込み、負圧排煙はダクトで煙を外へ吸い出します。", "En pression positive, le ventilateur souffle de l'air frais depuis l'extérieur ; en pression négative, la fumée est aspirée par une gaine."),
    L("Water mist droplets are tiny, so they absorb heat quickly and wash soot particles out of the smoke without flooding the building.", "水霧的液滴非常細小，能快速吸收熱量並洗下煙中的煙塵，又不會讓建築物積水。", "Tetes kabut air sangat kecil sehingga cepat menyerap panas dan mencuci jelaga dari asap tanpa membanjiri gedung.", "水噴霧の粒は非常に小さいため、すばやく熱を吸収し、建物を水浸しにせずに煙の煤を洗い落とします。", "Les gouttelettes de brouillard sont minuscules : elles absorbent vite la chaleur et lavent la suie sans inonder le bâtiment.")
  ],
  steps: [
    S(["Arrive & Set Hydraulic Outriggers", "抵達現場並放下油壓支撐腳", "Tiba & Pasang Kaki Penopang", "現場到着・油圧アウトリガー設置", "Arrivée et déploiement des stabilisateurs"],
      ["The truck drives up with its roof light bar flashing and stops beside the smoky entrance; four hydraulic outrigger beams slide out and their jack legs press down onto foot pads.", "排煙車閃爍車頂警示燈抵達，停在冒煙的出入口旁；四支油壓支撐腳橫樑向外伸出，支撐腳筒向下頂住腳盤。", "Truk tiba dengan lampu atap berkedip dan berhenti di samping pintu berasap; empat balok kaki penopang hidrolik keluar dan kaki dongkrak menekan alas.", "屋根の警光灯を点滅させながら到着し、煙が出る入口の横に停車。4本の油圧アウトリガーが張り出し、ジャッキが接地板を押さえます。", "Le camion arrive gyrophares allumés et s'arrête près de l'entrée enfumée ; quatre poutres de stabilisateurs sortent et les vérins appuient sur leurs patins."]),
    S(["Lift Arms Raise the Axial Fan", "升降臂升起軸流排煙機", "Lengan Mengangkat Kipas Aksial", "リフトアームで軸流排煙機を上昇", "Les bras lèvent le ventilateur axial"],
      ["Side shutters roll up while twin hydraulic lift cylinders extend, swinging the parallel lift arms upward so the fan housing rises clear of the body deck.", "兩側捲門向上收起，兩支油壓升降缸同時伸出，推動平行升降臂向上擺動，讓風機外殼升離車頂平台。", "Pintu gulung samping terbuka sementara dua silinder pengangkat hidrolik memanjang, mengayunkan lengan paralel ke atas sehingga rumah kipas naik dari dek.", "側面シャッターが巻き上がり、2本の油圧リフトシリンダーが伸びて平行リンクのアームを押し上げ、ファンケーシングをデッキから持ち上げます。", "Les rideaux latéraux s'ouvrent tandis que deux vérins de levage se déploient et font pivoter les bras parallèles, soulevant la virole au-dessus du plateau."]),
    S(["Turntable Slews & Fan Tilts to Aim", "轉盤迴轉並調整風機俯仰對準", "Meja Putar & Kemiringan Diarahkan", "ターンテーブル旋回と俯仰で照準", "Orientation et inclinaison vers la cible"],
      ["The slewing ring turns the whole cradle toward the doorway, and the trunnion tilt tips the fan outlet so the airflow points straight into the smoke.", "迴轉支承帶動整個托架轉向出入口，耳軸傾轉機構再調整風機出口角度，讓氣流正對濃煙。", "Cincin putar memutar seluruh dudukan ke arah pintu, dan kemiringan trunnion mengarahkan mulut kipas sehingga aliran udara tepat menuju asap.", "旋回ベアリングが架台全体を出入口へ向け、トラニオンの俯仰で吹出口を傾け、気流を煙へまっすぐ向けます。", "La couronne d'orientation tourne le berceau vers l'entrée, et l'inclinaison sur tourillons dirige la sortie du ventilateur droit vers la fumée."]),
    S(["Fan Spins Up: High-Volume Airflow", "風機加速：大風量強力排煙", "Kipas Berputar: Aliran Udara Besar", "排煙機が高速回転し大風量で排煙", "Le ventilateur monte en régime"],
      ["The hydraulic fan-drive motor accelerates the eight-blade impeller to about 1,450 rpm, and the guarded axial fan pushes up to 3,200 m³/min of air that drives the smoke out.", "油壓驅動馬達將八葉片葉輪加速到約每分鐘 1,450 轉，附防護網的軸流風機每分鐘推動多達 3,200 立方公尺空氣，把濃煙排出。", "Motor penggerak hidrolik mempercepat impeller delapan bilah hingga sekitar 1.450 rpm, dan kipas aksial berpelindung mendorong hingga 3.200 m³/menit udara untuk mengusir asap.", "油圧駆動モーターが8枚羽根の羽根車を約1,450 rpmまで加速し、保護網付きの軸流排煙機が最大毎分3,200立方メートルの空気を送って煙を押し出します。", "Le moteur hydraulique accélère l'hélice à huit pales jusqu'à environ 1 450 tr/min, et le ventilateur axial grillagé souffle jusqu'à 3 200 m³/min d'air pour chasser la fumée."]),
    S(["Mist Ring Sprays Cooling Water Mist", "水霧環噴出降溫水霧", "Cincin Nosel Menyemprot Kabut Air", "噴霧リングが冷却水噴霧を放出", "L'anneau de brumisation refroidit la fumée"],
      ["The high-pressure pump feeds the chrome nozzle ring around the fan outlet; twelve fine nozzles spray water mist into the airflow, cooling the hot smoke and trapping soot as the tank level drops.", "高壓泵浦將水送入風機出口周圍的鉻合金噴嘴環；十二個細霧噴嘴把水霧噴入氣流中，冷卻高溫濃煙並吸附煙塵，水箱水位隨之下降。", "Pompa tekanan tinggi memasok cincin nosel krom di sekeliling mulut kipas; dua belas nosel halus menyemprotkan kabut air ke aliran udara, mendinginkan asap panas dan menangkap jelaga sementara isi tangki turun.", "高圧ポンプが吹出口まわりのクロムメッキノズルリングへ送水し、12個の微噴霧ノズルが気流中に水噴霧を放出。高温の煙を冷やし煤を捕らえ、水槽の水位が下がります。", "La pompe haute pression alimente l'anneau chromé autour de la sortie ; douze buses fines pulvérisent un brouillard dans le flux d'air, refroidissant la fumée et piégeant la suie tandis que la cuve baisse."]),
    S(["Flexible Duct Deployed, Then Stow", "展開柔性風管後收合歸位", "Selang Fleksibel Digelar lalu Disimpan", "フレキシブルダクト展張後に収納", "Gaine flexible déployée puis repli"],
      ["For negative-pressure exhaust, a corrugated flexible duct unreels from the deck reel and carries smoke away; afterwards the duct is rewound, the fan slows, and the arms and outriggers stow.", "進行負壓排煙時，波浪狀柔性風管從平台捲盤展開，把濃煙導出；作業完成後風管收回，風機減速，升降臂與支撐腳收回歸位。", "Untuk pembuangan tekanan negatif, selang fleksibel bergelombang dibuka dari gulungan dek dan mengalirkan asap keluar; setelah itu selang digulung, kipas melambat, dan lengan serta kaki penopang disimpan.", "負圧排煙では、デッキのリールから蛇腹状のフレキシブルダクトを繰り出し、煙を外へ導きます。作業後はダクトを巻き戻し、排煙機を減速してアームとアウトリガーを収納します。", "Pour l'extraction en pression négative, une gaine flexible annelée se déroule du touret et évacue la fumée ; ensuite la gaine est rembobinée, le ventilateur ralentit et les bras et stabilisateurs se replient."])
  ],
  bi: {
    analogy: [
      "把排煙車想像成一台「超大型吹風機怪獸」：它背上扛著一台像飛機螺旋槳一樣的大風扇，先伸出四隻腳站穩，再用手臂把風扇舉高、轉頭對準冒煙的大門，用力把新鮮空氣吹進去，把濃煙從另一邊趕出去。風扇嘴巴周圍還有一圈小蓮蓬頭，噴出細細的水霧幫熱煙降溫、把黑黑的煙灰洗下來；需要時還能接上一條像大象鼻子的軟管子，把煙直接吸走！",
      "Think of a smoke exhaust truck as a giant hair-dryer monster: it carries a huge fan like an airplane propeller on its back. It first stretches out four legs to stand steady, then lifts the fan with its arms and turns its head toward the smoky door, blowing fresh air in so hard that the smoke is pushed out the other side. A ring of tiny shower heads around the fan's mouth sprays fine mist that cools the hot smoke and washes down the black soot, and a soft hose like an elephant's trunk can suck the smoke away.",
      "Bayangkan truk pembuang asap seperti monster pengering rambut raksasa: ia membawa kipas besar seperti baling-baling pesawat di punggungnya. Mula-mula ia menjulurkan empat kaki agar berdiri stabil, lalu mengangkat kipas dan menoleh ke pintu berasap, meniupkan udara segar sampai asap terdorong keluar. Cincin nosel kecil menyemprotkan kabut untuk mendinginkan asap dan mencuci jelaga, dan selang lunak seperti belalai gajah bisa menyedot asap.",
      "排煙車は「巨大ドライヤーの怪獣」のような存在です。背中に飛行機のプロペラのような大きなファンを載せ、まず4本の脚を伸ばして踏ん張り、ファンを持ち上げて煙の出るドアへ向け、新鮮な空気を強く送り込んで煙を反対側へ追い出します。ファンの口のまわりの小さなシャワーが細かい水噴霧を出して熱い煙を冷やし、黒い煤を洗い落とします。象の鼻のような柔らかいダクトで煙を吸い出すこともできます。",
      "Imaginez le camion de désenfumage comme un monstre sèche-cheveux géant : il porte sur son dos un énorme ventilateur semblable à une hélice d'avion. Il sort d'abord quatre pattes pour se stabiliser, puis lève le ventilateur et le tourne vers la porte enfumée, soufflant de l'air frais si fort que la fumée sort de l'autre côté. Un anneau de petites douches pulvérise une brume qui refroidit la fumée et lave la suie, et une gaine souple comme une trompe d'éléphant peut aspirer la fumée."
    ],
    glossary: [
      ["排煙車", "smoke exhaust truck", "搭載大型排煙機、用於排除建築物濃煙的消防車輛", "a fire vehicle carrying a large fan unit to clear smoke from buildings"],
      ["軸流式風機", "axial fan", "空氣沿旋轉軸方向直線流過葉輪的風機", "a fan that moves air straight along the axis of its spinning impeller"],
      ["葉輪", "impeller", "裝有多片葉片、旋轉時推動空氣的轉子", "the bladed rotor that pushes air when it spins"],
      ["防護網", "guard grille", "裝在風機進出口、防止異物或手伸入的金屬網", "a metal grille over the fan inlet and outlet that keeps hands and debris out"],
      ["迴轉轉盤", "slewing turntable", "可水平旋轉、讓上方設備改變朝向的轉台", "a platform that rotates horizontally to change the direction of the equipment above"],
      ["升降臂", "lift arm", "由油壓缸推動、將設備升起或降下的擺臂", "a pivoting arm driven by hydraulic cylinders that raises or lowers equipment"],
      ["支撐腳", "outrigger", "從車側伸出並向下頂地、防止車輛傾倒的支撐裝置", "a leg that extends sideways and down to the ground to keep a vehicle stable"],
      ["水霧噴嘴環", "water-mist nozzle ring", "圍繞風機出口、噴出細微水霧的環狀管路", "a ring-shaped pipe around the fan outlet carrying nozzles that spray fine mist"],
      ["柔性風管", "flexible duct", "可彎曲、可收捲的波紋管，用來導引煙或空氣", "a bendable, reelable corrugated hose used to guide smoke or air"],
      ["正壓排煙", "positive-pressure ventilation", "從外部吹入新鮮空氣，將煙從其他開口推出的排煙方式", "clearing smoke by blowing fresh air in from outside so smoke is pushed out of other openings"]
    ],
  },
  parts: {
    chassisFrame: P("#334155",
      ["Ladder-Frame Chassis, Axles & Wheels", "梯形大樑底盤、車軸與車輪", "Sasis Rangka Tangga, Gandar & Roda", "ラダーフレーム・車軸・車輪", "Châssis à longerons, essieux et roues"],
      ["Steel ladder frame with a front steer axle, a rear drive axle with dual wheels, leaf springs, driveshaft, fuel tank and exhaust, carrying the body and fan.", "鋼製梯形大樑底盤，包含前轉向軸、後驅動軸與雙胎、葉片彈簧、傳動軸、油箱與排氣管，承載車身與排煙機。", "Rangka baja tangga dengan gandar kemudi depan, gandar penggerak belakang beroda ganda, pegas daun, poros penggerak, tangki bahan bakar, dan knalpot.", "鋼製ラダーフレームに前輪操舵軸、ダブルタイヤの後輪駆動軸、リーフスプリング、プロペラシャフト、燃料タンク、排気管を備え、車体と排煙機を支えます。", "Châssis en acier à longerons avec essieu directeur avant, essieu moteur arrière à roues jumelées, ressorts à lames, arbre de transmission, réservoir et échappement."],
      [["The power take-off on the gearbox drives the hydraulic pump that powers the fan motor, lift cylinders and outriggers.", "變速箱上的動力分導器帶動油壓泵浦，供應風機馬達、升降缸與支撐腳所需的動力。", "PTO pada girboks menggerakkan pompa hidrolik untuk motor kipas, silinder pengangkat, dan kaki penopang.", "変速機のPTOが油圧ポンプを駆動し、ファンモーター、リフトシリンダー、アウトリガーに動力を供給します。", "La prise de force de la boîte entraîne la pompe hydraulique du moteur de ventilateur, des vérins et des stabilisateurs."]]),
    crewCab: P("#dc2626",
      ["Crew Cab & Roof Light Bar", "乘員駕駛室與車頂警示燈", "Kabin Kru & Lampu Atap", "乗員キャビン・屋根警光灯", "Cabine d'équipage et gyrophare"],
      ["Double cab for the driver and crew with a wide windshield, side mirrors, front grille and bumper, grab rails, and a red LED light bar with siren speaker on the roof.", "供駕駛與隊員乘坐的雙排駕駛室，配有寬闊擋風玻璃、後視鏡、前水箱護罩與保險桿、扶手，車頂裝有紅色 LED 警示燈與警報器喇叭。", "Kabin ganda untuk pengemudi dan kru dengan kaca depan lebar, spion, gril dan bumper depan, pegangan, serta lampu LED merah dan speaker sirene di atap.", "運転士と隊員が乗るダブルキャブ。広いフロントガラス、ミラー、フロントグリルとバンパー、手すりを備え、屋根に赤色LED警光灯とサイレンスピーカーを搭載します。", "Cabine double pour le conducteur et l'équipage, avec grand pare-brise, rétroviseurs, calandre et pare-chocs, poignées, et gyrophare rouge à LED avec sirène sur le toit."],
      [["Crew members operate the fan, turntable and mist pump from a control panel reached from the cab or the body side.", "隊員可從駕駛室或車身側面的控制面板操作排煙機、轉盤與水霧泵浦。", "Kru mengoperasikan kipas, meja putar, dan pompa kabut dari panel kontrol di kabin atau sisi bodi.", "隊員はキャビンまたは車体側面の操作盤から排煙機、ターンテーブル、噴霧ポンプを操作します。", "L'équipage commande le ventilateur, la tourelle et la pompe de brumisation depuis un pupitre accessible de la cabine ou du côté de la caisse."]]),
    bodyLockers: P("#b91c1c",
      ["Equipment Body & Roll-Up Shutters", "器材車身與捲門", "Bodi Peralatan & Pintu Gulung", "資機材ボディ・シャッター", "Caisse à matériel et rideaux"],
      ["Red equipment body with aluminum roll-up shutters on both sides, reflective stripes, rear step bumper and ladder, and a flat top deck that carries the fan turntable and duct reel.", "紅色器材車身，兩側配鋁合金捲門、反光條，車尾有踏階保險桿與爬梯，頂部平台承載排煙機轉盤與風管捲盤。", "Bodi peralatan merah dengan pintu gulung aluminium di kedua sisi, garis reflektif, bumper tangga belakang, serta dek atas datar untuk meja putar kipas dan gulungan selang.", "両側にアルミシャッター、反射帯を備えた赤色の資機材ボディ。後部にステップバンパーとはしごがあり、上部デッキに排煙機のターンテーブルとダクトリールを載せます。", "Caisse rouge à rideaux aluminium des deux côtés, bandes réfléchissantes, pare-chocs marchepied et échelle à l'arrière, et plateau supérieur portant la tourelle et le touret de gaine."],
      [["Lockers hold spare duct sections, couplings, breathing apparatus and hand tools behind the shutters.", "器材艙在捲門後收納備用風管、接頭、空氣呼吸器與手工具。", "Loker menyimpan potongan selang cadangan, kopling, alat bantu napas, dan perkakas di balik pintu gulung.", "収納庫にはシャッターの内側に予備ダクト、継手、空気呼吸器、手工具を収めます。", "Les coffres rangent des tronçons de gaine, des raccords, des appareils respiratoires et des outils derrière les rideaux."]]),
    waterTank: P("#0284c7",
      ["Water-Mist Tank & High-Pressure Pump", "水霧水箱與高壓泵浦", "Tangki Kabut Air & Pompa Tekanan Tinggi", "噴霧用水槽・高圧ポンプ", "Cuve de brumisation et pompe haute pression"],
      ["Baffled water tank with sight windows and filler hatch, feeding a high-pressure plunger pump that supplies the mist nozzle ring.", "附防晃隔板、觀察窗與加水口的水箱，供應高壓柱塞泵浦，再將水送往水霧噴嘴環。", "Tangki air bersekat dengan jendela pengintai dan lubang pengisi, memasok pompa plunger tekanan tinggi untuk cincin nosel kabut.", "防波板、点検窓、給水口を備えた水槽で、噴霧ノズルリングへ送る高圧プランジャーポンプに給水します。", "Cuve à chicanes avec voyants et trappe de remplissage, alimentant une pompe à pistons haute pression qui dessert l'anneau de brumisation."],
      [["Mist uses far less water than a hose line, so a modest tank can spray for a long operation.", "水霧用水量遠比水線少，因此不大的水箱也能長時間噴霧。", "Kabut memakai jauh lebih sedikit air daripada selang, sehingga tangki kecil bisa menyemprot lama.", "噴霧はホース放水よりはるかに少ない水量で済むため、小さめの水槽でも長時間噴霧できます。", "La brumisation consomme bien moins d'eau qu'une lance, donc une cuve modeste suffit pour une longue intervention."]]),
    slewingBase: P("#991b1b",
      ["Slewing Turntable & Hydraulic Power Unit", "迴轉轉盤與油壓動力單元", "Meja Putar & Unit Tenaga Hidrolik", "旋回ターンテーブル・油圧ユニット", "Tourelle d'orientation et groupe hydraulique"],
      ["Bolted pedestal and toothed slewing ring carrying a rotating platform with the hydraulic oil reservoir, pump, slew motor and pinion, and the A-frame pivot towers for the lift arms.", "螺栓固定的基座與帶齒迴轉支承，承載旋轉平台，平台上有油壓油箱、泵浦、迴轉馬達與小齒輪，以及支撐升降臂的 A 字形樞軸座。", "Dudukan berbaut dan cincin putar bergigi yang membawa platform berputar dengan tangki oli hidrolik, pompa, motor putar dan pinion, serta menara pivot lengan pengangkat.", "ボルト固定の台座と歯付き旋回ベアリングの上に回転台を載せ、作動油タンク、ポンプ、旋回モーターとピニオン、リフトアームの枢軸塔を備えます。", "Socle boulonné et couronne dentée portant une plateforme tournante avec réservoir hydraulique, pompe, moteur d'orientation et pignon, ainsi que les pylônes d'articulation des bras."],
      [["A hydraulic slew motor turns a pinion meshing with the ring gear, rotating the fan smoothly through a wide arc.", "油壓迴轉馬達帶動與齒圈嚙合的小齒輪，讓排煙機能平順地在大角度範圍內旋轉。", "Motor putar hidrolik memutar pinion yang terkait dengan roda gigi cincin, memutar kipas dengan halus.", "油圧旋回モーターがリングギアとかみ合うピニオンを回し、排煙機を広い範囲で滑らかに旋回させます。", "Un moteur hydraulique entraîne un pignon engrené sur la couronne, faisant pivoter le ventilateur en douceur sur un grand arc."]]),
    liftArms: P("#f97316",
      ["Parallel Lift Arms & Lift Cylinders", "平行升降臂與升降油壓缸", "Lengan Angkat Paralel & Silinder", "平行リフトアーム・リフトシリンダー", "Bras de levage parallèles et vérins"],
      ["Two parallel orange lift arms joined by a cross tie, raised by twin hydraulic cylinders, lifting the fan cradle while keeping it level.", "兩支以橫桿相連的橙色平行升降臂，由兩支油壓缸推升，將風機托架抬高並保持水平。", "Dua lengan angkat oranye paralel yang dihubungkan palang, diangkat dua silinder hidrolik, menaikkan dudukan kipas tetap rata.", "クロスバーで結ばれた2本の橙色の平行リフトアームを2本の油圧シリンダーで持ち上げ、ファン架台を水平に保ったまま上昇させます。", "Deux bras parallèles orange reliés par une traverse, levés par deux vérins hydrauliques, qui montent le berceau en le gardant horizontal."],
      [["Raising the fan lets the airflow clear parked cars, walls or railings and reach upper windows.", "升起排煙機能讓氣流越過停放的車輛、圍牆或欄杆，並對準較高的窗戶。", "Mengangkat kipas membuat aliran udara melewati mobil, dinding, atau pagar dan menjangkau jendela atas.", "排煙機を持ち上げると、駐車車両や塀、柵を越えて気流を上層階の窓へ届けられます。", "Lever le ventilateur permet au flux d'air de passer au-dessus des voitures, murs ou garde-corps et d'atteindre les fenêtres hautes."]]),
    fanHousing: P("#cbd5e1",
      ["Axial Fan Housing, Guards & Cradle", "軸流風機外殼、防護網與托架", "Rumah Kipas Aksial, Pelindung & Dudukan", "軸流ファンケーシング・保護網・架台", "Virole du ventilateur axial, grilles et berceau"],
      ["Cylindrical aluminum fan housing with inlet and outlet guard grilles, a flared outlet bell, flange bolts, trunnion cradle for tilting, and scene floodlights on top.", "圓筒形鋁合金風機外殼，進出口裝有防護網，出口有外擴喇叭口與法蘭螺栓，並以耳軸托架調整俯仰，頂部裝有作業照明燈。", "Rumah kipas aluminium silinder dengan pelindung masuk dan keluar, mulut melebar, baut flensa, dudukan trunnion untuk memiringkan, dan lampu sorot di atas.", "円筒形アルミ製ファンケーシング。吸込口と吹出口に保護網、広がった吹出しベル、フランジボルト、俯仰用トラニオン架台、上部に作業灯を備えます。", "Virole cylindrique en aluminium avec grilles d'entrée et de sortie, pavillon évasé, boulons de bride, berceau à tourillons pour l'inclinaison et projecteurs sur le dessus."],
      [["The cylindrical housing guides the air into a straight, concentrated stream instead of letting it spread sideways.", "圓筒形外殼能引導空氣形成筆直集中的氣流，避免向兩側散開。", "Rumah silinder memandu udara menjadi aliran lurus dan terpusat, bukan menyebar ke samping.", "円筒形のケーシングが空気をまっすぐ集中した流れに導き、横への拡散を防ぎます。", "La virole cylindrique guide l'air en un flux droit et concentré au lieu de le laisser se disperser."]]),
    impeller: P("#facc15",
      ["Eight-Blade Axial Impeller & Nose Cone", "八葉片軸流葉輪與鼻錐", "Impeller Aksial 8 Bilah & Kerucut", "8枚羽根の軸流羽根車・ノーズコーン", "Hélice axiale à huit pales et cône"],
      ["Central hub with a rounded nose cone and eight pitched yellow blades clamped at their roots, spinning to accelerate a large volume of air.", "中央輪轂配圓弧鼻錐，八片有攻角的黃色葉片固定在葉根夾座上，旋轉時加速推動大量空氣。", "Hub pusat dengan kerucut hidung membulat dan delapan bilah kuning bersudut yang dijepit di akarnya, berputar untuk mempercepat udara dalam jumlah besar.", "中央ハブに丸みのあるノーズコーンを付け、取付角を持つ8枚の黄色い羽根を根元で固定。回転して大量の空気を加速します。", "Moyeu central avec cône arrondi et huit pales jaunes inclinées serrées à leur pied, tournant pour accélérer un grand volume d'air."],
      [["Blade pitch decides how much air each revolution moves; higher pitch moves more air but needs more motor torque.", "葉片攻角決定每轉推動多少空氣；攻角越大風量越大，但也需要更大的馬達扭力。", "Sudut bilah menentukan jumlah udara tiap putaran; sudut lebih besar memindahkan lebih banyak udara tetapi butuh torsi lebih besar.", "羽根の取付角で1回転あたりの風量が決まり、角度が大きいほど風量は増えますが、より大きなモータートルクが必要です。", "Le calage des pales détermine le volume d'air par tour ; un calage plus fort déplace plus d'air mais exige plus de couple."]]),
    fanDrive: P("#0284c7",
      ["Hydraulic Fan-Drive Motor & Hoses", "油壓風機驅動馬達與油管", "Motor Penggerak Hidrolik & Selang", "油圧ファン駆動モーター・ホース", "Moteur hydraulique d'entraînement et flexibles"],
      ["Compact hydraulic motor bolted behind the impeller hub on radial struts, fed by flexible pressure and return hoses from the hydraulic power unit.", "緊湊的油壓馬達以螺栓固定在葉輪輪轂後方，由放射狀支架支撐，並由油壓動力單元經柔性壓力與回油管供油。", "Motor hidrolik kompak dibaut di belakang hub impeller pada penyangga radial, dipasok selang tekanan dan balik fleksibel dari unit tenaga hidrolik.", "羽根車ハブの背後にボルト固定された小型油圧モーターを放射状の支柱で支え、油圧ユニットから柔軟な圧油・戻りホースで作動油を供給します。", "Moteur hydraulique compact boulonné derrière le moyeu sur des entretoises radiales, alimenté par des flexibles de pression et de retour venant du groupe hydraulique."],
      [["A hydraulic drive lets the fan speed be varied smoothly and keeps electrical parts away from wet, smoky air.", "油壓驅動能平順調整風機轉速，也讓電氣零件遠離潮濕且充滿濃煙的空氣。", "Penggerak hidrolik memungkinkan kecepatan kipas diatur halus dan menjauhkan komponen listrik dari udara basah berasap.", "油圧駆動ならファン回転数を滑らかに変えられ、電気部品を湿った煙の多い空気から遠ざけられます。", "Un entraînement hydraulique permet de régler la vitesse en douceur et éloigne les composants électriques de l'air humide et enfumé."]]),
    mistRing: P("#e5e7eb",
      ["Water-Mist Nozzle Ring & Feed Pipe", "水霧噴嘴環與供水管", "Cincin Nosel Kabut & Pipa Suplai", "噴霧ノズルリング・給水管", "Anneau de buses de brumisation et conduite"],
      ["Chrome ring pipe around the fan outlet held by brackets, carrying twelve brass mist nozzles and fed by a stainless pipe from the high-pressure pump.", "以支架固定在風機出口周圍的鉻合金環狀管路，裝有十二個黃銅水霧噴嘴，由不鏽鋼管從高壓泵浦供水。", "Pipa cincin krom di sekeliling mulut kipas yang ditahan braket, membawa dua belas nosel kabut kuningan dan dipasok pipa baja tahan karat dari pompa tekanan tinggi.", "吹出口まわりにブラケットで固定したクロムメッキのリング配管に12個の真鍮製噴霧ノズルを取り付け、高圧ポンプからステンレス管で給水します。", "Conduite annulaire chromée autour de la sortie, maintenue par des supports, portant douze buses en laiton et alimentée par un tube inox depuis la pompe haute pression."],
      [["The mist is sprayed into the moving air, so the fan carries the fine droplets deep into the smoke.", "水霧噴入流動的空氣中，由風機把細小水滴帶到濃煙深處。", "Kabut disemprotkan ke udara yang bergerak, sehingga kipas membawa tetesan halus jauh ke dalam asap.", "噴霧は流れる空気の中へ放出されるため、ファンが細かな水滴を煙の奥まで運びます。", "La brume est pulvérisée dans l'air en mouvement, si bien que le ventilateur porte les fines gouttelettes au cœur de la fumée."]]),
    ductReel: P("#f59e0b",
      ["Flexible Smoke Duct & Hose Reel", "柔性排煙風管與捲盤", "Selang Asap Fleksibel & Gulungan", "フレキシブル排煙ダクト・リール", "Gaine de fumée flexible et touret"],
      ["Deck-mounted reel with side flanges, drum, axle and crank, storing a corrugated flexible duct that can be unrolled and coupled to the fan for negative-pressure exhaust.", "裝在平台上的捲盤，配有側板、捲筒、軸心與搖柄，收納可展開並接到風機上進行負壓排煙的波紋柔性風管。", "Gulungan di dek dengan flensa samping, drum, poros dan engkol, menyimpan selang fleksibel bergelombang yang dapat dibuka dan disambung ke kipas untuk pembuangan tekanan negatif.", "デッキ上のリールは側板、ドラム、軸、ハンドルを備え、負圧排煙用に繰り出して排煙機へ接続できる蛇腹状フレキシブルダクトを収納します。", "Touret monté sur le plateau avec flasques, tambour, axe et manivelle, stockant une gaine flexible annelée déroulable et raccordable au ventilateur pour l'extraction."],
      [["A duct lets crews pull smoke out of basements or corridors where blowing air in would spread it further.", "使用風管能讓隊員從地下室或走廊把煙抽出，避免往內吹氣反而讓煙擴散。", "Selang memungkinkan kru menyedot asap dari ruang bawah tanah atau koridor yang justru akan menyebar bila ditiup.", "ダクトを使えば、送風するとかえって煙が広がる地下室や廊下から煙を吸い出せます。", "Une gaine permet d'aspirer la fumée des sous-sols ou couloirs où souffler de l'air la disperserait davantage."]]),
    outriggers: P("#f97316",
      ["Hydraulic Outriggers & Jack Pads", "油壓支撐腳與腳盤", "Kaki Penopang Hidrolik & Alas", "油圧アウトリガー・接地板", "Stabilisateurs hydrauliques et patins"],
      ["Four outriggers in cross boxes under the frame: orange beams slide out sideways, and vertical jack legs extend chrome rods down onto round foot pads.", "車架下方橫樑箱內的四組支撐腳：橙色橫樑向側邊伸出，垂直支撐腳筒將鉻合金桿向下頂到圓形腳盤上。", "Empat kaki penopang dalam kotak melintang di bawah rangka: balok oranye keluar ke samping, dan kaki dongkrak vertikal menurunkan batang krom ke alas bundar.", "フレーム下の横梁ボックスに収まる4基のアウトリガー。橙色のビームが横へ張り出し、垂直ジャッキがクロム棒を下ろして丸い接地板に押し付けます。", "Quatre stabilisateurs dans des caissons transversaux sous le châssis : des poutres orange sortent latéralement et des vérins verticaux descendent des tiges chromées sur des patins ronds."],
      [["Outriggers widen the support base so the truck stays steady when the heavy fan is raised and slewed to one side.", "支撐腳擴大支撐範圍，讓沉重的排煙機升起並轉向一側時，車輛仍保持穩定。", "Kaki penopang memperlebar dasar tumpuan sehingga truk tetap stabil saat kipas berat diangkat dan diputar ke samping.", "アウトリガーが支持幅を広げ、重い排煙機を持ち上げて横へ旋回しても車体を安定させます。", "Les stabilisateurs élargissent la base d'appui pour que le camion reste stable quand le lourd ventilateur est levé et orienté sur le côté."]]),
  },
};
// ── v101: Amphibious Vehicle (水陸兩用車 — amphibiousVehicle) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("amphibiousVehicle")) cat.mechanisms.push("amphibiousVehicle");
}
MECHS.amphibiousVehicle = {
  icon: "🚤", color: "#0284c7",
  name: L("Amphibious Vehicle", "水陸兩用車", "Kendaraan Amfibi", "水陸両用車", "Véhicule amphibie"),
  summary: L(
    "An amphibious rescue vehicle is an 8×8 all-terrain fire and flood buggy built on a sealed, boat-shaped hull so it can drive straight off a road and float across deep water without stopping. Eight low-pressure balloon tyres with deep paddle treads grip mud and gravel on land, while waterproof lip seals keep water out where the four drive axles pass through the hull. Once afloat at its waterline, a stern water-jet pump provides strong forward propulsion and an articulated steering nozzle vectors the jet left or right. An automatic bilge pump clears any splash water before the tyres climb back onto dry ground.",
    "水陸兩用車是一種以密封船形車體打造的 8×8 全地形消防救災車，能直接從路面開進深水並浮航，不需換車。八顆低壓氣球胎帶有深胎塊，在陸地可緊抓泥濘與碎石；四根穿過車殼的車軸都裝有防水雙唇油封，防止河水滲入。當車身浮在吃水線上時，車尾噴水推進泵提供強大推力，可動轉向噴嘴則左右偏轉控制方向；自動艙底抽水泵會排掉濺入的積水，再靠八輪抓地爬上河岸。",
    "Kendaraan penyelamat amfibi adalah mobil segala medan 8×8 dengan lambung kedap air berbentuk perahu agar bisa melaju dari darat langsung mengapung di air dalam. Delapan ban balon bertekanan rendah mencengkeram lumpur di darat, sementara segel kedap air melindungi empat poros roda yang menembus lambung. Saat mengapung pada garis air, pompa jet air di buritan memberi daya dorong dan nosel kemudi mengarahkan belokan. Pompa bilga otomatis membuang air percikan sebelum ban kembali naik ke darat.",
    "水陸両用車は、密閉された船型の車体を持つ8×8全地形型の消防・水難救助車です。8本の低圧バルーンタイヤが泥や砂利を力強く掴み、車体を貫通する4本の車軸には防水オイルシールが付いて浸水を防ぎます。喫水線で浮航すると、船尾のウォータージェットポンプが推進力を生み、可動ノズルで左右に操舵します。自動ビルジポンプが浸入した水を排出し、そのまま対岸へ上陸できます。",
    "Un véhicule de secours amphibie est un engin tout-terrain 8×8 à coque étanche en forme de bateau capable de passer sans arrêt de la terre à l'eau profonde. Huit pneus ballon basse pression adhèrent à la boue sur terre, tandis que des joints étanches protègent les quatre essieux traversant la coque. Une fois à flot à sa ligne de flottaison, une pompe hydrojet arrière assure la propulsion et une tuyère orientable dirige le cap. Une pompe de cale automatique évacue les éclaboussures avant la remontée sur la berge."
  ),
  facts: [
    L("An 8×8 amphibious vehicle spreads its weight across eight low-pressure balloon tyres, giving lower ground pressure than a human footprint on soft mud.", "8×8 水陸兩用車把車重分散在八顆低壓氣球胎上，在軟泥地面的接地壓力甚至比人腳還低。", "Kendaraan amfibi 8×8 membagi bobotnya ke delapan ban balon bertekanan rendah sehingga tekanan tanahnya lebih kecil dari jejak kaki manusia.", "8×8水陸両用車は8本の低圧バルーンタイヤに車重を分散させるため、軟弱地盤での接地圧は人間の足跡より低くなります。", "Un véhicule amphibie 8×8 répartit sa masse sur huit pneus ballon basse pression, exerçant moins de pression au sol qu'un pas humain."),
    L("Water-jet propulsion draws water through a bottom weed-guard grate and blasts it aft with an enclosed impeller, so there is no exposed propeller to snag debris.", "噴水推進從船底防雜草格柵吸水，由封閉葉輪向後噴射，沒有外露螺旋槳，不會纏繞漂流物或割傷人員。", "Propulsi jet air menyedot air lewat kisi bawah dan menyemprotkannya dengan impeller tertutup, tanpa baling-baling terbuka yang mudah tersangkut.", "ウォータージェット推進は船底グリルから吸水し内蔵インペラで噴射するため、露出プロペラがなく浮遊物が絡みません。", "La propulsion hydrojet aspire l'eau par une grille inférieure et la projette via une turbine carénée, sans hélice exposée aux débris."),
    L("Double-lip shaft seals around all four through-hull axles keep pressurized floodwater out of the internal chain drive while the wheels spin underwater.", "四根穿殼車軸周圍的雙唇油封能在車輪浸水旋轉時，徹底阻擋水壓把洪水滲入內部滾子鏈傳動艙。", "Segel poros bibir ganda di sekeliling empat poros tembus lambung menahan air banjir masuk ke ruang rantai saat roda berputar di dalam air.", "4本の貫通車軸を囲むダブルリップシールが、水中回転中でも内部のチェーン駆動室への浸水を防ぎます。", "Les joints double lèvre autour des quatre essieux traversants empêchent l'eau d'infiltrer le carter de chaîne même roues immergées.")
  ],
  bi: {
    analogy: [
      "把水陸兩用車想像成一隻會跑又會游的「機械消防鴨」：它穿著密封船底當救生衣，在陸地上用八顆大氣球胎抓地爬泥巴；開進淹水區時底部像小船一樣浮起來，八顆深紋輪胎像鴨蹼一樣划水，車尾的噴水泵像水上摩托車一樣往後噴水加速，擺動噴嘴就能轉彎；就算波浪濺進車裡，船底的自動抽水泵也會把水抽乾，再穩穩爬上對岸！",
      "Think of an amphibious rescue vehicle as a mechanical fire-rescue duck that both runs and swims: its sealed boat hull acts like a floating belly, and on land its eight wide balloon tyres climb over mud and rubble. When it rolls into floodwater, the hull floats at its waterline, the deep-lugged tyres paddle like webbed feet, a stern water-jet pump blasts water aft for propulsion, and a pivoting nozzle steers left or right. If waves splash inside, an automatic bilge pump squirts the water overboard before the tyres climb back onto dry ground.",
      "Bayangkan kendaraan amfibi seperti bebek penyelamat mekanis yang bisa berlari dan berenang: lambung perahu kedap airnya mengapung di air, sedangkan delapan ban balon lebar mencengkeram lumpur di darat. Saat masuk banjir, ban beralur dalam mendayung seperti kaki berselaput, pompa jet air di buritan menyemprotkan air ke belakang untuk melaju, dan nosel kemudi mengarahkan belokan. Jika air terciprat masuk, pompa bilga otomatis membuangnya ke luar sebelum kendaraan naik lagi ke darat.",
      "水陸両用車は、走れて泳げる「メカ救助アヒル」のような車両です。密閉された船型ハルが浮き輪の役目を果たし、陸上では8本の大きなバルーンタイヤが泥や瓦礫を力強く進みます。冠水した道路へ入ると船体が喫水線で浮き、深いトレッドのタイヤが水かきのように水をかき、船尾のウォータージェットが後方へ勢いよく噴射して加速します。ノズルを振って旋回し、水しぶきが入っても自動ビルジポンプが排水してから対岸へ上陸できます。",
      "Imaginez le véhicule amphibie comme un canard de secours mécanique qui court et nage : sa coque étanche en forme de bateau flotte sur l'eau tandis que ses huit gros pneus ballon grimpent dans la boue sur terre. En zone inondée, les pneus à crampons pagaient comme des pattes palmées, une pompe hydrojet arrière propulse l'engin et une tuyère orientable dirige les virages. Si des éclaboussures entrent, la pompe de cale automatique les évacue avant la remontée sur la berge."
    ],
    glossary: [
      ["水陸兩用", "Amphibious", "能在陸地行駛也能在水面浮航的兩棲設計", "Designed to operate seamlessly on both land and water"],
      ["密封船形車體", "Sealed Hull", "全焊接防水下殼體，排開河水產生足夠浮力", "Watertight lower boat shell that displaces water to create buoyancy"],
      ["吃水線", "Waterline", "車輛浮在水面上時，水面與船殼交會的高度線", "The level where the water surface meets the floating hull"],
      ["乾舷", "Freeboard", "水面到車體上緣的安全高度，防止波浪倒灌", "Safety height from the waterline up to the top deck edge"],
      ["舭緣", "Chine", "船底與側壁交接的折角線，可增加航行穩定度", "Angled corner where the hull bottom meets the side for stability"],
      ["穿殼軸封", "Through-Hull Axle Seal", "裝在車軸穿過船殼處的雙唇油封，擋住外部河水", "Double-lip bearing seal keeping water out around each spinning axle"],
      ["滾子鏈傳動", "Roller-Chain Drivetrain", "左右各一組鏈條帶動同側四輪，並可差速滑移轉向", "Left and right chain loops driving all four wheels per side for skid steering"],
      ["噴水推進泵", "Water-Jet Pump", "從船底吸水並由高速葉輪向後噴出以產生推力", "Axial impeller pump that draws water underneath and blasts it aft for thrust"],
      ["可動轉向噴嘴", "Steering Nozzle", "裝在噴水口尾端、可左右偏轉來控制航向的噴嘴", "Pivoting outlet nozzle that vectors the water jet left or right to steer"],
      ["自動艙底抽水泵", "Automatic Bilge Pump", "設在車殼最低處、感測到積水就自動抽排到車外的幫浦", "Float-switched sump pump that discharges splash water overboard"],
    ],
  },
  steps: [
    S(["Land Drive on 8×8 Balloon Tyres", "陸地行駛：8×8 低壓氣球胎越野", "Melaju di Darat dengan Ban 8×8", "陸上走行：8×8 バルーンタイヤ", "Conduite terrestre sur pneus 8×8"],
      ["All eight low-pressure balloon tyres are driven together by internal roller chains, spreading vehicle weight over soft mud, gravel and debris.", "內部滾子鏈同時驅動八顆低壓氣球胎，把車重分散到泥濘、碎石與瓦礫上，提供強大抓地力。", "Kedelapan ban balon bertekanan rendah digerakkan bersamaan oleh rantai rol internal agar mantap melewati lumpur dan kerikil.", "車体内部のローラーチェーンが8本の低圧バルーンタイヤを同時に駆動し、泥や瓦礫の上でも接地圧を分散して走行します。", "Les huit pneus ballon basse pression sont entraînés ensemble par des chaînes à rouleaux internes pour franchir boue et gravats."]),
    S(["Water Entry Down the Ramp", "斜坡入水：車頭緩降下水", "Turun Ram Masuk ke Air", "スロープ降下・入水", "Mise à l'eau sur la rampe"],
      ["The vehicle pitches nose-down along the sloped bank; the angled V-bow parts the water smoothly while the high snorkel intake stays dry above the splash.", "車身沿著斜坡車頭緩降入水，V 形船首平順破開水面，高置呼吸管進氣口保持在水花上方不進水。", "Kendaraan menukik perlahan menuruni ram; haluan berbentuk V membelah air dengan mulus sementara snorkel udara tetap kering di atas cipratan.", "スロープを下って車首から緩やかに入水。V字型の船首が水を切り、高所シュノーケル吸気口が水しぶきからエンジンを守ります。", "Le véhicule descend la rampe nez en avant : l'étrave en V fend l'eau en douceur tandis que le tuba d'admission reste au sec."]),
    S(["Sealed Hull Floats at Waterline", "船體浮航：密封車殼產生浮力", "Lambung Kedap Mengapung", "密閉船体で喫水線に浮航", "Flottaison de la coque étanche"],
      ["Once off the ramp, the watertight hull displaces enough water to float steadily at its 0.44 m waterline with safe freeboard, and double-lip axle seals block leaks.", "離開斜坡後，密封船殼排開河水穩定浮在 0.44 公尺吃水線並保留安全乾舷，穿殼雙唇油封徹底擋住滲水。", "Setelah lepas dari ram, lambung kedap air memindahkan air hingga mengapung stabil pada garis air 0,44 m, sementara segel poros menahan kebocoran.", "スロープを離れると密閉船体が十分な浮力を生み、喫水0.44mで安定浮航します。車軸のダブルリップシールが浸水を遮断します。", "Quittant la rampe, la coque étanche déplace assez d'eau pour flotter à 0,44 m de tirant d'eau tandis que les joints d'essieu bloquent les fuites."]),
    S(["Paddle Tyres & Water-Jet Thrust", "輪胎划水與噴水推進加速", "Dayung Ban & Dorongan Jet Air", "タイヤの水かきとジェット推進", "Aubes des pneus et poussée hydrojet"],
      ["The rear water-jet impeller spins up to blast a high-speed stream aft for propulsion, while all eight deep-lugged tyres paddle in unison to boost water speed.", "車尾噴水泵葉輪高速旋轉向後噴射水流提供推進力，同時八顆深胎塊輪胎同步划水，加快水上航速。", "Impeller pompa jet air di buritan berputar kencang menyemprotkan arus air ke belakang sebagai propulsi, dibantu delapan ban beralur dalam yang mendayung.", "船尾のウォータージェット・インペラが高速回転して後方へ噴流し推進力を発揮。8本の深いトレッドタイヤも水をかいて加速します。", "La turbine hydrojet arrière accélère et projette un jet puissant pour la propulsion, secondée par le brassage des huit pneus à crampons."]),
    S(["Jet Nozzle & Skid Steering", "噴嘴轉向與差速舵控", "Kemudi Nosel Jet & Selip", "ジェットノズルと左右差動操舵", "Orientation de tuyère et braquage"],
      ["Pivoting the articulated steering nozzle up to ±28° vectors the jet thrust left or right, assisted by differential braking between the left and right tyre banks.", "可動轉向噴嘴左右偏轉最多正負 28 度改變推力方向，搭配左右輪組差速制動，讓船體在水中靈活轉向。", "Nosel kemudi berputar hingga ±28° untuk mengarahkan semburan jet ke kiri atau kanan, dibantu pengereman diferensial antara sisi kiri dan kanan.", "可動式ステアリングノズルを左右最大28度振って噴流方向を変え、左右タイヤの回転差と合わせて水上で機敏に旋回します。", "La tuyère orientable pivote jusqu'à ±28° pour dévier la poussée à gauche ou à droite, aidée par le freinage différentiel des essieux."]),
    S(["Bilge Pumping & Bank Exit", "自動抽水與爬坡上岸", "Pompa Bilga & Naik ke Darat", "自動排水と対岸への上陸", "Pompage de cale et sortie sur berge"],
      ["The float-switched bilge pump discharges any splash water out the starboard gunwale while the 8×8 tyres bite into the exit ramp and haul the vehicle back onto dry land.", "浮球開關啟動自動艙底抽水泵將濺水從右舷排出，同時八顆氣球胎咬住對岸斜坡，穩穩把車拉回乾燥地面。", "Pompa bilga otomatis membuang air percikan lewat sisi kanan, sementara delapan ban mencengkeram ram keluar dan menarik kendaraan kembali ke daratan.", "フロート式自動ビルジポンプが浸入水を右舷から排出し、8×8タイヤが対岸スロープを力強く掴んで陸上へ帰還します。", "La pompe de cale à flotteur évacue les éclaboussures par tribord tandis que les huit pneus accrochent la rampe pour regagner la terre ferme."]),
  ],
  parts: {
    sealedHull: P("#334155",
      ["Sealed Boat Hull & Chine", "密封船形車體與舭緣", "Lambung Perahu Kedap & Chine", "密閉船型ハル・チャイン", "Coque étanche et bouchain"],
      ["One-piece watertight lower boat hull with a V-bow, sloped chine strakes, central steel keel skid plate, and red splash-deflecting upper gunwales.", "一體成形防水下船體，配有 V 形船首、斜角舭緣防濺條、中央鋼製龍骨護板與紅色防浪舷牆。", "Lambung bawah kedap air satu bagian dengan haluan V, garis chine miring, pelat lunas baja, dan tepi atas merah penahan cipratan.", "V字船首、傾斜チャイン、中央スチールキール保護板、赤い波除けガンネルを備えた一体型防水船体です。", "Coque inférieure monobloc étanche avec étrave en V, bouchains inclinés, quille acier et plat-bord rouge pare-embruns."],
      [["Its enclosed volume displaces water so the fully loaded rescue vehicle stays buoyant with safe freeboard.", "密閉容積能排開足夠河水，讓滿載裝備的救災車保持穩定浮力與安全乾舷。", "Volume tertutupnya memindahkan air sehingga kendaraan penyelamat tetap mengapung dengan lambung bebas aman.", "密閉容積が水を排除し、救助資機材を積んだまま安全な乾舷を保って浮航できます。", "Son volume fermé déplace suffisamment d'eau pour maintenir le véhicule chargé à flot avec un franc-bord sûr."]]),
    balloonTyres: P("#18181b",
      ["8×8 Low-Pressure Balloon Tyres", "8×8 低壓氣球胎", "Ban Balon 8×8 Tekanan Rendah", "8×8 低圧バルーンタイヤ", "Pneus ballon 8×8 basse pression"],
      ["Eight wide, low-pressure amphibious tyres with deep chevron paddle lugs on bolted five-lug steel rims that double as water paddles.", "八顆寬幅低壓兩棲氣球胎，裝在五孔螺栓鋼圈上，深人字胎塊在泥地提供抓地力、入水後可兼作划水葉片。", "Delapan ban amfibi lebar bertekanan rendah dengan kembangan dayung dalam pada pelek baja lima baut yang berfungsi ganda sebagai dayung air.", "5穴スチールホイールに装着された8本の幅広低圧タイヤ。深いパドル状トレッドが陸上での走破性と水上での推進力を両立します。", "Huit larges pneus amphibies basse pression à crampons profonds montés sur jantes acier à cinq boulons, faisant office de roues à aubes."],
      [["Low tyre pressure creates a large footprint on soft mud and snow while adding extra reserve buoyancy in water.", "低胎壓在軟泥與雪地可擴大接地面積，在水中也能提供額外的輔助浮力。", "Tekanan ban rendah memperluas tapak di lumpur lunak sekaligus menambah daya apung cadangan di air.", "低空気圧により軟弱地盤での接地圧を下げ、水上では補助浮力にも貢献します。", "La basse pression élargit l'empreinte sur sol meuble tout en apportant une réserve de flottabilité dans l'eau."]]),
    axleSeals: P("#d97706",
      ["Through-Hull Axles & Lip Seals", "穿殼車軸與防水油封", "Poros Tembus Lambung & Segel", "貫通車軸・防水オイルシール", "Essieux traversants et joints"],
      ["Four solid steel drive axles passing through bolted bulkhead flanges equipped with bronze double-lip shaft seals and outer bearing housings.", "四根實心鋼製驅動軸穿過船殼，兩側裝有螺栓法蘭、青銅雙唇軸封與外部軸承座，確保旋轉同時不漏水。", "Empat poros penggerak baja padat menembus lambung melalui flensa berbaut yang dilengkapi segel bibir ganda perunggu dan rumah bantalan.", "船体を貫通する4本のスチール駆動軸。ボルト止めフランジとブロンズ製ダブルリップシール、軸受ハウジングで完全防水します。", "Quatre essieux moteurs en acier traversant la coque via des brides boulonnées à joints double lèvre en bronze et paliers étanches."],
      [["Double-lip seals wipe mud outward while blocking pressurized river water from entering the internal chain bay.", "雙唇油封外側可刮除泥沙，內側則阻擋水壓把河水逼進內部鏈條艙。", "Segel bibir ganda menepis lumpur ke luar sekaligus menahan air sungai bertekanan masuk ke ruang rantai.", "ダブルリップ構造が外側の泥を掻き落としつつ、水圧によるチェーン室への浸水を防ぎます。", "Les joints double lèvre repoussent la boue vers l'extérieur tout en bloquant l'eau sous pression hors du carter de chaîne."]]),
    chainDrive: P("#64748b",
      ["Roller-Chain Skid-Steer Drivetrain", "滾子鏈滑移轉向傳動系統", "Penggerak Rantai Rol Skid-Steer", "ローラーチェーン駆動・スキッド操舵", "Transmission par chaînes à rouleaux"],
      ["Central differential transmission driving left and right roller-chain banks, eight axle sprockets, yellow tensioner idlers, and twin hydraulic skid-steer disc brakes.", "中央差速變速箱帶動左右滾子鏈條、八組車軸鏈輪、黃色張緊惰輪與雙油壓滑移轉向碟煞，並向後分出噴水泵動力軸。", "Transmisi diferensial pusat yang menggerakkan rantai rol kiri dan kanan, delapan sproket poros, pengencang kuning, serta rem cakram kemudi selip.", "中央デフ変速機から左右のローラーチェーン、8個のスプロケット、テンショナー、油圧スキッドステア用ディスクブレーキへ動力を伝達します。", "Transmission centrale à différentiel entraînant les chaînes gauche et droite, huit pignons, tendeurs jaunes et freins à disque de braquage."],
      [["Braking one side slows all four wheels on that bank so the vehicle pivots tightly on land or assists water turns.", "煞住單側就能讓該側四輪減速，使車輛在陸地原地轉向，在水中也能輔助轉彎。", "Mengerem satu sisi memperlambat empat roda di sisi tersebut untuk berbelok tajam di darat maupun membantu manuver air.", "片側にブレーキをかけて4輪を減速させ、陸上での信地旋回や水上旋回を補助します。", "Freiner un côté ralentit ses quatre roues pour pivoter sur place sur terre ou assister les virages sur l'eau."]]),
    engineBay: P("#dc2626",
      ["Mid-Mounted Engine & Snorkel Intake", "中置引擎與高置呼吸進氣口", "Mesin Tengah & Snorkel Udara", "ミッドシップエンジン・吸気シュノーケル", "Moteur central et tuba d'admission"],
      ["Liquid-cooled V-twin rescue engine bolted on steel cross-bearers with a radiator shroud, elevated red-capped air snorkel, and upturned stainless marine exhaust.", "裝在鋼製橫樑上的水冷 V 型雙缸引擎，配散熱水箱護罩、高置紅蓋呼吸進氣管與上揚式不鏽鋼船用排氣管。", "Mesin V-twin berpendingin cairan di atas palang baja lengkap dengan radiator, pipa snorkel udara tinggi bertutup merah, dan knalpot tahan air.", "スチール製クロスメンバーに搭載された水冷Vツインエンジン。ラジエーター、高所エアシュノーケル、上向きステンレス排気管を備えます。", "Moteur bicylindre en V refroidi par eau sur traverses acier, avec radiateur, tuba d'air surélevé à chapeau rouge et échappement marin."],
      [["The elevated snorkel and exhaust let the engine breathe safely even when waves splash over the rear deck.", "高置進氣呼吸管與排氣管讓引擎即使在波浪打上後甲板時仍能安全運轉不熄火。", "Snorkel dan knalpot tinggi membuat mesin tetap bernapas aman meski ombak menyiram dek belakang.", "高い吸排気口により、波が後部デッキにかかってもエンジンが水没せず稼働し続けます。", "Le tuba et l'échappement surélevés protègent le moteur même lorsque des vagues balaient le pont arrière."]]),
    waterJet: P("#0284c7",
      ["Stern Water-Jet Pump & Impeller", "船尾噴水推進泵與葉輪", "Pompa Jet Air Buritan & Impeller", "船尾ウォータージェットポンプ", "Pompe hydrojet arrière et turbine"],
      ["Transom-mounted cast-aluminum axial water-jet tunnel with a bottom weed-guard intake grate and a four-blade bronze impeller driven by the rear PTO shaft.", "固定於船尾板的鑄鋁軸流式噴水推進泵，底部有防雜草格柵進水口，內部由後動力軸帶動四葉青銅葉輪。", "Terowongan jet air aluminium cor di buritan dengan kisi penyaring rumput di bawah dan impeller perunggu empat bilah dari poros PTO.", "トランサムに装着されたアルミ鋳造ウォータージェット本体。底部に異物防止グリルを備え、PTO軸が4枚羽根ブロンズインペラを回します。", "Tunnel hydrojet en aluminium moulé monté sur tableau arrière, avec grille anti-débris inférieure et turbine bronze à quatre pales."],
      [["Enclosed inside a tunnel rather than an exposed propeller, the jet pump cannot snag debris or injure swimmers during flood rescues.", "葉輪封閉在導流筒內而非外露螺旋槳，水災救援時不會纏繞雜物或割傷受困者。", "Karena tertutup di dalam terowongan, pompa jet tidak tersangkut sampah atau melukai korban saat penyelamatan banjir.", "露出プロペラと異なりダクト内蔵型のため、水害救助時に浮遊物が絡まず要救助者にも安全です。", "Carénée dans un tunnel plutôt qu'exposée, la turbine évite les débris et protège les personnes lors des sauvetages."]]),
    steeringNozzle: P("#f97316",
      ["Articulated Jet Steering Nozzle", "可動噴水轉向噴嘴", "Nosel Kemudi Jet Air", "可動ステアリングノズル", "Tuyère orientable d'hydrojet"],
      ["Orange vectored-thrust nozzle pivoting on vertical bronze pins behind the jet pump, paired with an upper reverse-thrust deflector bucket and stainless pushrod.", "裝在噴水泵後方的橘色向量推力噴嘴，繞青銅立軸左右擺動，上方附倒車導流斗與不鏽鋼轉向推桿。", "Nosel dorong oranye yang berputar pada pin perunggu vertikal di belakang pompa jet, dilengkapi mangkuk pembalik dorongan dan batang kemudi baja.", "ジェット後端でブロンズ製縦ピンを中心に左右へ首振りするオレンジ色の偏向ノズル。後進用リバースバケットと操作ロッドを備えます。", "Tuyère orange à poussée vectorielle pivotant sur axes bronze derrière la pompe, avec auget d'inversion de poussée et bielle inox."],
      [["Deflecting the high-speed water stream up to ±28° turns the hull crisply without needing a fragile hanging rudder.", "將高速水流左右偏轉最多 28 度即可靈活轉向，不需容易撞壞的外掛方向舵。", "Membelokkan semburan air hingga ±28° memutar lambung dengan lincah tanpa kemudi gantung yang mudah patah.", "高速噴流を最大28度偏向させることで、破損しやすい舵板なしで鋭い水上操舵を実現します。", "Dévier le jet jusqu'à ±28° fait virer la coque avec précision sans gouvernail externe fragile."]]),
    bilgePump: P("#0ea5e9",
      ["Automatic Bilge Pump & Discharge", "自動艙底抽水泵與排水口", "Pompa Bilga Otomatis & Saluran", "自動ビルジポンプ・排水口", "Pompe de cale automatique"],
      ["Submersible electric bilge pump with yellow strainer base and float switch in the hull sump, plumbed via a ribbed hose to a bronze starboard thru-hull outlet.", "置於船底最低處的沉水式電動抽水泵，附黃色濾網底座與浮球開關，透過波紋管連接到右舷青銅排水口。", "Pompa bilga listrik celup dengan saringan kuning dan sakelar pelampung di dasar lambung, tersambung selang ke lubang buang perunggu di sisi kanan.", "船底サンプに設けたストレーナーとフロートスイッチ付き電動水中ポンプ。蛇腹ホースで右舷ブロンズ排水口へ繋がります。", "Pompe électrique immergée à crépine jaune et flotteur en fond de cale, reliée par tuyau annelé à un passe-coque bronze à tribord."],
      [["Whenever splash water collects inside the hull, the float rises and automatically pumps it overboard to preserve freeboard.", "只要波浪濺水積在艙底，浮球升起就會自動抽排到車外，維持足夠乾舷與浮力。", "Saat air percikan terkumpul di lambung, pelampung naik dan memompanya keluar otomatis demi menjaga daya apung.", "船底に水が溜まるとフロートが浮き上がり自動で船外へ排水し、浮力と乾舷を維持します。", "Dès que de l'eau s'accumule dans la cale, le flotteur déclenche l'évacuation automatique pour préserver la flottabilité."]]),
    operatorDeck: P("#1e293b",
      ["Operator Cockpit & Dual Controls", "駕駛座艙與雙模式操縱桿", "Kokpit Pengemudi & Tuas Ganda", "操縦席・デュアルコントロール", "Poste de pilotage et commandes"],
      ["Forward cockpit with waterproof bucket seats, dual skid-steer and jet-nozzle control levers, backlit marine instrument gauges, and a framed polycarbonate splash shield.", "前方駕駛座艙配防水桶型座椅、滑移轉向與噴嘴雙操縱桿、背光船用儀表板，以及鋁框聚碳酸酯防濺擋風板。", "Kokpit depan dengan kursi kedap air, tuas ganda untuk kemudi selip dan nosel jet, panel instrumen laut berlampu, serta kaca pelindung cipratan.", "防水バケットシート、スキッド操舵・ジェット操作用デュアルレバー、耐水マリン計器盤、防飛沫ポリカーボネート風防を備えた操縦席です。", "Poste avant équipé de sièges baquets étanches, doubles leviers de direction et d'hydrojet, tableau marin rétroéclairé et pare-brise polycarbonate."],
      [["One operator smoothly transitions from land skid-steering to water-jet thrust and nozzle steering without leaving the seat.", "單一駕駛員不必起身就能無縫切換陸地滑移轉向與水上噴水推進操控。", "Satu pengemudi dapat beralih mulus dari kemudi darat ke dorongan jet air tanpa meninggalkan kursi.", "1人の操縦士が着座したまま陸上走行から水上ジェット操舵へ切れ目なく移行できます。", "Un seul pilote passe sans quitter son siège du braquage terrestre à la propulsion et direction hydrojet."]]),
    rescueDeck: P("#f97316",
      ["Rear Rescue Deck & Stretcher Rack", "後部救援平台與擔架架", "Dek Penyelamatan & Rak Tandu", "後部救助デッキ・担架ラック", "Pont de secours et porte-brancard"],
      ["Ribbed non-slip aluminum rear deck over the engine bay carrying a secured rescue stretcher with straps, a waterproof orange trauma box, and stainless cleats.", "覆蓋引擎室上方的防滑鋁條紋後部救援平台，搭載附固定帶的救援擔架、防水橘色急救器材箱與不鏽鋼繫纜羊角。", "Dek belakang aluminium antiselip di atas ruang mesin yang membawa tandu penyelamat bertali, kotak medis oranye kedap air, dan cleat baja.", "エンジン室上の滑り止めアルミ後部デッキ。固定ベルト付き救助担架、防水オレンジ救急箱、ステンレス製クリートを装備します。", "Pont arrière antidérapant en aluminium au-dessus du moteur, portant un brancard sanglé, une mallette médicale étanche orange et des taquets inox."],
      [["Elevating patients and medical gear on the dry upper deck keeps them safely above the waterline during flood evacuations.", "將傷患與急救裝備架高在乾燥上層平台，水災撤離時能遠離水面確保安全。", "Menempatkan pasien dan alat medis di dek atas menjaga mereka tetap kering di atas garis air saat evakuasi banjir.", "要救助者と資機材を高いデッキ上に載せることで、冠水地域での搬送中も水濡れを防ぎます。", "Surélever victimes et matériel médical sur le pont supérieur les garde au sec au-dessus de la ligne de flottaison."]]),
    rollCage: P("#475569",
      ["Tubular Roll Cage & Safety Railings", "管狀防滾架與安全護欄", "Rangka Pelindung & Pegangan", "ロールケージ・安全手すり", "Arceau de sécurité et mains courantes"],
      ["Bolted tubular steel ROPS roll cage with overhead crossbars, roof-mounted red LED emergency light bar, forward LED floodlights, and stainless deck grab rails.", "螺栓固定於船體的管狀鋼製防滾架，頂部裝紅色 LED 警示燈排與雙前置作業探照燈，後甲板兩側設不鏽鋼安全扶手。", "Rangka pelindung baja pipa berbaut dengan palang atap, lampu darurat LED merah, lampu sorot depan, dan pegangan dek baja tahan karat.", "車体にボルト固定された鋼管ロールケージ。屋根に赤色LED警光灯と作業投光器、後部デッキ両側にステンレス手すりを備えます。", "Arceau tubulaire acier boulonné avec barres de toit, rampe lumineuse rouge à LED, projecteurs avant et mains courantes inox."],
      [["Protects the crew on steep riverbanks and gives rescuers secure handholds when boarding from deep water.", "在陡峭河岸行駛時保護乘員，隊員從深水登車時也提供穩固抓握點。", "Melindungi kru di tepi sungai curam dan memberi pegangan kuat bagi penyelamat saat naik dari air dalam.", "急傾斜の河川敷で乗員を保護し、深水からの乗降時には確実な手掛かりとなります。", "Protège l'équipage sur berges escarpées et offre des prises sûres pour remonter depuis l'eau profonde."]]),
    bowWinch: P("#b91c1c",
      ["Bow Electric Winch & Tow Points", "車頭電動絞盤與拖曳點", "Winch Listrik Haluan & Kait Tarik", "船首電動ウインチ・牽引フック", "Treuil électrique de proue et crochets"],
      ["Heavy tubular steel front brush guard bolted to the bow bulkhead carrying an electric recovery winch, wound wire rope, roller fairlead, forged hook, and red shackles.", "鎖固於船首艙壁的重型鋼管防撞護架，裝有電動救援絞盤、鋼索捲筒、滾輪導纜口、鍛造拖鉤與雙紅色救援卸扣。", "Pelindung depan baja pipa berat pada haluan yang membawa winch listrik, gulungan kabel baja, pemandu rol, kait tempa, dan belenggu merah.", "船首バルクヘッドに固定された鋼管ブラシガード。電動ウインチ、ワイヤー、ローラーフェアリード、鍛造フック、赤いシャックルを備えます。", "Pare-buffle tubulaire boulonné à la proue portant un treuil électrique, câble acier, guide-câble à rouleaux, crochet forgé et manilles rouges."],
      [["If a riverbank is too muddy or steep for tyre traction alone, the crew anchors the winch cable to a tree or vehicle and hauls up.", "若河岸過於泥濘或陡峭光靠輪胎抓不住，隊員可將絞盤鋼索固定在樹幹或車輛上自行拉升上岸。", "Jika tebing terlalu berlumpur atau curam, kru menambatkan kabel winch ke pohon atau kendaraan lain untuk menarik diri naik.", "泥濘や急勾配でタイヤだけでは登れない場合、ウインチワイヤーを立木などに掛けて自力脱出します。", "Si une berge est trop boueuse ou raide, l'équipage ancre le câble du treuil à un arbre ou un véhicule pour se hisser."]]),
  },
};

// ── v102: Amphibious Tour Bus (水陸兩用巴士 — amphibiousBus) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("amphibiousBus")) cat.mechanisms.push("amphibiousBus");
}
MECHS.amphibiousBus = {
  icon: "🚌", color: "#0ea5e9",
  name: L("Amphibious Tour Bus", "水陸兩用巴士", "Bus Wisata Amfibi", "水陸両用バス", "Bus touristique amphibie"),
  summary: L(
    "An amphibious tour bus combines a high-deck sightseeing bus with a watertight steel boat hull built over a heavy six-wheel truck chassis. On city streets it drives like an ordinary coach, with its bow wave deflector folded upright and rear boarding stairs stowed. At the harbor slipway, the driver lowers the hinged deflector and drives straight down the ramp into the water until the sealed hull floats with safe freeboard. Shifting the marine PTO gearbox sends engine power from the road wheels to a four-blade bronze stern propeller, while twin rudders steer smoothly on the water and dual bilge pumps clear any splash.",
    "水陸兩用巴士把高甲板觀光巴士與密封鋼製船體結合在六輪卡車底盤上。在市區道路上，它像一般遊覽車般行駛，船首破浪擋水板收起、登車梯折妥。抵達碼頭下水坡道時，駕駛先放下鉸接式擋水板，沿坡道衝入水面，讓密封船體浮起並保留充足乾舷。接著切換船用動力分導器（PTO），將引擎動力從車輪轉送到船尾四葉青銅螺旋槳，再靠雙片方向舵在水上靈活轉向，雙艙底抽水泵則隨時排掉濺水。",
    "Bus wisata amfibi menggabungkan bus tamasya bertingkat tinggi dengan lambung perahu baja kedap air di atas sasis truk enam roda. Di jalan kota, bus melaju biasa dengan pelat penahan ombak terlipat dan tangga tersembunyi. Di landasan pelabuhan, pengemudi menurunkan pelat haluan lalu meluncur ke air hingga lambung mengapung aman. Kotak PTO memindahkan tenaga mesin dari roda ke baling perunggu di buritan, sementara kemudi ganda membelokkan haluan dan pompa bilga membuang air percikan.",
    "水陸両用バスは、6輪トラックのシャシー上に密閉された鋼鉄製船体と高床の観光客室を組み合わせた乗り物です。市街地では波除板とタラップを畳んで通常のバスのように走行します。港のスロープに着くと船首の波除板を倒してそのまま入水し、船体の浮力で安全な乾舷を保ちます。船用PTOで動力を車輪から船尾の4枚青銅プロペラへ切り替え、双舵で水上操舵し、2基のビルジポンプで飛沫を排水します。",
    "Un bus touristique amphibie réunit un autocar panoramique surélevé et une coque de bateau étanche en acier posée sur un châssis camion à six roues. En ville, il roule comme un bus normal avec son déflecteur relevé et son escalier replié. Sur la cale portuaire, le conducteur abaisse le déflecteur d'étrave et descend à l'eau jusqu'à ce que la coque flotte avec un franc-bord sûr. La prise de force renvoie la puissance vers l'hélice arrière en bronze, les doubles safrans dirigent le cap et les pompes de cale évacuent l'eau."
  ),
  facts: [
    L("Every amphibious tour bus must pass both road-vehicle safety inspection and maritime coast-guard stability tests, carrying life rings and navigation lights.", "每一台水陸兩用巴士都必須同時通過陸上車輛監理檢驗與海上船舶穩度測試，並配備救生圈與航行燈。", "Setiap bus amfibi wajib lolos uji kelaikan jalan raya sekaligus uji stabilitas kapal laut, lengkap dengan pelampung dan lampu navigasi.", "水陸両用バスは道路車両としての車検と、船舶としての復元性試験の両方に合格する必要があり、救命浮環や航海灯を備えます。", "Chaque bus amphibie doit réussir le contrôle routier et les essais de stabilité maritime, avec bouées de sauvetage et feux de navigation."),
    L("Lowering the hinged bow deflector just before splashdown stops the big entry wave from flooding the front windshield.", "入水前先放下船首破浪擋水板，能擋住俯衝瞬間激起的大浪，避免淹過前擋風玻璃。", "Menurunkan pelat penahan ombak sebelum terjun mencegah ombak besar membasahi kaca depan.", "入水直前に船首の波除板を倒すことで、着水時の大きな水しぶきがフロントガラスを覆うのを防ぎます。", "Abaisser le déflecteur d'étrave avant la mise à l'eau empêche la vague d'impact d'inonder le pare-brise."),
    L("The raised air intake and exhaust snorkel climb above the roofline so the diesel engine breathes clean dry air even in choppy harbor wakes.", "高位進氣與排氣呼吸管一路伸到車頂上方，就算港區有浪花，柴油引擎也能吸入乾燥空氣。", "Pipa snorkel udara dan knalpot menjulang di atas atap agar mesin diesel tetap bernapas lega meski diterpa ombak pelabuhan.", "屋根上まで伸びた吸排気シュノーケルにより、港内の波しぶきの中でもディーゼルエンジンは乾いた空気を吸えます。", "Le tuba d'admission et d'échappement monte au-dessus du toit pour que le moteur diesel respire au sec même par clapot.")
  ],
  bi: {
    analogy: [
      "把水陸兩用巴士想像成一隻穿球鞋的觀光大鴨子：在馬路上它靠六顆卡車輪胎奔跑；走到碼頭下水坡道時，先把車頭黃色擋浪板放平，噗通一聲滑進水裡，靠不透水的船肚浮起來並留出安全乾舷；接著把動力切給船尾的四葉青銅螺旋槳和雙片方向舵，像鴨掌一樣划水轉彎，船底還有自動抽水泵排掉濺水，最後再自己爬回坡道放登車梯讓大家下車！",
      "Think of an amphibious tour bus as a giant sightseeing duck wearing sneakers: on city streets it rolls on six truck tyres, then at the harbor slipway it lowers its yellow bow deflector and splashes into the water on a sealed boat belly with safe freeboard. Shifting the marine PTO spins a bronze stern propeller while twin rudders steer like a tail, bilge pumps clear any splash, and back on the ramp the wheels climb out and boarding stairs unfold!",
      "Bayangkan bus wisata amfibi seperti bebek raksasa yang memakai sepatu kets: di jalan kota ia melaju dengan enam roda truk, lalu di landasan pelabuhan ia menurunkan pelat haluan kuning dan terjun ke air dengan perut perahu kedap air. Kotak PTO memutar baling-baling perunggu di buritan sementara kemudi ganda membelokkan haluan, pompa bilga membuang air percikan, lalu roda kembali mendaki landasan dan tangga penumpang terbuka!",
      "水陸両用バスは、スニーカーを履いた大きな観光アヒルのような乗り物です。市街地では6輪タイヤで走り、港のスロープでは黄色い波除板を倒して水しぶきを上げながら入水します。密閉船体の浮力で安全に浮かんだら、PTOで動力を船尾の青銅プロペラへ切り替え、双舵でスイスイ旋回。ビルジポンプが飛沫を排出し、最後は車輪でスロープを登ってタラップから降車できます！",
      "Imaginez le bus touristique amphibie comme un grand canard en baskets : sur la route il roule sur six pneus de camion, puis sur la cale il abaisse son déflecteur jaune et plonge à l'eau sur sa coque étanche. La prise de force lance l'hélice arrière en bronze, les doubles safrans dirigent le cap, les pompes de cale vident les embruns, et de retour sur la rampe il remonte à terre et déploie son escalier !"
    ],
    glossary: [
      ["水陸兩用巴士", "Amphibious Tour Bus", "將觀光巴士車身建在密封船體與卡車底盤上的兩棲載具", "Sightseeing coach built on a sealed marine hull over a truck chassis"],
      ["下水坡道", "Slipway", "連接陸地道路與港區水面的混凝土斜坡道", "Sloped concrete ramp connecting a road smoothly into harbor water"],
      ["船首破浪擋水板", "Bow Wave Deflector", "入水前向前放平、用來擋開湧浪的鉸接鋼板", "Hinged splash plate at the bow that blocks entry waves during splashdown"],
      ["乾舷", "Freeboard", "船隻吃水線到甲板上緣的垂直安全高度", "Vertical safety distance between the waterline and the top hull edge"],
      ["船用動力分導器", "Marine PTO Gearbox", "把引擎動力在陸地車輪與船尾螺旋槳間切換的分動箱", "Transfer gearbox switching engine power between road wheels and stern propeller"],
      ["船尾螺旋槳", "Stern Propeller", "裝於船尾保護環內、在水中提供推力的四葉青銅槳", "Four-blade bronze marine screw inside a shroud driving the bus through water"],
      ["雙片方向舵", "Twin Rudder", "置於螺旋槳後方水流中、同步偏轉來控制航向的雙舵板", "Dual underwater steering blades behind the propeller that turn the hull"],
      ["艙底抽水泵", "Bilge Pump", "置於船底最低處、自動將濺水抽排到車外的沉水泵", "Submersible sump pump draining splash water from the lowest hull bay"],
      ["高位涉水呼吸管", "Raised Snorkel", "沿車尾延伸到車頂上方的引擎進氣與排氣垂直管", "Tall vertical air-intake and exhaust pipes rising above the bus roof"],
      ["伸縮登車梯", "Boarding Stairs", "上岸後展開、下水前折平貼齊車尾的乘客階梯", "Folding gangway steps allowing passengers to board and disembark on land"],
    ],
  },
  steps: [
    S(["Road Drive to Slipway", "道路行駛前往下水坡道", "Melaju ke Landasan", "スロープへ陸上走行", "Route vers la cale"],
      ["On paved streets the diesel engine drives the six truck wheels through the main gearbox. The bow wave deflector stays folded upright and the rear boarding stairs are stowed tight.", "在柏油路上，柴油引擎透過主變速箱驅動六顆卡車輪胎；船首擋浪板向上收折，後方登車梯也緊貼車尾收妥。", "Di jalan beraspal, mesin diesel menggerakkan enam roda truk lewat transmisi utama. Pelat haluan tetap terlipat ke atas dan tangga penumpang tersimpan rapat.", "舗装路ではディーゼルエンジンが主変速機を介して6輪を駆動します。船首の波除板は上に畳まれ、後部タラップも収納されています。", "Sur route, le moteur diesel entraîne les six roues via la boîte principale. Le déflecteur d'étrave reste relevé et l'escalier arrière replié."]),
    S(["Bow Deflector & Splashdown", "放下擋浪板與破浪入水", "Turunkan Pelat & Terjun", "波除板展開・スプラッシュイン", "Déflecteur et mise à l'eau"],
      ["At the top of the concrete slipway, hydraulic cylinders lower the yellow bow deflector forward. The bus rolls nose-down into the harbor, splitting the big splash cleanly away from the windshield.", "在混凝土下水坡道頂端，油壓缸先將黃色船首擋浪板往前放平，巴士車頭微俯滑入港區水面，把激起的大浪撥開不噴濕擋風玻璃。", "Di puncak landasan beton, silinder hidrolik menurunkan pelat haluan kuning ke depan. Bus meluncur menukik ke air sambil memecah cipratan menjauh dari kaca depan.", "コンクリートスロープの頂上で油圧シリンダーが黄色い波除板を前へ倒します。バスは船首を下げて入水し、大きな水しぶきを左右へ逃がします。", "En haut de la cale en béton, les vérins abaissent le déflecteur jaune vers l'avant. Le bus descend dans le port en écartant la gerbe d'eau du pare-brise."]),
    S(["Sealed Hull Floats at Waterline", "密封船體浮航於吃水線", "Lambung Mengapung Stabil", "密閉船体が喫水線で浮上", "Flottaison sur coque étanche"],
      ["Watertight bulkheads and the V-bow boat hull displace enough water to lift the entire bus off the submerged ramp. The hull settles at its red waterline with generous freeboard keeping the cabin dry.", "水密隔艙與 V 型船首船殼排開大量河水，托起整台巴士脫離水下坡道。船身穩定浮在紅色吃水線附近，充足乾舷讓客艙保持乾燥。", "Sekat kedap air dan lambung perahu berbentuk V memindahkan cukup air untuk mengangkat bus dari landasan. Lambung mengapung stabil pada garis air merah dengan lambung bebas yang aman.", "水密隔壁とV型船首ハルが十分な水を押し退けてバスを浮かせます。赤い喫水線で姿勢が安定し、十分な乾舷が客室を濡らしません。", "Les cloisons étanches et la coque en V déplacent assez d'eau pour soulever le bus. Il se stabilise à sa ligne rouge avec un franc-bord sûr."]),
    S(["PTO Engages Stern Propeller", "PTO 切換帶動船尾螺旋槳", "PTO Memutar Baling Buritan", "PTO切替・船尾プロペラ推進", "Prise de force et hélice"],
      ["The driver shifts the marine PTO transfer gearbox from road axles to the stern driveshaft. Power spins the four-blade bronze propeller inside its shroud, pushing a frothy wake astern.", "駕駛切換船用動力分導器（PTO），把動力從車輪轉到船尾傳動軸，帶動導流環內的四葉青銅螺旋槳高速旋轉，在船尾推出白色尾流。", "Pengemudi memindahkan kotak PTO dari poros roda ke poros buritan. Tenaga mesin memutar baling perunggu empat bilah hingga menghasilkan arus buih kuat di belakang.", "運転士が船用PTOを車軸から船尾プロペラ軸へ切り替えます。シュラウド内の4枚青銅プロペラが高速回転し、力強い白い航跡を生みます。", "Le pilote bascule la prise de force des essieux vers l'arbre arrière. L'hélice en bronze à quatre pales tourne vite et crée un sillage puissant."]),
    S(["Twin Rudder Steering & Bilge Drain", "雙片方向舵轉向與艙底排水", "Kemudi Ganda & Pompa Bilga", "双舵操舵とビルジ排水", "Doubles safrans et cale"],
      ["A hydraulic steering ram swings the twin red rudders left and right in the propeller wash to carve smooth harbor turns, while the automatic bilge pump discharges collected splash water overboard.", "油壓轉向缸在螺旋槳水流中左右擺動兩片紅色方向舵，讓巴士在水上平順轉彎；同時自動艙底抽水泵將滲入的濺水從右舷排水口噴出。", "Silinder hidrolik menggerakkan dua bilah kemudi merah ke kiri dan kanan untuk berbelok halus di pelabuhan, sementara pompa bilga membuang air percikan ke luar lambung.", "油圧ステアリングがプロペラ水流中の赤い双舵を左右に振り滑らかに旋回します。同時に自動ビルジポンプが溜まった飛沫を船外へ排出します。", "Un vérin oriente les deux safrans rouges dans le flux de l'hélice pour virer en douceur, tandis que la pompe de cale rejette l'eau par-dessus bord."]),
    S(["Ramp Exit & Boarding Stairs", "爬回坡道上岸與展開登車梯", "Naik Landasan & Buka Tangga", "スロープ上陸・タラップ展開", "Remontée et escalier"],
      ["Returning to the slipway, the PTO reconnects the six wheels so the bus climbs back onto dry concrete. The bow deflector folds up and the rear boarding stairs unfold for passengers to disembark.", "回到下水坡道時，PTO 重新接回六輪驅動，輪胎抓地爬上乾燥混凝土路面；船首擋浪板收起，後方登車梯展開讓遊客安全下車。", "Saat kembali ke landasan, PTO menyambungkan kembali enam roda agar bus mendaki ke beton kering. Pelat haluan dilipat naik dan tangga belakang dibuka agar penumpang turun.", "スロープへ戻るとPTOが再び6輪を駆動し、タイヤが路面を掴んで上陸します。波除板を畳み、後部タラップを展開して乗客が降車します。", "De retour sur la cale, la prise de force réengage les six roues pour remonter au sec. Le déflecteur se replie et l'escalier s'ouvre pour descendre."]),
  ],
  parts: {
    sealedHull: P("#1e3a5f",
      ["Sealed Boat Hull & Keel", "密封船形車體與龍骨", "Lambung Perahu Kedap Air", "密閉船型ハル・キール", "Coque étanche et quille"],
      ["Welded steel V-bow marine hull with keel bar, chine strakes, side stiffening ribs, red waterline boot-top stripe, and heavy rubber gunwale rub rail.", "焊接鋼製 V 型船首船殼，附底部龍骨、折角防濺條、側板加強肋、紅色吃水線漆帶與橡膠防撞護舷。", "Lambung baja las berbentuk V dengan lunas bawah, rusuk penguat samping, garis air merah, dan karet pelindung sisi.", "キール、チャイン、側壁リブ、赤い喫水線帯、ゴム製防舷材を備えた溶接鋼鉄製のV型船首密閉ハルです。", "Coque marine soudée en acier à étrave en V, quille, bouchains, nervures, ligne de flottaison rouge et liston caoutchouc."],
      [["Provides full buoyancy and watertight compartmentalization so the bus floats safely like a certified passenger boat.", "提供完整浮力與水密隔艙，讓整台巴士能像合格客船一樣穩定浮在水面。", "Memberikan daya apung penuh dan sekat kedap air agar bus mengapung aman seperti kapal penumpang.", "十分な浮力と水密区画を備え、旅客船と同等の安全基準で水上に浮かびます。", "Assure flottabilité et compartimentage étanche pour naviguer en sécurité comme un bateau à passagers."]]),
    truckChassis: P("#334155",
      ["Truck Chassis & 6-Wheel Axles", "卡車底盤與六輪車軸", "Sasis Truk & Poros 6 Roda", "トラックシャシー・6輪車軸", "Châssis camion et 6 roues"],
      ["Heavy ladder-frame truck chassis under the hull with leaf springs, steerable front axle, dual-tire rear drive axles, and yellow waterproof axle boots.", "船體下方的重型梯形卡車大樑，配葉片彈簧、前轉向軸、後雙胎驅動軸與黃色防水穿艙軸套。", "Rangka tangga truk berat di bawah lambung dengan pegas daun, poros kemudi depan, poros belakang roda ganda, dan segel kedap air kuning.", "船体下のラダーフレームにリーフスプリング、前輪操舵軸、後輪ダブルタイヤ駆動軸、黄色い防水軸ブーツを備えます。", "Châssis échelle sous la coque avec ressorts à lames, essieu avant directeur, essieux arrière jumelés et soufflets étanches jaunes."],
      [["Carries full highway loads at road speed and provides strong traction to climb steep wet concrete slipways.", "能承受公路高速行駛負載，並提供強大抓地力爬上濕滑的混凝土下水坡道。", "Menahan beban jalan raya pada kecepatan normal dan memberi traksi kuat saat mendaki landasan beton basah.", "公道走行の荷重を支え、濡れたコンクリートスロープを力強く登坂するトラクションを発揮します。", "Supporte les charges routières et offre la traction nécessaire pour remonter les cales humides."]]),
    passengerCabin: P("#0ea5e9",
      ["Panoramic Passenger Cabin", "全景觀光客艙", "Kabin Penumpang Panoramik", "パノラマ観光客室", "Cabine passagers panoramique"],
      ["Elevated turquoise-and-white sightseeing bus body with large panoramic windows, five rows of cushioned tour seats, roof HVAC pod, and front destination board.", "架高的湖藍白色觀光巴士車身，配大片全景觀景窗、五排舒適座椅、車頂空調機組與車頭路線牌。", "Bodi bus wisata biru-putih yang tinggi dengan jendela panoramik lebar, lima baris kursi nyaman, AC atap, dan papan tujuan.", "大きなパノラマ窓、5列の観光シート、屋根上エアコン、行先表示器を備えた水色と白の高床客室です。", "Carrosserie surélevée turquoise et blanche à grandes baies vitrées, cinq rangées de sièges, climatisation de toit et girouette."],
      [["High seating gives passengers clear harbor views while keeping everyone well above the waterline and bow spray.", "挑高座位讓遊客飽覽港景，同時讓全員遠離吃水線與浪花。", "Posisi duduk tinggi memberi pemandangan pelabuhan yang luas sekaligus menjaga penumpang jauh di atas cipratan air.", "高い座席配置で港の眺めを楽しみつつ、喫水線や波しぶきから乗客を遠ざけます。", "La hauteur offre une vue panoramique tout en gardant les passagers au sec au-dessus des embruns."]]),
    driverHelm: P("#0369a1",
      ["Driver Cab & Marine Helm", "駕駛室與航海舵台", "Kabin Pengemudi & Kemudi Laut", "運転席・マリン操舵席", "Poste de conduite et barre"],
      ["Forward dual-mode cockpit combining a bus steering wheel and pedals with marine throttle, rudder helm lever, nautical gauges, and side wing mirrors.", "結合巴士方向盤踏板與船用油門、方向舵操縱桿、航海儀表及後視鏡的前方雙模式駕駛艙。", "Kokpit depan mode ganda yang memadukan setir bus dengan tuas gas kapal, tuas kemudi air, instrumen laut, dan kaca spion.", "バスのハンドル・ペダルに加え、船舶用スロットル、舵レバー、航海計器、サイドミラーを備えた両用操縦席です。", "Poste avant mixte réunissant volant routier, manette marine, levier de barre, instruments nautiques et rétroviseurs."],
      [["Allows one captain-driver to transition seamlessly from street traffic to harbor navigation without changing seats.", "讓身兼船長的駕駛不必換座位，就能從道路駕駛無縫切換到港區航行。", "Memungkinkan pengemudi sekaligus nakhoda beralih mulus dari lalu lintas jalan ke pelayaran pelabuhan.", "運転手兼船長が席を立たずに路上運転から水上操船へ切れ目なく切り替えられます。", "Permet au chauffeur-capitaine de passer de la route à la navigation sans quitter son poste."]]),
    bowDeflector: P("#facc15",
      ["Hinged Bow Wave Deflector", "船首破浪擋水板", "Pelat Penahan Ombak Haluan", "可動式船首波除板", "Déflecteur d'étrave articulé"],
      ["Yellow reinforced steel splash plate hinged across the bow nose with stiffening ribs and twin hydraulic fold cylinders that tilt it forward before water entry.", "鉸接於船首的黃色強化鋼製擋浪板，附加強肋與雙油壓折收缸，入水前向前放平擋開湧浪。", "Pelat baja kuning berengsel di haluan dengan rusuk penguat dan dua silinder hidrolik yang menurunkannya sebelum masuk air.", "船首にヒンジ装着された黄色い強化鋼製波除板。入水前に2本の油圧シリンダーで前方へ倒します。", "Plaque brise-lames jaune articulée à la proue avec nervures et deux vérins hydrauliques rabattables avant la mise à l'eau."],
      [["Blocks the dramatic bow wave during splashdown so water cannot surge over the nose onto the windshield.", "在俯衝入水瞬間擋住湧起的船首大浪，防止河水衝上車頭遮蔽視線。", "Menahan ombak besar saat terjun agar air tidak meluap ke atas kaca depan.", "スプラッシュイン時の大波を受け止め、フロントガラスへの被水を防ぎます。", "Brise la vague d'impact à la mise à l'eau pour empêcher l'eau de submerger le pare-brise."]]),
    ptoGearbox: P("#f97316",
      ["Transmission & Marine PTO Gearbox", "變速箱與船用動力分導器", "Transmisi & Kotak PTO Laut", "変速機・船用PTOギアボックス", "Boîte de vitesses et prise de force"],
      ["Midship diesel engine, truck transmission, and orange marine power-take-off transfer case with sliding dog-clutch collar coupling power to the stern propeller shaft.", "位於車身中段的柴油引擎、主變速箱與橘色船用動力分導箱，透過滑動牙嵌離合套把動力接到船尾螺旋槳軸。", "Mesin diesel tengah, transmisi truk, dan kotak PTO oranye dengan kopling geser yang menyalurkan tenaga ke poros baling buritan.", "車体中央のディーゼル機関・主変速機とオレンジ色の船用PTO。スライドクラッチで船尾プロペラ軸へ動力を切替えます。", "Moteur diesel central, boîte camion et prise de force marine orange à crabot coulissant entraînant l'arbre d'hélice."],
      [["Routes a single diesel engine cleanly to either road wheels or the marine propeller without needing two separate engines.", "讓單具柴油引擎就能分別驅動車輪或螺旋槳，省去裝設兩套引擎的重量與空間。", "Menyalurkan satu mesin diesel ke roda darat atau baling air tanpa perlu dua mesin terpisah.", "1基のエンジンで車輪とプロペラを切り替え駆動でき、軽量化と省スペースを実現します。", "Permet à un seul moteur diesel d'entraîner soit les roues soit l'hélice sans doubler la motorisation."]]),
    sternPropeller: P("#d97706",
      ["Stern Propeller & Tunnel Drive", "船尾螺旋槳與軸系", "Baling-Baling Buritan & Poros", "船尾プロペラ・軸系", "Hélice arrière et arbre"],
      ["Four-blade cast-bronze marine propeller mounted on a stainless shaft through a watertight stern tube and P-bracket inside a protective circular shroud.", "裝於不鏽鋼傳動軸末端的四葉鑄造青銅螺旋槳，穿過水密艉軸管與支架，外圈設有保護導流環。", "Baling-baling perunggu empat bilah pada poros baja melalui tabung buritan kedap air di dalam cincin pelindung.", "水密船尾管とPブラケットを貫くステンレス軸先端の4枚鋳造青銅プロペラ。保護シュラウドを備えます。", "Hélice marine en bronze à quatre pales sur arbre inox traversant un tube d'étambot étanche dans une tuyère de protection."],
      [["Generates strong marine thrust in deep water while the protective shroud guards the blades near shallow concrete ramps.", "在深水中提供充沛推進力，外圈保護環則在靠近淺水坡道時保護槳葉不被撞傷。", "Menghasilkan dorongan kuat di air dalam sementara cincin pelindung menjaga bilah dekat landasan dangkal.", "水中で力強い推力を生み、浅瀬のスロープ付近ではシュラウドが羽根を接触から守ります。", "Fournit une forte poussée marine tout en protégeant les pales près des cales peu profondes."]]),
    twinRudder: P("#dc2626",
      ["Twin Rudders & Steering Tiller", "雙片方向舵與轉向連桿", "Kemudi Ganda & Batang Tiller", "双舵・ステアリングティラー", "Doubles safrans et barre"],
      ["Two hydrodynamic red steel rudder blades hung behind the propeller on vertical stocks, linked by a yellow tie-bar and hydraulic steering ram.", "懸掛在螺旋槳後方的兩片紅色流線鋼製方向舵，經由垂直舵桿、黃色連桿與油壓轉向缸同步偏轉。", "Dua bilah kemudi baja merah di belakang baling-baling pada poros vertikal yang dihubungkan batang kuning dan silinder hidrolik.", "プロペラ後方の縦軸に吊られた2枚の赤い流線形舵板。黄色いタイバーと油圧シリンダーで連動します。", "Deux safrans hydrodynamiques rouges sur mèches verticales derrière l'hélice, reliés par barre d'accouplement jaune et vérin."],
      [["Placing twin blades directly in the fast propeller wash gives crisp turning authority even at low harbor cruising speeds.", "將雙片舵面直接放在螺旋槳高速水流中，即使港區低速巡航也能精準轉向。", "Menempatkan dua bilah tepat di aliran baling-baling memberi kemampuan belok tajam meski pada kecepatan pelabuhan rendah.", "プロペラ後流の直後に双舵を配置することで、港内の低速航行でも鋭く旋回できます。", "Placés dans le flux de l'hélice, les deux safrans assurent une manœuvrabilité précise même à faible vitesse."]]),
    bilgeSystem: P("#0284c7",
      ["Dual Bilge Pumps & Waterline Drain", "雙艙底抽水泵與排水管", "Pompa Bilga Ganda & Saluran", "デュアルビルジポンプ・排水口", "Doubles pompes de cale"],
      ["Twin submersible electric bilge pumps with yellow intake strainers in the lower hull sump, piped to bronze through-hull scupper ports above the waterline.", "設於船底集水區的兩具沉水式電動抽水泵與黃色濾網，管路接到吃水線上方的青銅舷側排水口。", "Dua pompa bilga listrik celup dengan saringan kuning di dasar lambung, tersambung pipa ke lubang buang perunggu di atas garis air.", "船底サンプに設けたストレーナー付き2基の電動水中ポンプ。喫水線上のブロンズ排水口へ配管されています。", "Deux pompes électriques immergées à crépine jaune en fond de cale, reliées aux dalots bronze au-dessus de la flottaison."],
      [["Redundant pumps automatically clear wave spray or rain water from the hull sump to maintain safe buoyancy at all times.", "雙重備援抽水泵能自動排出波浪濺水或雨水，隨時維持安全浮力。", "Pompa ganda otomatis membuang air cipratan atau hujan dari dasar lambung agar daya apung selalu aman.", "2系統の冗長ポンプが波しぶきや雨水を自動排水し、常に安全な浮力を保ちます。", "Les pompes redondantes évacuent automatiquement embruns et pluie pour préserver en permanence la flottabilité."]]),
    raisedSnorkel: P("#475569",
      ["Raised Air Intake & Exhaust Snorkel", "高位涉水進排氣管", "Pipa Snorkel Udara & Knalpot", "高所吸排気シュノーケル", "Tuba d'admission et échappement"],
      ["Twin vertical pipes rising up the rear bulkhead above the roof: a dark air-intake snorkel with yellow rain cap and a chrome-shielded exhaust stack.", "沿車尾升至車頂上方的雙垂直管路：左側附黃色防雨帽的引擎進氣呼吸管，右側附鍍鉻隔熱護網的排氣管。", "Dua pipa vertikal di belakang atap: snorkel udara bertutup kuning anti-hujan dan knalpot berpelindung panas krom.", "後部から屋根上へ伸びる2本の縦管。黄色い雨除けキャップ付き吸気シュノーケルと耐熱カバー付き排気管です。", "Deux conduits verticaux montant au-dessus du toit : tuba d'air à chapeau jaune et échappement à écran thermique chromé."],
      [["Prevents water from ever being sucked into the diesel engine intake or flooding the exhaust during steep splashdowns.", "避免俯衝入水激起水花時，河水被吸入柴油引擎進氣口或灌入排氣管導致熄火。", "Mencegah air tersedot ke saluran udara mesin diesel atau membanjiri knalpot saat terjun curam.", "急角度の入水時でもエンジン吸気口への水吸い込みや排気管の浸水を確実に防ぎます。", "Empêche toute aspiration d'eau dans le moteur diesel ou noyage de l'échappement lors de la mise à l'eau."]]),
    boardingStairs: P("#f59e0b",
      ["Retractable Boarding Stairs", "伸縮登車梯與扶手", "Tangga Penumpang Lipat", "収納式乗降タラップ", "Escalier d'embarquement rétractable"],
      ["Rear folding aluminum gangway steps with five anti-slip treads and bright yellow handrails that swing down onto the pavement after ramp exit.", "車尾鋁合金折疊登車梯，具五階防滑踏板與醒目黃色扶手，上岸後向下展開供乘客安全上下車。", "Tangga lipat aluminium di belakang dengan lima anak tangga antiselip dan pegangan kuning yang turun setelah naik ke darat.", "滑り止め5段ステップと黄色い手すりを備えた後部アルミ製収納タラップ。上陸後に路面へ展開します。", "Escalier arrière repliable en aluminium à cinq marches antidérapantes et rampes jaunes se déployant à terre."],
      [["Bridges the tall drop from the raised marine boat deck to street level while folding flush before entering the water.", "銜接挑高船體甲板與路面的高度差，下水前則能收折貼平車尾不拖水。", "Menghubungkan dek kapal yang tinggi ke permukaan jalan lalu melipat rata sebelum masuk ke air.", "高い船体デッキと地上を安全に結び、入水時は船尾へすっきり格納できます。", "Comble la hauteur entre le pont marin et le sol tout en se repliant à ras avant la navigation."]]),
    lifeEquipment: P("#ea580c",
      ["Life Rings, Cleats & Safety Rails", "救生圈、繫船柱與護欄", "Pelampung, Cleat & Pegangan", "救命浮環・クリート・手すり", "Bouées, taquets et rambardes"],
      ["Four orange-and-white reflective lifebuoy rings on the hull sides, stainless mooring cleats, roof grab rails, and port/starboard/masthead navigation lamps.", "掛於兩舷的四具橘白反光救生圈、不鏽鋼繫船羊角、車頂扶手欄杆，以及紅綠舷燈與白色桅頂航行燈。", "Empat pelampung oranye-putih reflektif di sisi lambung, cleat baja, pegangan atap, serta lampu navigasi merah, hijau, dan putih.", "両舷の反射材付き救命浮環4個、ステンレス製係留クリート、屋根手すり、紅緑白の航海灯一式です。", "Quatre bouées orange et blanc sur les flancs, taquets d'amarrage inox, mains courantes et feux de navigation réglementaires."],
      [["Meets full marine passenger safety regulations for emergency rescue, dockside mooring, and dusk visibility on harbor waters.", "完全符合客船海事安全法規，兼顧緊急救援、靠岸繫纜與黃昏港區航行辨識。", "Memenuhi standar keselamatan penumpang laut untuk penyelamatan darurat, tambat dermaga, dan visibilitas senja.", "緊急救助・岸壁係留・薄暮航行の視認性など、旅客船の海事安全規則をすべて満たします。", "Répond aux normes maritimes de sécurité pour le sauvetage, l'amarrage et la visibilité portuaire."]]),
  },
};

// ── v103: Towbarless Aircraft Pushback Tug (飛機牽引車 — aircraftTug) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("aircraftTug")) cat.mechanisms.push("aircraftTug");
}
MECHS.aircraftTug = {
  icon: "✈️", color: "#facc15",
  name: L("Aircraft Pushback Tug", "飛機牽引車", "Traktor Pendorong Pesawat", "航空機トーイングカー", "Tracteur de repoussage"),
  summary: L(
    "A towbarless aircraft pushback tug is a low-profile, heavily ballasted airport tractor built to back massive jetliners away from terminal gates across the apron. Instead of using a long steel towbar, its U-shaped rear bay reverses around the airliner's twin nose wheels. After ground crew plug in the headset intercom and insert a red-streamer steering bypass pin to isolate aircraft hydraulics, the rear capture gate swings shut, rubber-roller clamping arms grip the tires, and hydraulic cylinders lift the nose gear clear of the tarmac. Four-wheel steering and hydrostatic drive then push the aircraft smoothly onto the yellow taxiway centerline before lowering, releasing, and showing the pulled bypass pin to confirm all clear.",
    "無拖桿飛機牽引車是專為機場停機坪打造的低矮高配重牽引車，用來把龐大的噴射客機平穩推出登機門。它不靠細長的拖桿，而是用U型後凹槽直接倒車包住客機雙鼻輪。地勤人員插上耳機對講機並插入掛著紅布條的轉向旁通插銷隔離飛機液壓後，後方卡門關上鎖定、橡膠滾輪夾臂夾緊輪胎，再由液壓舉升托架把鼻輪抬離柏油地面。接著靠四輪轉向與靜液壓傳動，把客機精準推上黃色滑行道中線，最後放下鼻輪、鬆開脫離，並高舉拔出的旁通插銷向機長示意安全淨空。",
    "Traktor pendorong pesawat tanpa batang tarik adalah traktor bandara rendah berpemberat besar untuk mendorong pesawat jet menjauh dari gerbang di pelataran parkir. Alih-alih memakai batang tarik, ruang belakang berbentuk U mundur mengelilingi roda hidung ganda pesawat. Setelah petugas memasang kabel interkom dan menyisipkan pin bypass kemudi berpita merah, pintu penangkap belakang menutup, lengan penjepit beroda karet mencengkeram ban, dan silinder hidrolik mengangkat roda hidung dari aspal. Penggerak empat roda lalu mendorong pesawat mulus ke jalur taxiway sebelum menurunkannya, melepaskan jepitan, dan menunjukkan pin yang dicabut.",
    "トーバーレス航空機トーイングカーは、エプロンの駐機場から大型旅客機を安全に押し出すための低床・高重量トラクターです。長い牽引棒の代わりにU字型後部ベイで機首の双輪ノーズギアを直接抱え込みます。整備士がヘッドセットインターコムを接続し、赤いリボンのステアリングバイパスピンを挿して機体油圧を切り離すと、後部ゲートが閉じてローラーアームがタイヤを把持し、油圧クレードルが舗装面から持ち上げます。4輪操舵で誘導路中心線へ押し出した後、降下・解放して抜いたピンを機長へ示します。",
    "Un tracteur de repoussage sans barre est un engin aéroportuaire bas et lourdement lesté conçu pour reculer les avions de ligne depuis la porte sur l'aire de trafic. Au lieu d'une longue barre, sa baie arrière en U recule autour des roues avant. Après branchement de l'interphone et pose de la broche de dérivation à ruban rouge pour isoler l'hydraulique avion, la porte arrière se verrouille, les bras à rouleaux serrent les pneus et le berceau hydraulique soulève le train avant au-dessus du tarmac. Les quatre roues directrices repoussent ensuite l'avion vers la voie de circulation avant de reposer, libérer et montrer la broche retirée."
  ),
  facts: [
    L("A single towbarless tug can push back a 350-ton wide-body jetliner at 8 km/h because lifting the nose gear transfers aircraft weight directly onto the tractor's wide tires for high traction.", "單一台無拖桿牽引車就能以時速 8 公里推動 350 噸廣體客機，因為舉升鼻輪會把部分機重轉移到牽引車寬胎上，大幅提升抓地力。", "Satu traktor tanpa batang tarik dapat mendorong pesawat 350 ton karena pengangkatan roda hidung memindahkan beban pesawat ke ban lebar traktor.", "ノーズギアを持ち上げることで機体重量の一部がトラクターの極太タイヤへ移り、1台で350トン級の大型機を力強く押し出せます。", "Un seul tracteur sans barre peut repousser un gros-porteur de 350 tonnes car le levage du train avant transfère du poids sur ses larges pneus."),
    L("The bright red steering bypass pin mechanically diverts aircraft nose-wheel hydraulic pressure so the tug never fights the jet's internal steering actuator.", "鮮紅色的轉向旁通插銷能從機械端旁通飛機鼻輪液壓，確保牽引車轉向時不會與飛機內部轉向油壓缸互相對抗。", "Pin bypass merah mengalihkan tekanan hidrolik kemudi pesawat agar traktor tidak melawan aktuator kemudi pesawat saat mendorong.", "赤いステアリングバイパスピンは機体側の前輪操舵油圧を逃がし、牽引時に機体アクチュエーターと干渉するのを防ぎます。", "La broche de dérivation rouge coupe l'hydraulique de direction de l'avion afin que le tracteur ne lutte jamais contre les vérins du train avant."),
    L("Showing the removed red-streamer bypass pin to the flight deck is a mandatory aviation safety ritual confirming the aircraft's nose steering is restored for taxiing.", "作業結束後向駕駛艙高舉拔下的紅布條旁通插銷，是航空界強制規定的安全確認手勢，代表飛機鼻輪轉向權已恢復。", "Menunjukkan pin bypass berpita merah yang sudah dicabut ke kokpit adalah prosedur keselamatan wajib sebelum pesawat melaju sendiri.", "作業後に抜いた赤いバイパスピンをコックピットへ掲げて見せるのは、機体側の操舵機能が復帰したことを確認する必須の安全手順です。", "Présenter la broche retirée aux pilotes est un geste de sécurité obligatoire confirmant que la direction du train avant est rétablie.")
  ],
  bi: {
    analogy: [
      "把無拖桿飛機牽引車想像成停機坪上的「低底盤大力士」：大型客機像一隻不能自己倒車的大鯨魚，牽引車先從機鼻下方倒退，張開U型大手臂包住客機前輪；地勤插上紅布條旁通插銷讓前輪放鬆不抗拒，接著關上後卡門、用橡膠滾輪穩穩夾住輪胎，再把前輪整組舉離地面 26 公分，借用飛機自己的重量增加抓地力，四輪一起轉向把客機輕巧推上黃色滑行道，最後放下鬆手並舉起紅布條向機長說「可以出發囉」！",
      "Think of a towbarless pushback tug as a low-slung strongman of the airport apron: a jumbo jet is like a whale that cannot swim backward cleanly from its gate, so the tug reverses its U-shaped arms around the twin nose wheels. After a red-ribbon bypass pin relaxes the jet's steering, the rear gate locks, rubber rollers hug the tires, and hydraulic cylinders lift the nose gear 26 cm off the tarmac—borrowing the plane's own weight for grip—before four-wheel steering glides the jet onto the yellow taxiway and the crew waves the pulled pin to say 'all clear!'",
      "Bayangkan traktor pendorong pesawat seperti atlet angkat besi berbadan rendah di pelataran bandara: pesawat jet raksasa tidak bisa mundur sendiri dari gerbang, jadi traktor mundur memeluk roda hidung dengan rangka U. Setelah pin bypass berpita merah melepaskan kunci kemudi pesawat, pintu belakang terkunci, rol karet menjepit ban, dan hidrolik mengangkat roda hidung 26 cm dari aspal sebelum kemudi empat roda mendorong pesawat mulus ke jalur taxiway!",
      "トーバーレス航空機トーイングカーは、空港エプロンの「低床力持ち」です。巨大な旅客機は自力で駐機場からバックできないため、トラクターがU字型の腕で前輪を後ろから抱え込みます。赤いリボンのバイパスピンで機体の操舵力を抜いてからゲートを閉め、ゴムローラーでタイヤを挟んで舗装面から26cm持ち上げ、4輪操舵で誘導路へ滑らかに押し出し、最後は抜いたピンを掲げて出発合図を送ります！",
      "Imaginez le tracteur de repoussage comme un hercule tout bas sur l'aire de trafic : un avion de ligne ne peut pas reculer seul de sa porte, alors le tracteur glisse ses bras en U autour des roues avant. Une fois la broche rouge posée pour libérer la direction, la porte se ferme, les rouleaux serrent les pneus et le berceau soulève le train avant de 26 cm au-dessus du tarmac avant que les quatre roues directrices ne guident l'avion vers la voie de circulation !"
    ],
    glossary: [
      ["無拖桿飛機牽引車", "Towbarless Pushback Tug", "以U型車架直接抱夾並舉升飛機鼻輪來後推的低矮牽引車", "Low-profile airport tractor that clamps and lifts an aircraft's nose wheels directly"],
      ["停機坪", "Airport Apron", "航廈登機門旁供飛機停靠、上下客與後推作業的鋪面區", "Paved airport parking area beside gates where aircraft board and push back"],
      ["轉向旁通插銷", "Steering Bypass Pin", "插入鼻輪閥體以隔離飛機液壓轉向、附紅布條的鎖定插銷", "Red-streamer lock pin isolating aircraft hydraulic steering during pushback"],
      ["鼻輪減震支柱", "Nose Gear Oleo Strut", "吸收降落衝擊的油氣混合液壓減震器與剪刀扭力臂組件", "Oleo-pneumatic shock strut and scissor torque links supporting the nose wheels"],
      ["U型配重車架", "U-Shaped Ballast Chassis", "內含鑄鐵配重塊、後方開槽以容納飛機鼻輪的重型鋼架", "Heavy steel frame with cast-iron ballast and an open rear bay for nose wheels"],
      ["液壓舉升托架", "Hydraulic Lift Cradle", "將夾緊後的雙鼻輪抬離柏油停機坪 26 公分的舉升平台", "Hydraulic scoop platform raising the clamped twin nose tires 26 cm off the tarmac"],
      ["鼻輪夾緊滾輪臂", "Clamping Roller Arms", "以橡膠滾輪從兩側夾緊並置中飛機鼻輪胎的油壓夾臂", "Opposing hydraulic pinch arms with rubber rollers gripping the twin nose tires"],
      ["後部開啟式卡門", "Rear Capture Gate", "在鼻輪後方關上並鎖定、防止推拉時滑脫的鋼製門閂", "Pivoting heavy steel gate that locks behind the nose wheels inside the U-bay"],
      ["地勤對講機", "Ground-to-Cockpit Intercom", "讓牽引車操作員與駕駛艙機師即時通話確認煞車的耳機系統", "Headset voice link connecting the tug crew directly with the aircraft cockpit"],
      ["滑行道", "Taxiway", "連接登機門停機坪與主跑道、畫有黃色導引線的飛機通道", "Marked paved path guiding aircraft between terminal aprons and the runway"],
    ],
  },
  steps: [
    S(["Reverse Approach to Nose Gear", "倒車接近客機鼻輪", "Mundur Dekati Roda Hidung", "ノーズギアへ後退接近", "Approche en marche arrière"],
      ["Amber warning beacons flash as the towbarless tug reverses across the apron toward the parked airliner. Its low-profile cab elevates slightly for a clear sightline while the rear capture gate swings wide open to swallow the twin nose wheels.", "琥珀色警示燈閃爍，無拖桿牽引車在停機坪緩緩倒車接近停妥的客機。低矮駕駛室略微升起以利觀察，後部卡門完全打開準備包住雙鼻輪。", "Lampu suar kuning berkedip saat traktor mundur melintasi pelataran menuju pesawat. Kabin rendah sedikit terangkat agar pandangan jelas sementara pintu penangkap belakang terbuka lebar.", "黄色い警告灯を点滅させながら、トラクターがエプロン上で駐機中の旅客機へ後退接近します。視界確保のため低床キャブがわずかに上昇し、後部ゲートが大きく開きます。", "Les gyrophares ambre clignotent tandis que le tracteur recule sur l'aire de trafic. La cabine s'élève légèrement pour la visibilité et la porte arrière s'ouvre grand face aux roues avant."]),
    S(["Insert Steering Bypass Pin", "插入轉向旁通插銷", "Pasang Pin Bypass Kemudi", "ステアリングバイパスピン挿入", "Pose de la broche de dérivation"],
      ["With the tug's U-bay aligned around the nose gear, ground crew plug in the headset intercom to talk with the cockpit and insert the red-streamer steering bypass pin into the nose strut valve, isolating aircraft hydraulic steering.", "當U型後槽對準鼻輪後，地勤人員接上耳機對講機與駕駛艙通話，並將掛著紅布條的轉向旁通插銷插入鼻輪支柱閥體，隔離飛機自身的液壓轉向。", "Saat rangka U sejajar dengan roda hidung, petugas menyambung interkom ke kokpit dan memasukkan pin bypass berpita merah ke katup roda hidung untuk memutus kemudi hidrolik pesawat.", "U字ベイがノーズギアを囲んだら、整備士がインターコムでコックピットと交信し、赤いリボンのバイパスピンを支柱バルブへ挿入して機体側の油圧操舵を切り離します。", "La baie en U alignée sur le train avant, l'équipe branche l'interphone vers le cockpit et insère la broche rouge de dérivation dans la vanne pour isoler la direction hydraulique."]),
    S(["Close Gate & Clamp Nose Wheels", "關閉後卡門並夾緊鼻輪", "Tutup Pintu & Jepit Roda", "ゲート閉鎖とタイヤ把持", "Fermeture et serrage des roues"],
      ["The heavy rear capture gate pivots shut and locks behind the twin nose tires. Twin hydraulic clamping arms then drive rubber pinch rollers inward from both sides, centering and firmly hugging the aircraft tires inside the cradle.", "厚重的後部卡門旋轉關上並在雙鼻輪後方鎖緊。接著左右液壓夾臂推動橡膠滾輪向內夾緊，將兩顆飛機輪胎穩穩置中固定在托架內。", "Pintu penangkap belakang berputar menutup dan terkunci di belakang ban ganda. Dua lengan penjepit hidrolik mendorong rol karet ke dalam untuk mencengkeram ban pesawat dengan mantap.", "頑丈な後部ゲートが閉じてタイヤ後方でロックします。続いて左右の油圧クランプアームがゴムローラーを内側へ押し出し、双輪タイヤを中央へ確実に把持します。", "La porte arrière pivote et se verrouille derrière les pneus. Deux bras hydrauliques poussent ensuite les rouleaux en caoutchouc pour centrer et serrer fermement les roues dans le berceau."]),
    S(["Hydraulic Cradle Lift", "液壓托架舉升鼻輪離地", "Angkat Hidrolik Roda Hidung", "油圧クレードルで26cm挙上", "Levage hydraulique du berceau"],
      ["Once the cockpit confirms parking brakes are released over the intercom, dual vertical lift cylinders raise the cradle and nose landing gear 26 cm off the tarmac, transferring weight onto the tug's wide tires for high traction.", "透過對講機確認機師已鬆開停機煞車後，雙垂直液壓舉升缸將托架與鼻輪抬離柏油地面 26 公分，把部分機身重量轉移到牽引車寬胎上以獲得強大抓地力。", "Setelah kokpit memastikan rem parkir dilepas lewat interkom, dua silinder hidrolik mengangkat dudukan dan roda hidung 26 cm dari aspal agar traksi ban traktor makin kuat.", "インターコムで機長のパーキングブレーキ解除を確認すると、2本の垂直油圧シリンダーがクレードルと前輪を舗装面から26cm持ち上げ、トラクターの接地力を高めます。", "Une fois les freins de parc desserrés via l'interphone, deux vérins soulèvent le berceau et le train avant de 26 cm au-dessus du tarmac, augmentant l'adhérence du tracteur."]),
    S(["Steered Pushback to Taxiway", "四輪轉向後推上滑行道", "Dorong Belok ke Jalur Taxiway", "4輪操舵で誘導路へ後推", "Repoussage dirigé vers la voie"],
      ["The turbo-diesel hydrostatic drive delivers up to 280 kN of smooth drawbar force while four-wheel steering turns both axles, guiding the airliner backward and curving its tail cleanly onto the yellow taxiway centerline.", "渦輪柴油靜液壓傳動輸出高達 280 千牛頓的平順推力，同時四輪轉向系統讓前後輪協同偏轉，穩穩將客機向後推出並把機尾導正至黃色滑行道中線。", "Penggerak hidrostatis diesel menyalurkan gaya dorong halus hingga 280 kN sementara kemudi empat roda mengarahkan pesawat mundur dan memutar ekornya tepat ke garis kuning taxiway.", "ターボディーゼル静油圧駆動が最大280kNの滑らかな推力を発生し、4輪操舵が前後軸を協調させて旅客機を誘導路の黄色い中心線へ正確に押し出します。", "La transmission hydrostatique diesel délivre jusqu'à 280 kN tandis que les quatre roues directrices guident l'avion en douceur pour aligner sa queue sur l'axe jaune de la voie."]),
    S(["Lower, Release & Show Clear", "放下脫離並拔銷示意淨空", "Turunkan, Lepas & Cabut Pin", "降下・解放とピン抜去確認", "Descente, libération et signal"],
      ["After the pilots set parking brakes, the cradle gently lowers the nose wheels back onto the tarmac, clamp arms and rear gate open, the tug pulls clear, and crew remove and hold up the red-streamer bypass pin to signal all clear.", "機師拉起停機煞車後，托架平緩將鼻輪放回停機坪地面，夾臂與後卡門開啟，牽引車向前駛離；地勤拔下紅布條旁通插銷高舉向機長示意安全淨空。", "Setelah pilot mengaktifkan rem parkir, dudukan menurunkan roda hidung kembali ke aspal, penjepit dan pintu terbuka, traktor menjauh, lalu petugas mencabut dan mengangkat pin bypass merah.", "機長がパーキングブレーキを掛けるとクレードルが前輪を路面へ静かに下ろし、クランプとゲートが開いてトラクターが離脱。整備士が赤いピンを抜いて掲げ安全を確認します。", "Freins de parc serrés par les pilotes, le berceau repose les roues sur le tarmac, pinces et porte s'ouvrent, le tracteur s'éloigne et la broche rouge retirée est présentée au cockpit."]),
  ],
  parts: {
    ballastChassis: P("#facc15",
      ["U-Shaped Ballast Chassis", "U型配重鋼骨車架", "Sasis Pemberat Berbentuk U", "U字型バラスト車台", "Châssis lesté en U"],
      ["Ultra-low yellow steel chassis with bolted cast-iron ballast counterweights up front and twin rear side sponsons forming an open U-bay for aircraft nose wheels.", "超低重心黃色鋼骨車架，前段栓接厚重鑄鐵配重塊，後方延伸出雙側浮箱構成開放式U型凹槽以容納飛機鼻輪。", "Sasis baja kuning super rendah dengan blok pemberat besi cor di depan dan dua sisi belakang berbentuk U untuk merangkul roda hidung pesawat.", "前部に鋳鉄製バラスト重錘をボルト固定し、後部に左右スポンソンで開放U字ベイを形成した超低床イエロー鋼製車台です。", "Châssis acier jaune ultra-bas doté de masses en fonte à l'avant et de deux caissons latéraux formant une baie en U pour le train avant."],
      [["Heavy ballast weight and low height let the tug slide safely beneath low aircraft fuselages while generating massive tire grip.", "高配重與超低車高讓牽引車能安全鑽入低矮機身下方，同時提供推動巨無霸客機所需的強大輪胎抓地力。", "Pemberat besar dan profil rendah memungkinkan traktor masuk aman di bawah badan pesawat sambil memberi cengkeraman ban kuat.", "大きな自重と低い車高により、機首下へ安全に潜り込みつつ大型機を動かす強大なタイヤグリップを発揮します。", "Le fort lestage et la faible hauteur permettent de passer sous le fuselage tout en assurant une adhérence maximale."]]),
    elevatingCab: P("#f8fafc",
      ["Elevating Low-Profile Cab", "升降式低矮駕駛室", "Kabin Rendah Dapat Diangkat", "昇降式低床キャブ", "Cabine basse élévatrice"],
      ["Panoramic forward operator cab mounted on twin hydraulic scissor-lift legs with sloped tinted glass, dual-direction steering wheel, joystick console, and roof AC.", "裝設在雙液壓升降支腿上的全景前駕駛室，配有傾斜隔熱玻璃、雙向轉向盤、操縱桿中控台與車頂冷氣機。", "Kabin operator panoramik di atas dua kaki angkat hidrolik dengan kaca miring, kemudi dua arah, konsol joystick, dan AC atap.", "2本の油圧昇降脚上に載るパノラマ前部キャブ。傾斜ガラス、双方向ステアリング、ジョイスティック制御盤、ルーフACを備えます。", "Cabine panoramique avant sur double vérin élévateur, pare-brise incliné, poste de conduite réversible, joystick et climatisation."],
      [["Lowers flat to pass under tight jetliner bellies, then elevates slightly so the driver clearly sees the nose wheels and apron markings.", "低姿態可鑽入緊湊機腹下方，作業時稍微升起讓駕駛清楚看見鼻輪位置與停機坪標線。", "Dapat diturunkan agar lewat di bawah perut pesawat, lalu diangkat sedikit agar pengemudi jelas melihat roda hidung dan garis pelataran.", "機体下では低く格納し、作業時は少し上昇して運転手が前輪やエプロン標示をはっきり視認できます。", "S'abaisse pour passer sous le nez de l'avion puis s'élève afin que le conducteur voie clairement les roues et marquages."]]),
    fourWheelSteer: P("#334155",
      ["4-Wheel Steering & Drive Axles", "四輪轉向與行星傳動軸", "Poros Kemudi & Penggerak 4 Roda", "4輪操舵・遊星駆動アクスル", "Essieux 4 roues directrices"],
      ["Front and rear heavy planetary drive axles with steering knuckles, chrome tie rods, orange hydraulic steering cylinders, and four wide low-profile airport tires.", "前後重型行星齒輪傳動軸，配置轉向節、鍍鉻拉桿、橘色液壓轉向缸，以及四顆寬幅低扁平比機場專用輪胎。", "Poros penggerak planetary depan dan belakang dengan buku kemudi, batang pengikat krom, silinder kemudi hidrolik, dan empat ban bandara lebar.", "前後ヘビーデューティー遊星減速アクスル、ナックル、タイロッド、油圧ステアリングシリンダー、4本の極太低偏平タイヤです。", "Essieux moteurs planétaires avant et arrière avec pivots, biellettes chromées, vérins de direction et quatre larges pneus aéroportuaires."],
      [["Counter-steering all four wheels gives a tight turning radius on crowded terminal aprons and smooth crab steering during pushback.", "前後四輪反向協同轉向可在擁擠的登機門停機坪大幅縮小迴轉半徑，後推時更精準順暢。", "Kemudi berlawanan pada keempat roda memberi radius putar sempit di pelataran terminal yang padat.", "前後4輪の逆位相操舵により、混雑したエプロンでも小回りが利き滑らかにプッシュバックできます。", "Le braquage coordonné des quatre roues offre un rayon de giration très court sur les aires encombrées."]]),
    dieselPowerpack: P("#475569",
      ["Turbo-Diesel Powerpack", "渦輪柴油動力組", "Unit Mesin Turbo-Diesel", "ターボディーゼル動力ユニット", "Groupe moteur turbo-diesel"],
      ["Left-sponson high-torque turbo-diesel engine bay with louvered cooling radiator grille, cylindrical air cleaner, turbo intake piping, and vertical chrome exhaust stack.", "設於左側浮箱的高扭力渦輪柴油引擎室，附百葉散熱水箱護網、圓筒空氣濾清器、渦輪進氣管與附防燙網的垂直排氣管。", "Ruang mesin turbo-diesel torsi tinggi di sisi kiri dengan kisi radiator, saringan udara silinder, pipa turbo, dan knalpot vertikal berlapis krom.", "左スポンソン搭載の高トルク・ターボディーゼル機関部。ルーバー付きラジエーター、エアクリーナー、耐熱カバー付き縦型排気管を備えます。", "Compartiment moteur turbo-diesel à fort couple dans le caisson gauche, grille de radiateur, filtre à air et échappement vertical chromé."],
      [["Supplies continuous low-RPM torque to drive the hydrostatic transmission and hydraulic lift pumps under full 350-ton aircraft loads.", "在低轉速即可輸出穩定大扭力，滿載推動 350 噸客機時持續供應靜液壓行駛與舉升油壓動力。", "Menyuplai torsi besar di putaran rendah untuk menggerakkan transmisi hidrostatis dan pompa hidrolik saat mendorong pesawat berat.", "低回転から強大なトルクを発生し、大型機牽引時の静油圧走行とリフト油圧ポンプを安定駆動します。", "Fournit un couple continu à bas régime pour entraîner la transmission hydrostatique et les pompes de levage sous forte charge."]]),
    hydraulicManifold: P("#0284c7",
      ["Hydraulic Pump & Valve Manifold", "液壓泵與比例控制閥組", "Pompa Hidrolik & Katup Kontrol", "油圧ポンプ・制御マニホールド", "Pompe et bloc hydraulique"],
      ["Right-sponson hydrostatic axial-piston pump, four-solenoid proportional valve block, twin red nitrogen accumulators, and high-pressure braided hoses leading to the cradle.", "位於右側維修艙的軸向柱塞油壓泵、四電磁比例控制閥塊、雙紅色氮氣蓄壓器，以及通往托架的高壓編織油管。", "Pompa piston aksial di sisi kanan, blok katup proporsional empat solenoid, dua akumulator nitrogen merah, dan selang bertekanan tinggi ke dudukan.", "右サービスベイの軸ピストンポンプ、4連電磁比例弁ブロック、2本の赤い窒素アキュムレーター、クレードル行き高圧ホース群です。", "Pompe hydrostatique à pistons axiaux, bloc distributeur proportionnel à quatre solénoïdes, deux accumulateurs rouges et flexibles haute pression."],
      [["Delivers smooth, jerk-free clamping and lifting pressure while the accumulators absorb apron bumps to protect the aircraft's nose strut.", "提供平順無頓挫的夾緊與舉升油壓，紅色蓄壓器更能吸收停機坪路面震動，保護客機鼻輪支柱。", "Menghasilkan tekanan jepit dan angkat yang halus sementara akumulator meredam guncangan aspal agar kaki pesawat aman.", "滑らかなクランプ・リフト圧を制御し、アキュムレーターが路面の衝撃を吸収して航空機の前脚を保護します。", "Assure un serrage et un levage sans à-coups tandis que les accumulateurs amortissent les irrégularités du tarmac."]]),
    captureGate: P("#ea580c",
      ["Pivoting Rear Capture Gate", "後部開啟式卡門", "Pintu Penangkap Belakang", "開閉式リヤキャプチャーゲート", "Porte de capture arrière"],
      ["Heavy orange-and-yellow striped steel scoop bar hinged on the right sponson with a rubber tire-contact roller and chrome hydraulic locking latch.", "鉸接在右側浮箱尾端的橘黃條紋重型鋼製卡門，內側附橡膠接觸滾輪，左側配有鍍鉻液壓鎖舌。", "Batang penangkap baja belang oranye-kuning berengsel di sisi kanan dengan rol karet pelindung ban dan kait pengunci hidrolik krom.", "右スポンソンにヒンジ固定された警告縞の頑丈な鋼製ゲート。内側にゴムローラー、先端に油圧ロックラッチを備えます。", "Barre de capture acier orange et jaune articulée à droite, garnie d'un rouleau caoutchouc et d'un verrou hydraulique chromé."],
      [["Swings wide open for effortless approach and exit, then locks solidly behind the nose tires so the gear can never roll out during pushback.", "接近與離場時大幅敞開不卡胎，夾緊前則牢牢鎖在鼻輪後方，確保後推時絕不滑脫。", "Membuka lebar saat mendekat dan keluar, lalu mengunci kokoh di belakang ban agar roda tidak terlepas saat didorong.", "接近・離脱時は大きく開いてタイヤを通し、作業時は前輪後方で強固にロックして脱落を防ぎます。", "S'ouvre grand à l'approche puis se verrouille derrière les pneus afin d'empêcher tout décrochage pendant le repoussage."]]),
    clampingArms: P("#f97316",
      ["Nose-Wheel Clamping Arms", "鼻輪夾緊滾輪臂", "Lengan Penjepit Roda Hidung", "ノーズホイールクランプアーム", "Bras de serrage à rouleaux"],
      ["Opposing steel pinch arms inside the U-bay fitted with vertical rubber tire-gripping rollers and horizontal hydraulic clamping cylinders.", "位於U型凹槽兩側的對向鋼製夾臂，前端裝有直立橡膠夾胎滾輪，由水平液壓缸驅動向內夾緊。", "Dua lengan jepit baja berhadapan di dalam ruang U dengan rol karet vertikal dan silinder hidrolik penjepit horizontal.", "U字ベイ左右に配置された対向式鋼製ピンチアーム。縦型ゴムローラーと水平クランプ油圧シリンダーでタイヤを挟みます。", "Bras de serrage acier opposés dans la baie en U, munis de rouleaux verticaux en caoutchouc et de vérins horizontaux."],
      [["Automatically centers different aircraft nose-tire widths and holds them gently with rubber rollers without scuffing the sidewalls.", "能自動置中不同機型的鼻輪寬度，並以橡膠滾輪溫柔卻穩固地夾持，不傷飛機輪胎胎壁。", "Menengahkan berbagai lebar ban hidung pesawat secara otomatis dan menahannya erat dengan rol karet tanpa merusak ban.", "機種ごとの前輪幅へ自動調心し、ゴムローラーでサイドウォールを傷めず確実に保持します。", "Centre automatiquement différentes largeurs de pneus avant et les maintient sans abîmer les flancs."]]),
    liftCradle: P("#d97706",
      ["Hydraulic Lift Cradle", "液壓舉升托架", "Dudukan Angkat Hidrolik", "油圧リフトクレードル", "Berceau de levage hydraulique"],
      ["Low-slung steel tire scoop pan with front and rear wedge stops, raised 26 cm off the tarmac by twin vertical hydraulic cylinders and aluminum bell-crank links.", "超低貼地鋼製輪胎托盤，前後具防滑擋塊，由雙垂直液壓舉升缸與鋁合金曲柄連桿平穩舉升 26 公分。", "Papan penopang ban baja rendah dengan pengganjal depan-belakang yang diangkat 26 cm oleh dua silinder hidrolik vertikal dan tuas engkol.", "前後ストッパーを備えた低床鋼製タイヤ受台。2本の垂直油圧シリンダーとベルクランクリンクで26cm持ち上げます。", "Plateau berceau bas en acier avec cales avant-arrière, soulevé de 26 cm par deux vérins verticaux et renvois d'angle."],
      [["Carries the aircraft's nose wheels completely off the apron so the jet turns effortlessly without tire scrub or towbar shear stress.", "把客機鼻輪完全托離地面，讓飛機轉向順滑無輪胎磨耗，也不必擔心傳統拖桿剪力銷斷裂。", "Mengangkat penuh roda hidung pesawat dari aspal sehingga pesawat berbelok mulus tanpa gesekan ban berlebih.", "前輪を舗装面から完全に浮かせることでタイヤの引きずりをなくし、トーバー破断の心配も解消します。", "Soulève complètement les roues avant du tarmac pour virer sans ripage ni risque de rupture de goupille."]]),
    intercomBeacon: P("#f59e0b",
      ["Warning Beacons & Headset Intercom", "警示燈與地勤對講組", "Lampu Suar & Interkom Headset", "警告灯・ヘッドセットインターコム", "Gyrophares et interphone"],
      ["Twin flashing amber LED beacons on rear sponson masts, front and rear work floodlights, and a coiled orange ground-to-cockpit intercom cable box.", "雙側桅桿上的琥珀色閃爍 LED 警示燈、前後作業照明燈，以及右側橘色捲線式地勤—駕駛艙耳機對講接線盒。", "Dua lampu suar LED kuning berkedip di tiang belakang, lampu kerja depan-belakang, serta kotak kabel interkom oranye ke kokpit.", "後部マストの黄色LED回転灯2基、前後作業灯、コックピット通話用のオレンジ色カールコード・インターコム接続箱です。", "Deux gyrophares LED ambre sur mâts arrière, projecteurs de travail et boîtier d'interphone orange spiralé vers le cockpit."],
      [["Alerts apron vehicles during busy night turnarounds while keeping the tug operator in continuous voice contact with the pilots.", "在繁忙或夜間停機坪作業時警示周邊車輛，並讓牽引車操作員全程與機師保持即時語音聯繫。", "Memperingatkan kendaraan lain di pelataran sibuk sekaligus menjaga komunikasi suara terus-menerus antara operator dan pilot.", "混雑した夜間エプロンで周囲車両へ注意喚起しつつ、操縦室のパイロットと常時音声連絡を保ちます。", "Signale l'engin sur l'aire de trafic tout en assurant une liaison vocale continue avec les pilotes."]]),
    noseFuselage: P("#0ea5e9",
      ["Airliner Nose & Gear Bay", "客機機鼻與起落架艙", "Hidung Pesawat & Ruang Roda", "旅客機ノーズ・格納ベイ", "Nez d'avion et soute de train"],
      ["Partial cutaway commercial jetliner nose cone and forward fuselage with cockpit windshield panes, airline stripe, pitot probes, and open nose-gear wheel well doors.", "商用噴射客機機鼻與前段機身剖切展示，含駕駛艙擋風玻璃、航空公司條紋、空速管，以及敞開的鼻輪起落架艙門。", "Potongan hidung pesawat jet komersial dengan kaca kokpit, garis maskapai, tabung pitot, serta ruang roda hidung dan pintu yang terbuka.", "民間ジェット機の機首カットモデル。コックピット風防、胴体ライン、ピトー管、開放された前脚格納扉を再現しています。", "Avant d'avion de ligne en coupe avec radôme, pare-brise du cockpit, tubes de Pitot et trappes de train avant ouvertes."],
      [["Shows how low the jet's radome and belly sit above the tug, explaining why airport pushback tractors must have an ultra-flat profile.", "清楚呈現客機機鼻與機腹離地的真實高度，說明為何機場牽引車必須採用超低扁平外型。", "Menunjukkan betapa rendahnya perut pesawat di atas traktor, menjelaskan alasan desain traktor yang sangat ceper.", "機首とトラクターのクリアランスが一目で分かり、トーイングカーが極端に低い理由がよく理解できます。", "Montre le faible dégagement sous le fuselage, expliquant la silhouette ultra-basse des tracteurs de repoussage."]]),
    noseGearStrut: P("#64748b",
      ["Nose Gear Oleo Strut & Torque Link", "鼻輪減震支柱與扭力臂", "Strut Oleo & Lengan Torsi Roda Hidung", "前脚オレオ支柱・トルクリンク", "Jambe oléopneumatique et compas"],
      ["Airliner nose landing gear assembly featuring an outer aluminum cylinder, chrome oleo-pneumatic shock piston, scissor torque links, dual steering actuators, and twin tires.", "客機鼻輪起落架總成，包含鋁合金外筒、鍍鉻油氣減震活塞桿、剪刀式抗扭力連桿、雙轉向致動器與雙並排飛機胎。", "Rangkaian roda hidung pesawat berisi silinder luar aluminium, piston peredam krom, lengan torsi gunting, aktuator kemudi, dan ban ganda.", "アルミ外筒、クローム製オレオ緩衝ピストン、シザース型トルクリンク、油圧操舵アクチュエーター、双輪タイヤから成る前脚です。", "Train avant composé d'un fût aluminium, d'un piston chromé oléopneumatique, d'un compas anti-rotation, de vérins et de roues jumelées."],
      [["Absorbs hard touchdown impacts and swivels freely on its upper bearing during pushback once the bypass pin relieves steering pressure.", "降落時吸收劇烈衝擊，後推時只要插上旁通插銷卸除轉向油壓，即可隨牽引車自由順暢偏轉。", "Meredam benturan pendaratan dan berputar bebas selama pendorongan setelah pin bypass melepas tekanan kemudi.", "着陸衝撃を吸収し、バイパスピンで油圧を逃がせばプッシュバック時に滑らかに首を振ることができます。", "Amortit les chocs à l'atterrissage et pivote librement lors du repoussage dès que la broche coupe la pression."]]),
    bypassPin: P("#dc2626",
      ["Steering Bypass Pin & Streamer", "轉向旁通插銷與紅布條", "Pin Bypass Kemudi & Pita Merah", "ステアリングバイパスピン", "Broche de dérivation à ruban"],
      ["Stainless steel lock pin with circular pull ring and long bright red 'REMOVE BEFORE FLIGHT' warning ribbon inserted into the yellow nose-strut steering bypass valve.", "不鏽鋼鎖定插銷配圓形拉環與醒目長條紅色「起飛前拆除」警示布條，插入鼻輪支柱側面的黃色轉向旁通閥座。", "Pin pengunci baja tahan karat bercincin tarik dan pita peringatan merah panjang yang dipasang pada katup kuning di kaki roda hidung.", "前脚側面の黄色いバイパスバルブへ挿すステンレス製ロックピン。引き抜きリングと長い赤い警告リボンが付いています。", "Broche de verrouillage inox à anneau et long ruban rouge vif insérée dans la vanne jaune de dérivation sur la jambe avant."],
      [["Protects both ground crew and aircraft hydraulics during pushback, and its bright streamer makes forgetting to remove it nearly impossible.", "後推時保護地勤安全與飛機液壓系統，鮮紅長布條則讓起飛前幾乎不可能忘記拔除。", "Melindungi petugas darat serta hidrolik pesawat saat didorong, dan pita merah panjangnya mencegah pin lupa dicabut.", "作業中の整備員と機体油圧を守り、目立つ赤いリボンで出発前の抜き忘れを確実に防ぎます。", "Protège l'équipe au sol et l'hydraulique avion, tandis que le ruban rouge évite tout oubli avant le décollage."]]),
  },
};

// ── v104: Agricultural Farm Tractor (曳引機 — farmTractor) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("farmTractor")) cat.mechanisms.push("farmTractor");
}
MECHS.farmTractor = {
  icon: "🚜", color: "#16a34a",
  name: L("Farm Tractor", "曳引機", "Traktor Pertanian", "農業用トラクター", "Tracteur agricole"),
  summary: L(
    "An agricultural farm tractor is a heavy-duty mobile power unit built to haul, lift, and drive field implements across uneven soil. Instead of a lightweight car frame, its cast-iron diesel engine block, clutch housing, gearbox, and rear differential bolt together into one rigid stressed-member chassis. Huge lugged rear tires driven through planetary final drives deliver massive low-speed pulling traction, while a center-pivoting front axle keeps all four wheels planted over ruts. At the back, a hydraulic three-point hitch raises and lowers a rotary tiller implement, and a splined 540 rpm power take-off shaft drives curved L-tines for deep tillage. When wet mud makes one rear wheel spin, engaging the differential lock couples both rear axles together until the tractor reaches the headland to raise the implement and turn.",
    "農用曳引機是專為在崎嶇田地裡拖曳、舉升並驅動各種農具而設計的重型移動動力機。它不像汽車用薄鋼板車身，而是把鑄鐵柴油引擎、離合器殼、變速箱與後差速器直接鎖成一體式的承重骨架。經由行星終傳動減速增扭的大型人字紋後輪提供強大抓地力，而中央鉸接的擺動前軸能讓四輪貼緊高低不平的土壟。車尾的液壓三點懸掛負責升降迴轉耕耘機具，540 rpm 的花鍵動力輸出軸（PTO）則帶動彎刀深層翻土整地。遇上泥濘導致單側後輪打滑時，踩下後軸差速鎖就能把左右半軸鎖成同步轉動，順利拉出深色犁溝，直到田頭轉彎區再舉升機具掉頭。",
    "Traktor pertanian adalah unit daya bergerak tugas berat yang dirancang untuk menarik, mengangkat, dan menggerakkan peralatan ladang di tanah tidak rata. Blok mesin diesel besi cor, rumah kopling, kotak gigi, dan diferensial belakang dibaut langsung menjadi rangka utama yang kaku. Ban belakang besar berpola kembang dalam yang digerakkan reduksi planet menghasilkan traksi tarik besar, sedangkan poros depan berayun menjaga keempat roda tetap menapak. Di belakang, sambungan tiga titik hidrolik menaikkan dan menurunkan mesin tiller putar, sementara poros PTO 540 rpm memutar pisau lengkung untuk mengolah tanah. Saat lumpur membuat satu roda selip, kunci diferensial menyatukan kedua roda belakang hingga traktor mencapai ujung ladang untuk mengangkat alat dan berbelok.",
    "農業用トラクターは、不整地の圃場で農機具を牽引・昇降・駆動するための高出力作業車両です。鋳鉄製ディーゼルエンジン、クラッチハウジング、変速機、後部デフを直接ボルト結合して強固なフレーム構造としています。遊星最終減速機で駆動される大径ラグタイヤが力強い牽引力を生み、中央支点で揺動する前車軸が凹凸に追従します。後部の油圧3点リンクがロータリー耕うん機を昇降させ、毎分540回転のPTO軸がL字爪を回して深く耕します。ぬかるみで片輪が空転したらデフロックで左右を直結し、枕地で作業機を上げて旋回します。",
    "Un tracteur agricole est une unité de puissance mobile conçue pour tracter, soulever et entraîner des outils sur des sols irréguliers. Le bloc moteur diesel en fonte, le carter d'embrayage, la boîte de vitesses et le pont arrière sont boulonnés en un châssis porteur rigide. Les énormes pneus arrière à crampons entraînés par réducteurs épicycloïdaux offrent une traction élevée, tandis que l'essieu avant oscillant suit les bosses. À l'arrière, l'attelage trois points hydraulique relève ou abaisse une fraise rotative, entraînée à 540 tr/min par la prise de force. Sur sol boueux, le blocage de différentiel solidarise les deux roues arrière jusqu'à la fourrière, où l'outil est relevé pour tourner."
  ),
  facts: [
    L(
      "Standard Category I/II rear PTO shafts spin at 540 rpm (6 splines) or 1,000 rpm (21 splines), transferring up to 85% of engine horsepower directly to attached implements.",
      "標準後置 PTO 動力輸出軸轉速為 540 rpm（6 鍵）或 1,000 rpm（21 鍵），可將高達 85% 的引擎馬力直接傳給後方農具。",
      "Poros PTO standar berputar pada 540 rpm (6 alur) atau 1.000 rpm (21 alur), menyalurkan hingga 85% tenaga mesin ke peralatan ladang.",
      "標準PTO軸は毎分540回転（6スプライン）または1,000回転で回り、エンジン出力の最大85%を作業機へ直接伝えます。",
      "La prise de force normalisée tourne à 540 tr/min (6 cannelures) ou 1 000 tr/min, transmettant jusqu'à 85 % de la puissance moteur aux outils."
    ),
    L(
      "Harry Ferguson patented the modern hydraulic three-point hitch with draft control in the 1930s, stopping tractors from flipping backward when a plough snagged a buried boulder.",
      "哈利·費格森於 1930 年代發明具備耕深控制的液壓三點懸掛，大幅防止農具卡到石塊時曳引機向後翹頭翻覆。",
      "Harry Ferguson mematenkan hitch tiga titik hidrolik dengan kontrol tarik pada 1930-an untuk mencegah traktor terjungkal saat bajak tersangkut batu.",
      "ハリー・ファーガソンが1930年代にドラフト制御付き油圧3点リンクを考案し、石に引っ掛かった際の後方転倒を防ぎました。",
      "Harry Ferguson a breveté l'attelage trois points hydraulique à contrôle d'effort dans les années 1930, évitant le cabrage du tracteur sur les obstacles."
    ),
    L(
      "Rear tractor tires are often filled up to 75% with liquid ballast (water and beet-juice or calcium chloride solution) to add hundreds of kilograms of low-center-of-gravity traction.",
      "農用曳引機的大後輪常會灌入高達七成五的液體配重，在不拉高重心的情況下增加數百公斤抓地力。",
      "Ban belakang traktor sering diisi cairan pemberat hingga 75% untuk menambah ratusan kilogram traksi dengan titik berat rendah.",
      "トラクターの後輪タイヤは重心を低く保ったまま牽引力を増やすため、最大75%まで液体バラストを充填することがあります。",
      "Les pneus arrière sont souvent lestés jusqu'à 75 % d'eau antigel pour ajouter des centaines de kilos d'adhérence à centre de gravité bas."
    ),
  ],
  bi: {
    analogy: [
      "可以把曳引機想像成一匹力大無窮的鋼鐵耕牛：背後長著三隻油壓手臂（三點懸掛）穩穩提著農具，腰間還帶一個高速旋轉的動力插座（PTO），接上耕耘機就能邊走邊翻土。",
      "Think of a farm tractor as a muscular iron draft horse with three mechanical arms on its back (the three-point hitch) and a spinning power outlet (the PTO) that turns any attached tool into a powered farm machine."
    ],
    glossary: [
      ["承重式機身", "Stressed-Member Chassis", "引擎本體、離合器殼與變速箱直接鎖固成剛性主樑，取代傳統薄車架", "Cast-iron engine, clutch, and gearbox bolted together as the structural backbone"],
      ["行星終傳動", "Planetary Final Drive", "位於後輪轂旁的最終減速齒輪組，大幅放大扭力並減輕差速器負荷", "Hub-end planetary gear reduction multiplying torque right at the rear wheels"],
      ["差速鎖", "Differential Lock", "用滑套鎖定左右半軸，防止單輪陷泥空轉、強制兩輪等速抓地", "Mechanical collar locking left and right rear axles together for mud traction"],
      ["擺動前軸", "Oscillating Front Axle", "靠中央樞軸銷左右上下擺動的前軸，讓車輪在凹凸田地上保持接地", "Center-pivoting front axle beam that tilts over ruts while the chassis stays level"],
      ["三點懸掛", "Three-Point Hitch", "由兩支下連桿與一支上連桿組成的三角連桿組，用來掛載並控制農具姿態", "Triangular linkage of two lower links and one top link mounting rear implements"],
      ["動力輸出軸", "Power Take-Off (PTO)", "車尾標準 540 rpm 花鍵輸出軸，透過萬向接頭傳動軸直接驅動農具", "Standard 540 rpm splined rear shaft delivering engine power to attached implements"],
      ["液壓搖臂軸", "Hydraulic Rockshaft", "車尾上方由油壓缸驅動的橫軸，帶動兩支舉升臂拉起整個三點懸掛", "Top hydraulic cylinder and shaft rotating twin lift arms to raise the hitch"],
      ["耕深控制", "Draft Control", "感測上連桿或下連桿的土壤阻力，自動微調液壓高度維持穩定耕深", "Feedback linkage sensing soil pull force to hold consistent tillage depth"],
      ["迴轉耕耘機", "Rotary Tiller", "由 PTO 帶動彎刀高速旋轉、一次完成碎土與整平苗床的農具", "PTO-driven implement whose spinning curved tines pulverize soil into a seedbed"],
      ["田頭轉彎區", "Headland", "農田兩端預留的轉向地帶，曳引機在此升起農具並大幅轉向折返", "Unplanted turning strip at field ends where the tractor raises tools and turns"],
    ],
  },
  steps: [
    S(["Engine Start & Gear Select", "啟動柴油引擎與選檔", "Nyalakan Mesin & Pilih Gigi", "エンジン始動・ギア選択", "Démarrage & rapport"],
      ["The cast-iron diesel engine fires up and climbs from idle to working rpm while the exhaust rain flap lifts open. Pressing the clutch lets the operator slot the multi-range gearbox into low field gear with the rotary tiller still held safely raised.",
        "鑄鐵柴油引擎啟動並從怠速拉高至作業轉速，排氣管防雨蓋隨氣流頂開。踩下離合器將多段變速箱切入低速田間檔，此時後方的迴轉耕耘機具仍保持在安全運輸高度。",
        "Mesin diesel besi cor menyala dan putarannya naik ke kecepatan kerja sementara tutup hujan knalpot terbuka. Operator menginjak kopling dan memasukkan transmisi ke gigi ladang rendah dengan tiller tetap terangkat.",
        "鋳鉄ディーゼルエンジンが始動して作業回転数まで上がり、排気管のレインキャップが開きます。クラッチを踏んで多段変速機を低速作業ギアに入れ、ロータリーはまだ上げた状態を保ちます。",
        "Le moteur diesel en fonte démarre et monte en régime pendant que le clapet d'échappement se soulève. L'opérateur débraye pour engager une gamme lente de travail, fraise encore relevée."]),
    S(["Field Travel & Axle Oscillation", "田間行駛與前軸擺動", "Jalan Ladang & Poros Ayun", "圃場走行・前車軸揺動", "Roulage & essieu oscillant"],
      ["Driving onto the uneven field, the big lugged rear tires push the tractor smoothly over a dirt ridge. The center-pivoting front axle oscillates freely on its trunnion pin so both front wheels follow the bump without twisting the rigid chassis.",
        "駛入高低不平的農田時，大尺寸人字紋後輪平穩推著車身越過土壟。中央鉸接的擺動前軸繞著樞軸銷自由傾擺，讓兩個前輪緊貼地面起伏，不會扭轉剛性鑄鐵車身。",
        "Saat melintasi ladang bergelombang, ban belakang besar mendorong traktor melewati gundukan tanah. Poros depan berayun bebas pada pin tengahnya agar kedua roda depan tetap menapak tanpa memelintir rangka.",
        "凹凸のある圃場へ進むと、大径ラグタイヤが土のうねを力強く乗り越えます。中央ピンで支持された前車軸が自由に揺動し、車体をねじらずに左右前輪を接地させます。",
        "En entrant dans le champ bosselé, les grands pneus arrière poussent le tracteur sur une butte. L'essieu avant oscille sur son pivot central pour garder les roues au sol sans vriller le châssis."]),
    S(["Three-Point Hitch Lowers Tiller", "三點懸掛降下耕耘機具", "Hitch 3-Titik Turunkan Tiller", "3点リンク降下・接地", "Descente de l'attelage 3 pts"],
      ["Releasing hydraulic oil from the rockshaft cylinder lets the twin lift arms pivot downward. The three-point hitch lower links and top link lower the rotary tiller smoothly onto the soil until its depth skids rest on the surface.",
        "液壓搖臂缸洩壓後，雙舉升臂向下擺動。三點懸掛的兩支下連桿與上連桿帶著迴轉耕耘機平穩降落，直到兩側深度滑撬輕觸土表，準備開始翻土。",
        "Pelepasan oli hidrolik dari silinder rockshaft membuat lengan angkat turun. Sambungan tiga titik menurunkan mesin tiller dengan halus hingga sepatu pengatur kedalaman menyentuh tanah.",
        "油圧ロックシャフトの圧力を抜くと左右のリフトアームが下がります。3点リンクがロータリー耕うん機を静かに降ろし、ソリが地表に接地して耕うん準備が整います。",
        "En relâchant l'huile du vérin de relevage, les bras basculent vers le bas. L'attelage trois points dépose la fraise rotative au sol jusqu'à l'appui des patins de profondeur."]),
    S(["540 RPM PTO Engages Tillage", "啟動 PTO 驅動迴轉翻土", "PTO 540 RPM Putar Pisau", "PTO 540回転・耕うん開始", "PDF 540 tr/min & labour"],
      ["Engaging the rear power take-off spins the splined PTO stub and telescoping universal-joint shaft at 540 rpm. Inside the tiller bevel gearbox and side chain drive, curved L-tines slice through hard topsoil and leave a dark, level furrow behind the trailing shield.",
        "接合車尾動力輸出離合器後，花鍵 PTO 軸與伸縮萬向傳動軸以每分鐘 540 轉高速旋轉。動力經傘齒輪箱與側鏈條箱帶動彎刀切碎硬土，後方整平擋板隨即撫平出一條深色細緻的犁溝。",
        "Menghubungkan PTO belakang memutar poros beralur dan poros gardan teleskopik pada 540 rpm. Melalui kotak gigi bevel dan rantai samping, pisau lengkung mencacah tanah dan membentuk alur gembur rata di belakang pelat perata.",
        "後部PTOを接続するとスプライン軸と伸縮自在継手軸が毎分540回転で回り、傘歯車箱と側部チェーンを介してL字爪が硬い表土を砕き、整地カバーの後ろに平らな耕うん跡を残します。",
        "L'enclenchement de la prise de force entraîne l'arbre à cardan télescopique à 540 tr/min. Le boîtier conique et la chaîne latérale font tourner les lames courbes qui émiettent la terre en un sillon régulier."]),
    S(["Diff Lock on Slippery Mud", "泥濘打滑啟動後軸差速鎖", "Kunci Diferensial di Lumpur", "軟弱地でデフロック作動", "Blocage différentiel boue"],
      ["When the left rear tire hits a wet muddy patch, an open differential lets the slipping wheel waste power while forward progress stalls. Stepping on the differential lock slides a splined collar to lock both axles together, slashing wheel slip and pulling the heavy draft load straight ahead.",
        "當左側後輪壓進濕滑泥濘時，開放式差速器會把動力全漏給空轉的輪子導致車身停滯。踩下差速鎖踏板後，花鍵滑套把左右後軸鎖死成同步轉動，打滑率瞬間驟降，穩穩拉著高阻力農具向前推進。",
        "Saat ban belakang kiri menginjak lumpur licin, diferensial terbuka membuang tenaga ke roda yang selip. Menginjak pedal kunci diferensial menggeser selongsong untuk menyatukan kedua poros belakang sehingga traksi pulih dan traktor maju mantap.",
        "左後輪がぬかるみに入るとオープンデフでは空転輪に動力が逃げて失速します。デフロックペダルを踏むとスリーブが左右車軸を直結し、スリップを抑えて重い耕うん負荷を真っ直ぐ引き抜きます。",
        "Quand la roue arrière gauche patine dans la boue, le différentiel ouvert y dissipe la puissance. Le blocage de différentiel solidarise mécaniquement les deux demi-arbres, réduisant le patinage pour tirer droit."]),
    S(["Headland Raise & Turnaround", "田頭舉升機具並轉向掉頭", "Angkat di Ujung & Berbelok", "枕地で上昇・旋回折返し", "Relevage & virage fourrière"],
      ["Reaching the headland at the end of the row, the operator disengages the PTO so the rotor coasts to a stop. Pressurized oil fills the hydraulic lift cylinder to raise the three-point hitch high clear of the soil, and the front wheels steer sharply into the next pass.",
        "抵達田頭轉彎區時，駕駛先切斷 PTO 讓刀軸停止旋轉。高壓油進入液壓提升缸把三點懸掛與耕耘機高高舉離地面，接著大幅轉動前輪，靈活掉頭準備耕作下一壟。",
        "Setibanya di ujung ladang, operator memutus PTO agar rotor berhenti. Oli bertekanan mengisi silinder angkat hidrolik untuk mengangkat tiller tinggi di atas tanah, lalu roda depan berbelok tajam menuju jalur berikutnya.",
        "畝の端の枕地に着くとPTOを切ってロータリーを止め、油圧リフトシリンダーに圧油を送って3点リンクと作業機を地上高く引き上げ、前輪を大きく切って次の行程へ旋回します。",
        "Arrivé en fourrière, l'opérateur débraye la prise de force pour arrêter la fraise. Le vérin hydraulique relève haut l'attelage trois points et les roues avant braquent vivement pour le passage suivant."]),
  ],
  parts: {
    chassisEngine: P("#16a34a", ["Stressed-Member Chassis & Diesel Engine", "承重鑄鐵機身與柴油引擎", "Rangka Mesin Diesel Besi Cor", "鋳鉄フレーム一体ディーゼルエンジン", "Châssis porteur & moteur diesel"],
      ["Heavy cast-iron 4-cylinder diesel engine block with front cast weights, radiator grille, and vertical exhaust stack with hinged rain flap; bolted directly into the structural backbone.",
        "重型四缸鑄鐵柴油引擎本體，前方掛有鑄鐵配重塊與水箱護罩，上方配有附防雨蓋的直立排氣管，本身就是承受拉力的主結構樑。",
        "Blok mesin diesel 4-silinder besi cor dengan pemberat depan, kisi radiator, dan knalpot vertikal bertutup hujan yang langsung menjadi tulang punggung rangka.",
        "前部ウェイト、ラジエーターグリル、レインキャップ付き直立マフラーを備えた鋳鉄4気筒ディーゼルエンジン。車体の主構造を兼ねます。",
        "Bloc moteur diesel 4 cylindres en fonte avec masses avant, calandre et échappement vertical à clapet, formant l'épine dorsale rigide."],
      [["Because a tractor pulls hard rather than racing fast, bolting the thick iron engine straight to the transmission makes the whole machine a solid steel-and-iron girder.",
        "曳引機追求低速大拉力而非高速，直接把厚重的鑄鐵引擎和變速箱鎖成一體，整台車就像一根超粗的鋼鐵大樑不怕扭斷。",
        "Karena traktor fokus menarik beban berat, membaut blok mesin besi langsung ke transmisi menjadikannya balok struktural super kuat.",
        "トラクターは高速より牽引力重視のため、厚肉鋳鉄エンジンをミッションへ直結し、車体全体を頑丈な一本の梁にしています。",
        "Le boulonnage direct du bloc fonte sur la transmission transforme le tracteur en poutre rigide capable d'encaisser d'énormes efforts de traction."]]),
    clutchGearbox: P("#475569", ["Clutch Housing & Multi-Range Gearbox", "離合器殼與多段變速箱", "Rumah Kopling & Transmisi Multi-Rentang", "クラッチ＆多段変速機", "Embrayage & boîte multi-gammes"],
      ["Cast bell housing and multi-range synchronized transmission bolted behind the engine, pairing creeper, field, and road gear ratios with a side-mounted hydraulic gear pump.",
        "鎖在引擎後方的離合器鐘形殼與多段變速箱，提供爬行、田間與道路多組減速比，側面並裝有驅動液壓系統的齒輪幫浦。",
        "Rumah kopling dan transmisi multi-rentang di belakang mesin, menyediakan gigi merayap, ladang, dan jalan raya beserta pompa hidrolik samping.",
        "エンジン後部に結合されたクラッチハウジングと多段変速機。クリープ・作業・走行レンジを備え、側面に油圧ポンプを搭載します。",
        "Carter d'embrayage et boîte multi-gammes offrant vitesses rampantes, de travail et routières, avec pompe hydraulique latérale."],
      [["Multi-range gearing lets the diesel stay in its sweet torque band whether creeping at 2 km/h for deep tillage or cruising at 30 km/h on the farm lane.",
        "多段變速箱讓柴油引擎永遠維持在最有力的扭力區間，不管是時速 2 公里的深耕或 30 公里的農路行駛都游刃有餘。",
        "Gigi multi-rentang menjaga mesin di pita torsi terbaiknya, baik saat merayap 2 km/jam untuk mengolah tanah maupun melaju di jalan.",
        "多段レンジにより、時速2kmの深耕作業から農道移動までエンジンを最も力強い回転域で使い続けられます。",
        "Les gammes multiples maintiennent le diesel dans sa plage de couple idéale, du labour lent à 2 km/h au transport sur route."]]),
    differentialLock: P("#dc2626", ["Rear Differential & Diff-Lock Collar", "後差速器與差速鎖機構", "Diferensial Belakang & Kunci Diferensial", "後部デフ＆デフロック機構", "Différentiel arrière & blocage"],
      ["Heavy rear center housing containing the crown wheel, bevel differential gears, wet disc brakes, and a sliding dog-clutch collar that locks left and right axle shafts together.",
        "厚重的後軸中央差速器殼體，內含大傘齒輪、差速行星齒輪、濕式碟煞與滑動式爪形差速鎖套筒，可強制左右半軸等速旋轉。",
        "Rumah poros belakang berisi roda mahkota, gigi diferensial, rem cakram basah, dan selongsong pengunci yang menyatukan poros kiri dan kanan.",
        "大径リングギア、デフギア、湿式ブレーキ、そして左右車軸を直結するスライド式デフロックカラーを収めた後部中央ハウジング。",
        "Pont arrière central renfermant couple conique, différentiel, freins à disques humides et crabot coulissant de blocage."],
      [["Normally the differential lets the outer wheel turn faster around corners; in slick mud, locking the collar forces both big rear tires to bite together.",
        "平時轉彎差速器讓外側輪轉得比較快；一旦陷進爛泥，鎖上滑套就能強迫兩顆大後輪一起發力脫困。",
        "Normalnya diferensial membantu saat berbelok; di lumpur licin, mengunci selongsong memaksa kedua roda belakang mendorong bersamaan.",
        "通常は旋回時に内外輪差を吸収しますが、泥濘地ではカラーを噛み合わせて両輪を強制同時駆動させます。",
        "En virage le différentiel autorise des vitesses distinctes ; dans la boue, le blocage force les deux roues à motricer ensemble."]]),
    finalDrives: P("#eab308", ["Planetary Final Drives & Rear Lugged Tires", "行星終傳動與人字紋大後輪", "Reduksi Planet & Ban Belakang Besar", "遊星最終減速機・大径ラグタイヤ", "Réducteurs finaux & pneus arrière"],
      ["Inboard/outboard planetary hub reductions mounted on heavy rear axle trumpets, turning deep chevron-lugged agricultural tires on bold yellow steel rims.",
        "裝在後軸管末端的行星齒輪終傳動減速轂，驅動黃色重型鋼圈與深人字花紋的超大農用後輪胎。",
        "Reduksi roda gigi planet di ujung poros belakang yang memutar pelek baja kuning dan ban pertanian besar berpola kembang V dalam.",
        "後車軸端に組み込まれた遊星最終減速ハブと、深いラグ溝を持つ大径農業用リアタイヤおよび黄色スチールホイール。",
        "Réducteurs épicycloïdaux en bout de pont entraînant de grands pneus agricoles à crampons en chevrons sur jantes acier jaunes."],
      [["Putting the final gear reduction right at the wheels multiplies torque fivefold without needing gigantic, heavy gears inside the gearbox.",
        "把最後一段大減速放在輪轂旁邊，能把扭力再放大好幾倍，同時讓變速箱裡的齒輪不必做得又大又重。",
        "Menempatkan reduksi akhir tepat di roda melipatgandakan torsi tanpa membuat kotak gigi terlalu besar dan berat.",
        "最終減速を車輪側に置くことで、変速機を大型化せずに地面へ伝えるトルクを飛躍的に高めます。",
        "Placer la réduction finale près des roues démultiplie le couple sans surdimensionner la boîte de vitesses."]]),
    frontAxle: P("#0284c7", ["Oscillating Front Axle & Steering", "擺動前軸與轉向連桿", "Poros Depan Berayun & Kemudi", "揺動式前車軸＆ステアリング", "Essieu avant oscillant & direction"],
      ["Cast front axle beam hung from a central trunnion pivot pin below the radiator bolster, equipped with kingpin knuckles, tie-rod, hydraulic steering cylinder, and steerable front wheels.",
        "透過中央樞軸銷懸掛在車頭前托架下的鑄造前軸樑，配有轉向主銷、橫拉桿、液壓轉向油缸與可大角度轉向的前輪。",
        "Balok poros depan cor yang digantung pada pin pivot tengah, lengkap dengan knuckle kemudi, tie-rod, silinder kemudi hidrolik, dan roda depan.",
        "前部ボルスター下の中央ピンで揺動する鋳造前車軸ビーム。キングピン、タイロッド、油圧ステアリングシリンダーを備えます。",
        "Poutre d'essieu avant suspendue sur pivot central avec fusées, barre d'accouplement, vérin de direction et roues directrices."],
      [["Because a tractor has no soft car springs, the pivoting front axle tilts like a seesaw over ruts so all four tires stay firmly planted.",
        "曳引機沒有軟綿綿的汽車彈簧，靠前軸像蹺蹺板一樣左右傾擺，就能在凹凸田埂上讓四個輪子牢牢著地。",
        "Karena traktor tidak memakai per empuk seperti mobil, poros depan berayun seperti jungkat-jungkit agar keempat roda tetap menapak.",
        "乗用車のような柔らかいバネがない代わりに、前車軸がシーソーのように傾いて四輪の接地性を保ちます。",
        "Sans ressorts souples comme une voiture, l'essieu avant bascule comme une balançoire sur les ornières pour garder les quatre roues au sol."]]),
    ropsCab: P("#15803d", ["ROPS Safety Cab & Operator Station", "ROPS 防滾安全駕駛室", "Kabin Pengaman ROPS & Kursi Operator", "ROPS安全キャブ・運転席", "Cabine de sécurité ROPS"],
      ["Four-post Roll-Over Protective Structure (ROPS) steel cage with tinted glass, roof work lamps, rotating amber beacon, suspension seat, steering column, and hitch/PTO control levers.",
        "四柱式高強度防滾翻保護結構（ROPS）安全駕駛室，配有全景玻璃、車頂工作燈、警示閃燈、減震座椅、方向盤與三點懸掛／PTO 操縱桿。",
        "Kabin rangka baja empat tiang pelindung terguling (ROPS) dengan kaca, lampu kerja atap, lampu suar kuning, kursi suspensi, setir, dan tuas kontrol.",
        "4本柱の転倒時保護構造（ROPS）キャブ。全面ガラス、作業灯、回転警告灯、サスペンションシート、各種操作レバーを装備。",
        "Structure de protection anti-retournement à 4 montants avec vitrage, phares de travail, gyrophare, siège suspendu et commandes."],
      [["Field slopes and ditches can tip a tall tractor; the certified ROPS frame creates a crush-proof survival zone around the operator.",
        "田埂斜坡與水溝容易造成高重心曳引機側翻，經過認證的 ROPS 防滾架能在翻車時為駕駛撐出堅固的保命空間。",
        "Lereng dan parit ladang berisiko membuat traktor terguling; rangka ROPS menciptakan zona aman anti-remuk bagi operator.",
        "畦道や傾斜地での転倒リスクに備え、認証済みROPSフレームが運転者の生存空間を強固に守ります。",
        "Sur les pentes et fossés, l'arceau ROPS homologué crée une zone de survie indéformable autour du conducteur."]]),
    ptoShaft: P("#f97316", ["Rear PTO Shaft & Telescoping Driveline", "後置 PTO 動力輸出軸與傳動軸", "Poros PTO Belakang & Gardan Teleskopik", "後部PTO軸＆伸縮ドライブシャフト", "Prise de force arrière & cardan"],
      ["Standard 6-spline 540 rpm rear power take-off stub under a master safety shield, linked via a telescoping universal-joint driveshaft straight to the rotary tiller gearbox.",
        "位於車尾安全護罩下的標準六鍵 540 rpm 動力輸出軸頭，透過兩端帶萬向接頭的伸縮傳動軸，直接把引擎馬力送到耕耘機齒輪箱。",
        "Poros PTO 6-alur standar 540 rpm di bawah pelindung keselamatan, terhubung lewat poros gardan teleskopik ke kotak gigi mesin tiller.",
        "安全カバー下の標準540回転6スプラインPTO軸。両端に自在継手を持つ伸縮シャフトでロータリーの入力軸へ動力を伝えます。",
        "Arbre cannelé 540 tr/min sous capot de sécurité, relié par un arbre à cardan télescopique au boîtier de la fraise."],
      [["The telescoping spline shaft lengthens and shortens automatically as the three-point hitch raises and lowers the implement, keeping power flowing smoothly.",
        "伸縮花鍵軸會跟著三點懸掛升降自動拉長或縮短，萬向接頭吸收角度變化，讓動力平順不斷傳遞給農具。",
        "Poros teleskopik memanjang dan memendek otomatis saat hitch naik-turun sehingga tenaga tetap mengalir mulus ke alat.",
        "作業機の上下に合わせてシャフトが伸縮し、自在継手が角度変化を吸収して滑らかに動力を伝え続けます。",
        "L'arbre télescopique s'allonge et se rétracte au fil du relevage pendant que les cardans absorbent les variations d'angle."]]),
    hydraulicLift: P("#0ea5e9", ["Hydraulic Rockshaft & Draft Control", "液壓提升搖臂軸與耕深控制", "Rockshaft Hidrolik & Kontrol Kedalaman", "油圧リフト・ドラフト制御", "Relevage hydraulique & contrôle d'effort"],
      ["Top hydraulic cylinder housing bolted over the rear differential, driving a splined rockshaft and twin upper lift arms plus a spring-loaded draft-sensing top-link bracket.",
        "裝在後差速器上方的液壓提升油缸座，驅動橫向搖臂軸與左右舉升臂，並設有感測上連桿推力的耕深自動控制支架。",
        "Rumah silinder hidrolik atas yang menggerakkan poros rockshaft dan dua lengan angkat, dilengkapi braket sensor beban tarik tanah.",
        "後部デフ上に搭載された油圧リフトシリンダーとロックシャフト、左右リフトアーム、牽引負荷を検知するドラフト制御リンク。",
        "Bloc relevage hydraulique supérieur entraînant l'arbre de relevage, deux bras supérieurs et le capteur d'effort du troisième point."],
      [["When the tiller hits dense clay and pulls harder, the draft-control spring nudges the hydraulic valve to lift the implement a few centimeters so the tractor never bogs down.",
        "當耕耘機碰到硬黏土阻力暴增時，耕深控制彈簧會微調油壓閥稍微抬高幾公分，防止引擎熄火或輪胎打滑。",
        "Saat tiller mengenai tanah liat keras, pegas kontrol tarik menggerakkan katup hidrolik agar alat sedikit terangkat sehingga traktor tidak macet.",
        "硬い粘土に当たって負荷が増えるとドラフト制御が油圧弁を微調整し、数センチ持ち上げてエンストやスリップを防ぎます。",
        "Si la fraise rencontre une argile dure, le contrôle d'effort relève légèrement l'outil pour éviter de caler ou patiner."]]),
    threePointHitch: P("#64748b", ["Three-Point Hitch Linkage", "三點懸掛連桿組", "Sambungan Tiga Titik (Three-Point Hitch)", "3点リンク機構", "Attelage trois points"],
      ["Standardized triangular linkage made of two forged steel lower draft links, two adjustable vertical lift rods with turnbuckles, lateral stabilizers, and an adjustable top link.",
        "由兩支鍛鋼下牽引連桿、兩支附伸縮螺套的垂直吊桿、側向防擺拉桿與一支可調長度的上連桿組成的標準化三角形懸掛連桿組。",
        "Rangkaian segitiga standar terdiri dari dua lengan bawah baja tempa, dua batang angkat vertikal, penstabil samping, dan lengan atas yang dapat disetel.",
        "鍛造鋼の左右ロアリンク、長さ調整可能なリフトロッド、チェックチェーン、トップリンクで構成される標準3点リンク機構。",
        "Tringlerie triangulaire normalisée : deux bras inférieurs forgés, deux chandelles réglables, stabilisateurs et barre de poussée supérieure."],
      [["Harry Ferguson's three-point geometry transfers part of the implement's downward pull onto the rear tires, giving extra traction without adding dead weight.",
        "三點懸掛的三角幾何會把農具吃土時的拉力轉移成壓在後輪上的下壓力，不加配重也能大幅提升抓地力。",
        "Geometri tiga titik memindahkan sebagian gaya tarik alat ke ban belakang, menambah traksi tanpa perlu beban mati ekstra.",
        "3点リンクの幾何構造により、農機具の抵抗力を後輪の接地荷重へと変換し、余分な重りなしで牽引力を高めます。",
        "La géométrie trois points reporte une partie de l'effort de l'outil sur les pneus arrière, augmentant l'adhérence sans lest excessif."]]),
    tillerGearbox: P("#b91c1c", ["Rotary Tiller Frame & Bevel Gearbox", "迴轉耕耘機架與傘齒輪箱", "Rangka Tiller & Kotak Gigi Bevel", "ロータリー機枠＆ベベルギア箱", "Châssis de fraise & boîtier conique"],
      ["Welded steel A-frame mast pinned to the three-point hitch, central right-angle bevel gearbox, heavy side chain-drive case, curved steel rotor hood, and side depth skids.",
        "與三點懸掛插銷連接的 A 字型鋼架、中央直角傘齒輪箱、側邊重型鏈條傳動箱、弧形防飛土鋼罩與兩側深度調節滑撬。",
        "Tiang rangka-A baja yang terpasang ke hitch tiga titik, kotak gigi bevel tengah, rumah rantai samping, tudung rotor lengkung, dan sepatu kedalaman.",
        "3点リンクに結合するAフレームマスト、中央ベベルギアボックス、側部チェーンドライブケース、湾曲カバー、深耕ソリ。",
        "Châssis en A attelé aux trois points, boîtier renvoi d'angle central, carter de chaîne latéral, capot galbé et patins de profondeur."],
      [["The central bevel gearbox turns the longitudinal PTO rotation 90 degrees sideways, then the side chain drive steps speed down to power the wide rotor shaft.",
        "中央傘齒輪箱把縱向的 PTO 轉動轉 90 度變橫向，再透過側邊鏈條箱減速增扭，帶動整根寬幅刀軸強力翻土。",
        "Kotak gigi bevel membelokkan putaran PTO 90 derajat ke samping, lalu rantai samping menurunkan kecepatan untuk memutar poros pisau.",
        "中央の傘歯車がPTOの縦回転を90度変換し、側部チェーンで減速して幅広のロータリー軸を力強く駆動します。",
        "Le renvoi d'angle tourne la rotation de 90°, puis la chaîne latérale démultiplie le couple jusqu'au rotor."]]),
    rotaryTines: P("#334155", ["Rotor Shaft & Curved L-Tines", "迴轉刀軸與彎刀組", "Poros Rotor & Pisau Lengkung L", "ロータリー軸＆L字耕うん爪", "Arbre rotor & lames courbes"],
      ["Heavy tubular horizontal rotor shaft fitted with welded flanges and staggered curved spring-steel L-tines that chop, invert, and aerate compacted topsoil at high torque.",
        "裝設於耕耘機罩內的厚壁水平刀軸，焊有多組法蘭盤並交錯鎖固高碳彈簧鋼 L 型彎刀，以高扭力切碎、翻轉並疏鬆板結表土。",
        "Poros rotor horizontal berpipa tebal dengan flensa dan pisau baja pegas berbentuk L berselang-seling untuk mencacah dan membalik tanah padat.",
        "頑丈な水平ロータリー軸にフランジと千鳥配置のバネ鋼L字爪を装着し、固い表土を砕いて反転・撹拌します。",
        "Arbre rotor tubulaire muni de flasques et de lames courbes en acier à ressort décalées pour hacher et retourner la terre."],
      [["Staggering the L-tines in a spiral pattern ensures only a few blades strike the soil at once, smoothing out torque spikes on the PTO driveline.",
        "把彎刀排成螺旋交錯角度，每次只有幾支刀同時入土，能避免衝擊負荷過大、讓 PTO 傳動軸運轉更平順。",
        "Susunan spiral pisau membuat hanya beberapa bilah menghantam tanah bersamaan, meredam kejutan torsi pada poros PTO.",
        "爪をらせん状にずらして配置することで一度に接地する本数を抑え、PTOへの衝撃トルクを和らげます。",
        "Le décalage hélicoïdal des lames limite le nombre de couteaux en prise simultanée et lisse les à-coups sur la prise de force."]]),
    rearShield: P("#92400e", ["Trailing Leveling Board & Furrow Soil", "後方整平擋板與翻耕土溝", "Pelat Perata Belakang & Alur Tanah", "後方整地カバー＆耕うん土溝", "Tablier niveleur & sillon labouré"],
      ["Spring-loaded hinged steel trailing board with limit chains that catches flying clods and smooths the freshly churned earth into a flat, uniform seedbed furrow.",
        "附彈簧壓桿與限位鏈條的鉸接式鋼質整平擋板，接住飛濺土塊並將剛翻鬆的泥土刮平壓實成均勻平整的播種苗床與犁溝。",
        "Pelat perata baja berengsel dengan pegas dan rantai pembatas yang menahan bongkahan tanah dan meratakan hasil cacahan menjadi bedengan rapi.",
        "スプリングとチェーンで支持されたヒンジ式整地カバー。跳ね上げた土塊を受け止め、平らで均一な播種床へ整えます。",
        "Tablier arrière articulé à ressort et chaînes qui retient les mottes projetées et nivelle la terre fraîchement travaillée en lit de semence."],
      [["Tightening the rear board traps clods longer inside the hood so the spinning tines strike them twice, producing finer soil for delicate seeds.",
        "把整平擋板壓低一點，土塊會在罩內多停留一下、被彎刀多打碎一次，就能整出適合細小種子的鬆軟苗床。",
        "Menekan pelat perata lebih rendah menahan bongkahan lebih lama agar tercacah dua kali menjadi tanah halus siap tanam.",
        "カバーを下げ気味にすると土塊が内部で再破砕され、細かな種まきに適したきめ細かい土に仕上がります。",
        "Abaisser le tablier retient les mottes plus longtemps sous le capot pour un émiettement plus fin adapté aux semis."]]),
  },
};


// ── v105: Refrigerated Truck (冷凍冷藏車 — reeferTruck) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("reeferTruck")) cat.mechanisms.push("reeferTruck");
}
MECHS.reeferTruck = {
  icon: "❄️",
  color: "#0284c7",
  name: L("Refrigerated Truck", "冷凍冷藏車", "Truk Pendingin (Reefer)", "冷凍冷蔵車", "Camion frigorifique"),
  summary: L(
    "A refrigerated truck keeps perishable food, seafood, and medicines at precise chilled or frozen temperatures throughout transit to prevent spoilage. Built on a heavy steel ladder-frame cab-chassis, its insulated cargo box uses thick polyurethane-foam sandwich panels framed by aluminum corner posts. A front-mounted refrigeration unit runs a closed vapor-compression loop: a belt-driven compressor pressurizes refrigerant gas, the nose condenser and axial fans reject heat outdoors, and a thermostatic expansion valve meters cold refrigerant into the ceiling evaporator coil. Inside, twin blowers push cold air down ceiling air chutes, around cargo pallets, forward through extruded aluminum T-rail floor channels, and up behind the front return bulkhead. At delivery stops, insulated rear swing doors with rubber gaskets open while a PVC strip curtain blocks warm air infiltration, and a digital thermostat tracks box temperature and periodic defrost cycles.",
    "冷凍冷藏車能在長途運送途中，把生鮮、海鮮與醫藥等易腐貨物精準維持在冷藏或冷凍溫度，避免變質腐敗。它以鋼製梯形大樑車架與前傾式駕駛室為底盤，上方裝載以聚氨酯發泡三明治保溫板與鋁角柱打造的密閉車廂。車頭上方的前置冷凍機組運作封閉式蒸氣壓縮循環：皮帶驅動的壓縮機將冷媒壓成高壓熱氣，前置冷凝器與風扇向外散熱使其液化，再經儲液乾燥瓶與膨脹閥降壓節流，送入廂內車頂蒸發器吸熱降溫。雙鼓風機把冷氣沿車頂導風槽送到車尾，繞過棧板貨物後沿 T 型鋁地板溝槽回流至前壁回風隔板，形成均勻循環。卸貨開啟帶有膠條與鎖桿的後對開門時，PVC 條狀門簾會擋住外界熱氣滲入，數位溫控器則全程監控廂溫與定時除霜。",
    "Truk pendingin menjaga makanan mudah rusak, hasil laut, dan obat-obatan tetap dingin atau beku selama perjalanan agar tidak membusuk. Dibangun di atas sasis tangga baja, boks kargonya memakai panel insulasi busa poliuretan tebal dengan tiang sudut aluminium. Unit pendingin depan menjalankan siklus kompresi uap: kompresor sabuk menekan gas refrigeran, kondensor dan kipas membuang panas keluar, lalu katup ekspansi menyemprotkan cairan dingin ke evaporator. Kipas meniup udara dingin lewat saluran atap, mengelilingi palet, kembali lewat lantai rel-T ke sekat depan. Saat pintu belakang dibuka, tirai PVC menahan udara panas luar sementara termostat memantau suhu dan pencairan es.",
    "冷凍冷蔵車は、生鮮食品や魚介類、医薬品などの傷みやすい荷物を一定の低温に保ちながら輸送し、腐敗を防ぐ専用トラックです。強固な鋼製ラダーフレームとキャブの上に、ポリウレタン断熱サンドイッチパネルとアルミ角柱で構成された保冷庫を載せています。前部冷凍機では、ベルト駆動コンプレッサーが冷媒を圧縮し、コンデンサーとファンが外気へ放熱、膨張弁で減圧した低温冷媒が庫内エバポレーターで熱を奪います。冷気は天井ダクトから後方へ送られ、T字アルミ床の溝を通って前壁バルクヘッドへ循環します。荷役時に観音開き扉を開けてもPVCカーテンが暖気侵入を抑え、デジタルサーモスタットが庫内温度と除霜を管理します。",
    "Un camion frigorifique maintient les denrées périssables et médicaments à une température précise durant le transport pour éviter toute détérioration. Monté sur un châssis-échelle en acier, son caisson isotherme utilise des panneaux sandwich en mousse polyuréthane encadrés de poteaux d'angle en aluminium. Le groupe frigorifique frontal assure le cycle à compression : le compresseur à courroie comprime le fluide frigorigène, le condenseur et ses ventilateurs évacuent la chaleur, puis le détendeur alimente l'évaporateur au plafond. L'air froid circule par les gaines supérieures, descend autour des palettes et revient par le plancher en rails en T derrière la cloison avant. À l'ouverture des portes arrière, le rideau à lanières PVC freine l'infiltration d'air chaud tandis que le thermostat contrôle la température et le dégivrage."
  ),
  facts: [
    L("A typical frozen reefer box holds -18°C to -25°C using 80–100 mm polyurethane foam sandwich panels whose thermal conductivity is roughly 0.022 W/m·K.",
      "典型冷凍車廂採用厚約 80～100 mm 的聚氨酯發泡三明治板，導熱係數低至約 0.022 W/m·K，能穩定維持 -18°C 至 -25°C。",
      "Boks truk beku memakai panel busa poliuretan 80–100 mm berdaya hantar panas sangat rendah untuk menjaga suhu -18°C hingga -25°C.",
      "一般的な冷凍車の庫体には厚さ80〜100mmの硬質ポリウレタン断熱パネルが使われ、-18℃〜-25℃を安定維持します。",
      "Un caisson grand froid maintient -18 °C à -25 °C grâce à des panneaux en mousse polyuréthane de 80 à 100 mm très isolants."),
    L("Extruded aluminum T-rail floors leave continuous 40–60 mm airflow channels beneath loaded pallets so cold air circulates under the cargo rather than stalling.",
      "擠型鋁 T 型地板在棧板下方留出 40～60 mm 連續氣道，讓冷空氣能順利從貨底回流，不會在車尾積熱死角。",
      "Lantai rel-T aluminium menyisakan saluran udara 40–60 mm di bawah palet agar udara dingin terus mengalir merata.",
      "アルミ製T字レール床はパレット下に40〜60mmの通気路を確保し、荷物の下からも冷気を循環させます。",
      "Le plancher en rails en T en aluminium ménage un passage d'air de 40 à 60 mm sous les palettes pour éviter les zones chaudes."),
    L("Opening rear doors without a PVC strip curtain can dump over half the box's cold air in under two minutes, forcing heavy compressor and defrost loads.",
      "卸貨開門若沒有 PVC 條狀門簾，不到兩分鐘就會流失超過一半的廂內冷氣，還會帶入濕氣讓蒸發器快速結霜。",
      "Membuka pintu tanpa tirai PVC dapat membuang lebih dari separuh udara dingin dalam dua menit dan mempercepat pembentukan bunga es.",
      "PVCカーテンなしで後扉を開けると2分以内に庫内冷気の半分以上が流出し、蒸発器の着霜も急増します。",
      "Ouvrir les portes sans rideau PVC fait perdre plus de la moitié de l'air froid en deux minutes et accélère le givrage."),
  ],
  bi: {
    analogy: [
      "可以把冷凍冷藏車想像成一台會跑的巨型移動大冰箱：頭頂背著一台會把熱氣往外排的冷氣主機，肚子裡用三明治厚牆鎖住冷氣，地板還做成一條條風道讓冷風繞著貨物轉圈，開門時還有透明門簾當隱形冷氣盾牌。",
      "Think of a refrigerated truck as a giant rolling freezer wearing an air-conditioner backpack on its forehead: thick foam walls trap the cold, grooved floor channels let icy air loop completely around the cargo, and a clear strip curtain shields the cold whenever the back doors open.",
    ],
    glossary: [
      ["三明治保溫板", "Sandwich Panel", "外鋁皮、中層厚聚氨酯發泡、內玻璃纖維層壓成的低導熱車廂牆板", "Insulated wall made of outer aluminum, thick PU foam core, and inner liner"],
      ["冷媒壓縮機", "Refrigeration Compressor", "將低壓冷媒氣體壓縮成高壓高溫氣體、推動整個冷凍循環的心臟", "Belt-driven pump pressurizing refrigerant vapor to drive the cooling loop"],
      ["前置冷凝器", "Nose Condenser", "車頭上方的鰭片散熱盤管與風扇，把高壓冷媒的熱量排到車外空氣中", "Front finned coil and fans rejecting heat from hot refrigerant to outside air"],
      ["熱力膨脹閥", "Expansion Valve (TXV)", "精準節流降壓的閥門，讓高壓液態冷媒瞬間膨脹成極低溫的霧狀冷媒", "Metering valve dropping liquid pressure so refrigerant turns freezing cold"],
      ["蒸發器盤管", "Evaporator Coil", "裝在車廂內上方的吸熱盤管，冷媒在管內沸騰吸走貨物與車廂的熱量", "Interior finned coil where cold refrigerant boils and absorbs cargo heat"],
      ["車頂導風槽", "Ceiling Air Chute", "沿車頂延伸的送風道，把冷氣均勻吹送到車廂最尾端避免前冷後熱", "Overhead duct delivering chilled supply air all the way to the rear cargo"],
      ["T型導風地板", "T-Rail Floor", "擠型鋁製成的 T 字形溝槽地板，讓冷氣從棧板底下流回車頭蒸發器", "Extruded aluminum T-channel floor letting return air flow beneath pallets"],
      ["回風隔板", "Return Bulkhead", "裝在車廂最前壁的立式導流隔板，引導底部回風向上吸回蒸發器", "Front upright partition channeling low return air back up to the evaporator"],
      ["PVC保冷門簾", "PVC Strip Curtain", "掛在後門內的重疊透明軟簾，卸貨開門時大幅阻擋車外熱空氣滲入", "Overlapping clear vinyl strips blocking warm air infiltration at open doors"],
      ["自動除霜", "Automatic Defrost", "定時短暫加熱蒸發器融化霜層並排出融水，維持出風量與製冷效率", "Periodic heating cycle melting frost off evaporator fins to restore airflow"],
    ],
  },
  steps: [
    {
      title: L("Compress Refrigerant Gas", "壓縮冷媒成高壓熱氣", "Kompresi Gas Refrigeran", "冷媒ガスを圧縮昇圧", "Compression du fluide"),
      text: L(
        "The auxiliary drive spins the V-belt and reciprocating compressor, squeezing cool low-pressure refrigerant vapor into hot, high-pressure gas to kick off the cooling loop.",
        "輔助引擎透過皮帶帶動冷媒壓縮機高速運轉，將低壓冷媒氣體壓縮成高溫高壓氣體，為整個冷凍循環提供循環動力。",
        "Mesin bantu memutar sabuk-V dan kompresor untuk menekan uap refrigeran bertekanan rendah menjadi gas panas bertekanan tinggi.",
        "補助エンジンがVベルトでコンプレッサーを回し、低圧冷媒ガスを高温・高圧ガスへ圧縮して冷凍サイクルを駆動します。",
        "Le moteur auxiliaire entraîne le compresseur par courroie pour comprimer la vapeur basse pression en gaz chaud haute pression."
      ),
    },
    {
      title: L("Condenser Rejects Heat", "前置冷凝器散熱液化", "Kondensor Membuang Panas", "コンデンサーで放熱液化", "Rejet de chaleur au condenseur"),
      text: L(
        "Hot compressed gas enters the nose-mounted condenser coil while twin axial fans blast outside air across the fins, rejecting heat outdoors so the gas condenses into high-pressure liquid.",
        "高壓熱氣流進車頭上方的冷凝器盤管，雙軸流風扇強力抽風把熱量排到車外空氣中，冷媒降溫並凝結成高壓液體。",
        "Gas panas mengalir ke koil kondensor depan sementara kipas ganda meniup udara luar agar panas terbuang dan gas mengembun menjadi cair.",
        "高温ガスが前部コンデンサーへ入り、2基のファンが外気で冷却することで熱を外へ逃がし、高圧の液体冷媒へ凝縮させます。",
        "Le gaz chaud traverse le condenseur frontal ventilé par deux hélices, rejetant sa chaleur dehors pour se condenser en liquide haute pression."
      ),
    },
    {
      title: L("TXV Meters & Expands Liquid", "膨脹閥降壓節流霧化", "Katup Ekspansi Menurunkan Tekanan", "膨張弁で急減圧・低温化", "Détente par le détendeur TXV"),
      text: L(
        "High-pressure liquid passes through the receiver-drier into the thermostatic expansion valve, where a sharp pressure drop flashes it into a freezing low-pressure liquid-vapor mist.",
        "高壓液態冷媒先經過儲液乾燥瓶濾除水分，再通過熱力膨脹閥的狹窄節流口瞬間降壓，化為極低溫的低壓霧狀冷媒。",
        "Cairan bertekanan tinggi melewati pengering menuju katup ekspansi termostatik, lalu tekanannya turun drastis menjadi kabut dingin.",
        "高圧液冷媒はレシーバードライヤーを経て温度式膨張弁を通り、急激な減圧で極低温の気液混合ミストへ変化します。",
        "Le liquide haute pression passe par le déshydrateur puis le détendeur thermostatique, chutant brusquement en brouillard glacé basse pression."
      ),
    },
    {
      title: L("Evaporator Absorbs Box Heat", "廂內蒸發器吸熱降溫", "Evaporator Menyerap Panas Boks", "エバポレーターで庫内吸熱", "Évaporation et absorption thermique"),
      text: L(
        "The freezing mist boils inside the ceiling evaporator coil, pulling heat out of the cargo air to protect perishable goods while the thermostat monitors coil temperature and defrost timing.",
        "低溫冷媒在車廂頂部蒸發器盤管內吸熱沸騰，不斷把貨物與廂內的熱氣抽走以保護易腐生鮮，溫控器同時監測盤管溫度與除霜時機。",
        "Kabut dingin mendidih di dalam koil evaporator langit-langit, menyerap panas ruang kargo untuk melindungi barang mudah rusak sambil memantau defrost.",
        "低温冷媒が庫内天井のエバポレーター内で蒸発して熱を奪い、生鮮品を守りつつサーモスタットが庫温と除霜を管理します。",
        "Le mélange glacé bout dans l'évaporateur au plafond, absorbant la chaleur de la cargaison périssable tandis que le thermostat gère le dégivrage."
      ),
    },
    {
      title: L("Chute & T-Rail Airflow Loop", "導風槽與T型地板循環送風", "Sirkulasi Saluran Atap & Lantai Rel-T", "天井ダクトとT字床の冷気循環", "Circulation par gaines et rails en T"),
      text: L(
        "Twin evaporator blowers drive -18°C air down ceiling air chutes to the rear, down around the pallets, forward through the T-rail floor channels, and up behind the front bulkhead to stop spoilage.",
        "雙鼓風機把 -18°C 冷風沿車頂導風槽吹到車尾，繞過棧板貨物下沉，再沿 T 型鋁地板溝槽流回前壁回風隔板向上循環，杜絕死角腐敗。",
        "Kipas evaporator mendorong udara -18°C lewat saluran atap ke belakang, turun mengelilingi palet, kembali lewat lantai rel-T ke sekat depan.",
        "2基のブロワーが-18℃の冷気を天井ダクトから後方へ送り、パレット周囲からT字床溝を通って前壁バルクヘッドへ循環させます。",
        "Les soufflantes pulsent l'air à -18 °C par les gaines de plafond, autour des palettes, puis sous le plancher en rails en T vers la cloison avant."
      ),
    },
    {
      title: L("Rear Door Open & Strip Curtain", "開啟後門與門簾阻熱保冷", "Pintu Belakang & Tirai PVC Penahan Dingin", "後扉開放とPVCカーテン保冷", "Ouverture des portes et rideau PVC"),
      text: L(
        "At the loading dock, cam-lock bars unlatch the insulated rear swing doors while overlapping PVC strip curtains sway gently to block warm outside air infiltration and keep the cold chain stable.",
        "到達卸貨碼頭旋開凸輪鎖桿打開保溫後對開門時，內側重疊的 PVC 透明門簾會像屏障一樣擋住車外熱氣滲入，穩穩守住冷鏈低溫。",
        "Saat pintu belakang berinsulasi dibuka di dermaga, tirai PVC berlapis menahan masuknya udara panas luar agar suhu dingin tetap terjaga.",
        "荷役時に後部の保冷観音開き扉を開けても、重なり合うPVCストリップカーテンが外気の暖気侵入を抑えて低温を守ります。",
        "À quai, les portes isothermes s'ouvrent tandis que le rideau à lanières PVC freine l'infiltration d'air chaud pour préserver la chaîne du froid."
      ),
    },
  ],
  parts: {
    truckCab: {
      color: "#0284c7",
      name: L("Forward-Control Truck Cab", "前傾式駕駛室", "Kabin Truk Kontrol Depan", "キャブオーバー運転室", "Cabine avancée"),
      fn: L(
        "Cab-over-engine steel operator cabin with panoramic windshield, mirrors, and dashboard positioned forward so more chassis length goes to the insulated cargo box.",
        "配置在車頭最前方的鋼製前傾式駕駛室，設有全景前擋風玻璃與後視鏡，能把最多車長留給後方冷凍車廂，並方便從後視鏡監看溫控顯示器。",
        "Kabin baja di atas mesin dengan kaca panorama dan spion, memaksimalkan panjang boks pendingin di belakang.",
        "エンジン上に配置された鋼製キャブ。広い視界を確保しつつ荷室長を最大化し、ミラーから温度表示も確認できます。",
        "Cabine avancée en acier offrant une excellente visibilité et maximisant la longueur utile du caisson frigorifique."
      ),
      facts: [
        L("Forward-control cabs tilt forward hydraulically for full engine access without disturbing the nose-mounted refrigeration unit.",
          "前傾式駕駛室可向前液壓掀起檢修引擎，且車頂上方預留間隙，不會撞到前置冷凍機組。",
          "Kabin dapat dimiringkan ke depan untuk servis mesin tanpa mengganggu unit pendingin di atasnya.",
          "キャブは前方へチルトでき、冷凍機ユニットに干渉せずエンジン整備が可能です。",
          "La cabine bascule vers l'avant pour l'entretien moteur sans gêner le groupe frigorifique frontal."),
      ],
    },
    ladderChassis: {
      color: "#475569",
      name: L("Ladder Frame, Axles & Dual Wheels", "梯形大樑車架與車軸輪組", "Sasis Tangga, Poros & Roda Ganda", "ラダーフレーム・車軸・ダブルタイヤ", "Châssis-échelle, essieux et roues jumelées"),
      fn: L(
        "Twin C-channel steel frame rails braced by crossmembers, leaf-spring front steer and dual-wheel rear drive axles, fuel tank, and subframe sills supporting the heavy cargo body.",
        "由兩根 C 型鋼縱樑與多道橫樑鉚接而成的梯形大樑，搭配前轉向軸、後雙輪驅動軸、葉片彈簧與副車架，穩穩承載冷凍車廂與滿載冷鏈貨物。",
        "Rel baja profil-C ganda dengan balok melintang, pegas daun, poros belakang roda ganda, dan tangki bahan bakar penopang boks.",
        "2本のC形鋼メインフレームとクロスメンバー、前後リーフサス、後輪ダブルタイヤとサブフレームで重い保冷庫を支えます。",
        "Deux longerons en U reliés par des traverses, essieux à lames, roues arrière jumelées et faux-châssis portant le caisson."
      ),
      facts: [
        L("Dual rear tires spread heavy palletized cargo weight safely across four contact patches on the rear drive axle.",
          "後驅動軸採用左右雙輪設計，將數噸重的冷凍貨物重量均勻分散到四條輪胎上，行駛更穩。",
          "Ban belakang ganda membagi beban kargo berat ke empat bidang kontak agar truk tetap stabil.",
          "後輪ダブルタイヤにより重量のある冷凍荷物を4本の接地面へ分散し、安定走行を支えます。",
          "Les pneus arrière jumelés répartissent le poids des palettes sur quatre surfaces de contact."),
      ],
    },
    insulatedBox: {
      color: "#0ea5e9",
      name: L("Sandwich-Panel Insulated Box", "三明治保溫冷凍車廂", "Boks Kargo Panel Insulasi", "断熱サンドイッチパネル保冷庫", "Caisson isotherme en panneaux sandwich"),
      fn: L(
        "Airtight cargo body built from outer aluminum skin, thick polyurethane-foam insulation core, and inner fiberglass liner joined by extruded aluminum corner posts.",
        "以外層鋁板、中層高密度聚氨酯發泡保溫芯材、內層食品級玻璃纖維板壓合而成的三明治保溫車廂，四角以鋁擠型角柱強化氣密與結構強度。",
        "Boks kedap udara dari kulit aluminium, inti busa poliuretan tebal, dan lapisan dalam serat kaca dengan tiang sudut aluminium.",
        "アルミ外板・硬質ポリウレタン断熱芯・内装FRPを一体化したサンドイッチパネル構造の気密保冷庫です。",
        "Caisson étanche en panneaux sandwich (aluminium, mousse polyuréthane épaisse, revêtement interne) assemblés sur poteaux d'angle."
      ),
      facts: [
        L("Thermal breaks between outer and inner skins stop metal fasteners from conducting outside heat straight into the frozen box.",
          "面板接縫採用斷熱橋設計，避免金屬螺絲把車外高溫直接導進低溫車廂內。",
          "Pemutus termal mencegah baut logam menghantarkan panas luar masuk ke dalam boks.",
          "断熱構造により外板から庫内へ金属を伝わる熱橋（ヒートブリッジ）を防ぎます。",
          "Des rupteurs de pont thermique empêchent la chaleur extérieure de traverser les fixations métalliques."),
      ],
    },
    compressorDrive: {
      color: "#dc2626",
      name: L("Belt-Driven Refrigeration Compressor", "皮帶驅動冷媒壓縮機", "Kompresor Pendingin Penggerak Sabuk", "ベルト駆動冷媒コンプレッサー", "Compresseur frigorifique à courroie"),
      fn: L(
        "Reciprocating V-twin compressor driven by an auxiliary diesel motor via a V-belt and pulleys, pumping low-pressure refrigerant vapor up to high condensing pressure.",
        "由前置輔助柴油引擎透過皮帶與皮帶輪驅動的往復式 V 型冷媒壓縮機，把低壓冷媒氣體壓縮升壓成高溫高壓氣體送往冷凝器。",
        "Kompresor piston V-twin yang digerakkan mesin bantu lewat sabuk-V untuk menaikkan tekanan gas refrigeran.",
        "補助エンジンからVベルトで駆動される往復式コンプレッサー。低圧冷媒ガスを高圧高温ガスへ圧縮します。",
        "Compresseur à pistons entraîné par courroie qui comprime la vapeur basse pression vers la haute pression de condensation."
      ),
      facts: [
        L("Independent auxiliary engines let the reefer compressor keep cooling cargo even when the truck's main engine is shut off.",
          "獨立的輔助引擎讓冷凍壓縮機在主車熄火停車待命時，依然能持續製冷保溫。",
          "Mesin bantu terpisah memungkinkan pendingin tetap menyala saat mesin utama truk dimatikan.",
          "独立サブエンジン式なら、トラック本体のエンジンを止めても冷凍運転を続けられます。",
          "Un moteur auxiliaire indépendant maintient le froid même lorsque le moteur principal du camion est coupé."),
      ],
    },
    condenserUnit: {
      color: "#ea580c",
      name: L("Front Condenser Coil & Fans", "前置冷凝器盤管與散熱風扇", "Koil Kondensor Depan & Kipas", "前部コンデンサー・冷却ファン", "Condenseur frontal et ventilateurs"),
      fn: L(
        "Nose-mounted copper-tube aluminum-fin heat exchanger with twin axial fans that reject heat from compressed hot refrigerant gas into ambient outside air.",
        "裝在車廂正前方上端的銅管鋁鰭片散熱盤管與雙軸流風扇，利用車外氣流把高壓熱冷媒的熱量迅速排散，使其冷卻凝結為液體。",
        "Penukar panas pipa tembaga bersirip aluminium di bagian depan dengan kipas ganda untuk membuang panas ke udara luar.",
        "前部ユニットの銅管アルミフィン熱交換器と2基のファン。高温冷媒の熱を外気へ放出して液化させます。",
        "Échangeur à tubes cuivre et ailettes aluminium avec double ventilateur évacuant la chaleur du fluide vers l'air extérieur."
      ),
      facts: [
        L("Mounting the condenser high above the cab roof keeps it in clean, unobstructed airflow away from road dust and exhaust heat.",
          "將冷凝器高掛在駕駛室車頂上方，可獲得最乾淨無阻的迎面氣流，遠離路面粉塵與排氣餘熱。",
          "Posisi tinggi di atas kabin membuat kondensor mendapat aliran udara bersih jauh dari debu jalan.",
          "キャブ上の高い位置に置くことで、路面ほこりや排熱を避け清浄な外気で効率よく放熱できます。",
          "Placé au-dessus de la cabine, le condenseur profite d'un air propre loin de la poussière et de l'échappement."),
      ],
    },
    expansionLines: {
      color: "#d97706",
      name: L("Receiver-Drier, TXV & Refrigerant Lines", "儲液瓶、膨脹閥與冷媒管路", "Pengering, Katup TXV & Pipa Refrigeran", "レシーバー・膨張弁・冷媒配管", "Déshydrateur, détendeur TXV et conduites"),
      fn: L(
        "Closed high- and low-pressure plumbing with a receiver-drier filter and thermostatic expansion valve (TXV) that meters and drops liquid pressure into the evaporator.",
        "串聯壓縮機、冷凝器與蒸發器的高壓與低壓冷媒管路，包含過濾水分的儲液乾燥瓶與精準節流降壓的熱力膨脹閥（TXV）。",
        "Pipa bertekanan tinggi-rendah dengan tangki pengering dan katup ekspansi termostatik (TXV) yang menurunkan tekanan cairan.",
        "水分を除くレシーバードライヤーと温度式膨張弁（TXV）、高圧・低圧冷媒配管で冷媒流量と圧力を精密制御します。",
        "Tuyauteries haute/basse pression, bouteille déshydratante et détendeur thermostatique dosant la détente vers l'évaporateur."
      ),
      facts: [
        L("A TXV sensing bulb clamped to the evaporator outlet automatically throttles refrigerant flow to keep superheat safe for the compressor.",
          "膨脹閥的感溫包緊貼蒸發器出口，會自動微調開度，防止未蒸發的液態冷媒流回壓縮機造成液擊損壞。",
          "Sensor TXV di keluaran evaporator mengatur aliran refrigeran otomatis agar cairan tidak merusak kompresor.",
          "膨張弁の感温筒が蒸発器出口温度を検知し、液バックによるコンプレッサー損傷を防ぎます。",
          "Le bulbe du détendeur mesure la sortie de l'évaporateur pour éviter tout retour de liquide au compresseur."),
      ],
    },
    evaporatorBlower: {
      color: "#06b6d4",
      name: L("Evaporator Coil & Twin Blowers", "廂內蒸發器盤管與鼓風機", "Koil Evaporator & Kipas Ganda", "庫内エバポレーター・送風機", "Évaporateur et doubles soufflantes"),
      fn: L(
        "Ceiling-mounted interior cooling coil with condensate drain pan, defrost heaters, and twin blowers that absorb cargo heat and propel chilled air rearward.",
        "懸掛在車廂前段頂部的鰭片蒸發器盤管、接水盤、除霜電熱管與雙鼓風機，讓低溫冷媒吸收廂內熱量並將冷風強力吹向車尾。",
        "Koil pendingin langit-langit dengan penampung air, pemanas defrost, dan dua kipas yang meniup udara dingin ke belakang.",
        "庫内前部天井に設置された冷却コイル・ドレンパン・除霜ヒーター・2基のブロワーで庫内熱を吸収し冷気を送ります。",
        "Batterie froide au plafond avec bac à condensats, résistances de dégivrage et deux soufflantes pulsant l'air froid."
      ),
      facts: [
        L("During periodic defrost cycles, electric or hot-gas heat melts ice off the fins while the drain pan routes meltwater safely outside.",
          "定時除霜時會短暫加熱融化鰭片上的結霜，融水由下方接水盤與排水管直接排到車外。",
          "Saat siklus defrost, es pada sirip dicairkan lalu airnya dialirkan keluar lewat selang pembuangan.",
          "定期的なデフロスト（除霜）運転でフィンの霜を溶かし、ドレン管から車外へ排水します。",
          "Lors du dégivrage périodique, le givre fond et l'eau s'évacue hors du caisson par le bac à condensats."),
      ],
    },
    airChutes: {
      color: "#38bdf8",
      name: L("Ceiling Air Chutes & Return Bulkhead", "車頂導風槽與回風隔板", "Saluran Udara Atap & Sekat Depan", "天井冷気ダクト・前壁バルクヘッド", "Gaines de plafond et cloison de reprise"),
      fn: L(
        "Overhead air delivery ducts carrying cold air to the rear of the box, paired with a ribbed front return bulkhead that pulls floor-level air back up to the evaporator.",
        "沿車頂延伸的送風導風槽負責把冷氣均勻送到車廂後端，搭配前壁有導流肋的回風隔板，將底層空氣順暢吸回蒸發器再冷卻。",
        "Saluran atap mengalirkan udara dingin sampai belakang, berpasangan dengan sekat depan beralur untuk menarik udara balik.",
        "天井ダクトが冷気を庫内奥まで届け、前壁の凹凸バルクヘッドが床からの戻り空気をエバポレーターへ導きます。",
        "Gaines supérieures distribuant l'air jusqu'à l'arrière, couplées à une cloison avant cannelée qui aspire l'air de retour."
      ),
      facts: [
        L("Without a front return bulkhead, tightly stacked pallets would choke return airflow and leave rear cargo several degrees too warm.",
          "若缺少前壁回風隔板，緊貼前牆堆放的貨物會堵住回風口，導致車廂後半段溫度偏高。",
          "Tanpa sekat depan, palet yang menempel dinding dapat menyumbat aliran balik sehingga muatan belakang menghangat.",
          "前壁バルクヘッドがないと荷物が吸気口を塞ぎ、庫内後方の温度が上がってしまいます。",
          "Sans cloison de reprise, des palettes collées au mur avant bloqueraient le retour d'air et réchaufferaient l'arrière."),
      ],
    },
    tRailFloor: {
      color: "#64748b",
      name: L("Extruded Aluminum T-Rail Floor", "鋁擠型 T 型導風地板", "Lantai Rel-T Aluminium Ekstrusi", "アルミ押出T字レール床", "Plancher en rails en T aluminium"),
      fn: L(
        "Heavy-duty extruded aluminum T-channel decking that supports forklifts and pallets while providing continuous underneath channels for cold return airflow.",
        "高強度鋁擠型 T 字斷面地板，既能承受堆高機與重型棧板輾壓，又在貨底形成一條條直通車頭的冷氣回風通道與排水溝。",
        "Dek aluminium profil-T kuat yang menahan forklift dan palet sekaligus menjadi saluran aliran balik udara dingin di bawah muatan.",
        "フォークリフト荷重に耐える押出アルミのT字断面床。パレット下に連続した冷気還流路と排水溝を作ります。",
        "Plancher robuste en profilés aluminium en T supportant les chariots tout en ménageant des canaux de retour d'air sous les palettes."
      ),
      facts: [
        L("Aluminum T-rails also make washdowns quick and sanitary because meltwater and wash water drain cleanly along the grooves.",
          "鋁製 T 型溝槽不易生鏽，清洗車廂或除霜排水時水分也能順著溝槽快速排乾，符合食品衛生標準。",
          "Rel-T aluminium tahan karat dan memudahkan pencucian karena air cepat mengalir keluar lewat alurnya.",
          "アルミT字床は錆びにくく、洗浄水も溝に沿って素早く排水できるため食品衛生に優れます。",
          "Les rails en T en aluminium résistent à la corrosion et facilitent le lavage sanitaire grâce à leur drainage intégré."),
      ],
    },
    rearDoors: {
      color: "#94a3b8",
      name: L("Rear Swing Doors, Hinges & Lock Bars", "後對開保溫門、絞鏈與鎖桿", "Pintu Belakang, Engsel & Batang Kunci", "後部保冷観音扉・ヒンジ・ロックバー", "Portes battantes, charnières et crémones"),
      fn: L(
        "Twin thick insulated swing doors mounted on heavy strap hinges, pulled tight against perimeter EPDM rubber gaskets by stainless steel cam-lock bars.",
        "兩扇厚實的保溫後對開門，以多組重型絞鏈固定在後角柱上，關門時由不鏽鋼凸輪鎖桿強力壓緊周邊橡膠氣密膠條，徹底鎖住冷氣。",
        "Dua pintu berinsulasi tebal berengsel berat yang ditekan rapat ke karet gasket oleh batang kunci cam baja tahan karat.",
        "重厚なヒンジで支えられた断熱観音扉。ステンレス製カムロックバーで周囲のゴムガスケットへ強固に圧着密閉します。",
        "Doubles portes battantes isothermes sur charnières renforcées, plaquées contre leurs joints EPDM par des crémones en inox."
      ),
      facts: [
        L("Multi-lip rubber gaskets compress around all four edges of each door so highway wind pressure cannot force warm air inside.",
          "多道唇緣橡膠氣密條緊密包覆門框四邊，即使高速行駛迎風也不會讓外界熱氣滲進車廂。",
          "Gasket karet berlapis menutup rapat keempat sisi pintu agar angin berkecepatan tinggi tidak menembus masuk.",
          "多段リップ構造のゴムパッキンが全周を密閉し、高速走行時の風圧による暖気侵入を防ぎます。",
          "Des joints multi-lèvres compriment tout le pourtour des portes pour empêcher toute entrée d'air sur autoroute."),
      ],
    },
    stripCurtain: {
      color: "#7dd3fc",
      name: L("PVC Thermal Strip Curtain", "PVC 條狀保冷門簾", "Tirai Strip PVC Termal", "PVC防冷ストリップカーテン", "Rideau thermique à lanières PVC"),
      fn: L(
        "Overlapping clear low-temperature PVC vinyl strips hung across the rear doorway to form a flexible thermal barrier that cuts warm-air infiltration during loading.",
        "懸掛在後門框內側的重疊透明耐低溫 PVC 軟簾，搬運人員進出時會自動撥開並立即閉合，大幅減少開門卸貨時的冷氣流失與熱空氣滲入。",
        "Strip vinil PVC bening tahan dingin yang saling tumpang tindih di pintu belakang untuk menahan udara panas saat bongkar muat.",
        "後扉内側に吊るされた耐寒透明PVCの重なりカーテン。荷役で扉を開けた際の冷気流出と暖気侵入を大幅に減らします。",
        "Lanières souples en PVC grand froid qui se chevauchent à l'entrée arrière pour freiner l'infiltration d'air chaud lors du déchargement."
      ),
      facts: [
        L("Polar-grade PVC stays supple even at -25°C instead of turning stiff and brittle like ordinary plastic sheets.",
          "冷凍專用耐寒級 PVC 在 -25°C 低溫下依然柔軟好撥開，不會像一般塑膠布一樣變硬脆裂。",
          "PVC khusus kelas polar tetap lentur hingga -25°C sehingga tidak kaku atau retak di ruang beku.",
          "耐寒グレードのPVCは-25℃でも硬化しにくく、しなやかさを保って隙間を塞ぎます。",
          "Le PVC qualité grand froid reste souple jusqu'à -25 °C sans devenir cassant."),
      ],
    },
    thermostatUnit: {
      color: "#7c3aed",
      name: L("Digital Thermostat & Temp Display", "數位溫控器與溫度顯示幕", "Termostat Digital & Layar Suhu", "デジタルサーモスタット・温度表示器", "Thermostat numérique et afficheur"),
      fn: L(
        "Roadside weatherproof microprocessor controller with a bright LED temperature display visible in the driver's mirror, regulating setpoint, compressor speed, and defrost.",
        "安裝在車廂左前外側的防水數位溫控主機，設有駕駛從後視鏡即可直視的高亮度 LED 廂溫顯示幕，自動調控目標溫度、壓縮機轉速與定時除霜。",
        "Kontroler mikroprosesor tahan cuaca dengan layar LED suhu yang terlihat dari spion pengemudi untuk mengatur suhu dan defrost.",
        "運転席ミラーから視認できる防水デジタル制御盤。設定温度・コンプレッサー運転・除霜サイクルを自動管理します。",
        "Régulateur étanche avec afficheur LED visible dans le rétroviseur, pilotant la consigne, le compresseur et le dégivrage."
      ),
      facts: [
        L("Modern cold-chain controllers continuously log box temperature so shippers can prove perishable goods never broke cold-chain limits.",
          "現代冷鏈溫控器會全程記錄溫度曲線，交貨時可提供完整紀錄證明生鮮或藥品未曾失溫。",
          "Kontroler modern merekam suhu secara berkala sebagai bukti rantai dingin tidak pernah terputus.",
          "最新の温調コントローラーは温度履歴を連続記録し、コールドチェーン品質を証明できます。",
          "Les régulateurs modernes enregistrent en continu la température pour certifier le respect de la chaîne du froid."),
      ],
    },
  },
};


// ── v106: Wing-Body Truck (翼開式貨車 — wingBodyTruck) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("wingBodyTruck")) cat.mechanisms.push("wingBodyTruck");
}
MECHS.wingBodyTruck = {
  icon: "🪽",
  color: "#0284c7",
  name: L("Wing-Body Truck", "翼開式貨車", "Truk Wingbox (Sayap Hidrolik)", "ウイング車（翼開式トラック）", "Camion à ouverture latérale papillon"),
  summary: L(
    "A wing-body truck combines the weatherproof protection of a closed van with the wide-open side access of a flatbed for rapid forklift loading of palletized freight. Mounted on a steel ladder-frame cab-chassis and subframe, its box has rigid front and rear bulkheads connected by a heavy longitudinal center roof ridge spine. Both aluminum-clad side wings—each combining half the roof and an upper sidewall—hinge along that center spine. When the operator unlatches the corner wing locks and energizes the chassis-mounted electro-hydraulic power pack, twin hydraulic cylinders at the front and rear bulkheads lift both wings skyward while mechanical safety stays engage overhead. Folding down the hinged lower side gates exposes the entire cargo floor and recessed lashing tie-down rails so forklifts can side-load pallets in minutes before the gates and wings close and lock.",
    "翼開式貨車（歐翼車）結合了密閉廂式貨車的防風雨保護與平板車的整面側開優勢，能讓堆高機從左右兩側快速裝卸棧板化貨物。它以梯形大樑車架與副車架為底盤，貨廂前後設有堅固的鋼製隔板，並由車頂中央的縱向主脊樑串聯固定；左右兩片結合半邊車頂與上側板的鋁合金歐翼就鉸接在中央主脊樑上。作業時先解開角落的歐翼鎖鉤，啟動車架底部的電動液壓動力單元加壓，前後隔板上的雙組液壓舉翼缸便同步把左右歐翼高舉展開並卡入安全撐桿；接著下翻底部鉸接的側欄板，整個貨台地板與嵌入式繫固滑軌即完全敞開，讓堆高機迅速完成側向裝卸，再依序關閉並重新上鎖防雨。",
    "Truk wingbox menggabungkan perlindungan tahan cuaca boks tertutup dengan akses samping lebar untuk memuat muatan palet dengan forklift. Di atas sasis tangga dan subrangka, boks ini memiliki sekat depan-belakang yang disatukan balok punggung atap tengah. Kedua sayap aluminium berengsel di balok tengah tersebut. Setelah kunci sayap dilepas dan unit pompa elektro-hidrolik bekerja, silinder hidrolik depan dan belakang mengangkat kedua sayap terbuka penuh bersama penyangga pengaman, lalu pintu samping bawah dilipat ke bawah agar forklift mudah memuat palet sebelum ditutup rapat kembali.",
    "ウイング車（翼開式トラック）は、密閉バンボディの耐候性と平ボディ並みの側面荷役性を兼ね備え、パレット化貨物をフォークリフトで素早く積み降ろしできるトラックです。ラダーフレームとサブフレーム上に前後バルクヘッドと天井中央のメインスパインを備え、左右のアルミウイングが中央ヒンジで開閉します。ロック解除後に電動油圧パワーパックで加圧すると前後シリンダーがウイングを全開へ持ち上げ、安全ステーで保持。下部のあおり戸を倒せば荷台床とラッシングレールが全面開放され、側面から一気に荷役して再び施錠できます。",
    "Un camion à ouverture papillon (wing-body) associe la protection étanche d'un fourgon à l'accès latéral total d'un plateau pour charger rapidement des marchandises palettisées au chariot élévateur. Sur un châssis-échelle, le caisson relie ses cloisons avant et arrière par une poutre faîtière centrale où s'articulent les deux ailes aluminium. Une fois les verrous libérés, le groupe électro-hydraulique actionne les vérins avant et arrière qui relèvent les ailes, les béquilles de sécurité s'enclenchent et les ridelles inférieures se rabattent pour le chargement latéral avant fermeture étanche."
  ),
  facts: [
    L("A full gull-wing opening cuts side-loading turnaround times by more than half compared with backing up to a rear-door-only loading dock.",
      "整面歐翼展開後，多台堆高機可同時從左右兩側上下貨，裝卸周轉時間比傳統只能從後門進出的廂車快上一倍以上。",
      "Pembukaan sayap penuh memangkas waktu bongkar muat lebih dari separuh dibandingkan hanya memakai pintu belakang.",
      "左右ウイング全開によりフォークリフトが側面全体へアクセスでき、後扉のみのバンに比べ荷役時間を半分以下に短縮できます。",
      "L'ouverture latérale complète divise par deux le temps de chargement par rapport à un quai arrière classique."),
    L("Dual hydraulic cylinders at both front and rear bulkheads keep long aluminum wings from twisting unevenly as they lift in crosswinds.",
      "前後隔板同時配置雙組同步液壓缸，能防止長達數公尺的鋁合金歐翼在強側風下舉升時發生扭曲變形。",
      "Silinder hidrolik ganda di sekat depan dan belakang mencegah sayap panjang melintir saat diangkat di angin kencang.",
      "前後バルクヘッドの4本油圧シリンダーが同調作動することで、横風下でも長いウイングのねじれを防ぎます。",
      "Les vérins synchronisés aux cloisons avant et arrière évitent toute torsion des longues ailes sous vent latéral."),
    L("Continuous rubber ridge seals and overlapping drip channels along the center spine keep heavy highway rain out of dry freight.",
      "車頂中央主脊樑設有連續橡膠防水條與導水溝槽，即使高速行駛遇上傾盆大雨也能讓乾貨保持防風雨乾燥。",
      "Segel karet menerus di balok punggung atap menahan hujan deras agar kargo tetap kering selama perjalanan.",
      "中央スパインの連続ゴムシールと排水溝により、高速走行時の豪雨でも庫内貨物を濡らしません。",
      "Des joints caoutchouc continus sur la poutre faîtière empêchent la pluie d'entrer même sur autoroute."),
  ],
  bi: {
    analogy: [
      "可以把翼開式貨車想像成一隻會張開雙翼的大海鷗：平常把兩片鋁合金翅膀合起來，就像密閉貨櫃一樣防風擋雨；一到貨場按下液壓開關，油壓缸就把整面屋頂連側牆掀向天空，再放下矮圍欄，堆高機就能從側面一次把整排棧板擺進去。",
      "Think of a wing-body truck as a giant mechanical gull: on the highway its folded wings form a weatherproof van, and at the warehouse hydraulic arms lift both sides skyward like wings so forklifts can slide pallets straight onto the open floor.",
    ],
    glossary: [
      ["中央主脊樑", "Center Roof Spine", "貫穿車廂頂部中央、連接前後隔板並承載雙翼鉸鏈的主結構鋼樑", "Longitudinal top center beam joining front and rear bulkheads with wing hinges"],
      ["歐翼側板", "Gull-Wing Panel", "結合半片車頂與上側牆的 L 型鋁合金翼板，可繞中央脊樑向上掀開", "L-shaped roof-and-sidewall aluminum panel hinging upward along the ridge"],
      ["液壓舉翼缸", "Hydraulic Wing Cylinder", "裝在前後隔板上的雙組伸縮油壓缸，將液壓轉成推力舉起歐翼", "Front and rear telescopic hydraulic rams lifting the side wings smoothly"],
      ["電動液壓單元", "Hydraulic Power Pack", "整合 24V 馬達、齒輪泵、油箱與電磁閥的車底液壓動力站", "Chassis-mounted 24V motor, gear pump, reservoir, and valve manifold"],
      ["下翻側欄板", "Drop-Side Gate", "鉸接在貨台邊緣的鋁合金下側門，打開歐翼後可往下翻平方便側裝", "Hinged lower aluminum sidewall gate folding downward for forklift access"],
      ["歐翼安全撐桿", "Wing Safety Stay", "歐翼全開後卡入的機械鋼製撐桿，防止油壓失壓時翼板意外下墜", "Mechanical steel prop locking raised wings overhead against hydraulic loss"],
      ["貨台繫固滑軌", "Tie-Down Lashing Rail", "嵌入貨台地板的鋁合金滑槽與 D 型環，用來拉緊貨物固定帶", "Recessed floor rail with D-ring anchors for securing freight lashing straps"],
      ["棧板化貨物", "Palletized Freight", "整齊堆疊在標準木棧板或塑膠棧板上、方便堆高機叉運的大宗貨件", "Commercial goods stacked on standard pallets for rapid forklift handling"],
      ["防風雨氣密條", "Weatherproof Seal", "沿脊樑與歐翼邊緣安裝的橡膠止水條，阻隔雨水與強風灌入貨廂", "Continuous rubber perimeter and ridge gaskets keeping rain out of cargo"],
      ["前隔板", "Front Bulkhead", "位於駕駛室正後方的強化鋼製前牆，承接液壓缸支座並擋住煞車移貨", "Reinforced steel front wall supporting cylinders and blocking cargo shift"],
    ],
  },
  steps: [
    {
      title: L("Unlatch Wing Locks", "解開歐翼角落鎖鉤", "Lepas Kunci Sayap", "ウイングロック解除", "Déverrouillage des ailes"),
      text: L(
        "The operator releases the corner wing lock hooks at the front and rear bulkheads so the weatherproof seals break free and both gull-wings are ready to lift.",
        "作業員先旋開前後隔板角落的歐翼鎖鉤，讓鎖銷退出扣座並釋放防風雨膠條壓力，準備舉升雙側歐翼。",
        "Operator melepas pengait kunci sudut di sekat depan dan belakang agar kedua sayap siap diangkat.",
        "前後バルクヘッド四隅のウイングロックを解除し、シールを解放してウイング上昇の準備を整えます。",
        "L'opérateur déverrouille les crochets d'angle aux cloisons avant et arrière afin de libérer les deux ailes."
      ),
    },
    {
      title: L("Hydraulic Power Pack Pressurizes", "電動液壓動力單元加壓", "Unit Hidrolik Memberi Tekanan", "電動油圧パワーパック昇圧", "Mise en pression hydraulique"),
      text: L(
        "Pressing the roadside control switch starts the 24V electro-hydraulic power pack, pumping pressurized oil through the manifold and hoses to the four bulkhead cylinders.",
        "按下車側控制箱的上升按鈕後，車底 24V 電動液壓動力單元啟動馬達與齒輪泵，把高壓液壓油送往前後四支舉翼油壓缸。",
        "Tombol kontrol menyalakan pompa elektro-hidrolik 24V yang mengalirkan oli bertekanan ke empat silinder sayap.",
        "車体側面のスイッチで24V電動油圧パワーパックが稼働し、高圧作動油を前後4本のシリンダーへ送ります。",
        "Le boîtier de commande démarre le groupe électro-hydraulique 24 V qui pressurise l'huile vers les quatre vérins."
      ),
    },
    {
      title: L("Cylinders Raise Gull-Wings", "前後油壓缸舉起雙側歐翼", "Silinder Mengangkat Sayap", "油圧シリンダーでウイング全開", "Levage des ailes papillon"),
      text: L(
        "Front and rear hydraulic cylinders extend in unison, pivoting both L-shaped aluminum wings upward around the center roof ridge spine to full open while safety stays engage.",
        "前後隔板上的四支液壓缸同步伸出，繞著車頂中央主脊樑將左右兩片鋁合金歐翼平穩舉高展開，同時卡入上方機械安全撐桿防墜。",
        "Silinder depan dan belakang memanjang serempak mengangkat kedua sayap aluminium ke atas poros atap sementara penyangga pengaman mengunci.",
        "前後シリンダーが同調伸長して左右アルミウイングを中央スパイン軸まわりに全開まで持ち上げ、安全ステーで保持します。",
        "Les vérins avant et arrière se déploient en synchronie pour lever les deux ailes autour de la poutre faîtière tandis que les béquilles s'engagent."
      ),
    },
    {
      title: L("Drop Lower Side Gates", "解扣下翻側欄板", "Turunkan Pintu Samping Bawah", "下部あおり戸を下方開放", "Rabattement des ridelles"),
      text: L(
        "Unlatching the over-center catches lets the hinged aluminum lower side gates swing smoothly downward below deck level, exposing the entire cargo bed and lashing rails.",
        "扳開側門偏心鎖扣，將鉸接在貨台邊緣的鋁合金下側欄板順勢往下翻平，從前隔板到後門框的整面貨台與繫固滑軌完全敞開。",
        "Pengait dilepas sehingga pintu samping aluminium bagian bawah terlipat ke bawah membuka seluruh dek kargo.",
        "あおりロックを外して下部アルミあおり戸を下方へ倒すと、荷台床とラッシングレールが側面全面にわたって開放されます。",
        "Une fois les loquets libérés, les ridelles aluminium basculent sous le plancher et dégagent toute la longueur du plateau."
      ),
    },
    {
      title: L("Forklift Side-Loads Freight", "堆高機側向裝卸棧板貨物", "Forklift Memuat Palet dari Samping", "フォークリフトで側面からパレット積載", "Chargement latéral par chariot"),
      text: L(
        "With unobstructed side clearance, forklift tines glide in from the roadside, set palletized freight squarely onto the hardwood cargo floor next to the lashing rails, and back out.",
        "受惠於毫無阻礙的大面積側開空間，堆高機貨叉從車側平順駛入，將棧板化貨物精準放到木質貨台地板上並退出，大幅加速周轉。",
        "Dengan akses samping terbuka penuh, garpu forklift masuk dari samping meletakkan muatan palet di lantai kargo lalu mundur.",
        "大きく開いた側面からフォークリフトの爪が差し込まれ、パレット貨物を木製床へ素早く定置して後退します。",
        "Grâce au dégagement latéral total, les fourches du chariot posent la palette de fret sur le plancher puis se retirent."
      ),
    },
    {
      title: L("Close Gates, Lower Wings & Lock", "關閉側欄板與歐翼並上鎖防雨", "Tutup Pintu, Turunkan Sayap & Kunci", "あおり・ウイング閉鎖と施錠", "Fermeture et verrouillage étanche"),
      text: L(
        "The side gates fold back up and latch, hydraulic cylinders smoothly lower both wings onto the weatherproof seals, and the corner wing locks snap shut for highway transit.",
        "貨品繫固完成後先抬起側欄板扣鎖，液壓缸緩緩收回讓雙側歐翼密合壓緊防風雨膠條，最後扣上四個角落鎖鉤即可安心上路。",
        "Pintu samping ditutup dan dikunci, silinder menurunkan kedua sayap hingga rapat ke segel tahan cuaca, lalu kunci sudut dikaitkan kembali.",
        "あおり戸を閉めて施錠した後、油圧シリンダーでウイングを降ろして防水シールへ密着させ、四隅ロックを掛けて走行状態に戻します。",
        "Les ridelles se relèvent, les vérins abaissent les ailes sur leurs joints étanches et les verrous d'angle sécurisent le fourgon."
      ),
    },
  ],
  parts: {
    truckCab: {
      color: "#0284c7",
      name: L("Forward-Control Truck Cab", "前傾式駕駛室", "Kabin Truk Kontrol Depan", "キャブオーバー運転室", "Cabine avancée"),
      fn: L(
        "Steel cab-over-engine operator cabin with panoramic windshield, mirrors, and roof wind deflector shaped to match the tall wing-body cargo box.",
        "配置在車頭前方的鋼製前傾式駕駛室，車頂加裝與後方歐翼車廂齊高的流線導風罩，降低高速行駛風阻並留出最大貨廂長度。",
        "Kabin baja di atas mesin dengan kaca lebar, spion, dan deflektor angin atap agar aerodinamis.",
        "大型ウイングボディに合わせてルーフ導風板を備えたキャブオーバー運転室。荷室長を最大限確保します。",
        "Cabine avancée en acier dotée d'un déflecteur de toit aérodynamique aligné sur la hauteur du caisson."
      ),
      facts: [
        L("Roof wind deflectors cut highway fuel burn by guiding oncoming air smoothly up over the flat front bulkhead of the wing box.",
          "車頂導風罩能把迎面氣流平順導過高大的貨廂前隔板，明顯節省長途高速油耗。",
          "Deflektor angin atap mengarahkan aliran udara melewati sekat depan sehingga menghemat bahan bakar.",
          "ルーフ導風板が走行風を前部バルクヘッド上へ流し、高速走行時の燃費を改善します。",
          "Le déflecteur guide le flux d'air au-dessus de la cloison avant et réduit la consommation sur autoroute."),
      ],
    },
    ladderChassis: {
      color: "#475569",
      name: L("Ladder Frame, Subframe & Wheels", "梯形大樑、副車架與輪組", "Sasis Tangga, Subrangka & Roda", "ラダーフレーム・サブフレーム・輪組", "Châssis-échelle, faux-châssis et roues"),
      fn: L(
        "Twin C-channel steel frame rails with crossmembers, subframe sills, leaf-spring front steer axle, dual-wheel rear drive axle, fuel tank, and underride guard.",
        "雙根 C 型鋼縱樑與多道橫樑組成的梯形大樑，上方架設副車架縱樑與橫托架支撐貨廂，搭配前轉向軸與後雙輪驅動軸承受滿載貨重。",
        "Rel baja profil-C ganda dengan balok melintang, subrangka penopang boks, poros depan, dan roda ganda belakang.",
        "C形鋼メインフレームとサブフレーム、前後リーフサス、後輪ダブルタイヤで重いウイング荷台を強固に支えます。",
        "Deux longerons en acier reliés par des traverses, faux-châssis porteur, essieu avant directeur et roues arrière jumelées."
      ),
      facts: [
        L("A separate steel subframe cushions chassis twist on uneven loading yards so the aluminum wing body stays square and seals tightly.",
          "獨立副車架能吸收貨場不平路面帶來的車架扭轉，確保上方歐翼貨廂不變形、能準確對齊鎖孔。",
          "Subrangka baja meredam puntiran sasis di jalan tidak rata agar boks sayap tetap presisi saat ditutup.",
          "サブフレームが路面のねじれを吸収し、ウイング開閉時の枠の歪みやシール隙間を防ぎます。",
          "Le faux-châssis absorbe la torsion du cadre afin que les ailes se referment toujours parfaitement alignées."),
      ],
    },
    bulkheadSpine: {
      color: "#0ea5e9",
      name: L("Bulkheads & Center Roof Spine", "前後隔板與車頂中央主脊樑", "Sekat Depan-Belakang & Balok Atap", "前後バルクヘッド・中央スパイン", "Cloisons et poutre faîtière centrale"),
      fn: L(
        "Corrugated steel front bulkhead, rear portal frame, and full-length longitudinal center roof ridge beam carrying the continuous hinge line for both side wings.",
        "由波浪鋼板前隔板、強化後門框與貫穿車頂中央的縱向主脊樑組成的龍門骨幹，所有歐翼鉸鏈都沿中央脊樑排成一直線。",
        "Sekat baja depan, rangka portal belakang, dan balok punggung atap tengah tempat engsel kedua sayap dipasang.",
        "前部鋼製バルクヘッド・後部門枠・天井中央の縦通スパイン梁からなる主骨格で、左右ウイングの支点となります。",
        "Cloison avant nervurée, portique arrière et poutre faîtière longitudinale portant l'axe continu des charnières d'ailes."
      ),
      facts: [
        L("Because the side walls open completely, the center roof spine must carry the entire roof weight and wing hinge torque between the two bulkheads.",
          "由於左右側牆展開時沒有中柱支撐，整條中央主脊樑必須獨力承受雙翼重量與掀開時的巨大扭力。",
          "Karena sisi samping terbuka tanpa pilar tengah, balok atap tengah menanggung seluruh beban dan torsi kedua sayap.",
          "側面中央に柱がないため、中央スパイン梁がウイング全重量と開閉トルクを前後端へ伝えます。",
          "Sans montant latéral, la poutre faîtière supporte seule le poids et le couple de basculement des deux ailes."),
      ],
    },
    leftWing: {
      color: "#38bdf8",
      name: L("Left Gull-Wing Panel", "左側歐翼車頂與側板", "Sayap Kiri Aluminium", "左側アルミウイングパネル", "Aile papillon gauche"),
      fn: L(
        "Lightweight L-shaped aluminum panel combining the left half of the roof and upper sidewall, hinged along the center roof spine with weatherproof perimeter seals.",
        "結合左側半片車頂與上側板的輕量化 L 型鋁合金翼板，內部配有鋁合金頂弓肋條補強，底部裝有防風雨橡膠止水條。",
        "Panel aluminium berbentuk-L yang menggabungkan separuh atap dan dinding samping kiri dengan segel karet tahan hujan.",
        "左半分の屋根と上側板を一体化した軽量アルミL字ウイング。内部リブ補強と防水シールを備えます。",
        "Panneau aluminium en L réunissant la demi-toiture et le flanc supérieur gauche, muni de joints périphériques étanches."
      ),
      facts: [
        L("Corrugated aluminum skins maximize stiffness while keeping wing weight low so the hydraulic cylinders lift smoothly without straining the spine.",
          "波浪壓紋鋁板能在極輕重量下提供高剛性，減輕油壓缸舉升負荷並防止長期開合下垂。",
          "Pelat aluminium bergelombang memberi kekakuan tinggi sekaligus bobot ringan agar mudah diangkat silinder.",
          "コルゲート（波形）アルミ外板により軽量かつ高剛性を両立し、油圧負荷を抑えています。",
          "La tôle aluminium nervurée offre une grande rigidité pour un poids réduit afin de ménager les vérins."),
      ],
    },
    rightWing: {
      color: "#60a5fa",
      name: L("Right Gull-Wing Panel", "右側歐翼車頂與側板", "Sayap Kanan Aluminium", "右側アルミウイングパネル", "Aile papillon droite"),
      fn: L(
        "Matching opposite-side L-shaped aluminum gull-wing panel hinged along the center spine so forklifts can load from either side of the truck.",
        "與左側對稱的右側 L 型鋁合金歐翼板，同樣鉸接於中央主脊樑，讓貨車無論靠左或靠右停靠都能雙側同時裝卸。",
        "Sayap aluminium berbentuk-L di sisi berlawanan agar forklift dapat memuat barang dari kiri maupun kanan truk.",
        "反対側の対称アルミウイングパネル。左右どちら側からでもフォークリフト荷役が可能です。",
        "Aile symétrique côté droit articulée sur la même poutre centrale pour charger indifféremment des deux côtés."
      ),
      facts: [
        L("Each wing can be operated independently on tight city streets when only one side of the truck has clearance to open.",
          "在狹窄市區街道只有單側空間時，駕駛可透過電磁閥單獨開啟其中一側歐翼進行作業。",
          "Setiap sayap dapat dibuka secara terpisah jika hanya satu sisi truk yang memiliki ruang di jalan sempit.",
          "狭い現場では片側ウイングのみ単独で開閉できる油圧切替機構を備えています。",
          "Chaque aile peut être ouverte indépendamment lorsqu'un seul côté dispose d'espace en ville."),
      ],
    },
    wingCylinders: {
      color: "#f97316",
      name: L("Front & Rear Hydraulic Cylinders", "前後雙組液壓舉翼缸", "Silinder Hidrolik Depan & Belakang", "前後油圧ウイングシリンダー", "Vérins hydrauliques avant et arrière"),
      fn: L(
        "Four double-acting telescopic hydraulic cylinders bolted to the front and rear bulkheads that push both aluminum wings up to 82 degrees and control their descent.",
        "裝設在前後隔板內側的四支雙作用液壓舉翼缸，下端鉸接在隔板支座、上端連接歐翼頂弓，精準控制雙翼平穩舉升至 82 度與緩降。",
        "Empat silinder hidrolik kerja ganda di sekat depan dan belakang yang mengangkat sayap hingga 82 derajat dengan halus.",
        "前後バルクヘッドに計4本装着された複動油圧シリンダー。ウイングを約82度まで滑らかに昇降させます。",
        "Quatre vérins hydrauliques double effet fixés aux cloisons avant et arrière qui lèvent et freinent les ailes jusqu'à 82 degrés."
      ),
      facts: [
        L("Built-in hydraulic counterbalance valves throttle oil return so a heavy wing descends slowly and safely even if a hose bursts.",
          "油壓缸內建防爆平衡閥，萬一油管破損也能鎖住回油，避免歐翼失控急速墜落。",
          "Katup pengaman internal menahan aliran balik oli agar sayap tidak jatuh mendadak jika selang bocor.",
          "内蔵の落下防止バルブ（カウンターバランス弁）により、万一ホースが破損しても急落下を防ぎます。",
          "Des clapets d'équilibrage intégrés empêchent toute chute brutale de l'aile en cas de rupture de flexible."),
      ],
    },
    hydPowerPack: {
      color: "#ea580c",
      name: L("Hydraulic Power Pack & Control Box", "電動液壓動力單元與控制箱", "Unit Pompa Hidrolik & Kotak Kontrol", "電動油圧パワーパック・操作盤", "Groupe électro-hydraulique et boîtier"),
      fn: L(
        "Chassis-mounted 24V electric motor, hydraulic gear pump, oil reservoir, solenoid manifold, pressure hoses, and weatherproof roadside control switch box.",
        "吊掛於車架下方的 24V 電動液壓站，整合馬達、齒輪泵、油箱與電磁換向閥，搭配車側防水控制盒一鍵操作歐翼升降。",
        "Motor listrik 24V, pompa roda gigi, tangki oli, katup solenoid, dan kotak tombol kontrol tahan cuaca di sisi sasis.",
        "車台下に搭載された24Vモーター・ギアポンプ・作動油タンク・電磁弁と側面防水スイッチ盤の一体ユニットです。",
        "Moteur électrique 24 V, pompe à engrenages, réservoir, distributeur et boîtier de commande étanche sous châssis."
      ),
      facts: [
        L("Running off the truck's 24V battery bank lets the crew open and close the wings quietly inside warehouses with the diesel engine off.",
          "直接由車輛 24V 電瓶供電，讓司機在室內倉儲熄火狀態下也能安靜操作歐翼開合，零廢氣。",
          "Tenaga baterai 24V memungkinkan pengoperasian sayap secara senyap di dalam gudang tanpa menyalakan mesin diesel.",
          "24Vバッテリー駆動のため、屋内倉庫でエンジンを止めたまま静かに無排気でウイング開閉ができます。",
          "Alimenté par les batteries 24 V, il ouvre les ailes en silence dans les entrepôts moteur coupé."),
      ],
    },
    dropSideGates: {
      color: "#94a3b8",
      name: L("Fold-Down Lower Side Gates", "下翻式側欄板與鉸鏈鎖扣", "Pintu Samping Bawah Lipat", "下部折りたたみあおり戸", "Ridelles latérales rabattables"),
      fn: L(
        "Hinged extruded-aluminum lower sidewalls with bottom strap hinges and over-center latches that fold flat below the cargo deck for unobstructed forklift entry.",
        "鉸接在貨台左右下緣的鋁擠型下側欄板，附設重型下鉸鏈與偏心鎖扣，歐翼掀起後可向下翻折至低於貨台平面，不阻礙堆高機進出。",
        "Dinding samping aluminium bawah berengsel dengan pengait yang dapat dilipat ke bawah dek agar forklift bebas masuk.",
        "荷台縁にヒンジ固定されたアルミ押出あおり戸。ロックを外すと荷台下へ垂れ下がりフォークリフトの邪魔になりません。",
        "Ridelles inférieures en aluminium extrudé montées sur charnières, se rabattant sous le plateau pour dégager l'accès."
      ),
      facts: [
        L("When closed and latched, the sturdy aluminum side gates brace lower pallet stacks against lateral shifting during sharp turns.",
          "關上扣鎖後，堅固的鋁合金側欄板能擋住下層棧板貨物，防止過彎時側向滑移碰撞外板。",
          "Saat ditutup, pintu samping bawah menahan tumpukan palet dari pergeseran menyamping saat truk berbelok.",
          "閉鎖時は下段パレットの横ずれを受け止め、旋回時の荷崩れからウイング外板を守ります。",
          "Fermées et verrouillées, les ridelles retiennent latéralement le bas des palettes dans les virages."),
      ],
    },
    wingLocks: {
      color: "#dc2626",
      name: L("Wing Lock Hooks & Safety Stays", "歐翼鎖鉤與防墜安全撐桿", "Pengait Kunci & Penyangga Pengaman", "ウイングロック・安全ステー", "Verrous d'ailes et béquilles de sécurité"),
      fn: L(
        "Corner mechanical lock latches with status indicators that clamp the closed wings tightly, plus overhead steel safety stays that lock raised wings during loading.",
        "位於前後角落的機械歐翼鎖鉤與狀態指示銷負責在行車時夾緊翼板，搭配高舉時自動卡入的鋼製安全撐桿，雙重保障人員安全。",
        "Pengait kunci sudut dengan indikator untuk mengunci sayap tertutup serta penyangga baja atas saat sayap terbuka.",
        "走行時の四隅メカニカルロックと、全開時に作業者の頭上を守る機械式安全ステーの二重安全装置です。",
        "Crochets de verrouillage d'angle avec témoins et béquilles mécaniques bloquant les ailes levées pendant la manutention."
      ),
      facts: [
        L("Many wing-body trucks include a cab buzzer interlock that warns the driver if any wing lock hook is left unlatched before driving off.",
          "許多翼開式貨車配有駕駛室警示蜂鳴器，只要有任何一處歐翼鎖鉤未扣緊就會立即提醒司機。",
          "Banyak truk wingbox memiliki alarm kabin jika ada pengait sayap yang belum terkunci sebelum berangkat.",
          "ロック未施錠のまま発進しようとするとキャブ内警報ブザーが鳴る安全インターロックが広く採用されています。",
          "Un avertisseur en cabine alerte le conducteur si un crochet d'aile reste déverrouillé avant le départ."),
      ],
    },
    rearDoors: {
      color: "#cbd5e1",
      name: L("Rear Double Swing Doors", "後雙開貨門與凸輪鎖桿", "Pintu Belakang Ganda & Kunci Cam", "後部観音開き扉・カムロック", "Portes battantes arrière"),
      fn: L(
        "Twin aluminum rear doors hung on the rear portal bulkhead with heavy strap hinges, rubber seals, and vertical stainless cam-lock bars for standard rear-dock access.",
        "裝設在後門框上的雙開鋁合金貨門，配備重型絞鏈、氣密膠條與不鏽鋼垂直凸輪鎖桿，遇上傳統後靠式碼頭時也能照常從後方裝卸。",
        "Dua pintu belakang aluminium dengan engsel berat, segel karet, dan batang kunci cam untuk bongkar muat di dermaga belakang.",
        "後部観音開きアルミ扉とカムロックバー。標準的な後方バースでの荷役にも対応できます。",
        "Doubles portes arrière à charnières renforcées et crémones inox permettant aussi l'accostage à un quai classique."
      ),
      facts: [
        L("Having both full side wings and rear swing doors makes one wing-body truck versatile enough for both yard forklifts and elevated loading docks.",
          "同時具備歐翼側開與後雙開門，讓同一台車既能在貨場用堆高機側裝，也能直接倒車對接高台碼頭。",
          "Kombinasi sayap samping dan pintu belakang membuat truk fleksibel untuk forklift lapangan maupun dermaga tinggi.",
          "側面ウイングと後部観音扉の両方を備えることで、平場荷役と高床ホームの両方に柔軟対応できます。",
          "La double ouverture latérale et arrière rend le camion compatible aussi bien avec les cours qu'avec les quais."),
      ],
    },
    cargoFloor: {
      color: "#92400e",
      name: L("Cargo Deck & Lashing Rails", "貨台地板與嵌入式繫固滑軌", "Lantai Kargo & Rel Pengikat", "木製荷台床・埋込ラッシングレール", "Plancher cargo et rails d'arrimage"),
      fn: L(
        "Heavy hardwood cargo deck bordered by steel rub rails and fitted with twin recessed aluminum tie-down lashing rails and D-rings for strapping freight.",
        "高承重硬木貨台地板搭配周邊鋼製護緣，並內嵌兩道鋁合金繫固滑軌與 D 型錨環，讓貨運綁帶能牢固拉緊每一棧板貨物。",
        "Dek kayu keras kuat dengan rel tepi baja serta dua rel pengikat aluminium tertanam lengkap dengan cincin-D.",
        "高耐久木製フロアに鋼製縁枠と埋込式アルミラッシングレール・Dリングを備え、積荷を確実に固縛します。",
        "Plancher en bois dur bordé de rives acier et équipé de deux rails d'arrimage encastrés à anneaux en D."
      ),
      facts: [
        L("Recessed tie-down rails sit flush with the hardwood planks so pallet jacks and forklift tines never snag while sliding freight across the bed.",
          "嵌入式繫固滑軌與木板表面齊平，托板車與堆高機貨叉在地板滑行時完全不會卡住絆腳。",
          "Rel pengikat rata dengan papan kayu agar garpu forklift dan hand-pallet meluncur mulus tanpa tersangkut.",
          "埋込レールは床面と段差がないため、ハンドリフトやフォーク爪が引っ掛からず安全に荷役できます。",
          "Les rails encastrés affleurent le plancher pour que les transpalettes et fourches glissent sans accrocher."),
      ],
    },
    sidePalletLoad: {
      color: "#d97706",
      name: L("Side-Loaded Palletized Freight", "側向裝卸棧板貨物與貨叉", "Muatan Palet & Garpu Forklift", "側面積載パレット貨物・フォーク爪", "Fret palettisé et fourches latérales"),
      fn: L(
        "Standardized palletized freight stacks secured with orange lashing straps, plus a side-entering pallet carried on steel forklift tines demonstrating rapid side loading.",
        "以橘色繫固帶拉緊在貨台上的標準棧板化貨件，並搭配從車側伸入放置第三組棧板的堆高機貨叉，直觀展示翼開式貨車的高效側裝作業。",
        "Tumpukan muatan palet terikat sabuk oranye bersama palet yang dimasukkan dari samping menggunakan garpu forklift.",
        "ラッシングベルトで固定されたパレット貨物と、側面から積み込むフォークリフト爪による高速荷役を示します。",
        "Palettes de fret sanglées sur le plateau et palette introduite latéralement par des fourches de chariot élévateur."
      ),
      facts: [
        L("Side loading lets operators pick or drop any specific pallet along the bed without unloading every pallet stacked behind it.",
          "側向裝卸能讓司機直接抽換車廂中段或前段的任一棧板，不必像傳統後門車一樣把後面的貨全部搬出來。",
          "Pemuatan samping memungkinkan mengambil palet di bagian tengah tanpa membongkar muatan di belakangnya.",
          "側面荷役なら荷室中央のパレットだけを直接積み降ろしでき、多点配送の効率が大きく向上します。",
          "Le chargement latéral permet d'extraire n'importe quelle palette au milieu du camion sans décharger l'arrière."),
      ],
    },
  },
};



// v107: Transportation — container truck (semi-tractor + 40 ft ISO container on skeletal chassis)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("containerTruck")) cat.mechanisms.push("containerTruck");
}

MECHS.containerTruck = {
  icon: "🚛", color: "#1d4ed8",
  name: L("Container Truck", "貨櫃車", "Truk Kontainer", "コンテナトレーラー", "Camion porte-conteneurs"),
  summary: L(
    "A container truck pairs a heavy semi-tractor with a skeletal gooseneck chassis carrying a 40-foot corrugated ISO intermodal container for long-distance road haulage. Unlike a rigid box van, the tractor couples to the trailer through a greased fifth wheel whose steel jaws lock around a forged kingpin under the upper coupler plate—allowing drivers to couple or uncouple trailers in minutes. Coiled glad-hand pneumatic hoses and a 7-way electrical cable link the tractor's air system and lights to the trailer's tandem axle air brakes above the rear underride guard. Four cast-steel twist-locks at the chassis corners rotate 90 degrees inside the container's standardized corner castings, turning ship-and-rail cargo into road-ready freight.",
    "貨櫃車由重型曳引車頭與承載 40 呎波紋鋼 ISO 標準貨櫃的鵝頸骨架拖車組成，是長途公路與多式聯運貨運的核心載具。與一體式貨車不同，曳引車透過塗有潤滑脂的第五輪聯結盤扣住拖車上聯結板下方的鍛鋼中心銷，讓駕駛員能在數分鐘內快速聯結或脫鉤拖車。紅藍雙色螺旋氣壓接頭管路與七芯電源線將壓縮空氣與燈號送至後方防捲入保險桿前的雙軸氣壓煞車系統，而車架四角的旋轉鎖頭伸入貨櫃角件旋轉 90 度鎖固，即可穩妥上路。",
    "Truk kontainer memasangkan traktor semi berat dengan sasis rangka leher angsa yang mengangkut kontainer ISO intermodal bergelombang 40 kaki untuk angkutan jarak jauh. Traktor terhubung ke trailer melalui fifth wheel berpelumas yang rahang bajanya mengunci kingpin tempa di bawah pelat kopler atas sehingga mudah disambung atau dilepas. Selang udara glad-hand melingkar dan kabel 7-pin menyalurkan udara bertekanan ke rem angin gandar tandem, sementara empat twist-lock sudut berputar 90 derajat di dalam corner casting ISO.",
    "コンテナトレーラーは、大型トラクターと40フィート波板ISOインターモーダルコンテナを積載するスケルトン・グースネックシャーシを組み合わせた長距離輸送車両です。第五輪カプラーの鋼製ジョーがアッパーカプラープレート下の鍛造キングピンをロックし、数分で連結・切り離しが可能です。コイル状エアホースと7極ケーブルが後部タンデム軸のエアブレーキへ圧縮空気を送り、四隅のツイストロックを角金具内で90度回して確実に固定します。",
    "Un camion porte-conteneurs associe un tracteur routier lourd à un châssis squelette en col de cygne portant un conteneur ISO intermodal ondulé de 40 pieds. La sellette graissée verrouille le pivot d'attelage forgé sous la plaque de coupleur supérieure, permettant d'atteler ou de dételer rapidement. Les flexibles pneumatiques et le câble 7 broches alimentent les freins à air des essieux tandem, tandis que quatre verrous tournants à 90° bloquent les pièces de coin ISO."
  ),
  facts: [
    L("A standard 40-foot ISO container is 12.19 m long and rated up to 30.48 metric tons gross weight, moving seamlessly between container ships, freight trains, and skeletal truck chassis.",
      "標準 40 呎 ISO 貨櫃長 12.19 公尺、最大總重達 30.48 公噸，可在貨櫃輪、貨運列車與骨架拖車間無縫轉運。",
      "Kontainer ISO 40 kaki standar memiliki panjang 12,19 m dan bobot kotor maksimum 30,48 ton metrik untuk perpindahan mulus antara kapal, kereta, dan truk.",
      "標準40フィートISOコンテナは全長12.19 m、最大総重量30.48トンで、コンテナ船・貨物列車・トレーラー間をシームレスに輸送できます。",
      "Un conteneur ISO standard de 40 pieds mesure 12,19 m pour une masse brute maximale de 30,48 tonnes entre navires, trains et camions."),
    L("Spring-actuated trailer air brakes stay locked automatically whenever air lines are disconnected, so a detached container chassis cannot roll away.",
      "拖車彈簧式氣壓煞車在氣管未接通時會自動鎖死，確保脫鉤停放的貨櫃拖車絕不會溜車。",
      "Rem angin pegas trailer otomatis terkunci saat selang udara dilepas sehingga sasis yang terlepas tidak dapat menggelinding.",
      "トレーラーのばね式エアブレーキはエアホースを外すと自動でロックされ、切り離し時の逸走を防ぎます。",
      "Les freins pneumatiques à ressort restent serrés automatiquement dès que les flexibles sont débranchés."),
  ],
  analogy: L(
    "Think of a giant LEGO shipping brick snapped onto a steel skateboard by four corner twist-pins, pulled by a muscular tugboat-on-wheels that latches onto its nose like a trailer hitch.",
    "就像把一塊巨型樂高金屬積木用四個旋轉插銷鎖在鋼鐵滑板上，再由一台力大無窮的輪式拖船倒車扣住前端掛鉤拉著跑。",
    "Bayangkan balok LEGO raksasa yang dikunci di atas papan seluncur baja dengan empat pin putar di sudutnya, lalu ditarik oleh kapal tunda beroda yang mengunci bagian hidungnya.",
    "巨大なレゴブロックを四隅の回転ピンで鋼鉄のスケートボードに固定し、力持ちの車輪付きタグボートが先端をカチッと挟んで引っ張るような仕組みです。",
    "Imaginez une brique LEGO géante verrouillée par quatre goupilles rotatives sur un chariot en acier, tirée par un remorqueur routier qui s'accroche à son nez."
  ),
  glossary: [
    ["Intermodal Container", "多式聯運貨櫃", "Standardized 40 ft ISO steel freight box transferred directly among ships, trains, and trucks without unpacking.", "可在貨輪、鐵路與卡車之間直接轉運而不必拆櫃的 40 呎 ISO 標準鋼製貨櫃。"],
    ["Fifth Wheel", "第五輪聯結盤", "Greased horseshoe steel plate on the tractor frame whose locking jaws grip the trailer kingpin while allowing steering articulation.", "裝於曳引車大樑上的馬蹄形鋼盤，以鎖爪扣住拖車中心銷並允許轉彎鉸接。"],
    ["Kingpin", "拖車中心銷", "Forged vertical 2-inch steel pin welded under the trailer's upper coupler plate that locks into the fifth wheel jaws.", "焊接在拖車上聯結板下方、可插入第五輪鎖爪的 2 吋鍛鋼垂直銷。"],
    ["Skeletal Chassis", "骨架式拖車架", "Open steel I-beam trailer frame without a solid deck, engineered solely to carry ISO containers on four corner bolsters.", "沒有實心底板的開放式工字樑鋼架，專為透過四角座承載 ISO 貨櫃而設計。"],
    ["Gooseneck", "鵝頸樑", "Stepped upward front beam section of a container chassis that clears the tractor's fifth wheel while keeping container height low.", "貨櫃車架前端向上階梯狀隆起的大樑，可跨過第五輪並降低貨櫃重心。"],
    ["Twist-Lock", "旋轉鎖頭", "Rotating conical steel lock head at each chassis corner that turns 90° inside an ISO corner casting to secure the container.", "位於車架四角的錐形旋轉鋼鎖，伸入 ISO 角件後旋轉 90° 即可鎖固貨櫃。"],
    ["Corner Casting", "ISO 角件", "Heavy cast-steel block with standardized oval apertures welded at all eight corners of an ISO container for lifting and locking.", "焊在 ISO 貨櫃八個頂點的重型鑄鋼塊，附標準橢圓孔供吊裝與旋轉鎖固。"],
    ["Glad-Hand Coupler", "氣壓快速接頭", "Interlocking pneumatic hose coupling (red emergency, blue service) linking the tractor's air system to trailer air brakes.", "連接曳引車與拖車氣壓管路（紅緊急、藍常用）的互鎖式氣壓快速接頭。"],
    ["Landing Gear", "伸縮支撐腳架", "Twin crank-operated telescopic steel legs under the trailer nose that support a detached semi-trailer when uncoupled.", "拖車前端下方以手搖變速箱升降的雙伸縮鋼腳，在脫鉤時支撐拖車重量。"],
    ["Underride Guard", "防捲入保險桿", "Heavy rear steel bumper bar bolted below the trailer tail to prevent passenger cars from sliding underneath.", "鎖固於拖車尾端下方的重型鋼製防捲入護桿，防止後方小型車鑽入車底。"],
  ],
  steps: [
    S(
      ["Tractor Reverses Under Trailer", "曳引車倒車入位", "Traktor Mundur ke Bawah Trailer", "トラクター後退進入", "Le tracteur recule sous la remorque"],
      ["The semi-tractor backs squarely beneath the trailer's stepped gooseneck nose while the telescopic landing gear supports the detached skeletal chassis.", "重型曳引車平直倒車進入拖車階梯式鵝頸前端下方，此時伸縮支撐腳架穩穩撐住尚未聯結的骨架拖車。", "Traktor semi mundur lurus di bawah hidung leher angsa trailer sementara kaki penopang teleskopis menahan sasis rangka.", "トラクターがグースネック前端の下へ真っすぐ後退し、伸縮式ランディングギアが切り離されたシャーシを支えます。", "Le tracteur recule droit sous le col de cygne de la remorque tandis que les béquilles télescopiques soutiennent le châssis squelette."]
    ),
    S(
      ["Kingpin Locks in Fifth Wheel", "中心銷進入第五輪並鎖爪扣合", "Kingpin Mengunci di Fifth Wheel", "キングピンが第五輪でロック", "Le pivot d'attelage se verrouille dans la sellette"],
      ["The forged kingpin slides down the greased horseshoe throat of the fifth wheel, snapping the steel locking jaws shut and retracting the side release handle until the driver chooses to uncouple.", "拖車上聯結板下方的鍛鋼中心銷滑入第五輪馬蹄形開口，鋼製鎖爪瞬間扣合並收回側邊釋放拉桿，直到卸櫃脫鉤時才拉開。", "Kingpin baja meluncur masuk ke celah fifth wheel berpelumas, mengatupkan rahang pengunci baja dan menarik tuas pelepas samping.", "鍛造キングピンがグリース塗布済みの第五輪スロートへ入り、鋼製ロックジョーが閉じて解除ハンドルが引き込まれます。", "Le pivot d'attelage glisse dans la gorge graissée de la sellette, refermant les mâchoires de verrouillage et rentrant la poignée latérale."]
    ),
    S(
      ["Connect Air & Electric Lines", "接上氣壓管路與七芯電源線", "Sambungkan Selang Udara & Kabel Listrik", "エアホースと電源ケーブル接続", "Brancher les flexibles d'air et le câble électrique"],
      ["The operator snaps the coiled red emergency and blue service glad-hand couplers plus the 7-way lighting cable onto the trailer nose, charging the air brake tank to 8.5 bar.", "駕駛員將紅藍雙色螺旋氣壓快速接頭與七芯燈號電源線扣上拖車前端接頭盒，將拖車氣壓煞車儲氣筒加壓至 8.5 bar。", "Operator mengaitkan kopler glad-hand merah darurat, biru layanan, dan kabel listrik 7-pin ke hidung trailer, mengisi tangki rem udara hingga 8,5 bar.", "赤色の非常用・青色の常用エアホースと7極電源ケーブルをトレーラー前端に接続し、エアタンクを8.5 barまで加圧します。", "L'opérateur enclenche les têtes d'accouplement rouge et bleue ainsi que le câble 7 broches, mettant le réservoir d'air à 8,5 bar."]
    ),
    S(
      ["Crank Up Landing Gear", "手搖收起伸縮支撐腳架", "Putar Naik Kaki Penopang", "ランディングギアを巻き上げ", "Relever les béquilles télescopiques"],
      ["With trailer weight now carried by the fifth wheel, the two-speed hand crank retracts both telescopic steel legs and sand shoes clear of the asphalt.", "待拖車前端重量完全由第五輪承接後，轉動二速手搖變速箱曲柄，將雙支伸縮鋼腳與底座高高收離路面。", "Setelah beban trailer ditopang fifth wheel, engkol dua kecepatan menarik kedua kaki baja teleskopis dan sepatu pasir menjauh dari aspal.", "トレーラー荷重が第五輪へ移った後、2段変速ハンドクランクを回して伸縮脚とサンドシューを路面から十分に引き上げます。", "Le poids étant repris par la sellette, la manivelle à deux vitesses remonte les deux béquilles télescopiques loin de la chaussée."]
    ),
    S(
      ["Rotate 4-Corner Twist-Locks", "旋轉四角鎖頭鎖固貨櫃", "Putar 4 Twist-Lock Sudut", "四隅のツイストロックを回転固定", "Pivoter les 4 verrous tournants d'angle"],
      ["All four corner twist-lock levers swing 90 degrees, turning the conical steel lock heads inside the ISO corner castings to lock the 40-foot intermodal container rigidly to the chassis.", "扳動車架四角的旋轉鎖撥桿 90 度，使錐形鎖頭在 ISO 角件內橫向卡緊，將 40 呎多式聯運波紋鋼貨櫃牢牢固定於骨架車架上。", "Keempat tuas twist-lock sudut diputar 90 derajat, memutar kepala kunci kerucut di dalam corner casting ISO untuk mengunci kontainer 40 kaki dengan kokoh.", "四隅のツイストロックレバーを90度回し、ISO角金具内の円錐ロックヘッドを回転させて40フィートコンテナをシャーシに強固に固定します。", "Les quatre leviers pivotent de 90 degrés, faisant tourner les têtes coniques dans les pièces de coin ISO pour solidariser le conteneur de 40 pieds."]
    ),
    S(
      ["Release Air Brakes & Drive Away", "釋放氣壓煞車並駛離", "Lepas Rem Udara & Melaju", "エアブレーキ解除・発進走行", "Desserrer les freins à air et partir"],
      ["Pressurized air compresses the trailer spring brake chambers to release the tandem axle brakes, and the articulated semi-tractor accelerates smoothly down the highway for long-distance haulage.", "8.5 bar 壓縮空氣推開拖車雙軸彈簧煞車分泵釋放駐車煞車，聯結完成的貨櫃車平順起步展開長途公路貨運。", "Udara bertekanan mendorong ruang rem pegas trailer untuk melepas rem gandar tandem, lalu truk kontainer berakselerasi mulus di jalan raya.", "圧縮空気がトレーラーのばねブレーキチャンバーを押し戻してブレーキを解除し、連結されたコンテナトレーラーが滑らかに発進します。", "L'air comprimé repousse les cylindres à ressort des essieux tandem pour libérer les freins, et l'ensemble articulé s'élance sur la route."]
    ),
  ],
  parts: {
    tractorCab: P("#0284c7",
      ["Semi-Tractor Sleeper Cab", "曳引車駕駛室", "Kabin Tidur Traktor Semi", "トラクター・スリーパーキャブ", "Cabine couchette du tracteur"],
      ["Heavy-duty sleeper cab with aerodynamic roof wind deflector, chrome radiator grille, wide West Coast mirrors, vertical exhaust stack, and side aluminum diesel tanks.", "重型長途曳引車駕駛室，整合車頂空力導流罩、鍍鉻水箱護罩、大型後視鏡、垂直排氣煙囪與雙側鋁合金柴油箱。", "Kabin tidur tugas berat dengan deflektor angin atap aerodinamis, gril krom, spion lebar, knalpot vertikal, dan tangki solar aluminium.", "空力ルーフ風防、クロームグリル、大型ミラー、垂直排気管、アルミ燃料タンクを備えた長距離トラクターキャブです。", "Cabine couchette lourde avec déflecteur aérodynamique de toit, calandre chromée, rétroviseurs larges, échappement vertical et réservoirs aluminium."],
      [["Roof fairings smoothly guide airflow over the tall 40-foot container face, cutting highway fuel consumption by up to 15%.", "車頂導流罩可把氣流平順導過高大的貨櫃前端，降低高達 15% 的高速油耗。", "Deflektor atap mengalirkan udara melewati dinding depan kontainer yang tinggi untuk menghemat bahan bakar hingga 15%.", "ルーフ風防が背の高いコンテナ前面への風抵抗を抑え、高速走行時の燃費を最大15%改善します。", "Le déflecteur de toit dirige le flux d'air par-dessus le conteneur, réduisant la consommation sur autoroute jusqu'à 15 %."]]
    ),
    tractorFrame: P("#475569",
      ["Tractor Ladder Frame & Tandem Drive Axles", "曳引車梯形大樑與雙驅動軸", "Rangka Tangga & Gandar Penggerak Tandem", "トラクター・ラダーフレームとタンデム駆動軸", "Châssis-échelle et essieux moteurs tandem"],
      ["Twin C-channel steel frame rails bolted to crossmembers, supporting the front steer axle and dual-tire tandem rear drive axles with air-ride suspension bags.", "兩根重型 C 型鋼縱樑與橫樑構成的梯形車架，承載前轉向軸與附氣囊懸吊的雙胎串聯後驅動軸。", "Rel baja kanal-C ganda dengan palang melintang yang menopang gandar kemudi depan dan gandar penggerak tandem ban ganda bersuspensi udara.", "2本のC形鋼メインレールと横桁で前操舵軸とエアサス付き複輪タンデム後駆動軸を強固に支持します。", "Deux longerons en C reliés par des traverses portant l'essieu directeur avant et les essieux moteurs tandem à coussins d'air."],
      [["Air-ride bags on the tandem drive axles automatically level the fifth wheel height regardless of whether the container is empty or fully loaded.", "後驅動軸氣囊懸吊會依空櫃或滿載自動調整高度，維持第五輪與路面水平。", "Suspensi udara pada gandar penggerak otomatis menjaga ketinggian fifth wheel tetap rata saat kosong maupun penuh.", "タンデム駆動軸のエアサスは積載量に応じて車高を自動調整し、第五輪高さを一定に保ちます。", "Les coussins pneumatiques maintiennent automatiquement la hauteur de la sellette à vide comme en pleine charge."]]
    ),
    fifthWheel: P("#d97706",
      ["Fifth Wheel Coupling & Locking Jaws", "第五輪聯結盤與鎖爪", "Pelat Fifth Wheel & Rahang Pengunci", "第五輪カプラー・ロックジョー", "Sellette d'attelage et mâchoires"],
      ["Greased horseshoe steel saddle mounted on trunnion brackets bolted to the tractor frame; internal steel jaws snap around the kingpin and are released by the side pull handle.", "裝於曳引車大樑樞軸座上的馬蹄形鋼盤，內部鋼製鎖爪於中心銷進入時自動扣合，並由側邊拉桿控制釋放。", "Pelat tapal kuda baja berpelumas pada braket trunnion dengan rahang baja internal yang mengunci kingpin dan dilepas lewat tuas samping.", "トラニオン支持のグリース付き馬蹄形プレートで、内蔵ロックジョーがキングピンを自動締結し側方ハンドルで解除します。", "Sellette en fer à cheval graissée sur tourillons dont les mâchoires verrouillent le pivot et se libèrent via la poignée latérale."],
      [["A tug test in low gear confirms the fifth wheel jaws have completely wrapped around the kingpin before raising the landing gear.", "收起腳架前駕駛員會以低速檔輕拉測試，確認第五輪鎖爪已完全咬合中心銷。", "Uji tarik gigi rendah memastikan rahang fifth wheel telah mengunci kingpin sepenuhnya sebelum kaki penopang dinaikkan.", "発進前のタグテストにより、ランディングギア収納前にロックジョーの完全締結を確認します。", "Un essai de traction en première confirme le verrouillage complet des mâchoires avant de relever les béquilles."]]
    ),
    airElectricLines: P("#2563eb",
      ["Glad-Hand Air Lines & 7-Way Cable", "氣壓接頭管路與七芯電源線", "Selang Udara Glad-Hand & Kabel 7-Pin", "エアホース・7極電源ケーブル", "Flexibles pneumatiques et câble 7 broches"],
      ["Coiled red emergency air hose, blue service air hose, and green 7-way electrical lighting cable suspended from a pogo-stick mast to the trailer nose glad-hand couplers.", "懸掛於駕駛室後方支架上的紅緊急、藍常用螺旋氣壓軟管與七芯電源線，接上拖車前端快速接頭供應氣壓與燈號。", "Selang udara merah darurat, biru layanan, dan kabel listrik 7-pin melingkar dari tiang pogo di belakang kabin ke kopler glad-hand trailer.", "キャブ後部のポゴスティックから伸びる赤・青のコイル状エアホースと7極配線がトレーラーへ空気圧と電源を供給します。", "Flexibles rouge d'urgence et bleu de service en spirale plus câble 7 broches reliant le tracteur aux têtes d'accouplement de la remorque."],
      [["Color-coded glad-hand couplers (red for emergency supply, blue for service braking) are keyed so they cannot be cross-connected by mistake.", "紅藍氣壓快速接頭具防呆配色與鍵槽設計，避免緊急供氣與常用煞車管路誤接。", "Kopler glad-hand berkode warna merah dan biru dirancang khusus agar tidak tertukar saat pemasangan.", "赤（非常用）と青（常用）のグラッドハンドは色分け・形状識別され誤接続を防ぎます。", "Les têtes d'accouplement rouge et bleue sont détrompées pour empêcher toute inversion entre frein de service et urgence."]]
    ),
    kingpinPlate: P("#f59e0b",
      ["Upper Coupler Plate & Kingpin", "上聯結板與拖車中心銷", "Pelat Kopler Atas & Kingpin", "アッパーカプラープレート・キングピン", "Plaque de coupleur supérieure et pivot"],
      ["Heavy steel skid plate bolted beneath the trailer gooseneck nose carrying the forged vertical 2-inch steel kingpin with its lower mushroom locking collar.", "鎖固於拖車鵝頸前端下方的厚鋼滑板，中央焊有帶下端鎖定凸緣的 2 吋鍛鋼垂直中心銷。", "Pelat luncur baja tebal di bawah hidung leher angsa yang menopang kingpin baja tempa vertikal 2 inci beserta kerah pengunci bawah.", "グースネック先端下面の厚鋼スキッドプレート中央に、抜け止めフランジ付き鍛造2インチ・キングピンを溶接しています。", "Plaque d'appui en acier sous le col de cygne portant le pivot forgé vertical de 2 pouces à collerette de verrouillage."],
      [["The entire longitudinal pulling and braking force of a 30-ton container passes through this single forged alloy-steel kingpin.", "整台 30 公噸滿載貨櫃的牽引力與煞車剪力全數經由這支鍛造合金鋼中心銷傳遞。", "Seluruh gaya tarik dan pengereman kontainer 30 ton disalurkan melalui satu kingpin baja paduan tempa ini.", "30トン満積コンテナの牽引力と制動力はすべてこの1本の鍛造合金鋼キングピンに集中します。", "Toute la force de traction et de freinage d'un conteneur de 30 tonnes transite par ce seul pivot en acier forgé."]]
    ),
    skeletalChassis: P("#334155",
      ["Skeletal Gooseneck Chassis", "鵝頸式骨架拖車車架", "Sasis Rangka Leher Angsa", "スケルトン・グースネックシャーシ", "Châssis squelette en col de cygne"],
      ["Open steel I-beam trailer frame featuring a stepped front gooseneck, twin main longitudinal rails, welded crossmembers, front/rear bolsters, and a rear steel underride guard.", "開放式工字鋼拖車骨架，包含前端階梯式鵝頸樑、雙主縱樑、多道橫樑、前後角座與後方防捲入保險桿。", "Rangka trailer balok-I terbuka dengan leher angsa depan bertingkat, dua rel utama, palang melintang, bolster sudut, dan bumper anti-kolong belakang.", "段付きグースネック、2本のI形主桁、溶接横桁、前後ボルスター、後部突入防止バンパーからなる軽量スケルトンシャーシです。", "Châssis ouvert à poutres en I avec col de cygne avant, traverses soudées, traverses d'angle et barre anti-encastrement arrière."],
      [["Omitting a solid wooden floor shaves over a ton of dead weight because the ISO container itself acts as the structural cargo box.", "省去實心底板可減重超過一公噸，因 ISO 貨櫃本身即為高剛性承重結構箱體。", "Menghilangkan lantai kayu solid menghemat lebih dari satu ton bobot kosong karena kontainer ISO sudah menopang muatannya sendiri.", "ISOコンテナ自体が強度部材となるため床板を省け、自重を1トン以上軽量化できます。", "L'absence de plancher plein fait gagner plus d'une tonne de tare, le conteneur ISO assurant lui-même la rigidité."]]
    ),
    landingGear: P("#ea580c",
      ["Telescopic Landing Gear & Gearbox", "伸縮支撐腳架與手搖變速箱", "Kaki Penopang Teleskopis & Girboks", "伸縮式ランディングギア・減速機", "Béquilles télescopiques et boîtier"],
      ["Twin heavy square telescopic steel drop-legs with wide sand shoes, linked by a cross-shaft to a two-speed reduction gearbox and foldable hand crank.", "附寬大防陷底座的雙方形伸縮鋼腳，透過橫向傳動軸連接二速減速箱與可摺疊手搖曲柄。", "Dua kaki baja persegi teleskopis dengan sepatu pasir lebar yang dihubungkan poros silang ke girboks dua kecepatan dan engkol tangan.", "幅広サンドシュー付きの角形伸縮脚2本をクロスシャフトと2段減速ギアボックス、ハンドクランクで昇降させます。", "Deux béquilles carrées télescopiques à patins larges reliées par un arbre transversal à un réducteur à deux vitesses et sa manivelle."],
      [["Low gear lifts a fully loaded 30-ton trailer nose easily by hand, while high gear rapidly retracts the legs once weight is off them.", "低速檔可用人力輕鬆頂起滿載 30 噸的拖車前端，脫離地面後再切高速檔快速收腳。", "Gigi rendah mengangkat hidung trailer penuh 30 ton dengan ringan, sedangkan gigi tinggi menarik kaki dengan cepat setelah bebas beban.", "低速ギアで30トン積載状態でも手動昇降でき、荷重が抜けたら高速ギアで素早く巻き上げます。", "La vitesse lente soulève une remorque chargée sans effort, tandis que la vitesse rapide remonte les béquilles à vide."]]
    ),
    trailerAxles: P("#1e293b",
      ["Tandem Trailer Axles & Air Brakes", "拖車雙軸與氣壓煞車系統", "Gandar Tandem Trailer & Rem Udara", "トレーラータンデム軸・エアブレーキ", "Essieux tandem de remorque et freins à air"],
      ["Dual-wheel tandem rear axles with equalizer suspension hangers, cylindrical air reservoir tank, and spring-actuated air brake chambers on every wheel.", "雙胎串聯後軸搭配平衡懸吊吊耳、圓筒形氣壓儲氣筒，以及裝於各輪軸的彈簧式氣壓煞車分泵。", "Gandar belakang tandem ban ganda dengan suspensi penyeimbang, tangki udara silinder, dan ruang rem pegas di tiap roda.", "イコライザー懸架付き複輪タンデム後軸、円筒エアタンク、各車輪のスプリングブレーキチャンバーを備えます。", "Essieux tandem arrière à roues jumelées avec suspension à balancier, réservoir d'air cylindrique et cylindres de frein à ressort."],
      [["Eight rear tires on the tandem bogie distribute heavy intermodal container axle loads to protect highway bridges and pavement.", "雙軸八輪配置可均勻分散重型多式聯運貨櫃軸重，保護公路橋樑與鋪面。", "Delapan ban belakang pada bogie tandem membagi beban gandar berat demi melindungi jalan dan jembatan.", "後部タンデム8輪で重量貨櫃の軸重を分散し、道路や橋梁への負荷を抑えます。", "Huit pneus arrière sur le bogie tandem répartissent la charge à l'essieu pour préserver chaussées et ponts."]]
    ),
    twistLocks: P("#7c3aed",
      ["4-Corner Twist-Lock Castings", "四角旋轉鎖頭機構", "Kunci Putar 4 Sudut (Twist-Lock)", "四隅ツイストロック機構", "Verrous tournants aux 4 coins"],
      ["Four cast-steel bolster housings at the chassis corners containing rotating conical lock heads turned 90 degrees by bright-orange side levers.", "設於車架四角的鑄鋼角座，扳動亮橘色側邊撥桿可使錐形鋼製鎖頭在角件內旋轉 90 度鎖緊。", "Empat rumah bolster baja cor di sudut sasis berisi kepala kunci kerucut yang diputar 90 derajat oleh tuas samping oranye.", "シャーシ四隅の鋳鋼ボルスター内に円錐ロックヘッドを収め、側方レバーの90度操作でコンテナを確実に固定します。", "Quatre boîtiers en acier moulé aux coins du châssis dont les têtes coniques pivotent à 90° grâce aux leviers orange."] ,
      [["Once rotated 90 degrees, the conical head bridges across the narrow oval slot of the corner casting so the container cannot lift or shift in corners.", "旋轉 90 度後錐形鎖頭橫跨於角件橢圓窄孔之上，過彎或急煞時貨櫃絕不位移或掀起。", "Setelah diputar 90 derajat, kepala kerucut melintang di celah oval corner casting sehingga kontainer tak bergeser saat berbelok.", "90度回転させると円錐ヘッドが角金具の長穴と直交して掛かり、旋回や急制動でもコンテナの浮き上がりを防ぎます。", "Pivotée à 90°, la tête conique se place en travers de l'ouverture ovale, empêchant tout soulèvement en virage."]]
    ),
    isoContainer: P("#1d4ed8",
      ["40 ft Corrugated ISO Container", "40 呎波紋鋼 ISO 標準貨櫃", "Kontainer ISO Bergelombang 40 Kaki", "40フィート波板ISOコンテナ", "Conteneur ISO ondulé de 40 pieds"],
      ["Standardized intermodal Corten steel cargo box with vertical corrugated side panels, ribbed roof, heavy top/bottom side rails, and ISO identification markings.", "標準 40 呎多式聯運耐候鋼貨櫃，採垂直波紋側板、加強肋車頂、上下縱樑與標準 ISO 辨識標記。", "Kotak kargo baja Corten intermodal standar dengan dinding samping bergelombang vertikal, atap berusuk, dan tanda identifikasi ISO.", "垂直波板側壁・リブ付き屋根・上下サイドレールを備えた標準40フィート耐候性鋼ISOインターモーダルコンテナです。", "Caisse intermodale standard en acier Corten à parois ondulées verticales, toit nervuré et marquages ISO."],
      [["Corrugated Corten steel forms a self-protecting oxide layer against salt spray while letting ships stack containers up to nine high.", "波紋耐候鋼可抵抗海風鹽霧腐蝕，並讓貨櫃輪甲板上的貨櫃安全堆疊達九層高。", "Baja Corten bergelombang tahan korosi garam laut dan memungkinkan penumpukan hingga sembilan tingkat di kapal.", "波板コルテン鋼は海塩腐食に強く、コンテナ船上で最大9段積みできる強度を持ちます。", "L'acier Corten ondulé résiste aux embruns marins et permet d'empiler les conteneurs jusqu'à neuf hauteurs en mer."]]
    ),
    cornerCastings: P("#64748b",
      ["ISO Corner Castings & Posts", "ISO 角件與承重角柱", "Corner Casting & Tiang Sudut ISO", "ISOコーナーキャスティング・角柱", "Pièces de coin ISO et montants"],
      ["Eight standardized cast-steel corner blocks with oval apertures welded to four heavy vertical corner posts that transfer all stacking and crane lifting loads.", "焊於四根重型垂直角柱上下兩端的八個 ISO 標準鑄鋼角件，橢圓開孔負責承受所有吊裝、堆疊與鎖固載重。", "Delapan blok baja cor sudut standar berlubang oval yang dilas pada empat tiang sudut vertikal penopang seluruh beban tumpukan dan derek.", "4本の極厚角柱上下に溶接された8個の標準鋳鋼角金具で、クレーン吊り上げと段積み荷重をすべて受け止めます。", "Huit blocs normalisés en acier moulé à ouvertures ovales soudés aux quatre montants reprenant tous les efforts de levage et gerbage."],
      [["Every ISO container worldwide uses identical 178 × 162 × 118 mm corner casting geometry so any port crane or truck chassis fits without adapters.", "全球 ISO 貨櫃皆採用統一規格的角件尺寸，任何港口吊具與貨櫃車架皆可直接相容。", "Semua kontainer ISO di dunia memakai dimensi corner casting seragam sehingga cocok dengan derek dan sasis pelabuhan mana pun.", "世界中のISOコンテナが同一寸法のコーナーキャスティングを採用しているため、どの港湾クレーンやシャーシとも互換性があります。", "La géométrie universelle des pièces de coin ISO rend chaque conteneur compatible avec les portiques et châssis du monde entier."]]
    ),
    containerDoors: P("#0f172a",
      ["Rear Cargo Doors & Cam-Lock Rods", "雙開貨櫃後門與凸輪鎖桿", "Pintu Kargo Belakang & Batang Cam-Lock", "後部観音扉・カムロックバー", "Portes cargo arrière et crémones"],
      ["Twin corrugated steel swing doors hung on forged strap hinges, sealed by EPDM gaskets and locked by four vertical galvanized rods with cam keepers and handles.", "雙扇波紋鋼外開貨門，採鍛鋼長鉸鏈與橡膠氣密條，並以四支鍍鋅垂直凸輪鎖桿與把手上下鎖緊。", "Dua pintu ayun baja bergelombang berengsel tempa dengan segel EPDM dan empat batang kunci galvanis vertikal berpengait cam.", "鍛造ヒンジとEPDMガスケットを備えた波板両開き観音扉で、4本の亜鉛メッキ縦カムロックバーで確実に密閉します。", "Doubles portes battantes en acier ondulé sur charnières forgées, joint EPDM et quatre crémones galvanisées à cames."] ,
      [["Turning the four cam-lock handles pulls both heavy doors tightly against the rubber perimeter seals, keeping sea spray and rain completely out.", "扳轉四支凸輪鎖把手可將厚重貨門緊壓於橡膠氣密條上，徹底阻隔海浪水氣與豪雨。", "Memutar empat tuas cam-lock menarik kedua pintu rapat ke karet segel agar air hujan dan percikan laut tidak masuk.", "4本のカムロックハンドルを回すと扉がゴムシールへ強く圧着され、海水しぶきや豪雨を完全に遮断します。", "Les quatre crémones à cames plaquent les portes contre les joints caoutchouc pour garantir une étanchéité totale."]]
    ),
  },
};


// v108: Transportation — extendable (telescopic) flatbed semi-trailer for long oversize loads
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("extendableTrailer")) cat.mechanisms.push("extendableTrailer");
}

MECHS.extendableTrailer = {
  icon: "📏", color: "#d97706",
  name: L("Extendable Flatbed Trailer", "伸縮平板拖車", "Trailer Flatbed Teleskopis", "伸縮式平ボディトレーラー", "Semi-remorque plateau extensible"),
  summary: L(
    "An extendable flatbed semi-trailer carries extra-long oversize cargo—such as steel bridge girders, prestressed concrete beams, and wind-turbine blades—that would overhang a standard trailer. Its spine consists of heavy outer main frame I-beams housing a telescoping inner box beam that glides on low-friction polymer slide pads. To elongate the deck, the driver locks the rear bogie air brakes, pulls the transverse frame locking pins via the side handle, and drives the tractor forward until the inner beam reaches the required length before reinserting the pins. Once a crane lowers the long steel girder onto the hardwood flatbed, heavy steel chains and ratchet binders secure the load, and a hydraulic counter-steering rear axle guides the elongated trailer cleanly around tight intersections under flashing oversize warning beacons.",
    "伸縮平板拖車專為運送鋼構橋樑大樑、預力混凝土樑與風機葉片等超長超規格貨物而設計。其主結構由外層重型工字大樑與內層伸縮箱形樑組成，並以低摩擦耐磨滑塊導引滑動。需要拉長貨台時，駕駛員先鎖住拖車後方多軸氣壓煞車，透過側邊拉桿拔出貫穿車架孔位的定位插銷，再讓曳引車緩緩前駛將內樑拉出至所需長度並插回鎖定。待天車將長鋼樑吊放至木質平板後，再以鋼鍊與棘輪緊固器鎖緊貨物，行駛轉彎時最後一軸液壓反向轉向軸會隨之偏轉，搭配後方超長警示布條與閃爍警示燈安全通過路口。",
    "Trailer flatbed teleskopis mengangkut muatan panjang berukuran oversize seperti balok jembatan baja dan bilah turbin angin. Rangka utamanya memiliki balok-I luar berat berisi balok dalam teleskopis yang meluncur di atas bantalan geser polimer. Untuk memanjangkan dek, pengemudi mengunci rem angin bogie belakang, mencabut pin pengunci lewat tuas samping, lalu memajukan traktor sebelum memasang kembali pin. Setelah derek menurunkan balok baja, rantai dan binder ratchet mengikat muatan, sementara gandar kemudi belakang hidrolik membantu berbelok di tikungan sempit.",
    "伸縮式平ボディトレーラーは、鋼製橋桁や風力タービンブレードなどの長尺・規格外貨物を運ぶための特装トレーラーです。外側のI形メインフレーム内部に樹脂スライドパッドで滑る伸縮インナービームを収めており、後部エアブレーキを固定してロックピンを引き抜き、トラクターを前進させて全長を伸ばしたあとピンを再挿入します。クレーンで鋼桁を積載してチェーンとラチェットバインダーで緊締し、交差点では最後部の油圧操舵軸が逆位相に切れて内輪差を抑えます。",
    "Une semi-remorque plateau extensible transporte des charges très longues hors gabarit telles que poutres de pont en acier ou pales d'éoliennes. Son châssis associe des longerons extérieurs en I et une poutre intérieure télescopique guidée par des patins glissants. Pour allonger le plateau, le conducteur serre les freins arrière, retire les broches de verrouillage et avance le tracteur avant de reverrouiller. Après chargement à la grue et arrimage par chaînes et tendeurs à cliquet, l'essieu arrière directeur hydraulique contre-braque en virage sous gyrophares convoi exceptionnel."
  ),
  facts: [
    L("Single-extendable flatbed trailers stretch from a standard 13.6 m highway length to over 21 m, while triple-extendable wind-blade trailers can reach more than 60 m.",
      "單段伸縮平板拖車可由標準 13.6 公尺延伸至 21 公尺以上，而風機葉片專用的三段伸縮車更可超過 60 公尺。",
      "Trailer flatbed teleskopis tunggal dapat memanjang dari 13,6 m hingga lebih dari 21 m, sedangkan trailer bilah turbin tiga tingkat mencapai lebih dari 60 m.",
      "単段伸縮式平トレーラーは標準13.6 mから21 m超へ伸長でき、風車ブレード用3段伸縮車は60 m以上に達します。",
      "Un plateau à simple extension s'allonge de 13,6 m à plus de 21 m, et jusqu'à plus de 60 m pour les pales d'éoliennes."),
    L("Counter-steering the rearmost axle cuts swept turning width dramatically so a 21-meter girder can clear city roundabouts without climbing curbs.",
      "最後軸液壓反向轉向能大幅縮小轉彎內輪差，讓 21 公尺長的鋼樑拖車也能順利繞過市區圓環而不壓上人行道。",
      "Gandar belakang yang berbelok berlawanan arah memangkas lebar sapuan tikungan sehingga balok 21 meter melewati bundaran kota tanpa naik trotoar.",
      "最後軸の逆位相ステアリングにより旋回軌跡幅が大幅に縮まり、全長21 mの橋桁でも交差点を安全に通過できます。",
      "Le contre-braquage de l'essieu arrière réduit fortement le balayage en courbe pour franchir les ronds-points sans monter sur les trottoirs."),
  ],
  analogy: L(
    "Think of a dining table with a slide-out leaf on heavy steel rails, bolted to a shopping cart whose back wheels steer opposite the front so a giant ladder can turn down a narrow hallway.",
    "就像一張裝在粗鋼軌上的伸縮餐桌，底下裝著後輪會反向轉向的推車輪組，讓扛著超長鋁梯的大車也能靈活轉進窄巷。",
    "Bayangkan meja makan lipat di atas rel baja kuat yang dipasang di kereta dorong beroda belakang bisa berbelok berlawanan arah agar tangga panjang mudah berbelok.",
    "頑丈な鋼鉄レールで伸びる伸縮テーブルに、後ろの車輪が逆向きに切れる台車を組み合わせて、長い梯子を狭い廊下で曲げるような仕組みです。",
    "Imaginez une table à rallonge coulissant sur des rails d'acier, montée sur un chariot dont les roues arrière braquent à l'inverse pour faire tourner une longue échelle."
  ),
  glossary: [
    ["Telescoping Beam", "伸縮內樑", "Inner box-I-beam nested inside the outer main frame rails that slides outward on polymer pads to elongate the trailer.", "套於外層主大樑內的箱形工字樑，藉耐磨滑塊滑出以拉長拖車貨台。"],
    ["UHMW Slide Pad", "高分子耐磨滑塊", "Ultra-high-molecular-weight polyethylene wear block guiding the telescoping beam smoothly without metal-on-metal galling.", "超高分子量聚乙烯耐磨塊，引導伸縮樑平順滑動並避免金屬乾磨卡死。"],
    ["Frame Locking Pin", "車架定位插銷", "Hardened transverse steel pin driven through aligned outer and inner beam holes to carry full highway bending loads.", "貫穿內外大樑對齊孔位的硬化鋼銷，負責承受行駛時的全部彎矩與拉壓力。"],
    ["Stake Pocket", "側邊插柱孔", "Rectangular steel socket welded along the flatbed rub-rail for anchoring tie-down chains, straps, or removable side stakes.", "焊於平板車側邊護欄上的矩形鋼槽，供鉤掛鋼鍊、綁帶或插入側柱。"],
    ["Ratchet Binder", "棘輪鋼鍊緊固器", "Gear-driven tensioning tool that pulls heavy steel tie-down chains taut over steel girders without dangerous lever snap-back.", "棘輪機構拉緊器，可安全且高張力地拉緊鋼鍊固定重型鋼樑。"],
    ["Counter-Steering Axle", "反向轉向後軸", "Rearmost trailer axle steered by a hydraulic cylinder opposite the tractor turn to minimize off-tracking on tight curves.", "由液壓缸驅動、與車頭轉向呈反向偏轉的最後車軸，可大幅縮小轉彎內輪差。"],
    ["Tri-Axle Bogie", "三軸承重轉向架", "Group of three closely spaced dual-wheel rear axles with air suspension spreading extreme heavy-haul loads safely.", "由三組雙胎後軸與氣囊懸吊組成的後承重單元，用以分散超重貨運軸重。"],
    ["Bridge Girder", "橋樑鋼大樑", "Deep fabricated I-section steel structural beam with vertical web stiffeners spanning highway or railway bridges.", "附垂直腹板加勁肋的大型焊接工字鋼樑，用於跨越公路或鐵路橋孔。"],
    ["Oversize Banner", "超長警示布條", "High-visibility yellow-and-black rear warning sign paired with red corner flags and amber LED strobes for abnormal loads.", "設於車尾的高辨識黃黑警示牌，搭配四角紅旗與琥珀色閃光燈警示後方來車。"],
    ["Timber Dunnage", "墊木支撐塊", "Heavy hardwood blocks laid across the flatbed deck to cushion steel girders and distribute concentrated flange pressure.", "鋪設於平板甲板上的硬木墊塊，用以緩衝鋼樑並分散翼板集中應力。"],
  ],
  steps: [
    S(
      ["Set Trailer Brakes & Pull Locking Pins", "鎖定拖車煞車並拔出定位插銷", "Kunci Rem Trailer & Cabut Pin", "ブレーキ固定・ロックピン抜去", "Serrer les freins et retirer les broches"],
      ["The operator locks the rear bogie air brakes to anchor the rear frame, then pulls the red side release handle to withdraw the hardened locking pins from the aligned beam holes.", "作業員先鎖定後方多軸轉向架氣壓煞車以固定後段車架，再拉開側邊紅色拉桿將硬化定位插銷由對齊孔位中拔出。", "Operator mengunci rem udara bogie belakang untuk menahan rangka belakang, lalu menarik tuas merah untuk mencabut pin pengunci baja.", "後部ボギーのエアブレーキを固定して後部フレームを動かないようにし、側方ハンドルでロックピンを引き抜きます。", "L'opérateur bloque les freins pneumatiques du bogie arrière puis tire la poignée rouge pour extraire les broches de verrouillage."]
    ),
    S(
      ["Tractor Pulls Forward to Telescope Frame", "曳引車前駛拉出伸縮內樑", "Traktor Maju Memanjangkan Balok", "トラクター前進・主桁テレスコープ伸長", "Le tracteur avance pour allonger le châssis"],
      ["With the rear bogie anchored, the heavy-haul tractor drives slowly forward, sliding the yellow telescoping inner beam smoothly out of the outer I-beams on blue polymer slide pads to elongate the flatbed.", "在後軸煞車固定狀態下，重型曳引車緩緩往前行駛，使黃色伸縮內樑沿著藍色耐磨滑塊由外層工字大樑中平順滑出、拉長貨台。", "Dengan bogie belakang terkunci, traktor maju perlahan sehingga balok dalam kuning meluncur keluar di atas bantalan polimer biru untuk memanjangkan dek.", "後輪を固定したままトラクターがゆっくり前進し、黄色い伸縮インナービームが青い樹脂スライドパッド上を滑って全長を伸ばします。", "Le bogie arrière restant immobile, le tracteur avance doucement pour faire coulisser la poutre intérieure jaune sur ses patins polymère."]
    ),
    S(
      ["Reinsert Locking Pins at Extended Length", "於延伸孔位插回並鎖定插銷", "Pasang Kembali Pin Pengunci", "伸長位置でロックピン再挿入", "Réinsérer les broches en position longue"],
      ["At the 21-meter extended stop, the pin holes align and the operator drives the hardened locking pins back through both outer and inner beams until the green lock indicator confirms engagement.", "延伸至 21 公尺定位點後，內外樑孔位精準對齊，插回硬化鋼製定位插銷並確認綠色鎖定指示燈亮起，將車架重新鎖成剛體。", "Pada posisi panjang 21 meter, lubang pin sejajar dan operator memasukkan kembali pin pengunci hingga indikator hijau menyala.", "全長21 mの位置でピン穴が揃い、硬化ロックピンを内外ビームへ再び差し込んで緑のロック表示を確認します。", "À la longueur de 21 mètres, les perçages s'alignent et les broches verrouillent solidement les poutres jusqu'au témoin vert."]
    ),
    S(
      ["Lower Long Steel Girder onto Deck", "將超長鋼結構大樑吊放至貨台", "Turunkan Balok Baja Panjang ke Dek", "長尺鋼製橋桁をデッキへ積載", "Déposer la longue poutre acier sur le plateau"],
      ["An overhead yard crane lowers the long primed steel bridge girder evenly onto timber dunnage blocks spanning the elongated hardwood flatbed deck before releasing its rigging slings.", "場內天車將上好防鏽底漆的超長鋼製橋樑大樑平穩吊放至延伸後平板甲板的硬木墊塊上，就位後鬆開黃色吊具。", "Derek lapangan menurunkan balok jembatan baja panjang ke atas balok kayu dunnage di dek flatbed yang telah dipanjangkan.", "ヤードクレーンが長尺の鋼製橋桁を伸長済みデッキ上の角材ダンネージへ静かに降ろし、吊りスリングを外します。", "Un pont roulant dépose la longue poutre de pont en acier sur les cales en bois du plateau allongé avant de libérer les élingues."]
    ),
    S(
      ["Tension Chains with Ratchet Binders", "以棘輪緊固器拉緊綑綁鋼鍊", "Kencangkan Rantai dengan Binder Ratchet", "ラチェットバインダーでチェーン緊締", "Tendre les chaînes avec les tendeurs à cliquet"],
      ["Heavy steel tie-down chains hooked into the flatbed stake pockets are looped over the girder flanges and pulled to 45 kN tension using the bright-orange side ratchet binders.", "將鉤在平板側邊插柱孔的粗鋼鍊跨過大樑下翼板，扳動亮橘色棘輪緊固器將每組鋼鍊拉緊至 45 kN 張力牢牢固定。", "Rantai baja berat yang terkait di kantong tiang dek dilingkarkan pada sayap balok dan dikencangkan hingga 45 kN dengan binder ratchet oranye.", "サイドのステークポケットに掛けた鋼製チェーンを桁フランジへ通し、オレンジ色のラチェットバインダーで45 kNまで締め上げます。", "Les chaînes d'arrimage ancrées dans les ranchers sont tendues à 45 kN à l'aide des tendeurs à cliquet orange."]
    ),
    S(
      ["Drive & Counter-Steer Rear Axle", "開啟警示燈駛離並反向轉向後軸", "Melaju dengan Kemudi Gandar Belakang", "警告灯点灯・後軸逆操舵で走行", "Rouler avec contre-braquage de l'essieu arrière"],
      ["Trailer air brakes release, roof strobes and rear oversize warning beacons flash, and the hydraulic steering cylinder counter-steers the rearmost axle smoothly through tight turns.", "拖車氣壓煞車釋放，車頂閃光燈與車尾超長警示燈同步閃爍，最後軸液壓轉向缸在過彎時反向偏轉車輪以大幅減小轉彎半徑。", "Rem udara trailer dilepas, lampu strobo atap dan tanda oversize menyala, serta silinder hidrolik membelokkan gandar belakang berlawanan arah di tikungan.", "エアブレーキが解除され、ルーフ閃光灯と後部警告灯が点滅するなか、油圧ステアリングシリンダーが最後軸を逆位相に切って曲がります。", "Les freins se desserrent, les gyrophares clignotent et le vérin hydraulique contre-braque le dernier essieu dans les virages serrés."]
    ),
  ],
  parts: {
    heavyHaulTractor: P("#f59e0b",
      ["Heavy-Haul Day-Cab Tractor", "重型曳引車頭與第五輪", "Traktor Angkut Berat & Fifth Wheel", "重量物運搬トラクター・第五輪", "Tracteur convoi exceptionnel et sellette"],
      ["High-torque amber heavy-haul day-cab tractor fitted with a roof strobe beacon bar, heavy steel bull-bar bumper, chrome headache rack, tandem drive axles, and fifth wheel.", "高扭力琥珀黃重型拖運日規駕駛室車頭，配備車頂警示燈條、重型鋼製前保桿、後方防撞龍門架、雙驅動軸與第五輪。", "Traktor angkut berat warna kuning-oranye dengan lampu strobo atap, bumper baja, rak pelindung belakang kabin, gandar tandem, dan fifth wheel.", "ルーフ警告灯、頑丈なフロントバンパー、ヘッドエイク・ラック、タンデム駆動軸、第五輪を備えた重量物輸送トラクターです。", "Tracteur lourd ambre doté d'une rampe de gyrophares, pare-chocs renforcé, grille de protection arrière, essieux tandem et sellette."],
      [["Heavy-haul tractors use deep-reduction gearboxes so they can crawl smoothly at walking pace while telescoping a trailer or climbing steep grades.", "重型拖運車頭配置大減速比變速箱，在伸縮車架或滿載爬坡時能以步行般極慢車速平穩出力。", "Traktor angkut berat memakai girboks reduksi dalam agar dapat merayap sangat halus saat memanjangkan sasis.", "重量物用トラクターは超低速ギアを備え、フレーム伸縮時や急坂でも微速で滑らかに牽引できます。", "Les tracteurs de convoi exceptionnel disposent de rapports ultra-courts pour manœuvrer au pas lors du télescopage."]]
    ),
    gooseneckCoupler: P("#475569",
      ["Gooseneck & Kingpin Coupler", "鵝頸段與上聯結中心銷", "Leher Angsa & Kopler Kingpin", "グースネック・キングピン連結部", "Col de cygne et pivot d'attelage"],
      ["Stepped heavy-duty steel gooseneck transitioning from the tractor fifth wheel down to the flatbed frame height, complete with upper coupler plate, kingpin, and front headboard.", "重型階梯式鋼構鵝頸段，包含上聯結滑板、鍛鋼中心銷與前端鋼製擋板，將牽引力由第五輪平順導入低重心平板大樑。", "Leher angsa baja bertingkat yang menghubungkan fifth wheel traktor ke ketinggian rangka flatbed, lengkap dengan kingpin dan papan pelindung depan.", "第五輪から平デッキ高さへ段差移行する厚鋼グースネックで、キングピンと前部鳥居（ヘッドボード）を備えます。", "Col de cygne en acier renforcé reliant la sellette au niveau du plateau avec plaque d'appui, pivot et tablier avant."],
      [["A steel headboard at the front of the gooseneck shields the tractor cab if a steel beam ever shifts forward under hard braking.", "鵝頸前端的鋼製擋板可在緊急煞車貨物前移時，保護前方曳引車駕駛室安全。", "Papan baja di depan leher angsa melindungi kabin traktor jika balok bergeser maju saat pengereman mendadak.", "前部鋼製ヘッドボードは急制動時に長尺貨物が前方へずれた際、トラクターキャブを守ります。", "Le tablier acier avant protège la cabine du tracteur contre tout glissement de la charge au freinage."]]
    ),
    landingGearLegs: P("#ea580c",
      ["Heavy-Duty Landing Gear", "重型支撐腳架", "Kaki Penopang Tugas Berat", "ヘビーデューティ・ランディングギア", "Béquilles lourdes télescopiques"],
      ["Twin square telescopic steel drop-legs with wide sand shoes, cross-shaft, and side reduction gearbox mounted beneath the front gooseneck transition.", "裝於鵝頸過渡段下方的雙方形伸縮鋼腳，附寬大防陷底座、橫向傳動軸與側邊減速箱，供脫鉤時支撐重載車架。", "Dua kaki baja persegi teleskopis dengan sepatu pasir lebar dan girboks samping di bawah transisi leher angsa.", "グースネック段差下に配置された幅広サンドシュー付き角形伸縮脚と減速機で、切り離し時の前部荷重を支えます。", "Deux béquilles carrées télescopiques à patins larges et réducteur latéral sous la transition du col de cygne."],
      [["Heavy-haul landing gear is rated up to 50 metric tons static load so an uncoupled flatbed stays rock-solid during crane staging.", "重型拖運支撐腳架靜態承重可達 50 公噸，讓脫鉤待命的平板車在場內吊裝時依然穩如泰山。", "Kaki penopang tugas berat mampu menahan beban statis hingga 50 ton saat trailer terlepas di area derek.", "重量物用ランディングギアは静的耐荷重50トン級で、切り離し状態でも安全に支えます。", "Les béquilles de convoi exceptionnel supportent jusqu'à 50 tonnes en charge statique."]]
    ),
    innerTelescopeBeam: P("#eab308",
      ["Inner Telescoping Beam & Slide Pads", "內層伸縮樑與耐磨滑塊", "Balok Teleskopis Dalam & Bantalan Geser", "伸縮インナービーム・樹脂スライドパッド", "Poutre télescopique intérieure et patins"],
      ["Yellow structural inner box-I-beam nested inside the outer main rails, guided by blue UHMW polymer slide pads and drilled with evenly spaced locking pin holes.", "套於外層主樑內的黃色箱形工字伸縮內樑，上下配置藍色 UHMW 高分子耐磨滑塊並沿腹板鑽有等距定位插銷孔。", "Balok-I kotak kuning di dalam rel utama luar yang dipandu bantalan geser polimer biru UHMW dengan deretan lubang pin pengunci.", "外主桁の内部を青いUHMW樹脂スライドパッドで滑動する黄色い箱形I断面インナービームで、等間隔のピン穴を備えます。", "Poutre caisson intérieure jaune guidée par des patins polymère bleu UHMW et percée de trous de verrouillage réguliers."],
      [["Regular pin holes every 50–100 cm let the operator stop the telescoping beam at the exact length needed for any girder or blade.", "每隔 50 至 100 公分設有一組定位孔，讓駕駛員可依不同鋼樑或葉片長度精準停在最適車長。", "Lubang pin berjarak teratur memungkinkan operator menghentikan pemanjangan tepat sesuai panjang muatan.", "一定間隔のピン穴により、橋桁やブレードの長さに合わせて最適な全長で固定できます。", "Des perçages espacés régulièrement permettent d'ajuster la longueur exacte à chaque poutre ou pale."]]
    ),
    outerMainBeams: P("#334155",
      ["Outer Main Frame I-Beams", "外層主車架工字大樑", "Balok-I Rangka Utama Luar", "外層メインフレームI形大桁", "Longerons extérieurs en I"],
      ["Twin heavy-wall dark-steel outer box-channel I-beams braced by welded crossmembers, forming the rigid sleeve that carries the inner telescoping beam and rear bogie.", "兩根厚壁深鋼色外層箱形工字大樑與焊接橫樑組成高剛性外套，包覆內層伸縮樑並承接後方多軸轉向架。", "Dua balok-I baja berdinding tebal di bagian luar dengan palang las yang menjadi selongsong kokoh bagi balok teleskopis.", "溶接クロスメンバーで結合された極厚鋼製外主桁で、伸縮インナービームと後部ボギーを強固に保持します。", "Deux longerons extérieurs en acier épais reliés par des traverses soudées formant le fourreau de la poutre télescopique."],
      [["High-tensile quenched steel keeps the outer sleeve stiff against sagging even when a 30-ton girder spans the extended center gap.", "採用高張力調質鋼材，即使 30 公噸鋼樑跨於拉長後的中央區段也不致明顯下垂變形。", "Baja tarik tinggi mencegah rangka luar melendut meski memikul balok 30 ton di bentang tengah yang diperpanjang.", "高張力鋼の採用により、伸長部の中央に30トンの橋桁を載せてもたわみを最小限に抑えます。", "L'acier haute limite élastique limite la flèche même lorsqu'une poutre de 30 tonnes repose sur la travée allongée."]]
    ),
    lockingPinMech: P("#ef4444",
      ["Frame Locking Pins & Pin-Pull Handle", "車架定位插銷與拉拔手把", "Pin Pengunci Rangka & Tuas Tarik", "フレームロックピン・解除ハンドル", "Broches de verrouillage et poignée"],
      ["Hardened transverse steel locking pins passing through aligned outer and inner beam holes, operated by a red side pull handle with a green/red engagement indicator.", "貫穿內外主樑對齊孔位的硬化鋼製橫向定位插銷，由側邊紅色 T 形拉桿操作並附紅綠鎖定狀態指示。", "Pin pengunci baja keras melintang melalui lubang balok luar-dalam, digerakkan tuas tarik merah samping dengan indikator status.", "内外ビームの貫通穴を締結する硬化鋼ロックピンと、側方の赤い引き抜きハンドル・施錠インジケーターです。", "Broches transversales en acier trempé traversant les poutres, commandées par la poignée rouge latérale avec témoin."],
      [["Pneumatic or spring-assisted pin pullers prevent the trailer from moving unpinned and verify full pin engagement visually.", "氣壓或彈簧輔助插銷機構搭配鮮明視覺指示，可避免未插妥就上路的風險。", "Penarik pin berbantuan pegas memastikan pin benar-benar masuk penuh sebelum truk melaju.", "ばね・空圧アシスト付きピン機構と色表示により、未締結のまま走行する危険を防ぎます。", "Le témoin visuel confirme l'engagement complet des broches avant toute reprise de la route."]]
    ),
    flatbedDeck: P("#b45309",
      ["Flatbed Deck Planks & Stake Pockets", "平板木質甲板與側邊插柱孔", "Dek Papan Flatbed & Kantong Tiang", "平ボディ木製デッキ・ステークポケット", "Plancher plateau et logements de ranchers"],
      ["Hardwood plank decking recessed between heavy steel side rub-rails lined with rectangular stake pockets for anchoring chains, straps, or side posts.", "鋪設於重型鋼製側護欄之間的硬木甲板，兩側護欄均勻焊有矩形插柱孔，方便鉤掛鋼鍊、綁帶或側欄柱。", "Dek papan kayu keras di antara rel samping baja berat yang dilengkapi deretan kantong tiang persegi untuk pengikatan rantai.", "鋼製サイドレール間に張られた硬質木製デッキと、チェーンや支柱を固定する側面の矩形ステークポケットです。", "Plancher en bois dur bordé de rives en acier munies de logements de ranchers rectangulaires pour l'arrimage."],
      [["Hardwood planks provide far higher friction against timber dunnage and steel cargo than slippery smooth steel plate.", "硬木甲板對墊木與鋼構貨物的摩擦力遠高於光滑鋼板，能有效防止行駛中貨物滑動。", "Papan kayu keras memberi gesekan jauh lebih tinggi daripada pelat baja licin agar muatan tidak mudah bergeser.", "木製デッキは平滑な鋼板より摩擦係数が高く、積載した鋼材や角材の横滑りを防ぎます。", "Le bois dur offre une bien meilleure adhérence aux cales et charges métalliques qu'une tôle d'acier lisse."]]
    ),
    rearTriAxleBogie: P("#1e293b",
      ["Rear Multi-Axle Bogie & Air Suspension", "後方多軸轉向架與氣囊懸吊", "Bogie Multi-Gandar Belakang & Suspensi Udara", "後部多軸ボギー・エアサスペンション", "Bogie arrière multi-essieux pneumatique"],
      ["Dual-wheel rear load-bearing axles fitted with heavy air-ride suspension bellows and spring air-brake chambers that lock the rear frame during telescoping.", "配置重型氣囊懸吊與彈簧氣壓煞車分泵的雙胎後承重軸組，伸縮車架時先鎖死煞車作為後方錨點。", "Gandar belakang ban ganda dengan kantung suspensi udara dan ruang rem pegas yang mengunci rangka belakang saat pemanjangan.", "エアサスベローズとスプリングブレーキを備えた複輪後部荷重軸で、フレーム伸長時の固定アンカーとなります。", "Essieux arrière à roues jumelées équipés de coussins pneumatiques et cylindres à ressort ancrant l'arrière lors de l'extension."],
      [["Air suspension equalizes weight evenly across all three rear axles even when crossing uneven highway expansion joints.", "氣囊懸吊會自動平衡三組後軸負載，即使通過高低不平的橋樑伸縮縫也能維持均勻軸重。", "Suspensi udara menyamakan beban di ketiga gandar belakang saat melintasi sambungan jembatan yang tidak rata.", "エアサスペンションにより路面段差でも3軸すべてへ均等に軸重が配分されます。", "La suspension pneumatique égalise la charge entre les essieux même sur des chaussées irrégulières."]]
    ),
    rearSteerAxle: P("#7c3aed",
      ["Hydraulic Counter-Steering Rear Axle", "液壓反向轉向後軸", "Gandar Kemudi Belakang Hidrolik", "油圧式後部ステアリング軸", "Essieu arrière directeur hydraulique"],
      ["Rearmost axle mounted on pivoting kingpin knuckles linked by a tie-rod and chrome hydraulic steering cylinder that counter-steers up to 20 degrees in turns.", "裝於可擺動轉向節主銷上的最後一軸，由拉桿與鍍鉻液壓轉向油壓缸驅動，轉彎時可反向偏轉達 20 度。", "Gandar paling belakang pada knuckle kingpin yang digerakkan silinder kemudi hidrolik hingga 20 derajat berlawanan arah di tikungan.", "キングピンナックルと油圧ステアリングシリンダーにより旋回時に最大20度逆位相操舵する最後部車軸です。", "Dernier essieu sur pivots de fusée commandé par vérin hydraulique contre-braquant jusqu'à 20 degrés en virage."],
      [["At highway speed the rear steering axle automatically locks straight ahead for rock-solid tracking stability.", "進入高速公路直行後，後轉向軸會自動置中鎖定，確保高速巡航的直線穩定性。", "Pada kecepatan jalan tol, gandar kemudi belakang otomatis terkunci lurus demi kestabilan tinggi.", "高速巡航時は後部ステアリング軸が自動で直進ロックされ、優れた直進安定性を保ちます。", "À vitesse d'autoroute, l'essieu directeur se verrouille automatiquement en ligne droite pour une stabilité parfaite."]]
    ),
    longSteelGirder: P("#b91c1c",
      ["Long Steel Bridge Girder Load", "超長鋼結構橋樑大樑", "Muatan Balok Jembatan Baja Panjang", "長尺鋼製橋桁（積荷）", "Longue poutre de pont en acier"],
      ["Fabricated red-oxide primed steel I-beam bridge girder reinforced with vertical web stiffeners, resting on hardwood timber dunnage blocks across the extended flatbed.", "上過紅丹防鏽底漆的大型焊接工字鋼橋樑大樑，腹板焊有垂直加勁肋，穩妥置於延伸平板的硬木墊塊上。", "Balok jembatan baja profil-I bercat primer merah oksida dengan pengaku vertikal yang bertumpu di atas balok kayu dunnage.", "垂直補剛材を備えた赤錆止め塗装の大型I形鋼製橋桁で、伸長デッキ上の角材ダンネージに載置されます。", "Poutre de pont en acier en I apprêtée rouge oxyde avec raidisseurs verticaux, posée sur cales en bois dur."],
      [["Long bridge girders are placed symmetrically over the gooseneck and rear bogie so axle weights stay balanced within permit limits.", "超長鋼樑會精準置中於鵝頸與後轉向架之間，使各軸載重符合超限運輸許可標準。", "Balok jembatan panjang diposisikan simetris di atas leher angsa dan bogie belakang agar distribusi beban gandar seimbang.", "長尺橋桁は前後軸重がバランスするようグースネックと後部ボギー間に均等配置されます。", "La poutre est centrée entre le col de cygne et le bogie arrière pour respecter la répartition des charges par essieu."]]
    ),
    ratchetBinders: P("#f97316",
      ["Ratchet Binders & Tie-Down Chains", "棘輪緊固器與綑綁鋼鍊", "Binder Ratchet & Rantai Pengikat", "ラチェットバインダー・緊締チェーン", "Tendeurs à cliquet et chaînes d'arrimage"],
      ["Grade-100 alloy steel tie-down chains anchored to the flatbed stake pockets and pulled taut over the girder flanges by bright-orange ratcheting binders.", "鉤掛於平板插柱孔的高強度合金鋼鍊，跨過大樑翼板並以亮橘色棘輪緊固器拉緊至規定張力。", "Rantai baja paduan Grade-100 yang terkait di kantong tiang dan ditarik kencang oleh binder ratchet oranye.", "ステークポケットに固定された高強度合金チェーンをオレンジ色のラチェットバインダーで強力に締め上げます。", "Chaînes en acier allié ancrées aux logements de ranchers et tendues par des tendeurs à cliquet orange."],
      [["Unlike old snap-lever binders, screw-type ratchet binders tighten incrementally and never whip back dangerously when released.", "相較傳統扳桿式緊固器，螺桿棘輪緊固器可微調張力且鬆開時不會猛烈反彈傷人。", "Berbeda dari binder tuas lama, binder ratchet berulir mengencang bertahap tanpa risiko mental saat dilepas.", "ねじ式ラチェットバインダーは少しずつ締め込めるため、解除時にレバーが跳ね返る危険がありません。", "Les tendeurs à cliquet se serrent progressivement sans risque de retour brutal lors du desserrage."]]
    ),
    oversizeBanner: P("#facc15",
      ["Rear OVERSIZE Banner & LED Flags", "後方超長警示布條與 LED 旗幟", "Spanduk OVERSIZE & Bendera LED Belakang", "後部OVERSIZE横断幕・LED警告旗", "Bannière CONVOI EXCEPTIONNEL et feux LED"],
      ["High-visibility yellow-and-black OVERSIZE LOAD rear bumper banner flanked by red corner warning flags and flashing amber LED warning beacons.", "車尾高辨識黃黑相間超長警示牌，搭配左右兩側紅色角旗與閃爍琥珀色 LED 警示燈，確保後方行車安全。", "Spanduk OVERSIZE kuning-hitam di bumper belakang yang diapit bendera merah sudut dan lampu suar LED oranye berkedip.", "後部バンパーの黄黒OVERSIZE標識、両端の赤い警告旗、点滅する琥珀色LEDビーコンで後方車両へ注意喚起します。", "Panneau arrière jaune et noir haute visibilité encadré de drapeaux rouges et de gyrophares LED ambre clignotants."],
      [["Regulations require rear warning banners, corner flags, and flashing amber beacons whenever an extended load projects past standard trailer length.", "法規規定凡超長延伸運輸皆須於車尾設置警示牌、角旗與琥珀色閃光燈，必要時並搭配前後引導車。", "Aturan lalu lintas mewajibkan spanduk peringatan, bendera sudut, dan suar kuning setiap kali muatan melebihi panjang standar.", "長尺貨物の特車通行では後部警告幕・赤旗・回転灯の装備が法令で義務付けられています。", "La réglementation impose panneau, fanions d'angle et gyrophares ambre pour tout convoi exceptionnel."]]
    ),
  },
};


// v109: Transportation — liquid tanker truck for fuel and chemicals
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("tankerTruck")) cat.mechanisms.push("tankerTruck");
}

MECHS.tankerTruck = {
  icon: "⛽", color: "#dc2626",
  name: L("Liquid Tanker Truck", "液體槽車", "Truk Tangki Cair", "タンクローリー", "Camion-citerne liquide"),
  summary: L(
    "A liquid tanker truck safely hauls flammable fuel or industrial chemicals in an elliptical aluminum barrel bolted onto heavy chassis saddle mounts. Inside the barrel, solid bulkheads separate multiple compartments while perforated anti-surge baffles break up violent liquid sloshing during braking and cornering. Before filling, the driver clips a static grounding cable to drain electrostatic charge, connects bottom-loading API dry-break hoses and a closed-loop vapor recovery line, and opens the air-operated internal emergency foot valves. At the destination, a PTO-driven rear transfer pump, flow meter, and hose reel deliver exact volumes while diamond hazard placards, fire extinguishers, and a rear underride guard protect surrounding traffic.",
    "液體槽車透過鎖固於底盤鞍座上的橢圓鋁合金槽體，安全運送易燃燃油或工業化學液體。槽體內部由實心隔艙壁區分為多組獨立儲艙，並設有帶圓孔的防浪擋板，在急煞與過彎時大幅抑制液體晃動。裝油前駕駛員先夾上靜電接地線導除靜電，再接妥底部裝載 API 乾式快速接頭與密閉油氣回收管路，並由氣動致動器開啟槽底緊急底閥自下而上平順裝填。抵達卸油站時，由車尾機櫃內的 PTO 輸油泵、流量計與軟管捲盤精準計量供油，全車並配備菱形危險品標示牌、滅火器箱與後方防捲入護桿。",
    "Truk tangki cair mengangkut bahan bakar mudah terbakar atau bahan kimia dalam tangki aluminium elips di atas dudukan pelana sasis. Di dalamnya, sekat kokoh membagi beberapa kompartemen sementara penyekat anti-gelombang berlubang meredam guncangan cairan saat mengerem. Sebelum pengisian, pengemudi menjepit kabel grounding untuk membuang muatan elektrostatik, menyambungkan selang API bottom-loading dan jalur pemulihan uap, lalu membuka katup kaki darurat pneumatik. Di lokasi tujuan, pompa PTO belakang, meteran aliran, dan gulungan selang menyalurkan cairan secara akurat.",
    "タンクローリーは、低重心の楕円アルミタンクをサドル架台でシャシに固定し、可燃性燃料や化学薬品を安全に輸送する車両です。内部は隔壁で複数室に仕切られ、穴あき防波バッフルが制動や旋回時の液体の揺れ（スロッシング）を抑えます。積込前に静電接地ケーブルを接続して静電気を逃がし、底部APIカプラと蒸気回収ラインを繋いで空圧式緊急底弁を開きボトムローディングします。配送先では後部キャビネットのPTOポンプ・流量計・ホースリールで正確に荷卸しします。",
    "Un camion-citerne liquide transporte carburants inflammables ou produits chimiques dans une citerne elliptique en aluminium fixée sur berceaux. Des cloisons séparent plusieurs compartiments équipés de brise-flots perforés limitant le ballottement au freinage. Avant le remplissage par le bas, le chauffeur relie le câble de mise à la terre électrostatique, branche les coupleurs API et la récupération des vapeurs, puis ouvre les clapets de fond pneumatiques. À la livraison, la pompe PTO, le compteur et l'enrouleur arrière assurent le dépotage."
  ),
  facts: [
    L("Bottom loading fills compartments smoothly from beneath the liquid surface, cutting splash turbulence and electrostatic charge generation far more safely than old top-hatch loading.",
      "底部裝載從液面下方平順進油，大幅減少飛濺擾動與靜電累積，比傳統槽頂開蓋注油安全得多。",
      "Pengisian dari bawah mengalirkan cairan di bawah permukaan sehingga mengurangi percikan dan penumpukan muatan elektrostatik.",
      "ボトムローディングは液面下から穏やかに注入するため、飛沫による静電気発生を大幅に抑えられます。",
      "Le chargement par le bas évite les éclaboussures et réduit fortement l'accumulation d'électricité statique."),
    L("Elliptical cross-sections lower a fuel tanker's center of gravity by 15–20 cm compared with a cylindrical tank of equal volume, sharply improving highway cornering stability.",
      "同容積下橢圓截面槽體可比圓筒槽降低重心約 15 至 20 公分，顯著提升公路過彎抗傾覆穩定性。",
      "Penampang elips menurunkan pusat gravitasi tangki 15–20 cm dibanding tabung bundar sehingga lebih stabil di tikungan.",
      "楕円断面は同容量の円筒タンクより重心を15〜20 cm低くでき、旋回時の横転リスクを大幅に下げます。",
      "La section elliptique abaisse le centre de gravité de 15 à 20 cm par rapport à une citerne cylindrique."),
  ],
  analogy: L(
    "Think of a giant metal ice-cube tray with tiny drain holes between sections sealed inside a thermos—each wall slows the slosh so the drink never slams the sides when you walk.",
    "就像把一個格間留有小洞的巨型金屬製冰盒封進保溫瓶裡，每道擋板都會緩衝液體晃動，讓你走快或急停時裡面也不會劇烈撞擊。",
    "Bayangkan cetakan es batu berlubang kecil di dalam termos raksasa—setiap sekat menahan ombak cairan agar tidak membentur dinding saat berjalan.",
    "仕切りに小さな穴がある製氷皿を巨大な魔法瓶に入れたような構造で、急停止しても中身が激しく揺れません。",
    "Imaginez un grand bac à glaçons percé de petits trous enfermé dans un thermos : chaque cloison calme le mouvement du liquide."
  ),
  glossary: [
    ["Elliptical Tank", "橢圓槽體", "Oval-section aluminum or steel vessel that lowers center of gravity for high rollover stability.", "可降低重心並提升過彎防傾覆穩定性的橢圓截面鋁合金或鋼製槽體。"],
    ["Anti-Surge Baffle", "防浪擋板", "Perforated internal steel or aluminum partition that slows liquid sloshing during braking and turns.", "設有流通圓孔的槽內隔板，可於煞車與轉彎時削弱液體湧動衝擊。"],
    ["Internal Foot Valve", "槽底緊急底閥", "Air-operated fail-closed emergency valve recessed inside each compartment floor with an external shear groove.", "埋設於各儲艙底部的氣動常閉式緊急閥，遇撞擊時外部管線剪斷仍能密封防漏。"],
    ["API Dry-Break Coupler", "API 乾式快速接頭", "Standardized bottom-loading coupling that seals both halves automatically before disconnecting to prevent fuel drips.", "分離前自動雙向封閉的標準底部裝油接頭，徹底防止滴漏。"],
    ["Vapor Recovery", "油氣回收系統", "Closed-loop pipe returning displaced flammable fuel vapors from the tank top back into the depot storage system.", "將裝油時排出的易燃油氣由槽頂密閉導回油庫槽的環保安全管路。"],
    ["Static Grounding", "靜電接地裝置", "Spring-rewind copper cable and clamp equalizing electrical potential between tanker and depot earth before fueling.", "裝卸前平衡槽車與油庫電位、安全導除靜電的捲盤式銅線與接地夾。"],
    ["P/V Relief Vent", "呼吸壓力安全閥", "Pressure/vacuum vent on each manhole dome that prevents overpressure or vacuum collapse during pumping.", "裝於人孔蓋上的正負壓平衡閥，防止裝卸時槽體超壓或抽真空凹陷。"],
    ["PTO Transfer Pump", "PTO 動力輸油泵", "Rotary fuel pump driven by the truck transmission power take-off to discharge liquid smoothly at delivery.", "由變速箱取力器驅動的旋轉輸油泵，供卸油時穩定輸出液體。"],
    ["Hazard Placard", "危險品標示牌", "Standardized diamond warning sign (such as UN 1203 Flammable) identifying the chemical class carried.", "張貼於車身四面、標明載運化學品類別的標準菱形警示牌。"],
    ["Fold-Up Catwalk Rail", "折疊式檢修護欄", "Pneumatically raised handrail along the top aluminum walkway protecting technicians inspecting manhole domes.", "沿槽頂防滑走道設置的氣動折疊護欄，保障人員檢修人孔蓋時的安全。"],
  ],
  steps: [
    S(
      ["Park & Clip Static Grounding Cable", "停車並夾上靜電接地夾", "Parkir & Pasang Kabel Grounding", "停車・静電接地クリップ接続", "Stationner et relier la terre électrostatique"],
      ["The tanker parks at the loading bay, the operator clips the yellow static grounding clamp onto the depot earth post to drain electrostatic charge to 0 kV, and the top catwalk handrail folds up.", "槽車停妥於裝油台後，操作員拉出黃色靜電接地夾扣上接地樁將靜電降至 0 kV，同時升起槽頂折疊安全護欄。", "Truk parkir di dermaga pengisian, operator menjepit kabel grounding ke tiang bumi hingga 0 kV, dan pagar pengaman atas naik.", "積込バースに停車後、静電接地クランプをアース棒へ接続して静電気を0 kVへ逃がし、上部安全手すりを展開します。", "Le camion se gare, l'opérateur pince le câble de mise à la terre jusqu'à 0 kV et relève la rambarde de passerelle."]
    ),
    S(
      ["Connect Bottom-Loading & Vapor Recovery Hoses", "接上底部裝載 API 管與油氣回收線", "Sambungkan Selang API & Pemulihan Uap", "底部APIホース・蒸気回収ライン接続", "Brancher les flexibles API et récupération de vapeurs"],
      ["Color-coded bottom-loading API dry-break hoses lock onto the curbside manifold adaptors while the green vapor recovery return hose connects to capture displaced flammable fumes.", "將分色防呆的底部裝載 API 乾式快速接頭鎖上車側歧管，並接妥綠色油氣回收軟管以密閉捕捉易燃油氣。", "Selang API bottom-loading berkode warna dikunci ke adaptor samping sementara selang pemulihan uap hijau disambungkan.", "色分けされたボトムローディングAPIホースを側方マニホールドへ接続し、緑色の蒸気回収ホースで可燃性蒸気を捕集します。", "Les flexibles API de chargement par le bas et la conduite verte de récupération des vapeurs sont verrouillés au collecteur."]
    ),
    S(
      ["Open Internal Foot Valves & Fill Bottom-Up", "開啟氣動底閥並自下而上裝油", "Buka Katup Kaki & Isi dari Bawah", "緊急底弁開放・ボトムローディング", "Ouvrir les clapets de fond et remplir par le bas"],
      ["The pneumatic actuator lifts all three internal emergency foot valves so fuel fills each compartment smoothly from the bottom up while displaced vapor returns through the green overhead recovery line.", "氣動致動器同時打開三組槽底緊急底閥，燃油自各艙底部平順注入，同時被擠出的油氣經綠色管路密閉回流至油庫。", "Aktuator pneumatik membuka ketiga katup kaki internal sehingga bahan bakar mengisi tiap kompartemen dari bawah sementara uap kembali ke depot.", "空圧アクチュエーターが3室の緊急底弁を開き、底部から穏やかに注油しつつ押し出された蒸気を上部回収管へ戻します。", "L'actionneur pneumatique ouvre les trois clapets de fond pour remplir par le bas tandis que les vapeurs retournent au dépôt."]
    ),
    S(
      ["Drive — Baffles Damp Liquid Surge", "行駛途中防浪擋板抑制液體晃動", "Melaju — Penyekat Redam Guncangan Cairan", "走行中・防波バッフルが液面揺れを抑制", "Rouler — les brise-flots amortissent le ballottement"],
      ["With valves shut and hoses stowed, the tanker accelerates and brakes on the highway while the perforated internal anti-surge baffles break up sloshing waves inside each compartment.", "關閉底閥並收好管路後上路行駛，槽內多孔防浪擋板在加減速與過彎時有效分散並衰減各艙液體的晃動湧浪。", "Dengan katup tertutup dan selang tersimpan, truk melaju di jalan raya sementara penyekat berlubang meredam ombak cairan di tiap kompartemen.", "底弁を閉じて走行中、内部の穴あき防波バッフルが加減速時のスロッシング波を速やかに減衰させます。", "Vannes fermées et flexibles rangés, le camion roule tandis que les brise-flots perforés amortissent le ballottement dans chaque compartiment."]
    ),
    S(
      ["Delivery — PTO Pump & Meter Discharge", "卸油站啟動 PTO 泵與流量計供油", "Pengiriman — Pompa PTO & Meteran Menyalurkan", "配送先・PTOポンプと流量計で荷卸し", "Livraison — dépotage par pompe PTO et compteur"],
      ["At the delivery station, static grounding is re-clipped, the rear delivery hose unreels, and the PTO-driven transfer pump and flow meter discharge fuel smoothly from the compartments.", "抵達卸油站重新夾妥靜電接地後，拉出車尾紅色輸油軟管，由 PTO 動力泵與流量計精準計量並將各艙燃油平順輸出。", "Di stasiun tujuan, grounding dipasang kembali, selang belakang diulur, dan pompa PTO beserta meteran menyalurkan bahan bakar.", "配送先で再び接地後、後部ホースを引き出し、PTO駆動ポンプと流量計で規定量の燃料を正確に荷卸しします。", "À destination, la terre est rebranchée, le flexible arrière déroulé, et la pompe PTO avec compteur assure le dépotage."]
    ),
    S(
      ["Close Valves, Disconnect & Reel In", "關閉底閥、脫開接頭並捲收管線", "Tutup Katup, Lepas & Gulung Semua Jalur", "底弁閉鎖・配管切離し・巻取り収納", "Fermer les vannes, débrancher et enrouler"],
      ["The internal emergency foot valves snap shut, the PTO pump stops, and both the rear discharge hose and static grounding cable reel neatly back inside before departure.", "卸油完畢後氣動底閥自動關閉鎖緊、PTO 泵停止運轉，車尾輸油軟管與靜電接地線依序捲收歸位，準備安全駛離。", "Katup kaki darurat menutup rapat, pompa PTO berhenti, lalu selang buang dan kabel grounding digulung rapi sebelum berangkat.", "緊急底弁を閉じてPTOポンプを停止し、荷卸しホースと静電接地ケーブルをきれいに巻き取って出発準備を完了します。", "Les clapets de fond se referment, la pompe PTO s'arrête et le flexible ainsi que le câble de terre s'enroulent avant le départ."]
    ),
  ],
  parts: {
    tankerCab: P("#dc2626",
      ["Forward-Control Tanker Cab", "槽車前傾駕駛室", "Kabin Truk Tangki", "タンクローリー・キャブ", "Cabine avancée de camion-citerne"],
      ["High-visibility white-and-red forward-control steel cab with panoramic windshield, roof safety beacon, wide mirrors, and front steel bumper.", "高辨識白紅塗裝前傾式鋼製駕駛室，配有全景前擋風玻璃、車頂警示燈、大型後視鏡與重型前鋼保桿。", "Kabin baja putih-merah dengan kaca panorama, lampu suar atap, spion lebar, dan bumper baja depan.", "高視認性の白赤キャブにパノラマフロントガラス、ルーフ警告灯、大型ミラー、鋼製バンパーを備えます。", "Cabine avancée blanche et rouge à pare-brise panoramique, gyrophare de toit, rétroviseurs larges et pare-chocs acier."],
      [["Fuel-tanker cabs route exhaust pipes forward or shield them away from tank fittings so hot metal never meets flammable vapor.", "油槽車排氣管皆經前置或隔熱導流設計，避免高溫排氣口靠近槽體閥件與易燃油氣。", "Knalpot truk tangki bahan bakar diarahkan menjauh dari katup tangki agar panas tidak menyulut uap mudah terbakar.", "燃料タンクローリーの排気管は高温部が可燃性蒸気に近づかないよう前方排気や遮熱処理が施されます。", "L'échappement est déporté et calorifugé loin des vannes afin d'éviter tout contact avec les vapeurs inflammables."]]
    ),
    tankerChassis: P("#475569",
      ["3-Axle Ladder Chassis & Saddle Mounts", "三軸梯形大樑與鞍座支架", "Sasis Tangga 3-Gandar & Dudukan Pelana", "3軸ラダーフレーム・サドル架台", "Châssis-échelle 3 essieux et berceaux"],
      ["Heavy C-channel steel frame with front steer axle, dual-wheel tandem rear drive axles, and four welded structural saddle mounts cradling the elliptical tank.", "重型 C 型鋼梯形大樑搭配前轉向軸、雙胎串聯後驅動軸，以及四組焊接結構鞍座穩穩托住橢圓槽體。", "Rangka baja kanal-C dengan gandar kemudi depan, gandar belakang tandem roda ganda, dan empat dudukan pelana penopang tangki.", "前操舵軸・複輪タンデム後駆動軸と4基の溶接サドル架台で楕円アルミタンクを強固に支持するC形鋼シャシです。", "Châssis en C à essieu avant directeur, tandem arrière jumelé et quatre berceaux soudés portant la citerne elliptique."],
      [["Flexible rubber-bushed saddle mounts let the chassis flex slightly over bumps without cracking the welded aluminum tank shell.", "鞍座支架內嵌彈性橡膠襯套，容許大樑在顛簸路面微幅扭轉而不致拉裂鋁合金槽體焊縫。", "Dudukan pelana berbantalan karet menyerap puntiran sasis agar cangkang tangki aluminium tidak retak.", "サドル架台のゴムマウントが路面凹凸でのフレームねじれを吸収し、アルミタンクの亀裂を防ぎます。", "Les berceaux sur silentblocs absorbent les torsions du châssis pour préserver les soudures de la citerne aluminium."]]
    ),
    ellipticalTank: P("#94a3b8",
      ["Elliptical Aluminum Tank Barrel", "橢圓鋁合金槽體", "Tabung Tangki Aluminium Elips", "楕円アルミタンク胴体", "Citerne elliptique en aluminium"],
      ["Lightweight brushed-aluminum elliptical pressure vessel with dished end heads and circumferential stiffening rings; cutaway window reveals internal compartments and fuel level.", "輕量化拉絲鋁合金橢圓槽體，附碟形封頭與環向加強箍，並以半透明剖視窗清晰呈現內部隔艙與液位動態。", "Tabung aluminium elips ringan dengan tutup cembung dan cincin penguat; jendela potong menampilkan kompartemen serta level cairan.", "鏡板と補強リングを備えた軽量楕円アルミタンク胴体で、カットアウェイ窓から内部隔壁と液面を観察できます。", "Citerne elliptique légère en aluminium brossé à fonds bombés et cerces de renfort, avec vue en coupe sur les compartiments."],
      [["Aluminum tank barrels save several tons over steel, allowing higher legal fuel payloads while naturally resisting corrosion.", "鋁合金槽體較鋼槽減重數公噸，可載運更多合法油量且具備優異抗蝕能力。", "Tangki aluminium jauh lebih ringan daripada baja sehingga kapasitas muat bahan bakar lebih besar dan tahan karat.", "アルミ製タンクは鋼製より数トン軽く、耐食性に優れるうえ積載量を大幅に増やせます。", "L'aluminium fait gagner plusieurs tonnes de tare par rapport à l'acier tout en résistant naturellement à la corrosion."]]
    ),
    baffleCompartments: P("#f59e0b",
      ["Internal Bulkheads & Anti-Surge Baffles", "內部隔艙壁與防浪擋板", "Sekat Kompartemen & Penyekat Anti-Gelombang", "内部隔壁・防波バッフル", "Cloisons internes et brise-flots"],
      ["Two solid bulkheads dividing three independent fuel compartments plus perforated anti-surge baffle plates that damp liquid sloshing during braking and turns.", "兩道實心隔艙壁將槽體分為三個獨立油艙，各艙內設多孔防浪擋板以緩衝行駛與急煞時的液體湧動。", "Dua sekat kokoh membagi tiga kompartemen terpisah ditambah pelat penyekat berlubang yang meredam guncangan cairan.", "3つの独立タンク室を分ける2枚の隔壁と、制動・旋回時の液面スロッシングを抑える穴あき防波バッフルです。", "Deux cloisons étanches formant trois compartiments dotés de brise-flots perforés amortissant le ballottement."],
      [["Separate compartments let one tanker deliver regular gasoline, premium fuel, and diesel in a single trip without cross-contamination.", "多隔艙設計讓一趟槽車即可同時運送 92、95 無鉛汽油與柴油，絕不互相混油。", "Kompartemen terpisah memungkinkan satu truk mengangkut beberapa jenis bahan bakar sekaligus tanpa tercampur.", "独立した隔壁構造により、1台でレギュラー・ハイオク・軽油を混載せずに同時配送できます。", "Les compartiments indépendants permettent de livrer plusieurs carburants lors d'une seule tournée sans mélange."]]
    ),
    topManholes: P("#cbd5e1",
      ["Top Manhole Domes & P/V Vents", "槽頂人孔蓋與呼吸安全閥", "Tutup Manhole Atas & Katup P/V", "上部マンホール蓋・呼吸弁", "Trous d'homme supérieurs et soupapes P/V"],
      ["Three hinged circular manhole inspection domes along the tank crown fitted with pressure/vacuum relief vents and rollover protection coaming rails.", "設於槽頂中央的三組鉸鏈人孔檢修蓋，整合正負壓呼吸安全閥與防翻覆護欄圍緣。", "Tiga kubah manhole berengsel di puncak tangki lengkap dengan katup pelepas tekanan/vakum dan rel pelindung guling.", "タンク頂部の3基のヒンジ式マンホール蓋に、圧力・真空安全弁（P/Vベント）と横転保護コーミングを備えます。", "Trois dômes de visite articulés munis de soupapes pression/dépression et de rails de protection anti-retournement."],
      [["Rollover coaming rails stand taller than the manhole domes so valves cannot shear off even if a tanker tips onto its roof.", "槽頂防翻覆護欄圍緣高於人孔蓋與呼吸閥，即使發生側翻也能保護閥件不致剪斷外洩。", "Rel pelindung guling lebih tinggi dari kubah manhole agar katup tidak patah saat truk terguling.", "横転保護コーミングはマンホールより高く作られ、万一の横転時にも安全弁の破損と漏洩を防ぎます。", "Les rails de protection dépassent les dômes afin de protéger les soupapes en cas de retournement."]]
    ),
    catwalkHandrail: P("#eab308",
      ["Top Catwalk & Fold-Up Handrail", "車頂檢修走道與折疊護欄", "Jalur Jalan Atas & Pagar Lipat", "上部キャットウォーク・折りたたみ手すり", "Passerelle supérieure et rambarde pliante"],
      ["Anti-slip perforated aluminum walkway along the tank shoulder reached by a rear ladder, guarded by a pneumatic fold-up safety handrail.", "沿槽頂肩部延伸的防滑鋁製檢修走道與車尾爬梯，配有可隨裝卸作業自動升起收摺的氣動安全護欄。", "Jalur jalan aluminium anti-selip di bahu atas tangki dengan tangga belakang dan pagar pengaman lipat pneumatik.", "後部梯子から昇る滑り止めアルミ歩廊と、作業時に空圧で立ち上がる折りたたみ式安全手すりです。", "Passerelle antidérapante en aluminium desservie par l'échelle arrière et sécurisée par une rambarde pneumatique pliante."],
      [["Interlocks apply the tanker's parking brakes automatically whenever the fold-up safety handrail is raised so the truck cannot move with someone on top.", "安全護欄升起時連鎖裝置會自動鎖定駐車煞車，防止有人在車頂檢修時誤開車輛。", "Sistem interlock otomatis mengunci rem parkir saat pagar lipat naik agar truk tidak bergerak ketika teknisi di atas.", "手すりを展開すると駐車ブレーキが自動インターロックされ、上部作業中の誤発進を防ぎます。", "Un verrouillage serre automatiquement le frein de parc dès que la rambarde est relevée."]]
    ),
    bottomLoadApi: P("#0284c7",
      ["Bottom-Loading API Couplers & Hoses", "底部裝載 API 快速接頭與軟管", "Kopler API Bottom-Loading & Selang", "底部APIカプラ・積込ホース", "Coupleurs API de chargement par le bas"],
      ["Three color-coded curbside API dry-break bottom-loading adaptors and connecting depot hoses allowing fast, drip-free compartment filling from ground level.", "位於車側底部的三組分色 API 乾式快速裝載接頭與站內軟管，讓操作員在地面即可高速無滴漏完成裝油。", "Tiga adaptor API dry-break berkode warna di sisi bawah beserta selang depot untuk pengisian cepat bebas tetesan dari permukaan tanah.", "地上から安全かつ無漏洩で高速積込できる、色分けされた3口のAPIドライ・ブレイクカプラと積込ホースです。", "Trois coupleurs API à rupture sèche codés par couleur permettant un remplissage rapide et sans goutte depuis le sol."],
      [["Optical overfill sensors inside each dome cut off the depot loading pump automatically in milliseconds if fuel ever reaches 95% full.", "各艙頂皆配有光學防溢感測器，液位達 95% 時能在毫秒內自動切斷油庫裝油泵防止溢流。", "Sensor optik anti-luap di tiap kubah memutus pompa depot dalam hitungan milidetik jika cairan mencapai 95%.", "各室の光学式過充填防止センサーが液面95%で瞬時に積込ポンプを自動停止させます。", "Des sondes optiques anti-débordement coupent instantanément les pompes du dépôt dès 95 % de remplissage."]]
    ),
    internalFootValves: P("#f97316",
      ["Internal Emergency Foot Valves", "槽底緊急底閥與氣動致動器", "Katup Kaki Darurat Internal", "緊急遮断底弁・空圧アクチュエーター", "Clapets de fond d'urgence pneumatiques"],
      ["Three fail-closed internal emergency foot valves recessed inside the bottom sumps of each compartment, opened by a curbside pneumatic master actuator.", "埋設於各油艙底部的三組常閉式緊急底閥，由車側氣動主致動器集中開啟並具撞擊剪斷保護。", "Tiga katup kaki darurat fail-closed di dasar tiap kompartemen yang dibuka melalui aktuator pneumatik sisi jalan.", "各タンク室底面に内蔵された3基のフェイルクローズ緊急底弁で、側方の空圧アクチュエーターで一括開閉します。", "Trois clapets de fond d'urgence à fermeture automatique logés sous chaque compartiment et pilotés par air comprimé."],
      [["If air pressure is lost or a fusible fire link melts, heavy springs slam every internal foot valve shut automatically to trap fuel inside the tank.", "一旦氣壓失壓或火災熔斷片熔解，強力彈簧會立即將所有槽底閥關閉，把燃油牢牢鎖在槽內。", "Jika tekanan udara hilang atau sekring panas meleleh, pegas kuat otomatis menutup semua katup kaki agar bahan bakar tak bocor.", "空圧喪失や火災時のヒューズ溶断時には、強力ばねが全底弁を自動閉鎖して燃料漏洩を防ぎます。", "En cas de perte d'air ou d'incendie, des ressorts puissants referment instantanément tous les clapets de fond."]]
    ),
    vaporRecovery: P("#16a34a",
      ["Vapor Recovery Line & Return Hose", "油氣回收管路與迴流軟管", "Jalur Pemulihan Uap & Selang Balik", "蒸気回収配管・リターンホース", "Circuit de récupération des vapeurs"],
      ["Closed-loop green vapor collection header connecting all top compartment vents down to a curbside vapor coupler and return hose back to the depot.", "串聯槽頂各艙油氣閥並引導至車側接頭的綠色密閉油氣回收管路與軟管，將易燃油氣完全送回油庫。", "Pipa hijau tertutup yang menghubungkan ventilasi atas semua kompartemen ke kopler uap samping dan selang balik depot.", "上部ベントから側方カプラへ繋がる緑色の密閉蒸気回収配管で、積込時に押し出される可燃性蒸気を油槽所へ戻します。", "Collecteur vert en boucle fermée ramenant les vapeurs inflammables déplacées du sommet des compartiments vers le dépôt."],
      [["Closed-loop vapor recovery prevents over 98% of volatile hydrocarbon fumes from escaping into the air during fuel loading.", "密閉油氣回收系統在裝油時可阻隔超過 98% 的揮發性碳氫化合物逸散至大氣中。", "Pemulihan uap tertutup mencegah lebih dari 98% uap hidrokarbon terlepas ke udara saat pengisian.", "密閉式の蒸気回収により、積込時の揮発性炭化水素ガスの大気放出を98%以上削減します。", "La récupération en boucle fermée évite le rejet dans l'air de plus de 98 % des vapeurs d'hydrocarbures."]]
    ),
    groundingReel: P("#facc15",
      ["Static Grounding Reel & Clamp", "靜電接地捲盤與接地夾", "Gulungan Kabel Grounding & Penjepit", "静電接地リール・アースクランプ", "Enrouleur de mise à la terre et pince"],
      ["Spring-rewind yellow static grounding cable reel mounted on the side chassis with a green conductive wire and heavy alligator clamp for depot earth posts.", "裝於車側大樑的黃色彈簧自動捲收接地捲盤，附綠色導線與重型接地夾以連接站內接地樁。", "Gulungan kabel grounding kuning pegas balik di sisi sasis dengan kawat hijau dan penjepit buaya untuk tiang bumi.", "側方フレームに取り付けられた自動巻取り式アースリールと導電ケーブル、油槽所アース棒用クランプです。", "Enrouleur jaune à rappel par ressort équipé d'un câble conducteur vert et d'une pince crocodile de mise à la terre."],
      [["Flowing fuel generates thousands of volts of electrostatic charge; bonding the truck to earth equalizes potential before any hose opens.", "高速流動的燃油會產生數千伏特靜電，裝卸前先接地可平衡電位，杜絕靜電火花引燃風險。", "Aliran bahan bakar menghasilkan ribuan volt muatan elektrostatik; grounding menyamakan potensial sebelum selang dibuka.", "燃料の流動は数千ボルトの静電気を生むため、ホース接続前のアース接地が着火防止の必須手順です。", "L'écoulement du carburant génère des milliers de volts ; la mise à la terre élimine tout risque d'étincelle."]]
    ),
    ptoPumpCabinet: P("#2563eb",
      ["Rear PTO Transfer Pump, Meter & Hose Reel", "車尾 PTO 輸油泵、流量計與軟管捲盤", "Pompa Transfer PTO, Meteran & Gulungan Selang", "後部PTOポンプ・流量計・ホースリール", "Pompe PTO, compteur et enrouleur arrière"],
      ["Rear steel equipment cabinet housing the transmission PTO-driven rotary fuel pump, precision flow meter display, and red delivery hose reel.", "位於槽尾下方的鋼製作業機櫃，整合變速箱 PTO 旋轉輸油泵、精密流量計顯示器與紅色卸油軟管捲盤。", "Kabinet peralatan belakang berisi pompa putar penggerak PTO, layar meteran aliran presisi, dan gulungan selang pengiriman merah.", "タンク後部下の鋼製キャビネット内に、PTO駆動ロータリーポンプ・精密流量計・赤色荷卸しホースリールを収めます。", "Coffret arrière en acier abritant la pompe rotative sur prise de force, le compteur volumétrique et l'enrouleur rouge."],
      [["Positive-displacement meters inside the rear cabinet measure delivered fuel to within 0.2% accuracy and print delivery tickets.", "機櫃內的容積式精密流量計計量精度可達 0.2% 以內，並可直接列印交油憑證。", "Meteran perpindahan positif di kabinet belakang mengukur volume pengiriman dengan akurasi 0,2%.", "後部キャビネット内の容積式流量計は誤差0.2%以内の高精度で荷卸し量を計量します。", "Le compteur volumétrique mesure le carburant livré avec une précision de 0,2 %."] ]
    ),
    safetyPlacards: P("#ef4444",
      ["Hazard Placards, Extinguishers & Underride Guard", "危險品標示牌、滅火器箱與防捲入護桿", "Plakat Bahaya, Pemadam & Pelindung Kolong", "危険物標識・消火器箱・突入防止装置", "Plaques danger, extincteurs et barre anti-encastrement"],
      ["Diamond UN 1203 Flammable hazard placards on sides and rear, twin chassis-mounted red fire extinguisher boxes, and heavy yellow rear underride bumper guard.", "車側與車尾的菱形 UN 1203 易燃危險品標示牌、車架雙側紅色滅火器箱，以及尾端重型黃色防捲入保護桿。", "Plakat bahaya berlian UN 1203 di samping dan belakang, dua kotak pemadam kebakaran merah, serta bumper pelindung belakang.", "側面・後部のUN 1203引火性危険物標識、左右の赤い消火器収納箱、後部の黄色い突入防止バンパーです。", "Plaques losange UN 1203 Inflammable, deux coffrets d'extincteurs rouges et barre anti-encastrement arrière jaune."],
      [["UN 1203 on a red diamond placard immediately tells firefighters the cargo is gasoline so they deploy foam rather than plain water.", "紅色菱形牌上的 UN 1203 編號讓消防人員一眼辨識載運汽油，立即採用化學泡沫而非純水滅火。", "Kode UN 1203 pada plakat merah memberi tahu pemadam bahwa muatannya bensin agar memakai busa khusus.", "赤い菱形標識のUN 1203はガソリン積載を示し、消防隊が水ではなく泡消火剤を選ぶ判断材料となります。", "Le code UN 1203 indique immédiatement aux secours qu'il s'agit d'essence nécessitant une extinction à la mousse."]]
    ),
  },
};


// v110: Transportation — municipal Type-1 pumper fire engine (水箱消防車)
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("pumperFireEngine")) cat.mechanisms.push("pumperFireEngine");
}
MECHS.pumperFireEngine = {
  icon: "🚒", color: "#dc2626",
  name: L(
    "Water Tank Fire Engine (Type-1 Pumper)",
    "水箱消防車（市政第一型泵浦車）",
    "Mobil Pemadam Tangki Air (Pumper Tipe-1)",
    "水槽付消防ポンプ自動車（タンク車）",
    "Fourgon pompe-tonne (FPT)"
  ),
  summary: L(
    "A municipal Type-1 pumper fire engine is the frontline firefighting apparatus built to deliver immediate pressurized water before a hydrant is even connected. Driven by a split-shaft PTO under the midship pump house, its two-stage centrifugal fire pump draws water from an onboard baffled polypropylene booster tank while a rotary-vane priming pump evacuates trapped air so the impellers can pressurize the volute. Firefighters pull preconnected crosslay attack lines to douse flames immediately, couple a large-diameter hydrant supply hose to refill the tank continuously, and open the roof deck gun for high-volume master streams.",
    "市政第一型水箱消防車是火場第一線主力救災車輛，即使尚未接上消防栓也能立即出水搶救。車腹分軸式動力輸出軸（PTO）驅動中置雙級離心消防泵，先由旋片式引水真空泵抽除蝸殼內空氣，再從車載聚丙烯防浪水箱吸水並迅速加壓。消防員可先拉出橫置預接快攻水帶射水壓制火勢，再接上路旁消防栓大口徑供水帶持續補水，必要時更可啟動車頂主水砲噴出每分鐘數千公升的強勁主水柱。",
    "Mobil pemadam tangki air Tipe-1 adalah armada pemadam garis depan yang mampu menyemprotkan air bertekanan segera setelah tiba di lokasi. Melalui PTO poros terpisah di bagian tengah, pompa sentrifugal dua tahap menarik air dari tangki polipropilena berpenyekat sementara pompa priming membuang udara agar impeler dapat memberi tekanan penuh. Petugas menarik selang crosslay untuk memadamkan api seketika, menyambung selang hidran untuk mengisi ulang tangki, dan mengoperasikan meriam atap untuk semprotan masif.",
    "水槽付消防ポンプ自動車は、消火栓への接続前でも即座に放水できる第一線の主力消防車両です。車体中央のスプリットシャフトPTOで2段遠心消防ポンプを駆動し、真空プライミングポンプで空気を排出した後、防波板付きポリプロピレン水槽から吸水・加圧します。隊員はプリコネクトのクロスレイホースで即応放水し、消火栓から大口径ホースで補給しながら、屋根上の放水銃で大量放水を行います。",
    "Le fourgon pompe-tonne (FPT) municipal est l'engin de première intervention conçu pour attaquer le feu sans attendre le raccordement à un poteau d'incendie. Entraînée par une prise de force à arbre divisé, sa pompe centrifuge bi-étagée puise dans une citerne en polypropylène cloisonnée après amorçage par pompe à palettes. Les pompiers déploient les lances préconnectées pour noyer le foyer, raccordent un gros tuyau au poteau d'incendie pour réalimenter la cuve, puis activent la lance monitor de toit."
  ),
  facts: [
    L(
      "A split-shaft PTO redirects 100% of engine torque from the rear drive axle straight into the midship centrifugal pump while the truck remains stationary.",
      "分軸式 PTO 可在車輛停妥後將引擎 100% 扭力從後驅動軸切換至中置離心消防泵，提供穩定高壓大流量出水。",
      "PTO poros terpisah mengalihkan 100% torsi mesin dari gandar belakang langsung ke pompa sentrifugal tengah saat truk berhenti.",
      "スプリットシャフトPTOは停車時にエンジン出力を後輪から中置消防ポンプへ100%切り替え、大流量・高圧放水を維持します。",
      "La prise de force à arbre divisé bascule 100 % du couple moteur de l'essieu arrière vers la pompe centrifuge centrale à l'arrêt."
    ),
    L(
      "Two-stage centrifugal pumps switch between high-volume parallel mode and high-pressure series mode, reaching 3,800 L/min at 10–12 bar.",
      "雙級離心消防泵可在並聯大流量與串聯高揚程模式間切換，輕鬆達到每分鐘 3,800 公升、10–12 巴的強大出水能力。",
      "Pompa sentrifugal dua tahap beralih antara mode volume tinggi paralel dan tekanan tinggi seri hingga 3.800 L/menit pada 10–12 bar.",
      "2段遠心ポンプは並列（大流量）と直列（高圧）を切り替え、10〜12バールで毎分3,800リットルの放水を実現します。",
      "Une pompe centrifuge bi-étagée alterne entre mode parallèle (grand débit) et série (haute pression), jusqu'à 3 800 L/min à 10–12 bar."
    ),
    L(
      "Electronic pressure governors automatically throttle engine RPM whenever a nozzle shuts, preventing dangerous pressure spikes in active attack hoses.",
      "電子穩壓調速器會在任一瞄子關閉時自動調降引擎轉速，防止其餘運作中的進攻水帶出現危險水錘與超壓。",
      "Governor tekanan elektronik otomatis menurunkan RPM mesin saat nosel ditutup, mencegah lonjakan tekanan berbahaya pada selang aktif.",
      "電子圧力ガバナはノズル閉鎖時に自動でエンジン回転数を制御し、他系統のホースへの危険な圧力急上昇を防ぎます。",
      "Le régulateur de pression électronique ajuste instantanément le régime moteur à la fermeture d'une lance, évitant tout coup de bélier."
    ),
  ],
  analogy: L(
    "Think of a Type-1 pumper fire engine as a mobile neighborhood water tower bolted to a high-pressure turbo-pump: it brings its own 2,800-liter starter reservoir to douse flames in seconds, then plugs into the street hydrant like a relay runner taking the baton so the roof water cannon never runs dry.",
    "把水箱消防車想像成一座裝在輪子上的行動蓄水塔加高壓渦輪泵：抵達現場的幾秒內就能靠自帶的 2,800 公升水箱先撲滅火勢，緊接著像接力賽接棒一樣接上街角消防栓持續補水，讓車頂主水砲火力永不中斷。",
    "Bayangkan mobil pemadam tangki air seperti menara air berjalan yang dipadukan dengan pompa turbo bertekanan tinggi: membawa cadangan 2.800 liter sendiri untuk serangan detik pertama, lalu menyambung ke hidran jalan agar meriam atap tidak pernah kehabisan air.",
    "水槽付消防ポンプ車は、高圧ターボポンプを備えた移動式給水塔のような存在です。到着直後は内蔵の2,800リットル水槽で即座に初期消火を行い、続けて街角の消火栓へ接続して給水リレーを繋ぐことで、放水銃の水勢を絶やさず維持します。",
    "Voyez le fourgon pompe-tonne comme un château d'eau mobile couplé à une turbopompe haute pression : sa réserve de 2 800 litres attaque le feu dès la première seconde, puis le raccordement au poteau d'incendie prend le relais sans jamais interrompre le jet."
  ),
  glossary: [
    ["分軸式 PTO", "split-shaft PTO", "置於傳動軸中段、可將引擎動力完全切換至消防泵的變速取力箱", "mid-driveline gearbox redirecting engine power from rear wheels to the fire pump"],
    ["雙級離心消防泵", "two-stage centrifugal pump", "具兩組青銅葉輪、可切換高流量或高壓模式的車載主消防泵", "fire pump with twin impellers switchable between high-volume and high-pressure modes"],
    ["引水排氣（真空引水）", "priming", "以真空泵抽除離心泵蝸殼空氣、使水充滿葉輪入口以建立水壓的過程", "evacuating air from the pump volute so water fills the impeller eye"],
    ["聚丙烯防浪水箱", "polypropylene booster tank", "耐腐蝕且內建多孔防浪板的車載蓄水箱，供火場初期即刻出水", "corrosion-proof baffled onboard water tank supplying immediate attack flow"],
    ["橫置預接快攻水帶", "crosslay preconnect", "橫放於泵室上方、已接妥出水口與瞄子可拉出即用的進攻水帶", "transverse preconnected attack hose ready to pull and flow immediately"],
    ["電子穩壓調速器", "pressure governor", "自動感測出水壓力並調整引擎轉速以防止水帶超壓的電子控制器", "controller regulating engine RPM to hold steady discharge pressure"],
    ["大口徑進水吸口", "steamer suction intake", "泵浦側面 150 mm 大口徑接頭，供連接硬式吸水管或消防栓供水帶", "150 mm side intake coupling for hard suction or hydrant supply hose"],
    ["車頂主水砲", "deck gun / monitor", "裝於車頂、可旋轉仰角並噴出每分鐘數千公升主水柱的高流量水砲", "roof-mounted swiveling master-stream water cannon"],
    ["水箱補水管", "tank-fill line", "將消防栓進入泵浦的壓力水導入水箱以維持滿水位的回流管路", "recirculation line refilling the onboard tank from hydrant supply"],
    ["捲簾式器材箱門", "roll-up compartment door", "垂直向上收捲的鋁合金器材箱門，不佔據狹窄巷道空間", "vertically retracting aluminum shutter enclosing firefighting tools"],
  ],
  steps: [
    S(
      ["Arrive, Set Brake & Engage Split-Shaft PTO", "抵達停車、拉手煞車並接合分軸式 PTO", "Tiba, Rem Parkir & Aktifkan PTO", "到着・駐車ブレーキ・PTO連結", "Arrivée, frein de parc et prise de force"],
      ["The pumper rolls up to the fire scene with warning lights flashing, sets the parking brake, and shifts the split-shaft PTO to couple engine torque to the midship fire pump.",
       "水箱消防車閃爍警示燈抵達火場並拉緊駐煞車，切換分軸式 PTO 將引擎動力從後輪完全轉接至中置消防泵。",
       "Mobil pemadam tiba dengan lampu sirene menyala, mengunci rem parkir, lalu memindahkan PTO poros terpisah untuk memutar pompa tengah.",
       "消防車が警光灯を点滅させて到着し、駐車ブレーキを掛けてスプリットシャフトPTOを中置消防ポンプへ連結します。",
       "Le fourgon arrive gyrophares allumés, serre le frein de parc et enclenche la prise de force à arbre divisé vers la pompe centrale."]
    ),
    S(
      ["Open Tank-to-Pump & Prime Volute", "開啟水箱進水閥並進行真空引水加壓", "Buka Katup Tangki & Priming Pompa", "水槽弁開放・真空プライミング加圧", "Ouverture citerne et amorçage pompe"],
      ["The operator opens the tank-to-pump valve while the rotary-vane priming pump evacuates trapped air, letting the spinning bronze impellers pressurize the volute to ten bar.",
       "操作員開啟水箱至泵浦進水閥，旋片式引水真空泵同步排出蝸殼空氣，雙青銅葉輪高速旋轉將泵腔加壓至 10 巴。",
       "Operator membuka katup tangki-ke-pompa sementara pompa priming membuang udara, sehingga impeler perunggu memberi tekanan 10 bar pada volute.",
       "水槽からポンプへの弁を開き、真空プライミングポンプで空気を抜くと、青銅インペラが回転して蝸殻内を10バールに加圧します。",
       "L'opérateur ouvre la vanne citerne-pompe tandis que la pompe d'amorçage chasse l'air, permettant aux roues en bronze de pressuriser la volute à 10 bar."]
    ),
    S(
      ["Pull Crosslay & Flow Water from Tank", "拉出橫置預接水帶並由水箱出水射水", "Tarik Selang Crosslay & Semprot Air", "クロスレイ展開・水槽から初期放水", "Déploiement lance préconnectée"],
      ["Firefighters pull the preconnected crosslay hose off the midship tray and open the brass nozzle to douse the fire immediately as the cutaway tank level visibly drops.",
       "消防員迅速拉出泵室上方的預接橫置快攻水帶並開啟瞄子射水，剖面可見車載聚丙烯水箱液位隨出水穩定下降。",
       "Petugas menarik selang crosslay prahubung dan membuka nosel kuningan untuk menyemprot api sementara ketinggian air tangki tampak turun.",
       "隊員がプリコネクトのクロスレイホースを引き出して放水を開始し、カットモデルの水槽水位が徐々に低下します。",
       "Les pompiers déploient la lance préconnectée et ouvrent le jet pour noyer le foyer tandis que le niveau de la citerne baisse visiblement."]
    ),
    S(
      ["Connect Hydrant Supply & Refill Tank", "接上消防栓供水帶並同步回補水箱", "Sambung Hidran & Isi Ulang Tangki", "消火栓接続・水槽への継続補給", "Raccordement poteau et réalimentation"],
      ["A large-diameter yellow supply hose couples the curbside hydrant to the side intake, boosting suction pressure and opening the tank-fill line to top up the booster tank.",
       "隊員將黃色大口徑供水帶由路旁消防栓接上側面進水吸口，進水壓力上升並開啟水箱補水管將水箱重新補滿。",
       "Selang kuning berdiameter besar menghubungkan hidran jalan ke saluran masuk samping, menaikkan tekanan dan mengisi ulang tangki air.",
       "街角の消火栓から大口径黄色ホースを吸水口へ接続し、水圧を確保しながら水槽補給ラインを開いて満水へ戻します。",
       "Un gros tuyau jaune relie le poteau d'incendie à l'aspiration latérale, augmentant la pression et réalimentant la citerne en continu."]
    ),
    S(
      ["Deck Gun Master Stream", "啟動車頂主水砲大流量射水", "Semprotan Masif Meriam Atap", "屋根上放水銃による大量放水", "Jet massif de la lance monitor"],
      ["With continuous hydrant supply established, the elevated roof deck gun pivots and unleashes a 3,800 L/min master stream to knock down heavy structural flames.",
       "在消防栓穩定供水支援下，車頂主水砲升起擺動並噴出每分鐘 3,800 公升的巨量主水柱，強力壓制猛烈結構火勢。",
       "Dengan pasokan hidran stabil, meriam atap berputar dan menembakkan semprotan utama 3.800 L/menit untuk memadamkan api besar.",
       "消火栓からの安定給水を受け、屋根上の放水銃が旋回しながら毎分3,800リットルの強力主水流で大規模火災を制圧します。",
       "Alimentée en continu par le poteau, la lance monitor de toit pivote et projette un jet massif de 3 800 L/min sur le foyer principal."]
    ),
    S(
      ["Shut Down, Drain & Repack Hose", "關閉閥門、洩壓排水並收回水帶", "Matikan Pompa, Kuras & Gulung Selang", "放水停止・排水・ホース格納", "Arrêt, purge et repli des tuyaux"],
      ["Discharge valves close, the twin impellers coast down, pump drains bleed residual water, and both the hydrant line and crosslay hose repack neatly before PTO disengagement.",
       "逐一關閉各出水閥，雙葉輪減速停轉並開啟排水閥洩除殘水，收回消防栓供水帶與快攻水帶後解除 PTO 準備返隊。",
       "Katup keluar ditutup, impeler melambat, saluran kuras membuang sisa air, lalu selang hidran dan crosslay dikemas rapi sebelum PTO dilepas.",
       "放水弁を閉じてインペラを停止し、残水をドレン排出してから消火栓ホースとクロスレイを格納し、PTOを解除します。",
       "Les vannes se ferment, les roues ralentissent, les purges évacuent l'eau résiduelle et les tuyaux sont repliés avant de débrayer la prise de force."]
    ),
  ],
  parts: {
    pumperCab: P("#dc2626",
      ["Crew Cab & Roof Light Bar", "雙排乘員室與車頂警示燈排", "Kabin Kru & Lampu Sirene", "ダブルキャブ・警光灯", "Cabine double et rampe lumineuse"],
      ["Four-door municipal fire crew cab with panoramic windshield, reflective safety stripe, chrome siren bumper, and flashing red-blue LED light bar.",
       "四門市政消防雙排乘員室，配備全景擋風玻璃、白色反光安全條、鍍鉻警笛保險桿與車頂紅藍閃爍 LED 警示燈排。",
       "Kabin kru empat pintu dengan kaca panorama, garis reflektif, bumper sirene krom, dan lampu LED merah-biru di atap.",
       "パノラマ窓、反射ライン、サイレン付きクロームバンパー、赤青LED警光灯を備えた4ドア消防ダブルキャブです。",
       "Cabine double municipale à quatre portes avec pare-brise panoramique, bande réfléchissante, sirène et rampe LED rouge-bleu."],
      [["Integrated SCBA breathing-apparatus brackets in the rear seats let firefighters strap on air packs while en route to the scene.",
        "後排座椅內建空氣呼吸器（SCBA）快拆背架，讓消防員在出勤途中就能完成著裝。",
        "Braket alat bantu pernapasan SCBA di kursi belakang memudahkan petugas bersiap selama perjalanan.",
        "後部座席に空気呼吸器（SCBA）用ブラケットを内蔵し、出動中に装着を完了できます。",
        "Les supports ARI intégrés aux sièges arrière permettent aux pompiers de s'équiper pendant le trajet."]]
    ),
    pumperChassis: P("#334155",
      ["Ladder Frame Chassis & Split-Shaft PTO", "梯形車架底盤與分軸式 PTO", "Sasis Tangga & PTO Poros Terpisah", "はしごフレーム・スプリットシャフトPTO", "Châssis-échelle et prise de force"],
      ["Heavy C-channel steel ladder frame with steering front axle, dual-wheel rear drive axle, and mid-driveline split-shaft PTO gearbox.",
       "高剛性 C 型鋼梯形大樑底盤，搭配前轉向軸、後雙胎驅動軸與設於傳動軸中段的分軸式 PTO 取力箱。",
       "Rangka tangga baja kanal-C berat dengan gandar kemudi depan, gandar ganda belakang, dan kotak PTO poros terpisah di tengah.",
       "高剛性Cチャンネル鋼製はしごフレームに前操舵軸、後ダブルタイヤ駆動軸、中置スプリットシャフトPTOを搭載します。",
       "Châssis-échelle en acier haute résistance avec essieu avant directeur, jumelage arrière et boîtier de prise de force à arbre divisé."],
      [["Shifting the split-shaft PTO disconnects the rear wheels and locks the transmission in direct drive to spin the fire pump reliably.",
        "接合分軸式 PTO 會切斷後輪驅動並將變速箱鎖定於直接檔，穩定輸出動力給中置消防泵。",
        "Mengaktifkan PTO poros terpisah memutus roda belakang agar transmisi langsung memutar pompa pemadam.",
        "スプリットシャフトPTO連結時は後輪駆動を切り離し、変速機直結で消防ポンプを安定駆動します。",
        "L'enclenchement de la prise de force désaccouple les roues arrière et entraîne directement la pompe."]]
    ),
    waterTank: P("#0284c7",
      ["Polypropylene Water Tank & Baffles", "聚丙烯防浪水箱與內隔板", "Tangki Air Polipropilena & Penyekat", "防波板付きポリプロピレン水槽", "Citerne polypropylène cloisonnée"],
      ["2,800-liter corrosion-proof polypropylene booster tank with cutaway side window revealing perforated anti-slosh baffles and live water level.",
       "2,800 公升耐腐蝕聚丙烯車載蓄水箱，側面剖面視窗清楚展示內部多孔防浪隔板與即時水量變化。",
       "Tangki air polipropilena tahan karat 2.800 liter dengan jendela potong yang memperlihatkan penyekat anti-goncangan dan level air.",
       "2,800リットルの耐食ポリプロピレン水槽。側面のカット窓から多孔防波板とリアルタイムの水位変化を確認できます。",
       "Citerne anticorrosion de 2 800 L en polypropylène avec fenêtre en coupe montrant les cloisons anti-ballottement et le niveau d'eau."],
      [["Internal longitudinal and transverse baffles break up liquid surge so the pumper corners safely at emergency response speeds.",
        "內部縱橫多孔防浪隔板可有效打散水體晃動，讓滿載消防車高速過彎依然保持穩定。",
        "Penyekat berlubang di dalam tangki meredam gelombang air agar truk tetap stabil saat menikung cepat.",
        "内部の多孔防波板が水の揺れを抑え、満水時の緊急走行でも安定したコーナリングを保ちます。",
        "Les cloisons internes perforées cassent le ballottement de l'eau pour sécuriser les virages en intervention."]]
    ),
    midshipPump: P("#d97706",
      ["Midship Two-Stage Centrifugal Fire Pump", "中置雙級離心消防泵", "Pompa Sentrifugal 2-Tahap Tengah", "中置2段遠心消防ポンプ", "Pompe centrifuge bi-étagée"],
      ["Cutaway volute casing mounted behind the cab housing twin spinning bronze impellers driven directly by the split-shaft PTO.",
       "位於駕駛室後方的半透明剖面蝸殼，內藏由分軸式 PTO 直接驅動的雙級青銅葉輪，可快速將消防水加壓送出。",
       "Rumah volute terpotong di belakang kabin yang menampung dua impeler perunggu berputar langsung digerakkan oleh PTO tengah.",
       "キャブ後方に配置されたカットモデル蝸殻。スプリットシャフトPTO直結の2段青銅インペラが高速回転して水を昇圧します。",
       "Volute en coupe derrière la cabine abritant deux roues centrifuges en bronze entraînées directement par la prise de force centrale."],
      [["A transfer valve routes water through both impellers in parallel for maximum volume or in series for high-rise pressure.",
        "切換閥可讓水流以並聯方式通過雙葉輪換取最大流量，或以串聯方式大幅提升高樓救災揚程。",
        "Katup transfer mengarahkan air secara paralel untuk debit besar atau seri untuk tekanan tinggi.",
        "切替弁により2枚のインペラを並列（大流量）または直列（高圧）に切り替えて運用できます。",
        "Une vanne de transfert oriente l'eau en parallèle pour le grand débit ou en série pour la haute pression."]]
    ),
    pumpPanel: P("#64748b",
      ["Pump Panel, Valves & Pressure Governor", "消防泵控制面板、閥桿與穩壓器", "Panel Pompa, Katup & Governor Tekanan", "ポンプ操作盤・放水弁・圧力ガバナ", "Panneau de commande et régulateur"],
      ["Side brushed-stainless operator console with compound intake gauge, master discharge gauge, color-coded valve T-handles, and electronic pressure governor.",
       "車側不鏽鋼消防泵操作面板，整合進水複合錶、總出水壓力錶、分色 T 型出水閥拉桿與電子穩壓調速器。",
       "Konsol operator baja tahan karat di sisi truk dengan pengukur hisap, pengukur keluar, tuas katup berwarna, dan governor tekanan elektronik.",
       "側面のステンレス製操作盤。連成計・圧力計・色分けされた放水弁ハンドル・電子圧力ガバナを集約しています。",
       "Pupitre latéral en inox regroupant manovacuomètre, manomètre de refoulement, vannes à code couleur et régulateur électronique."],
      [["Color-coded valve handles match each hose line's color so the engineer never opens or closes the wrong attack line under pressure.",
        "分色閥桿與各條進攻水帶顏色一一對應，讓司機在緊張火場中絕不會誤開或誤關水路。",
        "Tuas katup berkode warna sesuai warna selang agar operator tidak salah membuka jalur saat darurat.",
        "色分けハンドルが各ホース系統と対応しており、緊迫した現場でも誤操作を防ぎます。",
        "Les poignées à code couleur correspondent à chaque lance pour éviter toute erreur de manœuvre."]]
    ),
    suctionHydrant: P("#eab308",
      ["Hard Suction Intake & Hydrant Supply Hose", "大口徑進水吸口與消防栓供水帶", "Saluran Hisap Besar & Selang Hidran", "大口径吸水口・消火栓補給ホース", "Aspiration gros diamètre et tuyau poteau"],
      ["150 mm side steamer suction coupling, stowed rigid hard-suction sleeve for drafting ponds, and animated yellow hydrant supply hose.",
       "150 mm 側面大口徑進水吸口、收納於側架的硬式抽水吸管，以及連接街角消防栓的黃色大口徑供水帶。",
       "Konektor hisap samping 150 mm, pipa hisap keras tersimpan di rak, serta selang kuning besar penghubung hidran.",
       "150mm側面大口径吸水口、自然水利用の硬質吸管、さらに消火栓と繋ぐ黄色大口径補給ホースで構成されます。",
       "Raccord d'aspiration latéral de 150 mm, tuyau rigide d'aspiration sur rack et gros tuyau jaune relié au poteau d'incendie."],
      [["Rigid wire-reinforced hard suction sleeves resist collapsing under vacuum when drafting water from lakes or portable folding tanks.",
        "硬式鋼絲補強吸管在抽取池塘或臨時蓄水池的負壓狀態下不會扁塌，確保抽水順暢。",
        "Selang hisap keras bertulang kawat tidak kempis saat menyedot air vakum dari kolam atau tangki portabel.",
        "ワイヤー補強入りの硬質吸管は、防火水槽や河川からの真空吸水時でも潰れません。",
        "Les tuyaux rigides armés résistent au vide lors de l'aspiration en étang ou en citerne souple."]]
    ),
    tankPiping: P("#0ea5e9",
      ["Tank-to-Pump & Tank-Fill Lines", "水箱進水管與水箱補水管路", "Pipa Tangki-ke-Pompa & Isi Tangki", "水槽吸水・補給配管系統", "Conduites citerne-pompe et remplissage"],
      ["Large-diameter tank-to-pump valve feeding the impeller from the tank sump plus an overhead tank-fill line replenishing water from the hydrant.",
       "連接水箱底部集水井與泵浦的大口徑進水閥管，以及將消防栓來水回注至水箱頂部的補水循環管路。",
       "Katup besar tangki-ke-pompa yang menyuplai impeler serta pipa isi atas untuk mengisi ulang tangki dari pasokan hidran.",
       "水槽底部からポンプへ給水する大口径配管と、消火栓からの水を水槽上部へ戻す補給ラインの2系統です。",
       "Grosse conduite alimentant la pompe depuis la citerne et ligne de remplissage supérieure réalimentant la réserve depuis le poteau."],
      [["Cracking the tank-fill line also circulates water back to the tank to prevent pump overheating when all attack nozzles are briefly shut.",
        "當所有瞄子暫時關閉時，微開水箱補水管可讓水流循環降溫，防止泵腔過熱汽蝕。",
        "Membuka sedikit jalur isi tangki mensirkulasikan air agar pompa tidak panas saat semua nosel ditutup.",
        "放水休止時に補給弁をわずかに開くことで水を循環させ、ポンプの過熱を防ぎます。",
        "Entrouvrir la ligne de remplissage fait circuler l'eau et empêche la surchauffe de la pompe lances fermées."]]
    ),
    primingPump: P("#f97316",
      ["Rotary-Vane Priming Pump", "旋片式真空引水泵", "Pompa Priming Vane Putar", "ロータリーベーン真空プライミングポンプ", "Pompe d'amorçage à palettes"],
      ["Electric rotary-vane vacuum primer beside the main volute that evacuates trapped air through a vent tube before centrifugal pumping begins.",
       "裝於主蝸殼旁的電動旋片式真空引水泵，於離心泵建壓前先將泵腔與吸水管內空氣經排氣管抽除。",
       "Pompa vakum vane putar elektrik di samping volute utama yang membuang udara terjebak sebelum pemompaan sentrifugal dimulai.",
       "主蝸殻の横に備わる電動ロータリーベーン式真空ポンプ。放水開始前にポンプ内の空気を迅速に排出します。",
       "Pompe à vide électrique à palettes montée près de la volute pour purger l'air emprisonné avant la mise en pression centrifuge."],
      [["Centrifugal impellers cannot pump air alone, so an oil-free rotary-vane primer creates negative pressure to draw water into the eye.",
        "離心葉輪無法單獨抽排空氣，因此必須仰賴無油旋片真空泵建立負壓將水引入葉輪入口。",
        "Impeler sentrifugal tidak dapat memompa udara, sehingga pompa priming vakum menarik air masuk ke ruang impeler.",
        "遠心インペラは空気を圧送できないため、無給油式真空ポンプで負圧を作り呼び水を行います。",
        "Une roue centrifuge ne pouvant pomper l'air, la pompe à vide crée la dépression qui amorce l'eau."]]
    ),
    hoseBed: P("#b45309",
      ["Rear Hose Bed & Supply Load", "車尾水帶槽與摺疊供水帶", "Bak Selang Belakang & Muatan Selang", "後部ホースベッド・積載ホース", "Coffre à tuyaux arrière"],
      ["Open upper rear aluminum hose bed divided into lanes packed with accordion-folded yellow supply hose and attack hose stacks.",
       "車尾上方開放式鋁合金水帶槽，以隔板分道整齊堆疊手風琴摺法的黃色大口徑供水帶與備用進攻水帶。",
       "Bak selang aluminium terbuka di belakang atas berisi tumpukan selang pasokan kuning dan selang serang terlipat rapi.",
       "後部上段のアルミ製ホースベッド。仕切り板で区切られ、大口径補給ホースや予備ホースが蛇腹折りで積載されます。",
       "Coffre arrière supérieur en aluminium cloisonné contenant les tuyaux d'alimentation jaunes et d'attaque pliés en accordéon."],
      [["Accordion-loaded supply hose pays out smoothly off the rear deck as the pumper drives slowly from a hydrant toward the fire.",
        "手風琴摺法堆疊的供水帶可在消防車從消防栓緩駛向火場時順暢自動放線鋪設。",
        "Lipatan akordeon memungkinkan selang terurai mulus dari belakang saat truk melaju dari hidran ke lokasi api.",
        "蛇腹折りに積載された補給ホースは、消火栓から火点へ低速走行しながらスムーズに延長できます。",
        "Le pliage en accordéon permet au tuyau d'alimentation de se dérouler sans nœud entre le poteau et le sinistre."]]
    ),
    crosslayNozzle: P("#ef4444",
      ["Crosslay Preconnect Hoses & Nozzle", "橫置預接快攻水帶與瞄子", "Selang Crosslay Prahubung & Nosel", "クロスレイプリコネクトホース・ノズル", "Lances préconnectées transversales"],
      ["Transverse preconnected 45 mm attack hose trays above the pump house that pull out to either side with a brass combination fog/straight nozzle.",
       "橫跨泵室上方的 45 mm 預接快攻水帶槽，無論火場在車身左側或右側都能迅速拉出並以青銅噴霧／直流瞄子射水。",
       "Baki selang serang 45 mm melintang di atas ruang pompa yang dapat ditarik ke kedua sisi lengkap dengan nosel kuningan.",
       "ポンプ室上に横置きされた45mmプリコネクトホース。左右どちらへも素早く引き出せ、真鍮ノズルで即座に放水できます。",
       "Tuyaux d'attaque de 45 mm préconnectés en travers au-dessus de la pompe, déployables des deux côtés avec lance en laiton."],
      [["Preconnected swivel elbows keep crosslay lines permanently coupled to the pump manifold so crews flow water in under 30 seconds.",
        "預接旋轉彎頭讓橫置快攻水帶常態接妥於泵浦匯流排，讓隊員能在 30 秒內完成佈線出水。",
        "Siku putar prahubung membuat selang selalu tersambung ke pompa sehingga air mengalir kurang dari 30 detik.",
        "常時ポンプへ接続されたスイベル継手により、到着から30秒以内の迅速な初期放水を可能にします。",
        "Les raccords tournants préconnectés permettent une mise en eau d'attaque en moins de 30 secondes."]]
    ),
    compartmentDoors: P("#94a3b8",
      ["Roll-Up Doors & Side Ground Ladder", "捲簾式器材箱門與側掛雙節梯", "Pintu Gulung & Tangga Samping", "シャッター収納庫・側面二連はしご", "Rideaux roulants et échelle à coulisse"],
      ["Brushed aluminum roll-up shutter doors enclosing side equipment lockers plus an aluminum two-section extension ground ladder on the side rack.",
       "車側鋁合金垂直捲簾門器材箱（收納破壞器材與接頭配件），以及懸掛於側邊梯架的鋁合金兩節伸縮掛梯。",
       "Pintu gulung aluminium untuk kompartemen peralatan samping serta tangga ekstensi aluminium dua bagian pada rak samping.",
       "資機材を収める側面アルミシャッター扉と、車体側面のラックに積載された2連伸縮アルミはしごです。",
       "Rideaux roulants en aluminium fermant les coffres latéraux et échelle à coulisse deux plans fixée sur le rack latéral."],
      [["Vertical roll-up doors open without swinging outward, keeping narrow city lanes clear for passing apparatus and crews.",
        "垂直收捲式箱門開啟時不向外突出，在狹窄都市巷弄中不會阻礙人員與支援車輛通行。",
        "Pintu gulung vertikal tidak membuka ke samping sehingga lorong kota yang sempit tetap aman dilalui.",
        "上方巻き上げ式シャッターは狭い路地でも張り出さず、隊員や後続車両の動線を妨げません。",
        "Les rideaux verticaux s'ouvrent sans débattement latéral dans les rues urbaines étroites."]]
    ),
    deckGun: P("#7c3aed",
      ["Roof Deck Gun / Master Stream Monitor", "車頂主水砲（大流量監控砲）", "Meriam Air Atap (Deck Gun)", "屋根上放水銃（デックガン）", "Lance monitor de toit"],
      ["Flanged roof riser feeding a swiveling red-and-brass master stream monitor capable of projecting 3,800 L/min across wide fire fronts.",
       "由主泵垂直向上延伸法蘭立管所供水的車頂旋轉主水砲，可大幅俯仰掃射並噴出每分鐘 3,800 公升的遠距主水柱。",
       "Pipa tegak atap yang menyuplai meriam air putar merah-kuningan berkapasitas hingga 3.800 L/menit untuk kebakaran besar.",
       "主ポンプから直結された屋根上の旋回式放水銃。毎分3,800リットルの大水量で遠距離から火勢を一気に制圧します。",
       "Colonne montante alimentant une lance monitor orientable de toit capable de projeter 3 800 L/min sur un foyer étendu."],
      [["Because the deck gun bolts directly to the truck body, it absorbs massive nozzle reaction forces no handline crew could hold.",
        "主水砲直接鎖固於車體鋼構上，能承受人力水帶完全無法抗衡的巨大反作用力，穩定遠距壓制猛烈火勢。",
        "Terpasang langsung di bodi truk, meriam atap menahan gaya dorong balik air yang mustahil ditahan tangan manusia.",
        "車体フレームに強固に固定されているため、人力では保持できない強大な放水反力を吸収できます。",
        "Ancrée sur la structure du camion, la lance monitor encaisse une réaction hydraulique impossible à tenir à bras."]]
    ),
  },
};


// ── v111: Transportation — Taiwanese neighborhood-watch community patrol car (守望相助巡邏車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("communityPatrolCar")) cat.mechanisms.push("communityPatrolCar");
}
MECHS.communityPatrolCar = {
  icon: "🚨", color: "#d97706",
  name: L(
    "Community Patrol Car (Neighborhood Watch)",
    "守望相助巡邏車（社區志工巡邏車）",
    "Mobil Patroli Lingkungan (Siskamling)",
    "地域防犯パトロール車（青色・黄色回転灯）",
    "Véhicule de patrouille citoyenne"
  ),
  summary: L(
    "A Taiwanese community patrol car is a civilian volunteer compact SUV equipped for neighborhood watch, disaster announcements, and night alley checks rather than police pursuit. Built on a lightweight steel monocoque with front crash structures, it features a transverse four-cylinder engine, front CV driveshafts, MacPherson front struts, torsion-beam rear suspension, rack-and-pinion steering, and four-wheel disc brakes. Once the engine starts, the belt-driven alternator charges the 12V battery and energizes an auxiliary power distribution box running the roof amber beacon light bar, PA horn loudspeaker, swiveling alley spotlight, VHF two-way transceiver, and reflective community-watch door decals.",
    "守望相助巡邏車是台灣社區巡守隊使用的民用志工休旅車，專注於夜間鄰里巡邏、防災廣播與暗巷照護，與警用巡邏車有明確區隔。車輛採用附前潰縮吸能結構的輕量化單體式車身，搭載橫置四缸引擎、前輪等速萬向節傳動軸、前麥花臣支柱與後扭力樑懸吊、齒條小齒輪轉向及四輪碟煞。引擎啟動後由交流發電機為 12V 電瓶充電並供電給輔助配電箱，穩定驅動車頂琥珀色警示燈排、PA 社區廣播喇叭、可旋轉暗巷探照燈、雙向無線電收發機，以及車身「守望相助」高反光貼膜。",
    "Mobil patroli lingkungan ini adalah SUV kompak sukarelawan sipil untuk ronda malam, pengumuman warga, dan pemeriksaan gang gelap. Dibangun di atas bodi monocoque baja dengan mesin melintang, poros penggerak CV depan, suspensi MacPherson depan dan torsion-beam belakang, kemudi rack-and-pinion, serta rem cakram. Saat mesin menyala, alternator mengisi aki 12V dan menyalakan kotak daya tambahan untuk lampu suar kuning atap, pengeras suara PA, lampu sorot gang, transceiver radio dua arah, dan stiker reflektif patroli warga.",
    "地域防犯パトロール車は、自治会ボランティアが夜間の見回りや防災広報、暗い路地の点検に使用する民間パトロールSUVです。軽量スチール製モノコックボディに横置き4気筒エンジン、前輪CVドライブシャフト、フロント・マクファーソンストラット＆リア・トーションビーム懸架、ラック＆ピニオン操舵、4輪ディスクブレーキを備えます。始動後はオルタネーターが12Vバッテリーと補助配電箱へ給電し、屋根の黄色回転灯、PA拡声スピーカー、可動式スポットライト、双方向無線トランシーバー、反射デカールを運用します。",
    "Ce véhicule de patrouille citoyenne est un SUV compact civil utilisé par les bénévoles de quartier pour les rondes nocturnes et les annonces locales. Bâti sur une coque monocoque en acier avec moteur transversal, transmissions CV avant, jambes MacPherson, essieu arrière à barre de torsion, direction à crémaillère et freins à disque, il utilise un alternateur et un boîtier auxiliaire pour alimenter le gyrophare ambre, le haut-parleur PA, le projecteur orientable, l'émetteur-récepteur radio et les marquages réfléchissants."
  ),
  facts: [
    L(
      "Civilian neighborhood-watch patrol cars use amber or blue roof beacons and reflective door decals to stay clearly distinct from law-enforcement cruisers.",
      "民用守望相助巡邏車採用琥珀色或藍色警示燈與「守望相助」反光貼膜，清楚區別於警用紅藍爆閃巡邏車。",
      "Mobil patroli sipil memakai lampu suar kuning atau biru serta stiker reflektif agar jelas berbeda dari mobil polisi.",
      "民間防犯パトロール車は黄色や青色の回転灯と反射デカールを用い、警察車両と明確に区別されています。",
      "Les patrouilles citoyennes utilisent un gyrophare ambre ou bleu et des décalcomanies réfléchissantes distincts des véhicules de police."
    ),
    L(
      "An auxiliary fuse and inverter box isolates the added beacon, PA amplifier, spotlight, and radio so they never overload factory cabin wiring.",
      "獨立輔助配電與逆變箱將外加警示燈、廣播擴大機、探照燈與無線電隔離供電，避免原廠車內線路過載。",
      "Kotak sekring dan inverter tambahan memisahkan beban suar, PA, lampu sorot, dan radio dari kabel bawaan pabrik.",
      "独立した補助配電箱が回転灯・拡声器・投光器・無線の負荷を分離し、純正配線の過負荷を防ぎます。",
      "Un boîtier auxiliaire isole le gyrophare, la sono, le projecteur et la radio afin de protéger le faisceau d'origine."
    ),
    L(
      "MacPherson front struts combined with a compact rear torsion beam leave flat cargo space for first-aid kits, traffic cones, and auxiliary power gear.",
      "前麥花臣支柱搭配精巧後扭力樑懸吊，能騰出平整後行李廂空間以擺放急救箱、三角錐與輔助電源箱。",
      "Suspensi depan MacPherson dan torsion-beam belakang menyisakan ruang bagasi rata untuk P3K, kerucut lalu lintas, dan kotak daya.",
      "フロント・ストラットと小型リア・トーションビームにより、救急箱や保安機材を積む平坦な荷室を確保できます。",
      "Les jambes MacPherson et la barre de torsion arrière dégagent un coffre plat pour le matériel de secours et l'alimentation auxiliaire."
    ),
  ],
  analogy: L(
    "Think of a community patrol car as an everyday family SUV wearing a high-visibility safety vest and carrying a megaphone, flashlight, and walkie-talkie—powered by its own engine-driven mini power station.",
    "把守望相助巡邏車想像成一台穿上反光背心、手拿大聲公、強光手電筒與對講機的親切家庭用休旅車，並由引擎交流發電機充當行動小型發電站，全天候守護社區巷弄安全。",
    "Bayangkan mobil patroli lingkungan seperti SUV keluarga yang mengenakan rompi reflektif sambil membawa megafon, senter sorot, dan radio genggam yang ditenagai alternator mesinnya sendiri.",
    "地域防犯パトロール車は、反射ベストを着て拡声器・懐中電灯・トランシーバーを持ち、エンジン発電機で動く頼もしい近所のSUVのような存在です。",
    "Voyez ce véhicule comme un SUV familial revêtu d'un gilet haute visibilité, équipé d'un mégaphone, d'une lampe torche et d'un talkie-walkie alimentés par son propre alternateur."
  ),
  glossary: [
    ["單體式車身", "monocoque / unibody", "外殼鈑件、A/B/C 柱與底板一體焊接承受載重的現代車體結構", "unitary welded body shell where panels and pillars carry structural loads"],
    ["橫置引擎", "transverse engine", "氣缸列與車軸平行橫向擺放、節省車頭空間並直接驅動前輪的引擎配置", "engine mounted sideways across the front bay driving the front axle"],
    ["等速萬向節傳動軸", "CV driveshaft", "允許前輪在轉向與上下跳動時仍能平順傳遞動力的萬向節半軸", "constant-velocity axle delivering smooth torque through steering and suspension travel"],
    ["麥花臣支柱懸吊", "MacPherson strut", "將避震筒與圈狀彈簧整合為單一承力支柱的精巧前懸吊機構", "compact front suspension combining shock absorber and coil spring into one strut"],
    ["扭力樑後懸吊", "torsion-beam suspension", "以可微幅扭轉橫樑連接左右拖曳臂的堅固省空間後懸吊", "semi-independent rear axle linking trailing arms with a twisting crossbeam"],
    ["齒條小齒輪轉向", "rack-and-pinion steering", "將方向盤旋轉直接轉化為左右直線推力、轉向手感精準的機構", "steering gear converting column rotation into linear tie-rod motion"],
    ["交流發電機", "alternator", "由引擎皮帶驅動、負責為 12V 電瓶充電並供應車用電器的發電機", "belt-driven generator recharging the 12V battery and powering accessories"],
    ["琥珀色警示燈排", "amber beacon light bar", "安裝於車頂行李架、具旋轉反光碗與 LED 爆閃的民用警示燈具", "roof-mounted flashing amber warning light bar for civilian patrol visibility"],
    ["PA 廣播喇叭", "PA horn loudspeaker", "連接車內擴大機、對社區巷弄播放防災與治安宣導的號角擴音器", "amplified exterior bullhorn speaker broadcasting neighborhood announcements"],
    ["雙向無線電收發機", "two-way transceiver", "供巡守隊與社區守望站即時通話聯絡的 VHF/UHF 無線電主機", "two-way VHF/UHF radio linking patrol crews with the community watch station"],
  ],
  steps: [
    S(
      ["Start Engine, Alternator Charges & Aux Power On", "啟動引擎、交流發電機充電並開啟輔助電源", "Nyalakan Mesin, Alternator & Daya Aux", "エンジン始動・オルタネーター充電・補助電源ON", "Démarrage, charge alternateur et alimentation auxiliaire"],
      ["The transverse four-cylinder engine starts, spinning the belt-driven alternator to lift voltage to 14.3V and energize the auxiliary power distribution box.",
       "橫置四缸引擎啟動並帶動皮帶驅動交流發電機，將系統電壓拉升至 14.3V 並啟動後艙輔助配電箱供電。",
       "Mesin 4-silinder menyala, memutar alternator hingga tegangan naik ke 14,3V dan mengaktifkan kotak distribusi daya tambahan.",
       "横置き4気筒エンジンが始動してオルタネーターを回し、電圧を14.3Vへ昇圧して補助配電箱を起動します。",
       "Le moteur transversal démarre, entraînant l'alternateur à 14,3 V pour alimenter le boîtier électrique auxiliaire."]
    ),
    S(
      ["Drive Patrol Route — Drivetrain & Suspension Active", "巡邏路線行駛，展現傳動軸、轉向與懸吊作動", "Patroli Rute — Penggerak & Suspensi Bekerja", "巡回走行・駆動系とサスペンション作動", "Patrouille — transmission et suspension actives"],
      ["The SUV cruises neighborhood streets as front CV driveshafts turn the wheels, rack-and-pinion steering guides corners, and front struts plus rear torsion beam absorb bumps.",
       "巡邏車行駛於社區街道，前輪等速傳動軸驅動輪胎、齒條小齒輪精準轉向，前麥花臣與後扭力樑懸吊即時吸收路面顛簸。",
       "SUV melaju di jalan lingkungan saat poros CV memutar roda, kemudi rack-and-pinion mengarahkan belokan, dan suspensi meredam guncangan.",
       "地域道路を巡回し、前輪CVシャフトが駆動力を伝え、ラック＆ピニオン操舵と前後サスペンションが路面の凹凸を吸収します。",
       "Le SUV patrouille dans le quartier : les cardans CV entraînent les roues, la crémaillère dirige et les suspensions filtrent les bosses."]
    ),
    S(
      ["Switch On Amber Beacon Light Bar", "開啟車頂琥珀色旋轉／LED 警示燈排", "Nyalakan Lampu Suar Kuning Atap", "屋根上黄色回転灯・LEDビーコン点灯", "Activation du gyrophare ambre de toit"],
      ["Entering dusk patrol, the crew powers the roof-rack amber beacon bar so dual internal reflectors spin and LEDs flash clearly for civilian visibility.",
       "進入黃昏巡守時段，隊員開啟車頂行李架上的琥珀色警示燈排，雙旋轉反光碗與高亮度 LED 閃爍提醒往來人車。",
       "Saat patroli senja, kru menyalakan lampu suar kuning di rak atap agar reflektor berputar dan LED berkedip jelas.",
       "夕暮れの巡回に入り、ルーフラック上の黄色ビーコンを点灯。内部反射鏡が回転しLEDが明るく点滅します。",
       "À la tombée du jour, l'équipage allume la rampe ambre sur galerie : ses réflecteurs tournent et les LED clignotent."]
    ),
    S(
      ["PA Loudspeaker Community Announcement", "啟動 PA 擴大機與車頂號角喇叭社區廣播", "Pengumuman Warga via Pengeras Suara PA", "PA拡声スピーカーによる地域広報放送", "Annonce de quartier par haut-parleur PA"],
      ["Slowing along a residential lane, the volunteer speaks into the cabin PA amplifier, projecting clear safety announcements as acoustic waves radiate from the horn speaker.",
       "車輛放慢行經住宅巷弄，志工透過車內 PA 擴大機發話，車頂號角喇叭向外擴散清晰聲波播送防災與防竊提醒。",
       "Melambat di gang perumahan, sukarelawan berbicara lewat amplifier PA dan memancarkan gelombang suara dari speaker corong atap.",
       "住宅街で減速し、車内のPAアンプから屋根上のホーンスピーカーを通して防犯・防災の広報音声を届けます。",
       "En ralentissant dans une rue résidentielle, le bénévole diffuse des consignes de sécurité via l'amplificateur et le pavillon PA."]
    ),
    S(
      ["Stop & Sweep Spotlight Over Dark Alley", "停車並擺動車頂探照燈掃描暗巷死角", "Berhenti & Sorot Gang Gelap dengan Lampu", "停車してスポットライトで暗い路地を点検", "Arrêt et balayage au projecteur dans une ruelle"],
      ["Four-wheel disc calipers bring the car to a smooth halt while the motorized roof spotlight illuminates and sweeps left-to-right across an unlit side alley.",
       "四輪碟煞卡鉗平順煞停，隊員開啟車頂電動探照燈並左右掃射光束，仔細檢查照明不足的暗巷與公園死角。",
       "Rem cakram menghentikan mobil mulus sementara lampu sorot atap menyala dan menyapu kiri-kanan memeriksa gang gelap.",
       "4輪ディスクブレーキで停車し、可動式スポットライトを点灯して暗い路地の奥まで左右に光を走査します。",
       "Les freins à disque arrêtent le véhicule tandis que le projecteur de toit balaye lentement une ruelle sombre."]
    ),
    S(
      ["Two-Way Radio Report to Station & Return", "以無線電收發機向守望站回報並返程巡邏", "Laporan Radio ke Pos Warga & Kembali", "双方向無線で拠点へ報告し巡回再開", "Rapport radio au poste et retour"],
      ["The crew keys the dashboard transceiver to send an all-clear RF signal from the roof whip antenna to the community station, stows the spotlight, and resumes patrol.",
       "隊員按下儀表板雙向無線電收發機發話鍵，經車頂鞭狀天線向社區守望站回報一切平安，收妥探照燈後繼續返程巡守。",
       "Kru menekan transceiver dasbor mengirim sinyal radio lewat antena atap ke pos warga, mematikan sorot, lalu kembali berpatroli.",
       "隊員が車載トランシーバーから屋根アンテナ経由で拠点へ異常なしを報告し、投光器を消灯して巡回へ戻ります。",
       "L'équipage transmet un bilan par radio depuis l'antenne de toit au poste de quartier, éteint le projecteur et reprend sa ronde."]
    ),
  ],
  parts: {
    monocoqueBody: P("#64748b",
      ["Monocoque Body Shell & Crash Structures", "單體式車身、A/B/C 柱與前潰縮結構", "Bodi Monocoque & Struktur Tabrak", "モノコックボディ・衝撃吸収構造", "Coque monocoque et zones de déformation"],
      ["Lightweight white compact SUV unibody shell with A/B/C pillars, front aluminum crash beam, crush cans, and cutaway side/hood window.",
       "白色輕量化休旅車單體式車身，具完整 A/B/C 柱、前鋁合金防撞樑與潰縮吸能盒，並設側面與引擎蓋剖面視窗。",
       "Bodi SUV kompak putih monocoque dengan pilar A/B/C, balok tabrak aluminium depan, dan jendela potong untuk melihat mesin.",
       "A/B/Cピラー、フロント衝撃吸収ビーム、クラッシュボックスを備え、内部が見えるカット窓付きモノコックボディです。",
       "Coque blanche légère de SUV avec montants A/B/C, traverse avant absorbante et découpe latérale visible."],
      [["Front crush cans fold progressively like accordions in a low-speed collision to protect the passenger safety cell.",
        "前潰縮吸能盒在碰撞時會如手風琴般漸進折疊吸收動能，保護座艙人員安全。",
        "Tabung peredam depan melipat bertahap saat benturan untuk melindungi kabin penumpang.",
        "フロントのクラッシュボックスが衝突時に蛇腹状に潰れ、乗員空間への衝撃を和らげます。",
        "Les absorbeurs avant se plient progressivement lors d'un choc pour préserver l'habitacle."]]
    ),
    transverseDrivetrain: P("#334155",
      ["Transverse Engine, Transaxle & CV Driveshafts", "橫置引擎、變速箱與前輪 CV 傳動軸", "Mesin Melintang, Transaxle & Poros CV", "横置きエンジン・トランスアクスル・CVシャフト", "Moteur transversal, boîte et cardans CV"],
      ["Transverse four-cylinder engine mated to a front transaxle with left and right constant-velocity driveshafts powering the front hubs.",
       "橫置四缸汽油引擎結合前輪驅動變速箱，透過左右兩支附防塵套的等速萬向節（CV）傳動軸平順驅動前輪。",
       "Mesin 4-silinder melintang menyatu dengan transaxle depan dan poros penggerak CV kiri-kanan menuju roda depan.",
       "横置き4気筒エンジンとフロント・トランスアクスル、左右のCVドライブシャフトで前輪を滑らかに駆動します。",
       "Moteur quatre cylindres transversal accouplé à une boîte-pont et aux deux arbres de transmission CV avant."],
      [["Transverse front-wheel drive packages the entire powertrain ahead of the firewall, maximizing cabin and cargo room.",
        "橫置前驅將整套動力系統集中在防火牆前方，大幅放大車室與後行李廂空間。",
        "Tata letak mesin melintang penggerak depan menghemat ruang sehingga kabin dan bagasi lebih lega.",
        "横置きFFレイアウトによりパワートレインを前部に集約し、広い室内と荷室を実現しています。",
        "L'architecture traction transversale concentre la mécanique à l'avant et maximise l'espace intérieur."]]
    ),
    macPhersonFront: P("#0284c7",
      ["MacPherson Strut Front Suspension", "前麥花臣支柱式懸吊系統", "Suspensi Depan MacPherson Strut", "フロント・マクファーソンストラット懸架", "Suspension avant MacPherson"],
      ["Compact front coilover struts combining concentric coil springs and hydraulic dampers with lower A-arms and an anti-roll bar.",
       "將螺旋彈簧與油壓避震筒整合為一的精巧前麥花臣支柱，搭配下 A 臂與防傾桿兼顧過彎支撐與舒適度。",
       "Strut depan kompak yang menggabungkan pegas koil dan peredam hidrolik bersama lengan A bawah serta stabilizer.",
       "コイルスプリングとダンパーを一体化したストラットにロアアームとスタビライザーを組み合わせた前懸架です。",
       "Jambes de force combinant ressorts hélicoïdaux et amortisseurs avec triangles inférieurs et barre antiroulis."],
      [["Because the upper strut mount pivots on a bearing, each MacPherson strut serves as both shock absorber and steering axis.",
        "因上座內建轉向軸承，每支麥花臣支柱同時身兼避震器與前輪轉向主銷軸線。",
        "Karena dudukan atas memiliki bantalan putar, setiap strut berfungsi sebagai peredam sekaligus poros kemudi.",
        "アッパーマウントのベアリングにより、ストラット自体が衝撃吸収と操舵軸の両方を担います。",
        "Grâce à sa butée tournante supérieure, chaque jambe assure à la fois l'amortissement et le pivot de direction."]]
    ),
    torsionBeamRear: P("#ea580c",
      ["Torsion-Beam Rear Suspension", "後扭力樑懸吊系統", "Suspensi Belakang Torsion-Beam", "リア・トーションビーム懸架", "Essieu arrière à barre de torsion"],
      ["Semi-independent twist-beam rear axle linking left and right trailing arms with separate coil springs and telescopic shocks.",
       "以可微幅扭轉的鋼製橫樑連結左右拖曳臂，搭配獨立圈狀彈簧與伸縮避震筒的耐用省空間後懸吊。",
       "Gandar belakang semi-independen dengan balok puntir penghubung lengan ayun, pegas koil, dan peredam kejut.",
       "左右のトレーリングアームをねじり剛性のある横梁で結び、コイルとダンパーで支える省スペース後懸架です。",
       "Essieu arrière semi-indépendant à traverse déformable reliant les bras tirés avec ressorts et amortisseurs."],
      [["The twisting crossbeam naturally acts as a built-in rear anti-roll bar while keeping the trunk floor low and wide.",
        "扭轉橫樑本身即具備防傾桿效果，同時讓後行李廂地板維持低矮寬敞。",
        "Balok puntir bekerja alami sebagai stabilizer belakang sekaligus menjaga lantai bagasi tetap rendah.",
        "横梁のねじれがスタビライザーの役割を果たしつつ、低く広いラゲッジ床を実現します。",
        "La traverse déformable joue un rôle antiroulis naturel tout en gardant un plancher de coffre bas."]]
    ),
    rackPinionSteering: P("#dc2626",
      ["Rack-and-Pinion Steering Gear", "齒條小齒輪轉向機構", "Kemudi Rack-and-Pinion", "ラック＆ピニオン式ステアリング", "Direction à crémaillère"],
      ["Steering column driving a meshed pinion gear against a toothed steering rack and tie rods linked directly to the front knuckles.",
       "方向機柱帶動小齒輪嚙合齒條，將方向盤旋轉動作直接轉為左右推力，經拉桿精準控制前輪轉向角。",
       "Kolom kemudi memutar roda gigi pinion terhadap batang bergigi rack dan tie-rod yang langsung menggerakkan roda depan.",
       "ステアリングコラム先端のピニオンがラックを左右に動かし、タイロッドを介して前輪を正確に操舵します。",
       "Colonne entraînant un pignon sur crémaillère dentée et biellettes directement reliées aux porte-fusées avant."],
      [["Direct mechanical gearing eliminates loose linkages, giving volunteers crisp steering feedback in tight residential alleys.",
        "直接齒輪嚙合少了多餘連桿間隙，讓志工在狹窄社區巷弄轉彎時擁有俐落精準的轉向手感。",
        "Gigi mekanis langsung menghilangkan kelonggaran sehingga kemudi sangat presisi di gang sempit.",
        "直接噛み合うギア構造により遊びが少なく、狭い住宅路地でも俊敏で正確な操舵感が得られます。",
        "L'engrènement direct supprime les jeux mécaniques pour une maniabilité précise dans les ruelles étroites."]]
    ),
    discBrakes: P("#475569",
      ["Disc Brakes, Calipers & Alloy Wheels", "四輪碟煞、煞車卡鉗與輪圈", "Rem Cakram, Kaliper & Velg", "4輪ディスクブレーキ・キャリパー", "Freins à disque, étriers et roues"],
      ["Four alloy wheels fitted with ventilated steel brake rotors and hydraulic red calipers for consistent stop-and-go patrol braking.",
       "四組鋁合金輪圈內配通風鋼製煞車碟盤與液壓紅色煞車卡鉗，滿足社區頻繁起步與停等的穩定煞車需求。",
       "Empat velg paduan dilengkapi cakram rem baja berventilasi dan kaliper hidrolik merah untuk pengereman responsif.",
       "ベンチレーテッドディスクローターと赤色油圧キャリパーを4輪に装備し、頻繁な加減速でも安定した制動力を発揮します。",
       "Quatre jantes alliage dotées de disques ventilés et d'étriers hydrauliques rouges pour des arrêts répétés en ville."],
      [["Open brake discs shed heat rapidly during repeated neighborhood stops, preventing brake fade on hilly streets.",
        "開放式碟盤在社區頻繁煞停與坡道行駛時能迅速散熱，避免煞車熱衰退。",
        "Cakram terbuka melepaskan panas dengan cepat saat sering berhenti di jalan perumahan yang menanjak.",
        "放熱性に優れるディスクブレーキは坂道や頻繁な停止でもフェード現象を防ぎます。",
        "Les disques ventilés dissipent vite la chaleur lors des arrêts fréquents et en pente."]]
    ),
    auxPowerSystem: P("#16a34a",
      ["12V Battery, Alternator & Aux Power Box", "12V 電瓶、交流發電機與輔助配電箱", "Aki 12V, Alternator & Kotak Daya Aux", "12Vバッテリー・オルタネーター・補助配電箱", "Batterie 12V, alternateur et boîtier auxiliaire"],
      ["Belt-driven engine alternator, 12V starter battery, heavy red feed cable, and rear auxiliary fuse/inverter distribution box.",
       "引擎皮帶驅動交流發電機、12V 啟動電瓶、粗線徑紅色主電源線，以及位於後艙附狀態燈的輔助配電與逆變箱。",
       "Alternator penggerak sabuk, aki starter 12V, kabel daya merah, dan kotak distribusi sekring/inverter tambahan di bagasi.",
       "ベルト駆動オルタネーター、12Vバッテリー、専用給電ケーブル、荷室の補助ヒューズ・インバーター箱で構成されます。",
       "Alternateur entraîné par courroie, batterie 12V, câble d'alimentation et boîtier auxiliaire fusibles/onduleur arrière."],
      [["A voltage-sensing relay automatically disconnects auxiliary loads if the engine is off, guaranteeing the patrol car always starts.",
        "電壓感測繼電器會在熄火電壓偏低時自動切斷輔助負載，確保巡邏車隨時能順利發動。",
        "Relai sensor tegangan otomatis memutus beban tambahan saat mesin mati agar mobil selalu bisa distarter.",
        "電圧監視リレーがエンジン停止時の過放電を防ぎ、始動不能トラブルを確実に回避します。",
        "Un relais détecteur de tension coupe les accessoires moteur arrêté afin de garantir le redémarrage."]]
    ),
    roofBeaconBar: P("#d97706",
      ["Roof Rack & Amber Beacon Light Bar", "車頂行李架與琥珀色警示燈排", "Rak Atap & Lampu Suar Kuning", "ルーフラック・黄色回転灯バー", "Galerie de toit et rampe gyrophare ambre"],
      ["Aluminum roof rails and crossbars supporting a wide civilian amber warning beacon bar with dual rotating reflectors and flashing LEDs.",
       "鋁合金車頂縱橫行李架，穩固支撐具備雙旋轉反光碗與高亮度閃爍 LED 的民用琥珀色警示燈排。",
       "Rel dan palang atap aluminium yang menopang lampu suar kuning lebar dengan reflektor putar ganda dan LED berkedip.",
       "アルミ製ルーフラック上に設置された、双回転リフレクターと点滅LEDを備えた民間防犯用の黄色回転灯バーです。",
       "Barres de toit en aluminium portant une rampe lumineuse ambre civile à réflecteurs rotatifs et LED clignotantes."],
      [["Mounting the beacon bar on clamp-on roof crossbars avoids drilling holes through the SUV's waterproof roof skin.",
        "將警示燈排鎖固於夾持式車頂橫桿，可避免在車頂鈑件鑽孔造成日後漏水。",
        "Pemasangan pada palang atap menghindari pengeboran bodi atap agar tetap kedap air.",
        "クランプ式クロスバーへの装着により、屋根パネルへの穴あけや雨漏りリスクを回避しています。",
        "La fixation sur barres transversales évite de percer le pavillon et préserve l'étanchéité."]]
    ),
    paHornSpeaker: P("#f97316",
      ["PA Amplifier & Roof Horn Loudspeaker", "PA 擴大機與車頂號角廣播喇叭", "Amplifier PA & Speaker Corong Atap", "PAアンプ・屋根上ホーンスピーカー", "Amplificateur PA et haut-parleur pavillon"],
      ["Cabin public-address amplifier wired to a weatherproof exterior horn loudspeaker projecting clear voice announcements.",
       "車室廣播擴大機搭配車頂防水號角擴音喇叭，可向社區巷弄遠距離清晰播送防竊提醒與颱風防災廣播。",
       "Amplifier PA di kabin yang terhubung ke speaker corong tahan cuaca di atap untuk pengumuman lingkungan yang jelas.",
       "車内PAアンプと耐候性ホーンスピーカーにより、防犯や防災の呼びかけを明瞭に遠くまで届けます。",
       "Amplificateur intérieur relié à un pavillon extérieur étanche pour des annonces vocales intelligibles."],
      [["Exponential horn geometry concentrates acoustic energy forward so voices carry down long alleys without harsh distortion.",
        "指數型號角幾何能將聲能集中向前投射，讓廣播人聲在長巷中清晰傳播而不刺耳失真。",
        "Bentuk corong memfokuskan energi suara ke depan agar pengumuman terdengar jelas di sepanjang gang.",
        "ホーン形状が音圧を前方に集中させるため、歪みを抑えながら長い路地の奥まで音声が届きます。",
        "La géométrie en pavillon concentre l'onde sonore vers l'avant pour porter clairement dans les rues."]]
    ),
    patrolSpotlight: P("#7c3aed",
      ["Swiveling Roof / A-Pillar Spotlight", "車頂電動旋轉暗巷探照燈", "Lampu Sorot Putar Atap", "可動式スポットライト", "Projecteur orientable de toit"],
      ["Motorized pan-tilt LED searchlight mounted above the passenger A-pillar to sweep dark alleys, stairwells, and park corners.",
       "安裝於前副駕 A 柱上方的電動水平／俯仰旋轉探照燈，可從車內遙控左右掃射檢查暗巷與社區公園角落。",
       "Lampu sorot LED bermotor di atas pilar-A yang berputar untuk memeriksa gang gelap dan sudut taman.",
       "助手席Aピラー上に搭載された電動首振りLEDスポットライト。車内から暗がりや公園の死角を照らします。",
       "Projecteur LED motorisé monté sur le montant A pour balayer ruelles sombres et recoins depuis l'habitacle."],
      [["Remote cabin pan-tilt control lets volunteers inspect suspicious dark corners safely without leaving the vehicle.",
        "車內遙控旋轉設計讓志工不必下車走進暗處，就能安全檢視可疑角落並及時通報。",
        "Kontrol putar dari dalam kabin memungkinkan sukarelawan memeriksa sudut gelap dengan aman tanpa turun.",
        "車内からの遠隔操作により、隊員が降車せずに安全な距離から暗所を確認できます。",
        "La commande intérieure permet d'inspecter les zones sombres en sécurité sans quitter l'habitacle."]]
    ),
    twoWayRadio: P("#0d9488",
      ["Two-Way Transceiver & Roof Whip Antenna", "雙向無線電收發機與車頂鞭狀天線", "Transceiver Radio & Antena Atap", "双方向無線機・ルーフアンテナ", "Émetteur-récepteur radio et antenne fouet"],
      ["Dashboard VHF/UHF community-watch transceiver linked to a flexible roof whip antenna for instant check-ins with the station.",
       "儀表板雙向 VHF/UHF 無線電收發機搭配車頂彈性長鞭天線，讓巡守隊隨時與社區守望站保持清晰通聯。",
       "Transceiver VHF/UHF di dasbor yang terhubung ke antena cambuk fleksibel di atap untuk komunikasi instan dengan pos warga.",
       "ダッシュボードの双方向無線機とルーフ上のフレキシブルアンテナで、地域拠点と即座に連絡を取り合います。",
       "Émetteur-récepteur VHF/UHF de tableau de bord relié à une antenne fouet de toit pour joindre le poste de quartier."],
      [["Dedicated radio channels work instantly at the press of one push-to-talk button even when cellular networks are congested.",
        "專屬無線電頻道只需按下發話鍵即可即時群呼，即使災害期間行動網路壅塞仍暢通無阻。",
        "Saluran radio khusus bekerja seketika dengan satu tombol tekan meski jaringan seluler sedang padat.",
        "専用無線チャンネルは災害時の携帯回線輻輳下でもワンプッシュで確実に一斉通話できます。",
        "La radio dédiée communique instantanément par simple bouton même lorsque les réseaux mobiles saturent."]]
    ),
    watchDecals: P("#0ea5e9",
      ["Reflective 「守望相助」 Door Decals & Chevrons", "「守望相助」高反光車門標誌與警示條", "Stiker Reflektif Pintu Patroli Warga", "反射防犯デカール・後部警戒ライン", "Marquages réfléchissants de patrouille"],
      ["High-visibility sky-blue and amber reflective door graphics displaying 「守望相助」 plus rear safety chevrons for night recognition.",
       "印有「守望相助」字樣的天藍與琥珀色高反光車門貼膜與車尾警示條，夜間車燈照射下清晰醒目、辨識度極高。",
       "Grafis pintu reflektif biru-kuning bertuliskan patroli warga beserta garis keselamatan belakang agar mudah dikenali malam hari.",
       "「守望相助」の文字入り青・黄色の高輝度反射ドアデカールと後部警戒ストライプで夜間の視認性を高めます。",
       "Bandes bleu ciel et ambre haute visibilité portant l'inscription de veille de quartier et chevrons arrière."],
      [["Micro-prismatic retroreflective film bounces headlight beams straight back to approaching drivers from over 200 meters away.",
        "微稜鏡逆反射貼膜能將車頭燈光線直線反射回駕駛視線，超過 200 公尺外即可清楚辨識巡邏車。",
        "Film retroreflektif memantulkan cahaya lampu mobil langsung ke pengemudi lain dari jarak lebih dari 200 meter.",
        "マイクロプリズム再帰反射シートが200m先からでも対向車のライトを鮮明に反射します。",
        "Le film rétroréfléchissant renvoie la lumière des phares à plus de 200 mètres pour sécuriser les rondes nocturnes."]]
    ),
  },
};


// ── v112: Transportation — unmarked police interceptor sedan (便衣巡邏車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("unmarkedPoliceCar")) cat.mechanisms.push("unmarkedPoliceCar");
}
MECHS.unmarkedPoliceCar = {
  icon: "🚓", color: "#2563eb",
  name: L(
    "Unmarked Police Car (Stealth Interceptor)",
    "便衣巡邏車（偵防警用房車）",
    "Mobil Polisi Tidak Bertanda (Intel)",
    "覆面パトカー（秘匿警ら車）",
    "Voiture de police banalisée"
  ),
  summary: L(
    "An unmarked police interceptor sedan looks like an ordinary dark civilian car while packing heavy-duty pursuit mechanics and concealed emergency gear. Unlike a front-wheel-drive compact SUV, it uses a longitudinal engine, automatic gearbox, central propshaft, rear differential, independent suspension, oversized vented disc brakes, and a high-output alternator. Officers cruise incognito until spotting a violation, then trigger concealed red-and-blue grille, visor, mirror, and rear-deck LEDs, snap a magnetic Kojak beacon onto the roof, sound the hidden bumper siren, and complete the traffic stop with a steel-and-polycarbonate prisoner partition, console MDT laptop plate check, and windshield evidence camera.",
    "便衣巡邏車外觀如同一輛低調素色的深色民用房車，車體內部卻暗藏高強度警用追緝機械與全套隱蔽式緊急裝備。有別於前驅休旅車，本車採縱置引擎、自動變速箱、中央傳動軸、後差速器、四輪獨立懸吊、加大通風碟煞與高輸出警用交流發電機。警員平日便衣偽裝巡航，發現違規或目標車輛時立即啟動藏於水箱護罩、遮陽板、後視鏡與後障板的紅藍 LED 爆閃燈，將磁吸式車頂警燈吸上車頂並開啟保險桿內藏警笛，停車盤查時再以車內隔離護欄、MDT 行動資料終端與車載蒐證攝影機完成查驗。",
    "Mobil polisi tidak bertanda ini tampak seperti sedan sipil gelap biasa, namun menyimpan mesin longitudinal penggerak belakang, poros propshaft, diferensial belakang, suspensi independen, rem cakram tugas berat, dan alternator berdaya tinggi. Petugas berpatroli secara incognito lalu menyalakan LED tersembunyi di gril dan visor, menempelkan lampu suar magnetik di atap, membunyikan sirene di balik bumper, dan memeriksa pelat nomor melalui laptop MDT serta kamera dasbor.",
    "覆面パトカーは目立たない濃色の一般セダンに見えながら、縦置きエンジン・中央プロペラシャフト・リアデフによる後輪駆動、四輪独立懸架、強化ディスクブレーキ、大容量オルタネーターを備えた高性能警ら車です。秘匿巡回中に違反車を発見すると、グリル・サンバイザー・後部棚に隠された赤青LEDを点滅させ、脱着式マグネット回転灯を屋根に装着、バンパー内サイレンを鳴らし、停車後は車載MDT端末とドライブレコーダーで照会・記録を行います。",
    "Cette voiture de police banalisée ressemble à une berline sombre ordinaire mais renferme une mécanique de poursuite à moteur longitudinal propulsion, arbre de transmission central, différentiel arrière, suspension indépendante et freins renforcés. En patrouille incognito, les agents activent des LED dissimulés dans la calandre et le pare-soleil, posent un gyrophare magnétique sur le toit, déclenchent la sirène cachée et effectuent le contrôle via le terminal MDT et la caméra embarquée."
  ),
  facts: [
    L(
      "Longitudinal rear-wheel drive separates steering at the front wheels from propulsion at the rear axle, improving balance under hard pursuit acceleration.",
      "縱置後輪驅動將前輪轉向與後輪驅動分離，在高速追緝急加速與過彎時擁有更均衡的動態穩定性。",
      "Penggerak roda belakang longitudinal memisahkan fungsi kemudi di depan dan tenaga dorong di belakang untuk keseimbangan saat mengejar.",
      "縦置き後輪駆動は操舵と駆動を分離することで、高速追跡時の加速やコーナリングの前後バランスを高めます。",
      "La propulsion à moteur longitudinal sépare direction à l'avant et motricité à l'arrière pour équilibrer la conduite en poursuite."
    ),
    L(
      "Police-package vented brake rotors and four-piston calipers endure repeated 150 km/h emergency stops where standard street pads would fade.",
      "警用強化通風煞車碟盤與四活塞卡鉗可承受多次時速 150 公里緊急急煞，避免一般民用煞車過熱衰退。",
      "Cakram rem berventilasi dan kaliper empat piston khusus polisi tahan pengereman darurat berulang dari 150 km/jam.",
      "警ら仕様の大型ベンチレーテッドローターと4ポッドキャリパーは、150km/hからの連続急制動でもフェードを防ぎます。",
      "Les disques ventilés et étriers quatre pistons résistent aux freinages répétés à 150 km/h sans perte d'efficacité."
    ),
    L(
      "A removable magnetic Kojak beacon plugs into the dashboard with a coiled cord so officers can convert from incognito surveillance to visible enforcement in two seconds.",
      "可拆式磁吸車頂警燈（Kojak 燈）以捲線連接車內電源，讓便衣警員在兩秒內由低調跟監切換為顯眼執法。",
      "Lampu suar magnetik dengan kabel spiral dapat ditempel ke atap dalam dua detik untuk beralih dari pengintaian ke penindakan.",
      "カールコード付きの脱着式マグネット回転灯により、秘匿追尾から緊急走行へわずか数秒で切り替えられます。",
      "Le gyrophare magnétique à cordon spiralé se pose sur le toit en deux secondes pour passer de la surveillance à l'intervention."
    ),
  ],
  analogy: L(
    "Think of an unmarked police interceptor as an undercover athlete wearing a plain dark suit over sprint spikes: completely ordinary at a glance, until concealed strobes flash, the magnetic beacon snaps onto the roof, and rear-wheel-drive muscle takes over.",
    "把便衣巡邏車想像成一位穿著素色深色西裝、腳下卻暗藏田徑釘鞋的臥底運動員：平時在車陣中毫不起眼，關鍵時刻瞬間亮起隱藏爆閃燈、吸上磁吸警燈，釋放後驅性能與強悍煞車制動力。",
    "Bayangkan mobil polisi tidak bertanda seperti pelari cepat berjas gelap biasa: tampak normal sekilas, hingga lampu tersembunyi berkedip, suar magnet menempel di atap, dan tenaga penggerak belakang langsung melesat.",
    "覆面パトカーは、地味なダークスーツの下に短距離用スパイクを履いた覆面アスリートのようなものです。普段は一般車に溶け込み、いざという瞬間に秘匿LEDと脱着赤灯で一気に追跡性能を発揮します。",
    "Voyez la voiture banalisée comme un sprinter en costume sombre ordinaire : discrète dans le trafic jusqu'à ce que les LED cachés s'allument et que le gyrophare magnétique se pose sur le toit."
  ),
  glossary: [
    ["縱置引擎", "longitudinal engine", "沿車身前後中軸線縱向擺放、直連變速箱與中央傳動軸的引擎配置", "engine oriented front-to-rear feeding a central propshaft"],
    ["中央傳動軸", "propshaft", "從前中置變速箱將扭力筆直傳遞至後差速器的高速旋轉管軸", "central rotating shaft linking the gearbox to the rear differential"],
    ["後差速器與半軸", "rear differential & half-shafts", "將傳動軸動力轉向 90° 分配給左右後輪並允許過彎轉速差的齒輪箱", "gear unit splitting propshaft torque to left and right rear wheels"],
    ["四輪獨立懸吊", "independent suspension", "四輪各自獨立上下作動、大幅提升高速貼地性與操控精準度的懸吊", "suspension allowing each wheel to react independently to road bumps"],
    ["強化通風碟煞", "heavy-duty vented disc brakes", "具中空散熱風道與四活塞卡鉗、耐高速追緝高溫急煞的警用煞車", "oversized ventilated rotors and 4-piston calipers built for pursuit stops"],
    ["隱藏式爆閃燈", "concealed LED strobes", "藏於水箱護罩、遮陽板、後視鏡與後障板內的低調紅藍 LED 警示燈", "stealth red-and-blue LED heads hidden behind grilles and interior trim"],
    ["磁吸式車頂警燈", "magnetic Kojak beacon", "以強力磁鐵吸附車頂、平時收納於車內的可拆式紅藍旋轉警示燈", "removable magnetic roof warning beacon on a coiled cabin power cord"],
    ["隱藏式保險桿警笛", "concealed bumper siren", "裝於前保險桿後方空腔、外觀不可見卻可發出 118 分貝的警笛喇叭", "100W siren speaker hidden behind the front bumper fascia"],
    ["行動資料終端（MDT）", "mobile data terminal", "裝設於中央鞍座支架上的強固型警用筆電，供即時查詢車牌與通報", "console-mounted ruggedized police laptop for live plate and dispatch queries"],
    ["犯人隔離護欄", "prisoner partition cage", "設於前後座之間的鋼網與聚碳酸酯防暴隔板，確保戒護行車安全", "steel-and-polycarbonate security divider between front and rear rows"],
  ],
  steps: [
    S(
      ["Cruise Incognito — Longitudinal RWD Active", "便衣偽裝巡航，縱置後驅系統平順運作", "Patroli Incognito — Penggerak RWD Aktif", "秘匿巡回・縦置き後輪駆動で一般車に溶け込む", "Patrouille incognito — propulsion longitudinale active"],
      ["With all emergency lights dark and the magnetic beacon stowed inside, the dark sedan blends incognito into traffic as its longitudinal engine, propshaft, and rear differential drive the rear wheels.",
       "所有警燈保持熄滅且磁吸警燈收納於車內，深色房車以低調姿態融入車陣，縱置引擎經中央傳動軸與後差速器平順驅動後輪。",
       "Dengan semua lampu darurat padam dan suar tersimpan di kabin, sedan gelap ini melaju incognito lewat mesin longitudinal dan propshaft belakang.",
       "すべての警光灯を消灯し脱着赤灯を車内に収めたまま、縦置きエンジンとプロペラシャフトで一般交通に溶け込んで巡回します。",
       "Tous feux éteints et gyrophare rangé, la berline sombre circule incognito grâce à son moteur longitudinal et sa propulsion arrière."]
    ),
    S(
      ["Spot Target & Activate Concealed LEDs", "鎖定目標並點亮隱藏水箱罩與遮陽板 LED", "Deteksi Target & Nyalakan LED Tersembunyi", "対象発見・グリルとバイザーの秘匿LED点灯", "Cible repérée — activation des LED dissimulés"],
      ["Upon spotting a speeding suspect, officers flip the console switch so concealed red-and-blue LED heads behind the front grille, visor bar, side mirrors, and rear deck burst into strobe flash.",
       "鎖定目標車輛後，警員扳開中控開關，藏於水箱護罩、前擋遮陽板、左右後視鏡與後障板的紅藍 LED 瞬間高速交替爆閃。",
       "Saat melihat target, petugas menyalakan LED merah-biru tersembunyi di balik gril depan, visor kaca, spion, dan dek belakang.",
       "違反車を確認すると、グリル内・サンバイザー・サイドミラー・リアデッキに隠された赤青LEDが一斉に点滅を開始します。",
       "En repérant la cible, les agents activent les LED rouge et bleu cachés derrière la calandre, le pare-soleil, les rétroviseurs et la plage arrière."]
    ),
    S(
      ["Place Magnetic Roof Beacon (Kojak Light)", "將磁吸式車頂警燈（Kojak 燈）吸上車頂", "Pasang Lampu Suar Magnetik di Atap", "脱着式マグネット回転灯を屋根に装着", "Pose du gyrophare magnétique sur le toit"],
      ["An officer reaches out and snaps the removable magnetic Kojak beacon onto the dark steel roof with its coiled power cord trailing inside, adding 360-degree rotating visibility.",
       "前座警員順手將連著捲線電源的磁吸式警燈吸附於深色鋼製車頂，立即提供 360 度全向旋轉警示視野。",
       "Petugas menempelkan lampu suar magnetik dengan kabel spiral ke atap baja gelap untuk visibilitas peringatan 360 derajat.",
       "隊員がカールコード付きのマグネット式回転灯を屋根に装着し、全周囲360度からの視認性を確保します。",
       "Un agent pose le gyrophare magnétique à cordon spiralé sur le toit en acier pour assurer une visibilité à 360 degrés."]
    ),
    S(
      ["Concealed Bumper Siren Activated", "開啟保險桿內藏警笛並發出視覺聲波", "Aktifkan Sirene Tersembunyi di Balik Bumper", "バンパー内蔵サイレン作動", "Déclenchement de la sirène cachée"],
      ["The console amplifier drives the 100W speaker concealed behind the front bumper, projecting penetrating siren sound waves ahead to clear traffic lanes safely.",
       "中控警笛擴大機驅動隱藏於前保險桿後方的 100W 高音喇叭，向前放射穿透力十足的警笛聲波提醒前方車輛讓道。",
       "Amplifier konsol menggerakkan speaker 100W tersembunyi di balik bumper depan, memancarkan gelombang suara sirene untuk membuka jalur.",
       "コンソールアンプが前バンパー裏の100Wスピーカーを駆動し、前方へ強力なサイレン音波を放射して進路を確保します。",
       "L'amplificateur active le haut-parleur de 100 W caché derrière le pare-chocs avant, projetant des ondes sonores pour dégager la voie."]
    ),
    S(
      ["Pursuit Acceleration & Hot Disc Braking", "高速追緝加速與強化碟煞急停發熱", "Akselerasi Pengejaran & Pengereman Berat", "高速追跡加速と強化ブレーキの急制動", "Accélération de poursuite et freinage appuyé"],
      ["The longitudinal powertrain surges to 150 km/h with rear squat before four-piston calipers clamp the oversized vented rotors, glowing subtly orange as kinetic energy turns to heat.",
       "縱置後驅動力瞬間加速至 150 km/h，隨後四活塞卡鉗緊夾加大通風碟盤急煞減速，碟盤因劇烈摩擦微現橘紅高溫光澤。",
       "Mesin longitudinal melesat hingga 150 km/jam lalu kaliper empat piston menjepit cakram berventilasi hingga tampak membara hangat.",
       "縦置き後輪駆動で150km/hへ急加速した後、4ポッドキャリパーが大型ローターを強力に挟み込み、制動熱でほのかに赤熱します。",
       "La propulsion accélère jusqu'à 150 km/h avant que les étriers quatre pistons ne pincent les disques ventilés, qui rougissent sous l'effort."]
    ),
    S(
      ["Stop — MDT Plate Check & Dashcam Recording", "攔停查驗：MDT 車牌查詢與蒐證攝影機錄影", "Berhenti — Cek Pelat MDT & Rekam Dashcam", "停車・MDT照会と車載カメラ証拠録画", "Arrêt — contrôle MDT et enregistrement caméra"],
      ["At the roadside stop, the console MDT laptop displays live license-plate records while the windshield evidence camera records the entire encounter with red REC indicator active.",
       "於路邊安全攔停後，中央支架上的 MDT 警用筆電即時顯示車牌查驗資料，前擋蒐證攝影機同步亮起紅燈全程錄影存證。",
       "Saat berhenti di tepi jalan, laptop MDT menampilkan data pelat nomor sementara kamera kaca depan merekam seluruh pemeriksaan.",
       "路肩に停車後、車載MDT端末がナンバー照会結果を表示し、フロントガラスの証拠カメラが赤LED点滅で一部始終を記録します。",
       "À l'arrêt, le terminal MDT affiche le contrôle de plaque en direct tandis que la caméra de pare-brise enregistre toute l'intervention."]
    ),
  ],
  parts: {
    sedanBody: P("#334155",
      ["Dark Monocoque Sedan Shell", "深色素面單體式房車車殼", "Bodi Sedan Monocoque Gelap", "濃色モノコックセダンボディ", "Coque berline sombre monocoque"],
      ["Unmarked dark charcoal three-box monocoque sedan body with long hood, separate trunk, and cutaway side/hood window revealing pursuit mechanics.",
       "無任何外貼標誌的深鐵灰三廂單體式房車車身，具修長引擎蓋、獨立行李廂與剖面視窗，展現低調便衣外觀與內部機械。",
       "Bodi sedan tiga kotak gelap tanpa stiker dengan kap panjang, bagasi terpisah, dan jendela potong mekanisme pengejaran.",
       "マーキングのない濃色3ボックス・セダンボディ。長いボンネットと独立トランクを備え、カット窓から内部機構が見えます。",
       "Berline tricorps gris anthracite sans marquage, au capot long et coffre séparé, avec découpe latérale visible."],
      [["Plain factory dark paint and zero exterior decals keep the interceptor indistinguishable from everyday commuter sedans.",
        "原廠深色素面烤漆且無任何車身貼膜，使便衣巡邏車與一般通勤房車幾乎無法分辨。",
        "Cat gelap standar pabrik tanpa stiker membuat mobil ini menyatu sempurna dengan sedan harian.",
        "純正濃色塗装と無装飾の外観により、一般の通勤セダンと見分けがつきません。",
        "La peinture sombre d'origine sans autocollant la rend indiscernable d'une berline civile ordinaire."]]
    ),
    longitudinalEngine: P("#475569",
      ["Longitudinal Engine, Gearbox & Alternator", "縱置引擎、變速箱與高輸出發電機", "Mesin Longitudinal, Transmisi & Alternator", "縦置きエンジン・変速機・大容量オルタネーター", "Moteur longitudinal, boîte et alternateur"],
      ["Lengthwise pursuit V6/V8 engine bolted to a rear-drive automatic transmission with heavy cooling radiator and high-output police alternator.",
       "沿車身縱向排列的高性能警用引擎，後方直連後驅自動變速箱，前方配備強化水箱與高輸出警用交流發電機。",
       "Mesin V6/V8 longitudinal menyatu dengan transmisi otomatis penggerak belakang, radiator besar, dan alternator polisi berdaya tinggi.",
       "車体中心線に沿って配置された縦置きエンジン、後輪駆動AT、大型ラジエーター、警ら用大容量オルタネーターです。",
       "Moteur longitudinal accouplé à une boîte automatique propulsion, radiateur renforcé et alternateur haute puissance."],
      [["Police-spec 220-amp alternators power radios, strobes, sirens, and laptops continuously even during hours of stationary idling.",
        "警用規格 220 安培高輸出交流發電機即使長時間怠速，也能穩定供應無線電、爆閃燈、警笛與筆電用電。",
        "Alternator 220 ampere khusus polisi menopang radio, strobo, sirene, dan laptop meski mesin idle berjam-jam.",
        "220A級の大容量オルタネーターにより、長時間のアイドリング待機中でも全電子装備へ安定給電できます。",
        "L'alternateur police de 220 A alimente radios, gyrophares et ordinateur même au ralenti prolongé."]]
    ),
    rwdPropshaftDiff: P("#0284c7",
      ["Central Propshaft, Rear Diff & Half-Shafts", "中央傳動軸、後差速器與後輪半軸", "Propshaft Tengah, Gardan & Poros Belakang", "中央プロペラシャフト・リアデフ・ドライブシャフト", "Arbre central, différentiel et demi-arbres"],
      ["Balanced aluminum central propshaft transmitting torque down the floor tunnel to the cast-iron rear differential and left/right rear half-shafts.",
       "貫穿底板中央通道的鋁合金傳動軸，將變速箱動力送入鑄鐵後差速器，再經左右兩支後輪半軸驅動後輪。",
       "Poros propshaft aluminium seimbang menyalurkan torsi ke diferensial belakang besi tuang dan poros roda kiri-kanan.",
       "フロアトンネルを通るアルミ製プロペラシャフトが、リアデフと左右ドライブシャフトへ駆動力を伝達します。",
       "Arbre en aluminium équilibré transmettant le couple au différentiel arrière en fonte et aux deux demi-arbres."],
      [["A limited-slip rear differential keeps both rear tires gripping cleanly when accelerating hard out of wet corners.",
        "限滑後差速器能在濕滑路面急加速出彎時確保左右後輪保有充沛抓地力。",
        "Diferensial limited-slip menjaga kedua ban belakang tetap menggigit saat berakselerasi di tikungan basah.",
        "リミテッドスリップデフにより、濡れた路面での急加速や旋回脱出でも確実にトラクションを得られます。",
        "Le différentiel à glissement limité préserve la motricité des deux roues arrière sur chaussée humide."]]
    ),
    indepSuspension: P("#2563eb",
      ["Independent Front & Rear Suspension", "四輪獨立強化警用懸吊", "Suspensi Independen Depan & Belakang", "四輪独立強化サスペンション", "Suspension indépendante renforcée"],
      ["Heavy-duty pursuit coilovers, forged control arms, and multi-link rear arms engineered for high-speed stability and curb-jumping durability.",
       "警用強化短行程減震筒彈簧組、鍛造控制臂與後多連桿獨立懸吊，兼顧高速貼地穩定度與跨越路緣的耐用強度。",
       "Suspensi koilover tugas berat, lengan kontrol tempa, dan multi-link belakang untuk stabilitas kecepatan tinggi.",
       "高速追跡時の姿勢安定と段差乗り上げの耐久性を両立する強化コイルオーバーとマルチリンク四輪独立懸架です。",
       "Combinés filetés renforcés, bras forgés et essieu multibras conçus pour la stabilité à haute vitesse."],
      [["Stiffer pursuit dampers control body roll and braking dive so all four tires keep maximum contact patch on uneven asphalt.",
        "較硬阻尼設定可有效抑制急轉側傾與急煞點頭，讓四條輪胎在顛簸路面始終緊貼地面。",
        "Peredam lebih kaku menahan limbung dan menukik saat rem mendadak agar keempat ban menempel maksimal.",
        "強化ダンパーがロールやノーズダイブを抑え、荒れた舗装でも4輪の接地性を最大限に保ちます。",
        "Des amortisseurs affermis limitent roulis et plongée au freinage pour garder un contact optimal au sol."]]
    ),
    heavyDutyBrakes: P("#b91c1c",
      ["Heavy-Duty Brakes & Steel Pursuit Wheels", "強化通風碟煞、四活塞卡鉗與警用鋼圈", "Rem Tugas Berat & Velg Baja Polisi", "強化ディスクブレーキ・警ら用スチールホイール", "Freins renforcés et jantes acier poursuite"],
      ["Black steel pursuit rims with chrome center caps housing oversized vented brake rotors and four-piston red calipers that glow under hard stops.",
       "黑色警用強化鋼圈配鍍鉻中央輪蓋，內部容納加大通風煞車碟盤與四活塞卡鉗，高速急煞時呈現微紅高溫光澤。",
       "Velg baja hitam bertutup krom dengan cakram berventilasi besar dan kaliper empat piston yang membara saat rem berat.",
       "黒色スチールホイール内に収まる大型ベンチレーテッドディスクと4ポッドキャリパー。急制動時に赤熱します。",
       "Jantes acier noires à enjoliveur chromé abritant des disques ventilés surdimensionnés et étriers quatre pistons."],
      [["Stamped heavy-duty steel wheels resist cracking if the pursuit car clips a concrete curb during an urgent maneuver.",
        "重載沖壓鋼圈在緊急閃避擦撞水泥路緣時不易斷裂，比一般鋁圈更具耐衝擊韌性。",
        "Velg baja tempa tahan retak saat mobil terpaksa menghantam trotoar beton dalam manuver darurat.",
        "高強度スチールホイールは縁石への接触でも割れにくく、緊急走行時の信頼性に優れます。",
        "Les jantes en acier embouti résistent mieux aux chocs de trottoir lors des manœuvres d'urgence."]]
    ),
    hiddenGrilleLeds: P("#3b82f6",
      ["Concealed Grille, Visor & Deck LEDs", "隱藏式水箱罩、遮陽板與後障板爆閃燈", "LED Tersembunyi Gril, Visor & Dek", "秘匿グリル・バイザー・後部LED警光灯", "LED dissimulés calandre, pare-soleil et plage"],
      ["Stealth red-and-blue high-output LED heads hidden behind the front grille, interior windshield visor, side mirrors, and rear parcel deck.",
       "暗藏於水箱護罩後方、前擋玻璃上緣遮陽板、左右後視鏡與後障板的高亮度紅藍 LED 爆閃模組，關閉時近乎隱形。",
       "Modul LED merah-biru tersembunyi di balik gril depan, visor kaca depan, kaca spion, dan dek kaca belakang.",
       "フロントグリル裏、室内バイザー、ミラー、リアトレイに隠蔽設置された高輝度赤青LEDフラッシャーです。",
       "Feux LED rouge et bleu haute intensité cachés derrière la calandre, le pare-soleil, les rétroviseurs et la plage arrière."],
      [["Dark tinted lenses blend into the black grille mesh so oncoming drivers see no warning lights until the officer flips the switch.",
        "燻黑透鏡與黑色水箱護罩融為一體，未開啟前對向駕駛完全看不出任何警燈蹤跡。",
        "Lensa gelap menyatu dengan gril hitam sehingga tidak terlihat sampai petugas menyalakannya.",
        "スモークレンズが黒色グリルと同化し、点灯するまで周囲からは警光灯と気づかれません。",
        "Les lentilles fumées se fondent dans la calandre noire et restent invisibles tant qu'elles sont éteintes."]]
    ),
    magneticKojakBeacon: P("#dc2626",
      ["Removable Magnetic Roof Beacon (Kojak)", "可拆式磁吸車頂警燈（Kojak 燈）", "Lampu Suar Magnetik Atap (Kojak)", "脱着式マグネット回転灯", "Gyrophare magnétique amovible"],
      ["Compact magnetic-base rotating red-and-blue roof beacon wired on a coiled dashboard cord, deployed onto the roof in seconds.",
       "附強力磁鐵底座與捲線電源的可拆式紅藍旋轉警燈，平時收納於前座，執法時數秒即可吸上鋼製車頂。",
       "Lampu suar atap magnetik putar merah-biru dengan kabel spiral yang dipasang ke atap dalam hitungan detik.",
       "強力マグネットとカールコードを備えた脱着式回転灯。緊急時に室内から素早くルーフへ装着できます。",
       "Gyrophare rotatif aimanté sur cordon spiralé, rangé dans l'habitacle et posé sur le toit en un geste."],
      [["A rubberized neodymium magnet base holds securely at highway speeds without scratching the dark sedan roof paint.",
        "包膠釹磁鐵底座在高速公路極速行駛下依然牢牢吸穩，同時不刮傷深色車頂烤漆。",
        "Magnet neodimium berlapis karet menempel kuat di kecepatan tinggi tanpa menggores cat atap.",
        "ゴム被覆のネオジム磁石ベースが高速走行でも確実に固定し、車体塗装を傷めません。",
        "La base aimantée gainée de caoutchouc tient à haute vitesse sans rayer la peinture du pavillon."]]
    ),
    concealedSiren: P("#ea580c",
      ["Siren Amplifier & Hidden Bumper Speaker", "警笛擴大機與保險桿內藏喇叭", "Amplifier Sirene & Speaker Bumper", "サイレンアンプ・バンパー内蔵スピーカー", "Amplificateur et sirène cachée"],
      ["Console siren tone controller wired to a weatherproof 100W speaker tucked completely behind the front bumper grille.",
       "中央扶手警笛音調控制擴大機，驅動完全隱藏於前保險桿後方空腔的 100W 防水高音喇叭。",
       "Pengendali nada sirene di konsol yang terhubung ke speaker 100W tahan cuaca tersembunyi di balik bumper depan.",
       "コンソールのサイレンアンプと、フロントバンパー裏の空間に完全内蔵された防水100Wスピーカーです。",
       "Contrôleur de sirène en console relié à un haut-parleur étanche de 100 W entièrement masqué derrière le pare-chocs."],
      [["Distinct wail, yelp, and air-horn tones help clear intersections even when drivers have windows closed and music playing.",
        "可切換長鳴、急促尖鳴與氣笛聲等多種頻率，即使前車緊閉車窗放音樂也能清楚聽見。",
        "Pilihan nada wail, yelp, dan klakson udara menembus kabin mobil lain untuk membuka persimpangan.",
        "ワイル・イェルプ・エアホーンの音色切替により、窓を閉めた周囲車両にも確実に接近を知らせます。",
        "Plusieurs tonalités de sirène percent l'isolation phonique des véhicules voisins aux intersections."]]
    ),
    mdtConsole: P("#0ea5e9",
      ["Mobile Data Terminal (MDT) Laptop", "車載行動資料終端（MDT 警用筆電）", "Terminal Data Bergerak (Laptop MDT)", "車載移動データ端末（MDT）", "Terminal de données embarqué (MDT)"],
      ["Ruggedized police laptop on an articulated center-console pedestal mount displaying real-time license-plate checks and dispatch alerts.",
       "鎖固於中央鞍座可調式鋼製支架上的強固型警用筆電，供警員即時查詢車牌、通緝紀錄與勤務派遣訊息。",
       "Laptop polisi tangguh di dudukan konsol tengah untuk cek pelat nomor langsung dan pesan piket.",
       "センターコンソールの頑丈な台座に固定された耐衝撃PC。リアルタイムのナンバー照会と指令受信を行います。",
       "Ordinateur durci sur support articulé central affichant les contrôles de plaques et messages du centre."],
      [["Angled toward the passenger side with a polarized glare filter, the MDT stays readable in bright sunlight without blinding the driver at night.",
        "微朝副駕傾斜並搭配防眩偏光膜，白天強光下清晰可讀，夜間也不會刺眼干擾駕駛視線。",
        "Dipasang miring dengan filter anti-silau agar jelas di siang hari dan tidak menyilaukan malam hari.",
        "防眩フィルター付きで日中でも見やすく、夜間の運転視界を妨げない角度に配置されています。",
        "Incliné avec filtre antireflet, il reste lisible en plein soleil sans éblouir le conducteur la nuit."]]
    ),
    inCarDashcam: P("#10b981",
      ["Windshield In-Car Evidence Camera", "前擋車載蒐證攝影機（警用行車記錄器）", "Kamera Bukti Kaca Depan", "フロント証拠記録カメラ（ドラレコ）", "Caméra de preuve embarquée"],
      ["Compact dual-lens police DVR mounted behind the rearview mirror that automatically begins encrypted recording when strobes activate.",
       "藏於車內後視鏡後方的雙鏡頭警用加密錄影系統，只要開啟隱藏爆閃燈即自動鎖檔錄影並回溯前 30 秒畫面。",
       "Kamera DVR polisi ganda di balik spion tengah yang otomatis merekam terenkripsi begitu lampu strobo menyala.",
       "ルームミラー裏の小型証拠記録カメラ。警光灯の点灯と連動して自動で暗号化録画を開始します。",
       "Caméra double optique derrière le rétroviseur déclenchant automatiquement un enregistrement chiffré dès l'activation des feux."],
      [["Pre-event buffering continuously loops the prior 30 seconds so the violation that triggered the stop is always captured.",
        "事件前緩衝區持續循環暫存前 30 秒影像，確保引發攔檢的違規瞬間完整留存。",
        "Buffer pra-kejadian menyimpan 30 detik sebelumnya sehingga pelanggaran pemicu selalu terekam utuh.",
        "イベント前30秒の常時バッファ機能により、追跡開始前の違反行為まで確実に記録されます。",
        "Une mémoire tampon de 30 secondes capture automatiquement l'infraction ayant déclenché le contrôle."]]
    ),
    prisonerPartition: P("#64748b",
      ["Steel & Polycarbonate Prisoner Partition", "鋼網與聚碳酸酯犯人隔離護欄", "Partisi Tahanan Baja & Polikarbonat", "鋼製・ポリカーボネート後席隔壁", "Cloison de séparation détenus"],
      ["Full-width steel bulkhead, vertical security bars, and clear shatterproof polycarbonate shield dividing the rear row from front officers.",
       "橫貫車室的鋼製下半隔板、垂直鋼柵與透明防碎聚碳酸酯護盾，安全隔離後座嫌犯與前座執勤警員。",
       "Sekat baja penuh, jeruji vertikal, dan perisai polikarbonat anti-pecah pemisah baris belakang dan petugas depan.",
       "鋼製隔壁と耐衝撃ポリカーボネート板で前席隊員と後席被疑者を安全に分離する車内パーティションです。",
       "Cloison acier, barreaux et écran en polycarbonate incassable séparant l'arrière des agents à l'avant."],
      [["Shatterproof polycarbonate lets officers monitor the rear passenger visually in the mirror while blocking physical contact.",
        "防碎透明聚碳酸酯讓前座警員能透過後視鏡隨時掌握後座動態，同時完全阻絕肢體攻擊風險。",
        "Polikarbonat bening anti-pecah memungkinkan pengawasan lewat spion sambil mencegah kontak fisik.",
        "透明ポリカーボネートによりミラー越しに後席を監視しつつ、物理的接触を完全に遮断します。",
        "Le polycarbonate transparent permet la surveillance au rétroviseur tout en empêchant tout contact physique."]]
    ),
    lowProfileRadio: P("#6366f1",
      ["Low-Profile Antenna & Trunked Radio", "低調鯊魚鰭天線與加密警用無線電", "Antena Profil Rendah & Radio Polisi", "低背ステルスアンテナ・警察無線機", "Antenne discrète et radio cryptée"],
      ["Stealth roof shark-fin and tiny trunk puck antenna wired to an encrypted trunked police radio transceiver hidden in the trunk.",
       "外觀與一般民車無異的車頂鯊魚鰭與車尾迷你低背天線，連接隱藏於行李廂內的數位加密警用無線電主機。",
       "Antena sirip hiu atap dan antena mini bagasi yang terhubung ke radio polisi terenkripsi di dalam bagasi.",
       "一般車と同じシャークフィンと小型トランクアンテナに、トランク内蔵のデジタル暗号化警察無線を接続します。",
       "Antenne requin et pastille discrète sur le coffre reliées à l'émetteur-récepteur police chiffré caché."],
      [["Replacing tall whip antennas with factory-style shark-fin elements preserves the car's completely civilian silhouette.",
        "以原廠風格鯊魚鰭與低背天線取代傳統長鞭天線，徹底保留素面民車的隱蔽外型。",
        "Mengganti antena cambuk panjang dengan sirip hiu menjaga siluet mobil tetap tampak sipil.",
        "長いムチ型アンテナを排し純正風シャークフィンにすることで、秘匿性を徹底しています。",
        "Remplacer les longs fouets par une antenne requin d'origine préserve la silhouette totalement civile."]]
    ),
  },
};

// ── v113: Transportation — Taiwanese mobile police station vehicle (機動派出所警用車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("mobilePoliceStation")) cat.mechanisms.push("mobilePoliceStation");
}
MECHS.mobilePoliceStation = {
  icon: "🚐", color: "#1d4ed8",
  name: L(
    "Mobile Police Station Vehicle",
    "機動派出所警用車",
    "Kendaraan Pos Polisi Keliling",
    "移動交番車両（機動派出所）",
    "Poste de Police Mobile"
  ),
  summary: L(
    "A Taiwanese mobile police station vehicle converts a ladder-frame light truck into a self-contained roadside police outpost for festivals, night markets, and traffic operations. Once parked, four hydraulic leveling jacks stabilize the chassis while an onboard diesel generator, battery bank, and AC inverter supply quiet electrical power. Officers unroll the side awning, swing open the service counter window, lower the entry step, and raise a roof telescoping LED light mast with a panning CCTV surveillance camera, satellite and 4G antennas, and an interior dispatch desk.",
    "台灣常見的機動派出所警用車以梯形大樑輕型貨車改裝而成，可在大型活動、夜市或交通要道迅速展開成獨立運作的臨時派出所。車輛停妥後，四支油壓水平駐腳先支撐車身，車底發電機搭配電池組與交流逆變器供應穩定電力；接著展開側邊遮陽棚、掀開受理服務窗口與櫃檯，並升起車頂伸縮照明燈桿、監視攝影機與衛星通訊天線，讓員警在車內辦公桌即時受理報案與勤務調度。",
    "Kendaraan pos polisi keliling Taiwan mengubah truk ringan berangka tangga menjadi pos polisi pinggir jalan mandiri untuk festival, pasar malam, dan operasi lalu lintas. Setelah berhenti, empat dongkrak perata hidrolik menstabilkan sasis sementara generator diesel, bank baterai, dan inverter AC memasok listrik yang tenang. Petugas membentangkan kanopi samping, membuka jendela loket layanan, menurunkan tangga lipat, dan menaikkan tiang lampu LED teleskopik atap bersama kamera CCTV berputar, antena satelit dan 4G, serta meja kerja di dalam kabin.",
    "台湾の移動交番車両は、ラダーフレーム式小型トラックに警務ボックスを架装し、イベント会場や夜市、交通要所で即座に臨時交番を開設できる特殊車両です。駐車後に4本の油圧レベリングジャッキで車体を水平固定し、車載発電機とバッテリー・インバーターで安定した電力を供給します。側面オーニングと受付カウンター窓を開き、屋根の伸縮式LED照明マスト、首振りCCTVカメラ、衛星・4Gアンテナ、車内執務デスクを展開して現場対応を行います。",
    "Un poste de police mobile taïwanais transforme un camion léger à châssis-échelle en antenne de police autonome au bord de la route pour les festivals, marchés de nuit et contrôles routiers. Une fois garé, quatre vérins hydrauliques stabilisent le châssis tandis qu'un groupe électrogène, un parc de batteries et un onduleur fournissent un courant stable. Les agents déploient l'auvent latéral, ouvrent le guichet de service, abaissent le marchepied et lèvent un mât d'éclairage LED télescopique équipé d'une caméra CCTV orientable, d'antennes satellite et 4G et d'un bureau intérieur."
  ),
  facts: [
    L(
      "Four frame-mounted hydraulic leveling jacks prevent body sway while officers work at the interior desk and citizens use the fold-out counter.",
      "四支直接固定在梯形大樑上的油壓水平駐腳可消除車身晃動，讓員警在車內辦公與民眾臨櫃洽公都平穩安全。",
      "Empat dongkrak perata hidrolik pada rangka mencegah bodi bergoyang saat petugas bekerja di meja dalam dan warga memakai loket luar.",
      "フレーム直結の4本の油圧レベリングジャッキが車体の揺れを抑え、車内執務と窓口対応を安定させます。",
      "Quatre vérins hydrauliques fixés au châssis-échelle suppriment tout balancement pendant le travail au bureau et l'accueil au guichet."
    ),
    L(
      "Pairing a diesel generator with a lithium battery bank and pure-sine AC inverter lets computers, radios, and cameras run steadily without voltage drops.",
      "柴油發電機結合鋰電池組與純正弦波逆變器，可避免電壓波動，確保警用電腦、無線電與攝影機穩定運作。",
      "Gabungan generator diesel, bank baterai litium, dan inverter gelombang sinus menjaga komputer, radio, dan kamera tetap stabil.",
      "発電機とリチウムバッテリー、正弦波インバーターの併用により、無線機やPCへ電圧変動のない電力を供給します。",
      "L'association d'un générateur diesel, de batteries lithium et d'un onduleur sinusoïdal garantit une alimentation propre pour l'informatique et la radio."
    ),
    L(
      "The pneumatic telescoping mast lifts twin LED floodlights and a PTZ CCTV camera above crowd level for wide-area roadside surveillance.",
      "車頂氣動伸縮燈桿將雙組 LED 探照燈與旋轉 CCTV 攝影機舉高至人潮上方，提供廣角夜間照明與監控視野。",
      "Tiang teleskopik pneumatik mengangkat lampu sorot LED ganda dan kamera CCTV tinggi di atas kerumunan untuk pengawasan luas.",
      "屋根の空気圧伸縮マストがLED投光器とPTZ監視カメラを高所へ持ち上げ、夜間照明と広域監視を両立します。",
      "Le mât télescopique pneumatique élève les projecteurs LED et la caméra CCTV au-dessus de la foule pour une surveillance étendue."
    ),
  ],
  analogy: L(
    "Think of a mobile police station vehicle as a Swiss-army-knife precinct on wheels: compact enough to drive through city streets, yet able to unfold into a brightly lit, self-powered roadside outpost in minutes.",
    "把機動派出所警用車想像成一座裝在輪子上的瑞士刀派出所：行駛時緊湊靈活，抵達現場後幾分鐘內就能展開駐腳、遮陽棚、櫃檯與高空照明燈桿，化身獨立運作的路側派出所。",
    "Bayangkan kendaraan pos polisi keliling seperti kantor polisi lipat beroda: ringkas saat melaju di jalan kota, namun dalam hitungan menit terbuka menjadi pos layanan berlistrik dan terang benderang.",
    "移動交番車両は車輪のついた折りたたみ交番のような存在です。走行時は小型トラックのまま市街地を移動し、到着後は数分で照明・窓口・監視設備を備えた独立交番へ展開します。",
    "Voyez ce poste de police mobile comme un commissariat suisse sur roues : compact en circulation, il se déploie en quelques minutes en antenne autonome éclairée et connectée."
  ),
  glossary: [
    ["梯形大樑底盤", "ladder-frame cab-chassis", "由雙側鋼製 C 型縱樑與橫樑構成、能承載重型警用廂體的貨車底盤", "twin steel C-channel chassis rails supporting the heavy police box"],
    ["油壓水平駐腳", "hydraulic leveling jacks", "設於大樑四角的油壓伸縮支腳，撐地調平車身並防止作業晃動", "four corner hydraulic outriggers that level and stabilize the parked truck"],
    ["車載逆變器", "AC power inverter", "將電池組直流電轉換為穩定純正弦波交流電供電腦與燈具使用的裝置", "electronic converter turning DC battery power into clean AC voltage"],
    ["捲軸式遮陽棚", "retractable side awning", "裝於車頂側緣、可隨支撐臂展開為洽公民眾遮陽擋雨的條紋棚布", "roof-edge roller canopy extending on support arms above the counter"],
    ["伸縮照明燈桿", "telescoping light mast", "多節嵌套式鋁合金氣動桅桿，頂端配備高亮度 LED 探照燈", "nested pneumatic roof mast raising twin LED floodlights above the crowd"],
    ["燈桿監視攝影機", "mast-mounted CCTV", "固定於伸縮燈桿上段、可左右掃描監控人潮與路況的攝影機", "panning surveillance camera mounted on the telescoping light mast"],
  ],
  steps: [
    S(
      ["Arrive & Deploy Leveling Jacks", "抵達定位並放下水平駐腳", "Tiba & Turunkan Dongkrak Perata", "到着と水平ジャッキ展開", "Arrivée & Déploiement des Vérins"],
      ["The truck pulls into position and extends four hydraulic leveling jacks onto the pavement while lowering the fold-out entry step.",
       "車輛停妥路側後，四角油壓水平駐腳伸出撐地調平車身，同時放下折疊式登車踏階。",
       "Truk berhenti di tepi jalan, keempat dongkrak perata hidrolik turun menopang bodi, dan tangga masuk lipat terbuka.",
       "現場に停車し、4本の油圧レベリングジャッキを路面へ伸ばして車体を水平固定し、乗降ステップを下ろします。",
       "Le camion s'immobilise, abaisse ses quatre vérins hydrauliques sur la chaussée et déplie le marchepied d'accès."]
    ),
    S(
      ["Start Generator & Inverter Power", "啟動發電機並切換逆變器供電", "Nyalakan Generator & Daya Inverter", "発電機始動とインバーター給電", "Démarrage Générateur & Onduleur"],
      ["The under-floor generator starts up, charges the battery bank, and switches the outpost onto clean AC inverter power.",
       "車底發電機啟動充電，並透過電池組與交流逆變器輸出穩定乾淨的勤務電力。",
       "Generator kolong menyala mengisi bank baterai lalu mengalihkan suplai pos ke listrik AC inverter yang stabil.",
       "床下発電機を始動してバッテリーを充電し、クリーンなACインバーター電源へ切り替えます。",
       "Le générateur sous châssis démarre, charge les batteries et bascule le poste sur le courant alternatif propre de l'onduleur."]
    ),
    S(
      ["Extend Awning & Service Counter", "展開遮陽棚並開啟服務窗口", "Bentangkan Kanopi & Buka Loket", "オーニング展開と受付窓口開放", "Ouverture de l'Auvent & du Guichet"],
      ["The side roller awning extends on articulated support arms as the gullwing window lifts and the citizen service counter locks open.",
       "側邊捲軸遮陽棚隨支撐臂向外展開，同時上掀服務窗口並放平外部受理櫃檯。",
       "Kanopi samping tergulung keluar pada lengan penyangga sementara jendela layanan terangkat dan meja loket terkunci.",
       "側面オーニングを支持アームで広げ、跳ね上げ窓と折りたたみ式市民カウンターを開放します。",
       "L'auvent latéral se déroule sur ses bras tandis que la fenêtre relevable s'ouvre et que le comptoir citoyen se verrouille."]
    ),
    S(
      ["Raise Telescoping Light Mast", "升起伸縮燈桿並開啟探照燈", "Naikkan Tiang Lampu Teleskopik", "伸縮照明マスト上昇と点灯", "Élévation du Mât d'Éclairage LED"],
      ["The multi-stage roof mast telescopes skyward and powers twin LED floodlights to brighten the entire roadside station.",
       "車頂多節鋁合金伸縮燈桿向上升起，點亮雙組 LED 探照燈照亮整個路側站點。",
       "Tiang pneumatik bertingkat di atap memanjang ke atas dan menyalakan dua lampu sorot LED untuk menerangi pos.",
       "多段式屋根マストを上方へ伸ばし、2基のLED投光器を点灯して臨時交番周辺を照らします。",
       "Le mât télescopique se déploie vers le ciel et allume ses deux projecteurs LED pour éclairer l'antenne routière."]
    ),
    S(
      ["CCTV Surveillance & Light Bar", "攝影機旋轉監控與警示燈運作", "CCTV Berputar & Lampu Atap Aktif", "CCTV監視と警光灯作動", "Balayage CCTV & Rampe Active"],
      ["The mast-mounted CCTV camera pans across the crowd while the cab roof red-and-blue light bar flashes and the dispatch desk runs.",
       "燈桿 CCTV 攝影機左右掃描監控周邊，同時車頂紅藍警示燈閃爍、車內辦公電腦同步執勤。",
       "Kamera CCTV di tiang menyapu area sekitar sementara bilah lampu merah-biru atap berkedip dan meja kendali beroperasi.",
       "マストのCCTVカメラが左右に旋回監視し、キャブ屋根の赤青警光灯が点滅、車内デスクが稼働します。",
       "La caméra CCTV pivote sur le mât pendant que la rampe rouge-bleu clignote et que le bureau informatique fonctionne."]
    ),
    S(
      ["Pack Up & Drive Off", "收撤設備並駛離現場", "Kemas Semua & Berangkat", "撤収・格納して出発", "Repliage Complet & Départ"],
      ["Officers switch off floodlights, lower the mast, fold the awning, counter, and steps, retract the leveling jacks, and depart.",
       "關閉探照燈並降下燈桿，收折遮陽棚、櫃檯與踏階，收回油壓駐腳後平順駛離。",
       "Lampu sorot dimatikan, tiang diturunkan, kanopi, loket, tangga, dan dongkrak dilipat kembali lalu kendaraan melaju.",
       "投光器を消灯してマストを下げ、オーニング・窓口・ステップ・ジャッキをすべて格納して出発します。",
       "Les projecteurs s'éteignent, le mât descend, l'auvent, le guichet, le marchepied et les vérins se rétractent avant le départ."]
    ),
  ],
  parts: {
    cabLadderFrame: P("#475569",
      ["Cab-Chassis & Ladder Frame", "貨車駕駛室與梯形大樑", "Kabin Truk & Rangka Tangga", "キャブシャーシとラダーフレーム", "Cabine & Châssis-Échelle"],
      ["A cab-over light-truck cab bolted to twin steel C-channel ladder frame rails with dual rear wheels to carry heavy utility equipment.",
       "平頭輕型貨車駕駛室搭配雙側鋼製 C 型梯形大樑與後雙輪，承載完整警用廂體與設備重量。",
       "Kabin truk ringan di atas rel rangka tangga baja ganda dengan roda belakang ganda untuk menopang bodi pos.",
       "鋼製C型ラダーフレームと後輪ダブルタイヤを備えたキャブオーバー小型トラック基盤。",
       "Cabine de camion léger posée sur deux longerons acier en C avec roues arrière jumelées pour supporter l'équipement."],
      [["Dual rear tires and heavy C-channel rails safely support the generator, battery bank, box body, and roof mast.",
        "後雙輪與高強度 C 型大樑能穩固承載車底發電機、電池組、警用廂體與車頂燈桿。",
        "Ban belakang ganda dan rel rangka baja menopang generator, baterai, boks, serta tiang atap dengan aman.",
        "後輪ダブルタイヤと頑丈なラダーフレームにより、発電機や架装ボックスを安定して支えます。",
        "Les roues jumelées et longerons en C supportent aisément le générateur, les batteries et la cellule."]]
    ),
    policeBoxBody: P("#1d4ed8",
      ["Police Box Body & Livery", "警用廂體與藍白塗裝", "Bodi Boks Polisi & Corak Biru-Putih", "警務ボックス車体と青白塗装", "Cellule Police & Livrée Bleu-Blanc"],
      ["An insulated composite shelter mounted on the frame, finished in Taiwanese blue-and-white police livery with 「警察」 markings.",
       "固定於大樑上的隔熱複合廂體，採用台灣警車藍白條紋與「警察・機動派出所」高辨識標示。",
       "Boks komposit berinsulasi di atas rangka dengan garis biru-putih polisi Taiwan dan tanda 「警察」.",
       "台湾警察の青白ストライプと「警察」表記を施した断熱構造の大型ボックス車体。",
       "Caisse composite isolée arborant la bande bleu et blanc de la police taïwanaise ainsi que le marquage 「警察」."],
      [["High-contrast blue-and-white striping and 「警察」 markings let citizens spot the temporary outpost from across a crowded plaza.",
        "醒目的藍白警用塗裝與「警察」字樣讓民眾在擁擠廣場遠處就能一眼辨識機動派出所位置。",
        "Corak biru-putih mencolok dan tulisan 「警察」 memudahkan warga menemukan pos polisi dari kejauhan.",
        "視認性の高い青白塗装と「警察」表記により、混雑した広場でも遠くから移動交番を識別できます。",
        "Les bandes bleu-blanc et le marquage 「警察」 rendent l'antenne immédiatement repérable dans la foule."]]
    ),
    serviceCounterWindow: P("#0284c7",
      ["Side Service Counter & Window", "側邊掀開服務窗口與櫃檯", "Jendela & Loket Layanan Samping", "側面受付カウンターと跳ね上げ窓", "Guichet & Comptoir Latéral"],
      ["A top-hinged gullwing window supported by gas struts paired with a fold-out exterior counter shelf for citizen inquiries and reports.",
       "附氣壓撐桿的上掀式服務窗搭配折疊式外部受理櫃檯，方便民眾現場諮詢、報案與領取宣導資料。",
       "Jendela buka-atas berpenyangga pegas gas dengan meja loket lipat luar untuk melayani laporan warga.",
       "ガスダンパー付き上開き窓口と折りたたみ式カウンター台で、市民の相談や届出を受け付けます。",
       "Volet relevable sur vérins à gaz associé à une tablette extérieure rabattable pour accueillir les citoyens."],
      [["Twin gas struts hold the window canopy open while the exterior shelf folds flat for writing reports.",
        "雙支氣壓撐桿穩固撐住上掀窗門，外部折疊檯面放平後即可供民眾書寫報案資料。",
        "Dua pegas gas menahan jendela tetap terbuka sementara meja lipat rata dipakai warga mengisi formulir.",
        "2本のガスダンパーが窓をしっかり保持し、外側の折りたたみ台で届出用紙を記入できます。",
        "Deux vérins à gaz maintiennent le volet ouvert tandis que la tablette sert de comptoir d'accueil."]]
    ),
    retractableAwning: P("#2563eb",
      ["Retractable Side Awning", "側邊捲軸式遮陽棚", "Kanopi Gulung Samping", "巻取り式サイドオーニング", "Auvent Latéral Rétractable"],
      ["A roof-edge aluminum roller cassette that extends a striped canopy on articulated support arms to shelter visitors from sun and rain.",
       "裝於廂體頂緣的鋁合金捲軸盒，透過連桿支撐臂向外展開藍白條紋遮陽棚，為洽公民眾遮陽擋雨。",
       "Kaset rol aluminium di tepi atap yang membentangkan kanopi bergaris pada lengan penyangga untuk meneduhkan pengunjung.",
       "屋根縁のアルミローラーから支持アームで展開し、窓口利用者を日差しや雨から守ります。",
       "Enrouleur aluminium en bord de toit déployant une toile rayée sur bras articulés contre le soleil et la pluie."],
      [["Drop-down vertical legs lock the extended awning against wind gusts during outdoor festivals.",
        "展開後放下的直立支撐腳可抵抗戶外活動的陣風，維持遮陽棚穩固不晃動。",
        "Kaki penyangga vertikal mengunci kanopi agar tetap kukuh diterpa angin saat acara luar ruang.",
        "展開後に垂直脚を固定することで、屋外イベント時の突風にも耐えられます。",
        "Les pieds verticaux verrouillent l'auvent déployé face aux rafales de vent en extérieur."]]
    ),
    levelingJacks: P("#ca8a04",
      ["Hydraulic Leveling Jacks", "油壓水平穩定駐腳", "Dongkrak Perata Hidrolik", "油圧レベリングジャッキ", "Vérins Hydrauliques de Mise à Niveau"],
      ["Four corner hydraulic outrigger cylinders bolted to the ladder frame that press steel footpads onto the road to level and stabilize the vehicle.",
       "固定於大樑四角的油壓伸縮支腳與鋼製腳盤，撐地調平車身並防止作業時晃動。",
       "Empat silinder hidrolik di sudut rangka yang menekan pelat kaki baja ke aspal agar kendaraan rata dan stabil.",
       "フレーム四隅に装着された油圧アウトリガーで、鋼製フットパッドを接地させ車体を水平固定します。",
       "Quatre stabilisateurs hydrauliques boulonnés aux angles du châssis pour caler et niveler le véhicule sur la chaussée."],
      [["Leveling the chassis removes suspension bounce and keeps the tall roof light mast plumb on uneven roads.",
        "撐地調平可消除懸吊晃動，並讓高聳的車頂照明燈桿在傾斜路面上依然保持垂直穩固。",
        "Perataan sasis menghilangkan ayunan suspensi dan menjaga tiang lampu tinggi tetap tegak di jalan miring.",
        "車体を水平固定することでサスペンションの揺れを止め、高い照明マストを垂直に保ちます。",
        "La mise à niveau supprime le roulis de la suspension et garde le mât d'éclairage parfaitement vertical."]]
    ),
    generatorInverter: P("#d97706",
      ["Generator, Inverter & Battery", "車載發電機、逆變器與電池組", "Generator, Inverter & Bank Baterai", "発電機・インバーター・バッテリー", "Générateur, Onduleur & Batteries"],
      ["An under-floor acoustic generator set coupled to a deep-cycle battery bank and AC inverter providing clean 220-volt power for electronics.",
       "車底隔音發電機搭配深循環電池組與純正弦波逆變器，供應車內電腦與燈具乾淨穩定的 220V 交流電。",
       "Generator kedap suara di kolong bodi terhubung ke bank baterai dan inverter AC untuk pasokan listrik bersih 220 volt.",
       "床下防音発電機とバッテリーバンク、ACインバーターを組み合わせ、電子機器へ安定した交流電源を供給します。",
       "Groupe électrogène insonorisé sous plancher relié à un parc de batteries et un onduleur fournissant du 220 volts stable."],
      [["Battery-backed inverter power allows quiet zero-exhaust operation when stationed near residential streets.",
        "電池組結合逆變器可在鄰近住宅區執勤時提供靜音無廢氣供電。",
        "Daya inverter dari baterai memungkinkan operasi senyap tanpa asap di dekat permukiman.",
        "バッテリー経由のインバーター給電により、住宅地付近でも静かに無排気運用できます。",
        "L'alimentation sur batteries via l'onduleur autorise un fonctionnement silencieux près des riverains."]]
    ),
    telescopingLightMast: P("#eab308",
      ["Telescoping Light Mast", "車頂伸縮照明燈桿", "Tiang Lampu Teleskopik Atap", "屋根伸縮式照明マスト", "Mât d'Éclairage Télescopique"],
      ["A multi-stage nested aluminum pneumatic mast on the roof topped with twin high-output LED floodlights to illuminate the roadside outpost.",
       "多節嵌套式鋁合金氣動伸縮桅桿，頂端配備雙組高亮度 LED 探照燈，照亮整座臨時派出所周邊。",
       "Tiang aluminium pneumatik bertingkat di atap dengan dua lampu sorot LED terang untuk menerangi area pos.",
       "多段入れ子式アルミ伸縮マストの先端に高輝度LED投光器2基を備え、周辺を明るく照らします。",
       "Mât pneumatique aluminium multi-étages sur le toit couronné de deux projecteurs LED haute puissance."],
      [["Raising the LED floodlights four meters up reduces glare in drivers' eyes while lighting a wide roadside zone.",
        "將 LED 探照燈舉升至四公尺高處可避免直射駕駛眼睛，同時照亮寬廣的路側執勤區。",
        "Mengangkat lampu sorot empat meter mengurangi silau bagi pengemudi sambil menerangi area luas.",
        "投光器を4m高く上げることでドライバーへの眩惑を抑えつつ広い路面を照らせます。",
        "Élever les projecteurs LED à quatre mètres réduit l'éblouissement tout en éclairant une large zone."]]
    ),
    roofLightbarPa: P("#dc2626",
      ["Roof Light Bar & PA Speaker", "車頂警示燈排與廣播喇叭", "Lampu Rotator Atap & Pengeras Suara", "屋根警光灯と拡声スピーカー", "Rampe Lumineuse & Haut-Parleur PA"],
      ["A cab-mounted red-and-blue LED emergency light bar with an integrated public-address horn speaker for crowd guidance and warnings.",
       "安裝於駕駛室車頂的紅藍 LED 警示燈排與中央廣播號角，負責夜間警示與現場人潮疏導。",
       "Bilah lampu LED merah-biru di atap kabin lengkap dengan corong pengeras suara untuk peringatan dan pengaturan massa.",
       "キャブ屋根の赤青LED警光灯バーと中央PAホーンで、警戒表示と群衆誘導を行います。",
       "Rampe LED rouge et bleu sur le toit de la cabine avec pavillon de sonorisation pour alerter et guider le public."],
      [["The center PA horn lets officers broadcast lost-child notices or traffic detours directly from the cab.",
        "中央廣播號角讓員警可直接在車內廣播走失協尋或交通改道資訊。",
        "Corong PA di tengah memudahkan petugas menyiarkan pengumuman lalu lintas atau anak hilang.",
        "中央の拡声ホーンにより、迷子案内や交通規制のアナウンスを車内から直接放送できます。",
        "Le haut-parleur central permet de diffuser consignes de circulation et annonces au public."]]
    ),
    mastCctvCamera: P("#059669",
      ["Mast-Mounted CCTV Camera", "燈桿旋轉監視攝影機（CCTV）", "Kamera CCTV pada Tiang", "マスト搭載CCTV監視カメラ", "Caméra CCTV sur Mât"],
      ["A pan-tilt-zoom surveillance camera bracketed to the upper light mast to monitor surrounding traffic and pedestrian areas.",
       "架設於伸縮燈桿上段的水平旋轉監視攝影機，高空監控周邊路口與人潮動態。",
       "Kamera pengawas putar yang dipasang di bagian atas tiang lampu untuk memantau lalu lintas dan keramaian sekitar.",
       "伸縮マスト上部に固定された首振りPTZ監視カメラで、周囲の交通と人流を常時監視します。",
       "Caméra de surveillance motorisée fixée en haut du mât pour balayer la circulation et les zones piétonnes."],
      [["Elevated pan-tilt-zoom surveillance feeds live video straight to the interior desk monitor and headquarters.",
        "高空水平旋轉監控畫面會即時回傳至車內辦公螢幕與分局勤務指揮中心。",
        "Video kamera pengawas tinggi mengalir langsung ke monitor meja dalam dan pusat komando.",
        "高所からのPTZ監視映像は車内モニターと本部指令室へリアルタイム伝送されます。",
        "La vidéo de surveillance en hauteur est transmise en direct au bureau intérieur et au centre de commandement."]]
    ),
    sat4gAntenna: P("#6366f1",
      ["Satellite & 4G Comm Antenna", "衛星碟盤與 4G/5G 通訊天線", "Antena Satelit & Komunikasi 4G", "衛星・4G通信アンテナ", "Antenne Satellite & 4G/5G"],
      ["A roof-mounted compact satellite dish and dual 4G/5G antennas maintaining high-speed police network links in remote or crowded zones.",
       "車頂緊湊型衛星天線與雙組 4G/5G 行動天線，確保偏遠或人潮擁擠區仍維持警政網路暢通。",
       "Antena piringan satelit ringkas dan antena 4G/5G ganda di atap guna menjaga koneksi jaringan polisi tetap lancar.",
       "屋根上の小型衛星アンテナと4G/5Gアンテナにより、混雑地でも安定した警察通信網を維持します。",
       "Parabole compacte et doubles antennes 4G/5G sur le toit assurant une liaison réseau continue."],
      [["Dual-path satellite and 4G/5G links keep police databases reachable even when festival crowds saturate cellular towers.",
        "衛星與 4G/5G 雙重備援通訊可在節慶人潮擠爆基地台時依然維持警政查詢不斷線。",
        "Jalur ganda satelit dan 4G/5G menjaga akses basis data polisi tetap aktif saat menara seluler padat.",
        "衛星と4G/5Gの二重回線により、混雑で携帯網が逼迫しても警察データベースへ接続できます。",
        "La double liaison satellite et 4G/5G maintient l'accès aux fichiers même en cas de saturation cellulaire."]]
    ),
    interiorWorkDesk: P("#b45309",
      ["Interior Desk, PC & Radio", "車內辦公桌、電腦與無線電", "Meja Kerja, Komputer & Radio", "車内執務デスク・PC・無線機", "Bureau Intérieur, PC & Radio"],
      ["A bolted officer workstation inside the box with a dispatch computer, police VHF radio transceiver, and swivel chair.",
       "廂內固定式警用勤務桌，配置派遣電腦螢幕、VHF 警用無線電主機與旋轉辦公椅。",
       "Meja petugas permanen di dalam boks berisi komputer pusat kendali, radio VHF polisi, dan kursi putar.",
       "ボックス内に固定された警察官用デスク、指令用PCモニター、VHF無線機、回転椅子のセット。",
       "Poste de travail fixe dans la cellule avec ordinateur de régulation, radio VHF de police et siège pivotant."],
      [["The workstation sits right behind the service window so one officer can greet citizens while checking dispatch records.",
        "勤務桌緊鄰側邊服務窗口，員警不需離座即可同時受理民眾諮詢與查詢電腦系統。",
        "Meja kerja berada tepat di balik jendela loket agar petugas dapat melayani warga sekaligus mengecek data.",
        "窓口のすぐ内側に執務デスクを配置し、市民対応と端末照会を同時に行えます。",
        "Le bureau jouxte le guichet pour accueillir les citoyens tout en consultant les fichiers."]]
    ),
    foldOutEntryStep: P("#0ea5e9",
      ["Fold-Out Entry Step & Rail", "折疊式登車踏階與扶手", "Tangga Masuk Lipat & Pegangan", "折りたたみ乗降ステップと手すり", "Marchepied Escamotable & Main Courante"],
      ["A hinged diamond-plate folding stair and yellow safety handrail providing quick officer access into the elevated mobile post.",
       "附防滑花紋鋁板與黃色安全扶手的折疊登車梯，方便員警快速進出架高的警用廂體。",
       "Tangga lipat pelat aluminium antiselip dengan pegangan kuning agar petugas mudah naik turun boks.",
       "滑り止めアルミ踏板と黄色い安全手すりを備え、高いボックス床へ素早く乗降できます。",
       "Escalier rabattable en tôle striée avec poignée jaune facilitant l'accès des agents à la cellule surélevée."],
      [["Folding flush against the side skirt before departure keeps ground clearance and vehicle width street-legal.",
        "出發前將踏階向上收折貼平車側，可保持離地間隙與合法車寬。",
        "Melipat tangga rata ke sisi bodi sebelum jalan menjaga jarak kolong dan lebar kendaraan tetap aman.",
        "出発前に車体側面へフラット格納することで、最低地上高と車幅制限を守ります。",
        "Le repliage affleurant avant le départ préserve la garde au sol et le gabarit routier."]]
    ),
  },
};

// ── v114: Transportation — Taiwanese LED message sign police car (LED標誌警車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("ledSignPoliceCar")) cat.mechanisms.push("ledSignPoliceCar");
}
MECHS.ledSignPoliceCar = {
  icon: "🚨", color: "#1d4ed8",
  name: L(
    "LED Sign Police Car (Highway Incident Patrol)",
    "LED標誌警車（國道事故警示巡邏車）",
    "Mobil Polisi Papan LED",
    "LED標識パトカー（電光掲示警ら車）",
    "Voiture de Police à Panneau LED"
  ),
  summary: L(
    "A Taiwanese LED sign police car pairs a marked blue-and-white patrol vehicle with a motorized roof-mounted LED matrix message board for highway crashes, roadblocks, and checkpoints. Parked upstream of an incident on auxiliary battery power, electric linear actuators tilt the sign panel upright from its flat aerodynamic stowed position. Officers trigger scrolling warnings such as 「前方事故 請減速」 or switch to flashing rear directional chevrons while deploying reflective traffic cones from the trunk.",
    "台灣常見的 LED 標誌警車以藍白塗裝制式警用巡邏車為基礎，於車頂架設可電動舉升的 LED 矩陣標誌板，專責國道事故警戒、路障引導與臨檢勤務。車輛停妥於事故上游並切換至專用輔助電池供電後，車頂電動推桿會將原本平放貼合車頂的標誌板立起，透過車內控制器顯示「前方事故 請減速」或「臨檢」等高亮度跑馬燈字幕，或切換為後方導向箭頭並於路側擺設交通錐。",
    "Mobil polisi papan LED Taiwan memadukan mobil patroli bercorak biru-putih dengan papan pesan matriks LED bermotor di atap untuk kecelakaan jalan tol dan pos pemeriksaan. Saat berhenti di hulu insiden dengan daya aki tambahan, aktuator linear mengangkat papan dari posisi datar hingga tegak untuk menampilkan teks berjalan 「前方事故 請減速」 atau panah pengarah belakang sambil menata kerucut lalu lintas.",
    "台湾のLED標識パトカーは、青白塗装の警ら車に電動昇降式の屋根LEDマトリクス表示板を搭載した事故警戒・検問車両です。事故現場の上流側に停車して専用補助バッテリーへ切り替え、電動アクチュエーターで水平格納していた表示板を直立させます。車内コントローラーから「前方事故 請減速」などのスクロール文字や後続車向け矢印表示へ切り替え、トランクの三角コーンを設置します。",
    "Cette voiture de police taïwanaise à panneau LED associe une livrée bleu-blanc officielle à un panneau matriciel LED motorisé sur le toit pour les accidents autoroutiers et contrôles. Garée en amont sur batterie auxiliaire, la tringlerie électrique redresse le panneau à la verticale pour faire défiler des messages d'alerte ou des chevrons directionnels tout en déployant les cônes de signalisation."
  ),
  facts: [
    L(
      "Stowing the LED matrix board flat against the roof rack cuts aerodynamic drag and wind noise during high-speed highway response.",
      "高速趕赴現場時將 LED 標誌板平放收納於車頂架，可大幅降低高速行駛的風阻與風切噪音。",
      "Menyimpan papan LED rata di rak atap mengurangi hambatan angin dan kebisingan saat melaju cepat menuju lokasi.",
      "高速移動時にLED表示板を屋根ラックへ水平格納することで、空気抵抗と風切り音を大きく低減できます。",
      "Replier le panneau LED à plat sur la galerie réduit la traînée aérodynamique lors des interventions rapides."
    ),
    L(
      "A dedicated auxiliary battery with an isolator and DC-DC charger powers the LED matrix and light bar for hours without draining the starter battery.",
      "獨立輔助電池搭配隔離繼電器與 DC-DC 充電器，可長時間供應 LED 標誌板與警示燈排用電而不耗盡引擎啟動電瓶。",
      "Aki tambahan khusus dengan isolator dan pengisi DC-DC menyalakan papan LED serta rotator berjam-jam tanpa menguras aki starter.",
      "アイソレーターとDC-DC充電器を備えた専用補助バッテリーにより、始動用バッテリーを上げずに長時間点灯できます。",
      "Une batterie auxiliaire dédiée avec coupleur-séparateur et chargeur DC-DC alimente le panneau pendant des heures sans vider la batterie moteur."
    ),
    L(
      "Parking upstream with bright scrolling text and flashing amber chevrons gives approaching drivers early lane-change warning before reaching the crash zone.",
      "停駐於事故上游並開啟高亮度跑馬字幕與琥珀色方向箭頭，能讓後方來車在遠處即提前減速變換車道。",
      "Berhenti di hulu dengan teks berjalan dan panah kuning memberi peringatan dini bagi pengemudi sebelum memasuki area kecelakaan.",
      "事故の上流側で電光文字とアンバー矢印を表示することで、後続車に早い段階での減速と車線変更を促せます。",
      "Se placer en amont avec texte défilant et chevrons ambre avertit les automobilistes bien avant la zone d'accident."
    ),
  ],
  analogy: L(
    "Think of an LED sign police car as a pop-up highway lighthouse on wheels: sleek and low-profile while sprinting to a crash, then unfolding a glowing rooftop billboard that steers traffic safely around danger.",
    "把 LED 標誌警車想像成一座會奔跑的摺疊高速公路燈塔：趕赴現場時收平車頂維持低風阻，抵達事故上游後立刻升起發光看板，引導後方車流安全避開危險區。",
    "Bayangkan mobil polisi papan LED seperti mercusuar jalan tol lipat beroda: ramping saat melaju cepat, lalu menegakkan papan menyala untuk memandu arus kendaraan dengan aman.",
    "LED標識パトカーは車輪のついた折りたたみ式高速道路灯台のような存在です。急行時は低く収まり、到着後は屋根の電光板を立てて後続車を安全に誘導します。",
    "Voyez cette voiture comme un phare autoroutier escamotable sur roues : profilée en approche, elle déploie ensuite un panneau lumineux qui guide le trafic en sécurité."
  ),
  glossary: [
    ["電動舉升推桿", "electric lift actuator", "固定於車頂架、將平放 LED 標誌板平順推升至垂直角度的線性推桿", "linear actuator tilting the stowed roof LED board upright"],
    ["LED 矩陣顯示板", "LED matrix panel", "鋁合金框體內建高亮度 LED 模組網格與後方驅動電路板的動態看板", "high-brightness LED grid in an aluminum frame with rear driver board"],
    ["方向箭頭模式", "directional arrow chevrons", "以動態閃爍琥珀色 V 形箭頭引導後方來車向左或向右變換車道的警示模式", "flashing amber V-shaped chevrons guiding oncoming lanes to merge"],
    ["車頂穿線護套", "roof wiring grommet", "保護車內控制器線束穿過金屬車頂板且具防水氣密功能的橡膠護圈", "watertight rubber seal protecting the sign harness through the roof"],
    ["輔助電池與隔離器", "auxiliary battery & isolator", "專供警燈與 LED 看板用電、避免主啟動電瓶虧電的獨立供電系統", "dedicated power pack isolated from the vehicle starter battery"],
    ["前防撞推桿", "front push bumper", "固定於車頭大樑、用於事故排除與保護水箱護罩的鋼製推撞保桿", "frame-mounted steel front bar protecting the grille during incident clearing"],
  ],
  steps: [
    S(
      ["Drive to Incident & Light Bar On", "趕赴事故現場並開啟車頂紅藍警示燈", "Menuju Lokasi & Nyalakan Rotator", "現場へ急行・屋根警光灯を点灯", "Approche de l'incident — rampe active"],
      ["The marked blue-and-white police car accelerates to the incident scene with its LED board stowed flat and full red-and-blue roof light bar strobing.",
       "藍白塗裝制式警車將標誌板平放收納以降低風阻，開啟車頂全寬紅藍警示燈排高速趕赴事故現場。",
       "Mobil patroli biru-putih melaju menuju lokasi dengan papan LED terlipat datar dan bilah lampu merah-biru menyala penuh.",
       "青白塗装のパトカーがLED表示板を水平格納したまま、赤青警光灯を点滅させて事故現場へ急行します。",
       "La voiture de police bleu-blanc rejoint l'incident panneau replié à plat et rampe lumineuse rouge-bleu active."]
    ),
    S(
      ["Park Upstream & Auxiliary Battery On", "停駐上游警戒位置並啟用輔助電池", "Parkir di Hulu & Aktifkan Aki Aux", "上流側へ停車・専用補助バッテリー稼働", "Arrêt en amont — batterie auxiliaire active"],
      ["The patrol car parks at a protective angle upstream of the crash and engages the dedicated auxiliary battery isolator and DC-DC charger.",
       "警車停妥於事故上游警戒位置，隨即啟用後車廂專用輔助電池隔離器與 DC-DC 充電器穩定供電。",
       "Mobil berhenti di posisi hulu kecelakaan lalu mengaktifkan isolator aki tambahan dan pengisi DC-DC.",
       "事故の上流側へ防護停車し、トランクの専用補助バッテリー・アイソレーターとDC-DC充電器を作動させます。",
       "Le véhicule se gare en amont de l'accident et enclenche la batterie auxiliaire dédiée avec son chargeur DC-DC."]
    ),
    S(
      ["Electric Actuator Raises LED Sign", "車頂電動推桿舉升 LED 標誌板", "Aktuator Mengangkat Papan LED Tegak", "電動アクチュエーターがLED表示板を起立", "Le vérin électrique redresse le panneau LED"],
      ["Twin electric linear actuators on the roof rack extend smoothly, pivoting the aluminum-framed LED matrix panel upright to 90 degrees.",
       "車頂架雙組電動線性推桿平順伸出，透過後方轉軸將鋁框 LED 矩陣標誌板由平放舉升至 90 度直立。",
       "Dua aktuator linear listrik di rak atap memanjang halus, menegakkan papan matriks LED berbingkai aluminium hingga 90 derajat.",
       "屋根ラックの2本の電動リニアアクチュエーターが伸び、アルミ枠のLED表示板を90度直立させます。",
       "Deux vérins linéaires électriques sur la galerie se déploient et redressent le panneau matriciel LED à la verticale."]
    ),
    S(
      ["Scrolling LED 「前方事故 請減速」", "啟動高亮度跑馬燈字幕「前方事故 請減速」", "Teks Berjalan 「前方事故 請減速」", "電光文字「前方事故 請減速」スクロール", "Message défilant 「前方事故 請減速」"],
      ["From the cabin keypad controller, officers run bright scrolling warning text 「前方事故 請減速」 across the raised LED matrix panel.",
       "員警透過車內中控按鍵啟動高亮度跑馬字幕，車頂 LED 矩陣看板清楚捲動顯示「前方事故 請減速」與「臨檢」警語。",
       "Dari panel kontrol kabin, petugas menyalakan teks peringatan berjalan 「前方事故 請減速」 pada papan LED yang tegak.",
       "車内コントローラーから操作し、起立したLEDマトリクス板に「前方事故 請減速」の警告文字を明るくスクロール表示します。",
       "Depuis le boîtier cabine, les agents lancent le message lumineux défilant 「前方事故 請減速」 sur le panneau LED."]
    ),
    S(
      ["Rear Arrow Chevrons & Deploy Cones", "切換後方導向箭頭並擺設反光交通錐", "Panah Pengarah & Pasang Kerucut", "後続誘導矢印モードと三角コーン設置", "Chevrons directionnels et pose des cônes"],
      ["The display switches to flashing amber directional chevrons synchronized with the rear arrow-board bar while reflective traffic cones deploy from the trunk.",
       "看板切換為閃爍琥珀色方向箭頭並與後窗導向燈排同步，同時將後車廂反光交通錐取出擺設成漸變引導線。",
       "Tampilan beralih ke panah kuning berkedip seirama dengan bilah panah belakang sementara kerucut lalu lintas ditata di jalan.",
       "表示を点滅するアンバー誘導矢印へ切り替え、後部補助バーと連動させつつトランクの三角コーンを路面へ配置します。",
       "Le panneau passe en chevrons ambre clignotants synchronisés avec la barre arrière pendant la pose des cônes routiers."]
    ),
    S(
      ["Lower LED Sign, Stow & Drive Off", "降下標誌板、收回交通錐並駛離", "Turunkan Papan, Kemas & Berangkat", "表示板を格納しコーン回収して出発", "Abaissement du panneau, rangement et départ"],
      ["Once the lane clears, officers stow the cones back in the trunk, retract the linear actuators to lay the LED sign flat, and drive off.",
       "事故排除後，員警將交通錐收回後車廂，電動推桿收回讓 LED 標誌板平貼車頂，關閉警示燈後平順駛離。",
       "Setelah jalur aman, petugas menyimpan kembali kerucut ke bagasi, melipat papan LED rata ke atap, dan melaju pergi.",
       "現場処理が終わるとコーンをトランクへ戻し、アクチュエーターで表示板を水平格納して出発します。",
       "Une fois la voie dégagée, les cônes sont rangés dans le coffre, le panneau se replie à plat et la patrouille repart."]
    ),
  ],
  parts: {
    markedPoliceBody: P("#1d4ed8",
      ["Marked Police Car Body & Livery", "制式藍白警車車身與塗裝", "Bodi & Corak Biru-Putih Polisi", "青白塗装パトカー車体", "Carrosserie Police & Livrée Bleu-Blanc"],
      ["Compact marked Taiwanese police patrol body with white upper paint, royal blue lower band, 「警察」 markings, and cutaway inspection view.",
       "緊湊型台灣制式警用巡邏車身，採上白下藍標準塗裝與「警察 POLICE」高辨識標示，並附側邊剖視窗。",
       "Bodi mobil patroli polisi Taiwan dengan cat putih-biru resmi, tanda 「警察」, dan jendela potong inspeksi.",
       "上白下青の台湾警察標準塗装と「警察」表記を施したコンパクト巡回車ボディ。",
       "Carrosserie de patrouille taïwanaise blanc et bleu roi avec marquage 「警察」 et découpe latérale."],
      [["High-contrast blue-and-white police livery establishes immediate authority at roadside checkpoints and crash scenes.",
        "高對比藍白制式塗裝讓用路人在事故現場與臨檢點遠處就能立刻辨識警方執法車輛。",
        "Corak biru-putih resmi langsung dikenali pengendara di lokasi kecelakaan maupun pos pemeriksaan.",
        "青白の制式塗装により、事故現場や検問所で遠方からでも即座に警察車両と視認できます。",
        "La livrée bleu-blanc officielle assure une identification immédiate sur les accidents et contrôles."]]
    ),
    compactAwdDrivetrain: P("#475569",
      ["Compact FWD/AWD Drivetrain", "緊湊型前驅／四驅傳動系統", "Penggerak FWD/AWD Ringkas", "コンパクトFWD/AWD駆動系", "Transmission FWD/AWD Compacte"],
      ["Transverse turbocharged engine, compact transaxle, front half-shafts, slim rear AWD coupling, and four alloy patrol wheels.",
       "橫置渦輪引擎、緊湊變速驅動橋、前輪傳動軸與精簡後軸四驅耦合機構，提供靈活全天候巡邏操控。",
       "Mesin turbo melintang, transaxle ringkas, poros depan, kopling AWD belakang ramping, dan empat roda patroli.",
       "横置きターボエンジン、小型トランスアクスル、スリムなAWD後輪駆動軸による軽快な走行機構。",
       "Moteur transversal compact, boîte-pont, arbre AWD arrière fin et quatre roues alliage de patrouille."],
      [["Keeping the drivetrain compact under the hood preserves deep rear cargo space for the auxiliary battery and traffic cones.",
        "引擎與傳動結構緊湊集中於車頭與底盤，為後車廂保留充裕空間收納輔助電池與交通錐。",
        "Susunan penggerak yang ringkas menyisakan ruang bagasi lega untuk aki tambahan dan kerucut lalu lintas.",
        "駆動系をコンパクトに収めることで、後部荷室に補助バッテリーと三角コーンの収納空間を確保します。",
        "La compacité de la transmission libère le coffre pour la batterie auxiliaire et les cônes routiers."]]
    ),
    pushBumper: P("#1e293b",
      ["Front Steel Push Bumper", "車頭強化防撞推桿", "Bumper Dorong Baja Depan", "フロント強化プッシュバンパー", "Pare-Chocs Pousseur Acier"],
      ["Heavy-duty steel uprights with rubber push pads and crossbars bolted straight to the front chassis horns.",
       "直接鎖固於車頭大樑的鋼製防撞推桿，附雙直立橡膠護墊與橫樑，保護水箱護罩並可協助排除故障車。",
       "Tiang baja tugas berat dengan bantalan karet yang dibaut langsung ke rangka depan untuk melindungi gril.",
       "フレーム前端へ直結した鋼製プッシュバンパーとゴムパッドで、故障車移動時に車体前部を保護します。",
       "Montants acier avec tampons caoutchouc boulonnés au châssis pour protéger l'avant en intervention."],
      [["Rubber-faced uprights let officers gently push disabled cars onto the highway shoulder without damaging paint or radiators.",
        "橡膠包覆直立護墊可讓員警安全將故障車推離車道至路肩，避免損壞雙方車頭與水箱。",
        "Bantalan karet memungkinkan petugas mendorong kendaraan mogok ke bahu jalan tanpa merusak radiator.",
        "ゴムパッド付き支柱により、故障車を安全に路肩へ押し出して二次事故を防ぎます。",
        "Les tampons caoutchouc permettent de dégager un véhicule en panne sur la bande d'arrêt sans dommage."]]
    ),
    roofRackActuator: P("#0284c7",
      ["Roof Rack & Electric Lift Actuator", "車頂架與電動舉升推桿", "Rak Atap & Aktuator Angkat Listrik", "屋根ラックと電動昇降アクチュエーター", "Galerie & Vérins de Levage Électriques"],
      ["Anodized aluminum roof baseplate, rear pivot hinges, and twin electric linear actuators raising the LED board from flat to upright.",
       "陽極鋁合金車頂底座、後方鉸鏈轉軸與雙組電動線性推桿，平順將平放的 LED 標誌板推升至 90 度直立。",
       "Pelat dasar rak aluminium, engsel belakang, dan dua aktuator linear listrik yang menegakkan papan LED.",
       "アルミ製屋根ベース、後部ヒンジ、2本の電動リニアアクチュエーターで表示板を滑らかに起立させます。",
       "Embase aluminium, charnières arrière et deux vérins électriques relevant le panneau LED à 90 degrés."],
      [["Self-locking worm-gear actuators hold the upright sign steady against 100 km/h passing truck slipstreams.",
        "具自鎖功能的蝸桿電動推桿可在大型貨車高速通過的強風氣流下牢牢鎖定直立看板。",
        "Aktuator berulir pengunci otomatis menahan papan tetap tegak meski diterpa angin truk berkecepatan tinggi.",
        "セルフロック式アクチュエーターが大型トラック通過時の強い風圧でも表示板を確実に保持します。",
        "Les vérins autobloquants maintiennent le panneau droit face au souffle des poids lourds."]]
    ),
    ledMatrixPanel: P("#ca8a04",
      ["Raisable LED Matrix Sign Panel", "可舉升 LED 矩陣標誌板", "Papan Matriks LED Atap", "昇降式LEDマトリクス表示板", "Panneau Matriciel LED Relevable"],
      ["Aluminum-framed high-brightness LED matrix display with rear controller PCB capable of scrolling Chinese warnings and amber arrows.",
       "鋁合金框體高亮度 LED 矩陣看板，背面內建驅動控制電路板，可捲動顯示「前方事故 請減速」、「臨檢」與箭頭。",
       "Layar matriks LED super terang berbingkai aluminium dengan papan driver belakang untuk teks berjalan dan panah.",
       "アルミ枠の高輝度LEDマトリクス表示板と背面制御基板。文字スクロールと矢印表示の両方に対応します。",
       "Écran matriciel LED haute luminosité en cadre aluminium avec carte pilote arrière pour texte et flèches."],
      [["Daylight-visible amber and red LEDs stay legible over 300 meters upstream even in heavy rain or bright sun.",
        "高亮度琥珀與紅色 LED 模組在烈日或大雨中仍可於 300 公尺外清晰辨讀警示字樣。",
        "LED kuning dan merah berdaya tinggi tetap terbaca dari jarak lebih dari 300 meter saat hujan maupun terik.",
        "高輝度アンバー・赤LEDにより、直射日光や雨天でも300m以上手前から文字を明瞭に判読できます。",
        "Les LED haute intensité restent lisibles à plus de 300 mètres sous la pluie ou en plein soleil."]]
    ),
    cabinSignController: P("#059669",
      ["Cabin Controller & Roof Grommet", "車內標誌控制器與車頂穿線護套", "Kontroler Kabin & Grommet Atap", "車内コントローラーと屋根グロメット", "Boîtier Cabine & Passe-Câble Toit"],
      ["Console backlit keypad controller linked to the roof sign by a braided wiring harness sealed through a waterproof rubber roof grommet.",
       "中控台背光按鍵控制器，透過編織線束沿 B 柱經防水橡膠車頂護套直連車頂推桿與 LED 標誌板。",
       "Panel tombol berkabel di konsol yang terhubung ke papan atap melalui grommet karet kedap air.",
       "コンソールの操作パネルからBピラーを通り、防水ゴムグロメット経由で屋根表示板へ配線されています。",
       "Clavier rétroéclairé en console relié au panneau par un faisceau protégé par un passe-câble étanche."],
      [["One-touch presets let officers switch instantly between 「前方事故 請減速」, 「臨檢」, and left/right chevron modes without leaving the seat.",
        "單鍵預設功能讓員警不需下車即可瞬間切換「前方事故 請減速」、「臨檢」與左右導向箭頭。",
        "Tombol prasetel sekali tekan memudahkan petugas mengganti pesan teks atau arah panah dari kursi pengemudi.",
        "ワンタッチプリセットにより、降車せずに警告文や左右矢印モードを即座に切り替えられます。",
        "Les préréglages permettent de basculer instantanément entre messages et chevrons sans sortir du véhicule."]]
    ),
    auxBatteryIsolator: P("#16a34a",
      ["Aux Battery, Isolator & DC-DC", "專用輔助電池、隔離器與充電器", "Aki Aux, Isolator & Pengisi DC-DC", "専用補助電池・アイソレーター・DC-DC", "Batterie Auxiliaire, Coupleur & DC-DC"],
      ["Rear-bay deep-cycle auxiliary battery paired with a smart isolator relay and 40-amp DC-DC charger for extended stationary LED operation.",
       "後車廂深循環輔助電池結合智慧隔離繼電器與 40 安培 DC-DC 充電器，長時間熄火點燈仍保啟動無虞。",
       "Aki tambahan di bagasi bersama relai isolator pintar dan pengisi DC-DC 40A untuk operasional papan LED yang lama.",
       "後部の専用補助バッテリー、スマートアイソレーター、40A DC-DC充電器の独立給電システム。",
       "Batterie auxiliaire de coffre avec coupleur-séparateur intelligent et chargeur DC-DC 40 A."],
      [["The isolator automatically disconnects the starter battery when parked so the car always restarts cleanly after a long shift.",
        "停車執勤時隔離器會自動切離主啟動電瓶，確保長時間亮燈後車輛依然能順利發動。",
        "Isolator memutus aki starter otomatis saat parkir agar mesin selalu mudah dinyalakan usai tugas panjang.",
        "停車中は始動用バッテリーを自動切り離しするため、長時間警戒後も確実にエンジンを再始動できます。",
        "Le coupleur isole la batterie principale à l'arrêt afin de garantir le redémarrage après une longue garde."]]
    ),
    fullPoliceLightbar: P("#dc2626",
      ["Full Roof Red-Blue Light Bar", "車頂全寬紅藍 LED 警示燈排", "Bilah Lampu Merah-Biru Atap", "フルサイズ赤青LED警光灯バー", "Rampe Lumineuse Police Rouge-Bleu"],
      ["Forward roof-mounted full-width red-and-blue LED emergency light bar positioned clear of the folded LED matrix panel.",
       "安裝於車頂前段、與平放標誌板互不干涉的全寬紅藍 LED 警示燈排，提供 360 度高速爆閃警示。",
       "Bilah lampu darurat LED merah-biru penuh di atap depan yang terpasang rapi di depan papan LED terlipat.",
       "格納したLED表示板と干渉しない屋根前部へ設置されたフル幅赤青LED警光灯バー。",
       "Rampe LED rouge et bleu pleine largeur montée à l'avant du toit, dégagée du panneau replié."],
      [["Split red-and-blue optics flash in alternating highway pursuit patterns visible from both front and rear lanes.",
        "左右分區紅藍光學透鏡以交替爆閃模式運作，前後雙向車道皆具極高辨識度。",
        "Optik merah-biru terpisah berkedip bergantian agar terlihat jelas dari jalur depan maupun belakang.",
        "赤青分割光学レンズが交互に高速点滅し、前後双方の車線から高い視認性を発揮します。",
        "Les optiques rouge et bleu clignotent en alternance pour être visibles de l'avant comme de l'arrière."]]
    ),
    sirenAmpSpeaker: P("#ea580c",
      ["Siren Amplifier & Grille Speaker", "警報器擴大機與車頭喇叭", "Amplifier Sirene & Speaker Gril", "サイレンアンプとグリルスピーカー", "Amplificateur Sirène & Haut-Parleur"],
      ["Cabin siren amplifier wired to a waterproof 100-watt horn speaker mounted behind the front push bumper and grille.",
       "車內警報器擴大機連接藏於前防撞推桿與水箱罩後方的 100 瓦防水警報喇叭，負責開道與現場警示。",
       "Amplifier sirene kabin terhubung ke speaker klakson tahan air 100 watt di balik bumper dorong depan.",
       "車内サイレンアンプとフロントバンパー裏の100W防水ホーンスピーカーで構成された音響警報系。",
       "Amplificateur de sirène cabine relié à un haut-parleur étanche 100 W derrière le pare-chocs avant."],
      [["Mounting the speaker behind the push bumper projects siren tones straight down the highway lane ahead.",
        "喇叭置於車頭推桿後方可將警笛聲波筆直投射至前方車道，減少車內噪音干擾。",
        "Posisi speaker di balik bumper memancarkan suara sirene lurus ke depan jalur tol.",
        "バンパー裏配置によりサイレン音を前方車線へ効率よく投射しつつ車内騒音を抑えます。",
        "Placé derrière le pare-chocs, le haut-parleur projette le son directement vers la voie devant."]]
    ),
    rearArrowBoard: P("#f59e0b",
      ["Rear Directional Arrow-Board Bar", "後方導向箭頭輔助燈排", "Bilah Panah Pengarah Belakang", "後部方向指示アローバー", "Barre Directionnelle Arrière"],
      ["Rear-window amber LED directional chevron repeater bar synchronized with the roof LED sign during lane closures.",
       "設於後擋風玻璃上緣的琥珀色 LED 方向箭頭輔助燈排，在車道封閉時與車頂標誌板同步掃描引導。",
       "Bilah lampu LED kuning pengulang panah di kaca belakang yang sinkron dengan papan LED atap.",
       "リアウィンドウ上部のアンバーLED誘導バー。車線規制時に屋根表示板と同期して矢印を流します。",
       "Barre de chevrons LED ambre en lunette arrière synchronisée avec le panneau de toit."],
      [["Dual-height chevrons ensure both low sedans and tall semi-truck cabs see the merge direction clearly.",
        "車頂與後窗雙高度箭頭配置，確保低矮房車與高聳聯結車駕駛都能清楚看見匯流方向。",
        "Panah dua ketinggian memastikan sedan rendah maupun sopir truk tinggi melihat arah pengalihan dengan jelas.",
        "屋根と後部窓の二段表示により、背の低い乗用車から大型トラックまで確実に誘導方向を確認できます。",
        "La double hauteur de chevrons reste visible aussi bien pour les berlines basses que pour les poids lourds."]]
    ),
    trunkTrafficCones: P("#f97316",
      ["Trunk Traffic Cones", "後車廂反光交通錐組", "Kerucut Lalu Lintas Bagasi", "トランク収納三角コーン", "Cônes de Signalisation de Coffre"],
      ["Stack of weighted orange traffic cones with white reflective collars stowed in the trunk and deployed along the upstream taper.",
       "收納於後車廂的加重型橘白反光交通錐，抵達事故現場後迅速沿路側擺設形成安全引導緩衝區。",
       "Tumpukan kerucut oranye berpemberat dengan pita reflektif putih di bagasi untuk dipasang membentuk jalur pengaman.",
       "白反射帯付きの加重オレンジ三角コーン。トランクから取り出して事故上流のテーパー規制に配置します。",
       "Cônes orange lestés à bandes réfléchissantes rangés dans le coffre puis déployés en biseau de sécurité."],
      [["Weighted rubber bases prevent passing highway traffic gusts from tipping the cones onto active lanes.",
        "加重橡膠底座可防止高速來車帶起的強風將交通錐吹倒滾入車道。",
        "Alas karet berpemberat mencegah kerucut roboh terkena hempasan angin kendaraan di tol.",
        "加重ラバーベースにより、高速通過車両の風圧でもコーンが倒れにくくなっています。",
        "Les socles caoutchouc lestés empêchent le souffle du trafic de renverser les cônes."]]
    ),
    patrolSuspensionBrakes: P("#2563eb",
      ["Patrol Suspension & Disc Brakes", "警用強化懸吊與通風碟煞", "Suspensi Patroli & Rem Cakram", "警ら強化サス・ディスクブレーキ", "Suspension & Freins à Disque Patrol"],
      ["Heavy-duty coil-over struts and ventilated disc brakes calibrated to carry the extra roof LED sign and auxiliary battery weight.",
       "針對車頂 LED 標誌板與後廂輔助電池配重調校的強化減震彈簧與四輪通風碟煞系統。",
       "Suspensi pegas tugas berat dan rem cakram berventilasi yang disetel menopang bobot papan LED atap serta aki tambahan.",
       "屋根LED表示板と補助バッテリーの重量増に合わせて強化されたコイルオーバーサスと通風ディスクブレーキ。",
       "Combinés ressorts-amortisseurs et disques ventilés calibrés pour le surpoids du panneau LED et de la batterie."],
      [["Stiffer rear springs eliminate sag from the trunk battery pack while maintaining crisp highway braking response.",
        "加硬後懸吊彈簧可避免後廂電池造成車尾下沉，同時維持高速緊急煞車的穩定反應。",
        "Pegas belakang lebih kaku mencegah buritan turun akibat aki bagasi dan menjaga pengereman tetap mantap.",
        "強化リアスプリングが後部バッテリーによる尻下がりを防ぎ、高速制動時の姿勢を安定させます。",
        "Des ressorts arrière renforcés compensent la masse de la batterie tout en préservant le freinage."]]
    ),
  },
};

// ── v115: Transportation — Taiwanese Chunghwa Post delivery truck (郵務車) ──
{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (!cat.mechanisms.includes("postalTruck")) cat.mechanisms.push("postalTruck");
}
MECHS.postalTruck = {
  icon: "📮", color: "#15803d",
  name: L(
    "Postal Delivery Truck (Chunghwa Post)",
    "郵務車（中華郵政快遞貨車）",
    "Truk Pos Pengiriman (Chunghwa Post)",
    "郵便配達トラック（中華郵政）",
    "Camion Postal (Chunghwa Post)"
  ),
  summary: L(
    "Taiwan's iconic emerald-green Chunghwa Post delivery truck pairs a rear-wheel-drive diesel ladder-frame cab-chassis with a lightweight uninsulated aluminum cargo box built for high-frequency parcel routes. At the depot, a hydraulic tail-lift hoists wheeled parcel cage trolleys up to deck height for route sorting onto interior shelves. Along the street, couriers slide open the curbside door to scan barcodes with a handheld PDA, wind up the spring-drum rear roll-up shutter to unload bulky parcels, lock high-value items inside a steel registered-mail lockbox, and maneuver safely with a rear reversing camera and beeper.",
    "台灣街頭最具代表性的綠色中華郵政郵務車，以柴油後輪驅動梯形大樑輕型貨車搭配無隔熱輕量化鋁合金廂體，專為高頻率包裹與郵件投遞打造。在郵局裝卸碼頭，後方油壓尾門將滿載包裹的籠車升至車廂高度，方便郵務士依投遞路線分類至車內貨架與郵袋；行駛路線時可拉開側邊滑門以手持 PDA 掃描條碼投遞，遇大型包裹則由扭力彈簧捲軸捲起後方鋁合金捲門卸貨，並設有掛號郵件專用保險箱與倒車顯影蜂鳴器確保安全。",
    "Truk pos hijau zamrud khas Chunghwa Post Taiwan menggabungkan sasis tangga diesel penggerak belakang dengan boks kargo aluminium ringan untuk rute paket padat. Di kantor pos, tail-lift hidrolik menaikkan troli sangkar paket agar petugas menyortirnya ke rak interior. Di jalan, kurir membuka pintu geser samping untuk memindai barcode memakai PDA, menggulung pintu shutter belakang bermekanisme pegas untuk menurunkan paket besar, mengunci surat tercatat di brankas baja, dan mundur aman dengan kamera serta alarm mundur.",
    "台湾で親しまれる緑色の中華郵政郵便配達トラックは、ディーゼル後輪駆動のラダーフレームに軽量アルミ荷室を組み合わせた集配車両です。局舎では油圧テールリフトでカゴ台車を荷台へ持ち上げてルート別棚へ仕分け、配達先では側面スライドドアを開けてPDA端末でバーコードを読み取ります。大型荷物はスプリングドラム式後部シャッターを巻き上げて降ろし、書留郵便用金庫を施錠してバックカメラと警報ブザーで安全に後退します。",
    "L'emblématique camion postal vert émeraude de Chunghwa Post associe un châssis-échelle diesel à propulsion et une caisse aluminium légère dédiée aux tournées de colis. Au dépôt, le hayon hydraulique élève les chariots-cages pour le tri sur les étagères intérieures. En tournée, le facteur ouvre la porte latérale coulissante pour scanner les colis au PDA, enroule le rideau arrière à tambour à ressort pour les colis volumineux, verrouille le coffre des recommandés et manœuvre avec caméra et bip de recul."
  ),
  facts: [
    L(
      "An uninsulated bare-aluminum box on a steel subframe maximizes payload volume while keeping curb weight low for stop-and-go city routes.",
      "無隔熱層的輕量化鋁合金廂體搭配副大樑，可在市區頻繁起停的郵務路線中同時兼顧最大載貨容積與低油耗。",
      "Boks aluminium ringan tanpa insulasi di atas subrangka memaksimalkan volume muatan sekaligus menekan bobot untuk rute kota.",
      "断熱材を省いた軽量アルミ荷室とサブフレームにより、市街地での頻繁な発進停止でも高い積載効率を保ちます。",
      "La caisse aluminium non isolée sur faux-châssis maximise le volume utile tout en limitant la masse en ville."
    ),
    L(
      "A torsion spring drum above the rear opening counterbalances the interlocking aluminum shutter slats so one hand can roll the door open cleanly in tight alleys.",
      "車尾上方的扭力彈簧捲軸可平衡鋁合金捲門片的重量，讓郵務士在狹窄巷弄中也能單手輕鬆拉開捲門，不佔車外迴轉空間。",
      "Drum pegas torsi di atas bukaan belakang menyeimbangkan bilah shutter aluminium sehingga pintu mudah dibuka di gang sempit.",
      "後部上端のトーションスプリングドラムがアルミ製シャッターの重量を相殺し、狭い路地でも片手で開閉できます。",
      "Le tambour à ressort de torsion équilibre les lames aluminium du rideau pour une ouverture sans débattement en ruelle étroite."
    ),
    L(
      "Bolting a steel registered-mail lockbox inside the forward cargo bay keeps passports, legal notices, and valuables secure even while the side door is open.",
      "固定於廂體前段的鋼製掛號郵件保險箱，即使側門開啟交寄一般包裹時也能確保重要掛號與貴重郵件安全。",
      "Brankas baja surat tercatat di bagian depan boks menjaga dokumen penting tetap aman meski pintu samping sedang terbuka.",
      "荷室前部に固定された鋼製書留金庫により、側扉を開けて配達中でも重要書類や貴重郵便物を安全に保管できます。",
      "Le coffre-fort en acier boulonné à l'avant sécurise les recommandés et valeurs même lorsque la porte latérale est ouverte."
    ),
  ],
  analogy: L(
    "Think of a Chunghwa Post truck as a rolling neighborhood post office sorted by street address: a hydraulic elevator at the back, organized bookshelves along the wall, a mini vault for registered letters, and a barcode scanner at the side window.",
    "把中華郵政郵務車想像成一座依門牌排序的行動郵局：車尾配有油壓升降台、車內牆面像書架般依路線分區、角落鎖著掛號小金庫，側門一拉開就能用 PDA 掃碼交件。",
    "Bayangkan truk pos seperti kantor pos berjalan yang tersusun rapi per jalan: lift hidrolik di belakang, rak sortir di dinding, brankas mini untuk surat tercatat, dan pemindai PDA di pintu samping.",
    "郵務車は住所順に整理された走る郵便局のような存在です。後部に油圧エレベーター、壁面に仕分け棚、奥に書留用の小型金庫、側扉にバーコードスキャナーを備えています。",
    "Voyez le camion postal comme un bureau de poste roulant classé par rue : hayon élévateur à l'arrière, rayonnages de tri, mini-coffre pour les recommandés et scanner PDA à la porte latérale."
  ),
  glossary: [
    ["油壓尾門升降台", "hydraulic tail-lift", "固定於車尾大樑、以油壓臂將滿載包裹的郵務籠車舉升至車廂高度的平台", "rear hydraulic platform lifting parcel cage trolleys to deck level"],
    ["扭力彈簧捲門", "roll-up shutter & spring drum", "由多片鋁合金門片沿導軌滑動、並由上方彈簧捲軸平衡收納的後捲門", "interlocking aluminum slats wound onto an overhead torsion spring drum"],
    ["掛號郵件保險箱", "registered-mail lockbox", "鎖固於車廂內部、專責保管高價值掛號與保價郵件的鋼製安全櫃", "bolted steel safe protecting high-value registered mail inside the box"],
    ["手持 PDA 條碼機", "handheld PDA scanner", "與車載終端連線、用於收寄與投遞現場即時掃描郵件條碼的行動裝置", "portable barcode terminal logging parcel scans along the delivery route"],
    ["鋁合金輕量廂體", "uninsulated aluminum box", "架設於副大樑上、無厚重保溫層以換取更大容積與載重的金屬貨廂", "lightweight ribbed aluminum cargo shell mounted on a steel subframe"],
    ["倒車顯影與蜂鳴器", "reversing camera & beeper", "裝於車尾頂緣的廣角攝影機與倒車警示音，協助巷弄安全倒車", "rear roof camera and audible warning system aiding tight-alley backing"],
  ],
  steps: [
    S(
      ["Load Parcels — Tail-Lift Raises Trolley", "郵局裝載包裹，油壓尾門舉升籠車", "Muat Paket — Tail-Lift Angkat Troli", "郵便局で積込・テールリフトがカゴ台車上昇", "Chargement au dépôt — levée du hayon"],
      ["At the post office dock, the rear hydraulic tail-lift smoothly hoists a wheeled cage trolley stacked with parcels up to the aluminum box floor.",
       "在郵局裝卸碼頭，後方油壓尾門平順將裝滿包裹的郵務輪式籠車舉升至鋁合金車廂地板高度。",
       "Di dermaga kantor pos, tail-lift hidrolik mengangkat troli sangkar berisi paket dengan mulus setinggi lantai boks aluminium.",
       "郵便局のドックで、油圧テールリフトが小包を積んだカゴ台車をアルミ荷台床面まで滑らかに持ち上げます。",
       "Au quai postal, le hayon hydraulique élève sans effort le chariot-cage chargé de colis jusqu'au plancher aluminium."]
    ),
    S(
      ["Sort Parcels into Route Shelves", "依投遞路線將包裹與郵袋分類上架", "Sortir Paket ke Rak Sesuai Rute", "配達ルート別に荷室棚へ仕分け", "Tri des colis sur les étagères par tournée"],
      ["Couriers transfer parcels and green canvas mail bags from the cage trolley onto the bolted interior sorting shelves organized by street sequence.",
       "郵務士將籠車內的包裹與綠色帆布郵袋取出，依街道順序整齊排入車廂內側的分區理貨架。",
       "Kurir memindahkan paket dan karung pos hijau dari troli ke rak sortir interior yang tertata berdasarkan urutan jalan.",
       "局員はカゴ台車から小包と郵袋を取り出し、配達ルート順に車内の仕分け棚へ整然と配置します。",
       "Les agents rangent colis et sacs postaux verts du chariot sur les rayonnages intérieurs classés par rue."]
    ),
    S(
      ["Drive Postal Route — RWD Diesel Active", "行駛郵務路線，柴油後驅傳動運轉", "Jalani Rute Pos — Diesel RWD Aktif", "配達ルート走行・後輪駆動ディーゼル稼働", "Tournée postale — propulsion diesel active"],
      ["With the tail-lift stowed and doors latched, the under-cab diesel engine drives the central propshaft and rear axle along the delivery route.",
       "尾門與車門收妥上鎖後，駕駛室下方柴油引擎經中央傳動軸與後差速器穩定驅動後輪，展開市區郵務巡迴。",
       "Dengan tail-lift terlipat dan pintu terkunci, mesin diesel menggerakkan propshaft dan gardan belakang menyusuri rute pengiriman.",
       "テールリフトと扉を閉め、キャブ下のディーゼルエンジンがプロペラシャフトと後輪を駆動して配達ルートを走行します。",
       "Hayon replié et portes fermées, le moteur diesel entraîne l'arbre central et l'essieu arrière sur la tournée."]
    ),
    S(
      ["Side Door Open & Handheld PDA Scan", "停靠拉開側滑門並以手持 PDA 掃碼", "Buka Pintu Samping & Pindai PDA", "停車・側スライドドア開放とPDAスキャン", "Porte latérale ouverte et scan au PDA"],
      ["Stopping curbside, the courier slides open the side cargo door and scans the parcel barcode with the handheld PDA linked to the cab terminal.",
       "路側停妥後，郵務士拉開側邊滑門取出包裹，以手持 PDA 掃描條碼並同步回傳至駕駛室車載終端。",
       "Berhenti di tepi jalan, kurir menggeser pintu samping dan memindai barcode paket dengan PDA genggam terhubung terminal kabin.",
       "路肩に停車して側面スライドドアを開き、車載端末と連動するハンディPDAで小包のバーコードを読み取ります。",
       "À l'arrêt, le facteur fait coulisser la porte latérale et scanne le code-barres du colis au PDA relié au terminal."]
    ),
    S(
      ["Roll-Up Shutter Drum & Unload Parcel", "彈簧捲軸開啟後捲門並卸下大型包裹", "Gulung Pintu Shutter & Turunkan Paket", "後部シャッター巻上げと大型小包の荷降ろし", "Enroulement du rideau et déchargement"],
      ["For bulky consignments, the overhead torsion spring drum winds the aluminum shutter slats smoothly up the rear rails to unload the big parcel.",
       "投遞大型包裹時，上方扭力彈簧捲軸沿兩側導軌將鋁合金後捲門順暢捲起，方便快速搬運卸貨。",
       "Untuk kiriman besar, drum pegas torsi menggulung bilah shutter aluminium ke atas rel agar paket besar mudah diturunkan.",
       "大型荷物では上部スプリングドラムがアルミ製シャッターをガイドレール沿いに巻き上げ、スムーズに荷降ろしします。",
       "Pour un colis volumineux, le tambour à ressort enroule les lames aluminium du rideau arrière afin de décharger."]
    ),
    S(
      ["Lock Safe, Reverse Camera & Depart", "關門鎖上掛號保險箱，倒車顯影駛離", "Kunci Brankas, Kamera Mundur & Pergi", "金庫施錠・バックカメラ確認して出発", "Verrouillage coffre, caméra de recul et départ"],
      ["The shutter closes, the registered-mail lockbox deadbolts green, and the rear reversing camera and beeper guide the truck safely out onto the road.",
       "關閉捲門並確認掛號郵件保險箱綠燈上鎖，啟動車尾倒車顯影與警示蜂鳴器安全倒車後繼續下一站。",
       "Shutter ditutup, brankas surat tercatat terkunci hijau, lalu kamera mundur beserta bunyi bip memandu truk keluar dengan aman.",
       "シャッターを閉めて書留金庫を施錠し、バックカメラの誘導線と警報音で安全に後退してから次の配達先へ出発します。",
       "Le rideau se ferme, le coffre des recommandés se verrouille et la caméra avec bip de recul guide le départ en sécurité."]
    ),
  ],
  parts: {
    cabLadderFrame: P("#15803d",
      ["Green Post Cab & Ladder Frame", "中華郵政綠色駕駛室與梯形大樑", "Kabin Hijau Pos & Rangka Tangga", "郵政グリーンキャブとラダーフレーム", "Cabine Verte & Châssis-Échelle"],
      ["Iconic emerald-green Chunghwa Post cab-over truck cab with white stripe bolted to twin steel C-channel ladder frame rails.",
       "經典中華郵政翡翠綠平頭貨車駕駛室與白色腰線，直接鎖固於雙側鋼製 C 型梯形大樑結構。",
       "Kabin truk hijau zamrud khas Chunghwa Post bergaris putih di atas rel rangka tangga baja C ganda.",
       "白ライン入りの中華郵政グリーンキャブと高剛性C型鋼製ラダーフレーム。",
       "Cabine vert émeraude Chunghwa Post à bande blanche boulonnée sur deux longerons acier en C."],
      [["A cab-over layout keeps the overall wheelbase short so the truck turns easily down narrow Taiwanese lanes.",
        "平頭駕駛室設計可縮短軸距與車長，讓郵務車在窄巷與舊社區中靈活迴轉。",
        "Desain kabin datar menjaga jarak sumbu roda pendek agar truk lincah berbelok di gang sempit Taiwan.",
        "キャブオーバー設計によりホイールベースを短縮し、台湾の狭い路地でも小回りが利きます。",
        "La cabine avancée raccourcit l'empattement pour manœuvrer aisément dans les ruelles étroites."]]
    ),
    dieselRwdDrivetrain: P("#475569",
      ["Diesel Engine & RWD Powertrain", "柴油引擎與後輪驅動傳動系統", "Mesin Diesel & Penggerak Belakang", "ディーゼル機関と後輪駆動系", "Moteur Diesel & Propulsion Arrière"],
      ["Under-cab turbo-diesel engine, 5-speed gearbox, central propshaft, cast-iron rear differential, and dual rear wheels.",
       "駕駛室下方渦輪柴油引擎、五速變速箱、中央傳動軸、鑄鐵後差速器與高載重後雙輪。",
       "Mesin diesel turbo bawah kabin, transmisi 5 percepatan, propshaft tengah, gardan belakang, dan roda belakang ganda.",
       "キャブ下ターボディーゼル、5速変速機、中央プロペラシャフト、後輪デフとダブルタイヤ。",
       "Moteur turbodiesel sous cabine, boîte 5 vitesses, arbre central, différentiel arrière et roues jumelées."],
      [["Low-RPM diesel torque and dual rear wheels handle full-load uphill parcel routes without straining the clutch.",
        "低轉速高扭力柴油引擎搭配後雙輪，滿載爬坡投遞依然游刃有餘。",
        "Torsi diesel putaran rendah dan ban belakang ganda kuat menanjak meski muatan paket penuh.",
        "低回転高トルクのディーゼルと後輪ダブルタイヤにより、満載の坂道配達も力強くこなします。",
        "Le couple diesel à bas régime et les roues jumelées avalent les côtes même à pleine charge."]]
    ),
    aluminumBoxSubframe: P("#16a34a",
      ["Aluminum Cargo Box & Subframe", "輕量化鋁合金貨廂與副大樑", "Boks Kargo Aluminium & Subrangka", "軽量アルミ荷室とサブフレーム", "Caisse Aluminium & Faux-Châssis"],
      ["Uninsulated ribbed aluminum box body on steel subframe runners displaying authentic green-and-white 「中華郵政」 livery.",
       "無隔熱層的加強肋鋁合金貨廂固定於鋼製副大樑上，外觀施以正統綠白「中華郵政・郵務車」塗裝。",
       "Boks aluminium berusuk tanpa insulasi di atas subrangka baja dengan corak resmi 「中華郵政」 hijau-putih.",
       "サブフレーム上の非断熱リブ補強アルミ荷室。側面に中華郵政の緑白塗装とロゴを備えます。",
       "Caisse aluminium nervurée non isolée sur faux-châssis acier arborant la livrée verte 「中華郵政」."],
      [["Skipping heavy foam insulation gives postal couriers extra interior width for double-sided sorting racks.",
        "省去厚重隔熱泡棉壁板，可為車廂內部爭取更多寬度容納理貨架與走道空間。",
        "Tanpa busa insulasi tebal, ruang dalam lebih lega untuk rak sortir dan lorong kerja kurir.",
        "断熱壁を省くことで荷室内幅を広げ、仕分け棚と作業通路をゆったり確保できます。",
        "L'absence d'isolant épais libère de la largeur intérieure pour les rayonnages et le passage."]]
    ),
    rollUpShutterDoor: P("#ea580c",
      ["Roll-Up Rear Shutter & Spring Drum", "後部鋁合金捲門與彈簧捲軸", "Pintu Shutter Gulung & Drum Pegas", "後部アルミシャッターと巻取ドラム", "Rideau Arrière & Tambour à Ressort"],
      ["Interlocking horizontal aluminum shutter slats guided in vertical steel rails and counterbalanced by an overhead torsion spring drum.",
       "多片互扣式水平鋁合金捲門片沿兩側鋼製導軌上下滑動，並由頂部扭力彈簧捲軸省力捲收。",
       "Bilah aluminium saling mengunci pada rel baja vertikal yang digulung ke drum pegas torsi di atas.",
       "両側ガイドレールに沿って動き、上部トーションスプリングドラムで巻き上げる連動アルミシャッター。",
       "Lames aluminium articulées guidées par rails acier et équilibrées par un tambour à ressort supérieur."],
      [["Unlike swinging barn doors, a roll-up shutter never blocks sidewalks or passing scooters when parked curbside.",
        "相較於外開式對開尾門，上捲式捲門在路邊停車卸貨時完全不會擋到人行道或行經機車。",
        "Berbeda dari pintu ayun, pintu gulung tidak menghalangi trotoar atau sepeda motor saat berhenti di pinggir jalan.",
        "観音開き扉と違い、路上停車時でも歩道や通行車両の邪魔にならず安全に荷扱いできます。",
        "Contrairement aux portes battantes, le rideau enroulable n'empiète jamais sur le trottoir ni la chaussée."]]
    ),
    sideSlidingDoor: P("#0284c7",
      ["Curbside Sliding Door & Tracks", "側邊滑動門與鋁合金導軌", "Pintu Geser Samping & Rel", "側面スライドドアとレール", "Porte Latérale Coulissante"],
      ["Green-and-white postal curbside sliding door riding on upper and lower aluminum roller tracks for rapid sidewalk parcel access.",
       "附上下鋁合金滾輪滑軌的側邊拉門，讓郵務士在人行道側即可快速拿取小型包裹交寄。",
       "Pintu geser sisi trotoar bercorak hijau-putih pada rel rol aluminium atas-bawah untuk akses cepat.",
       "上下アルミローラーレール上を滑らかに開閉し、歩道側から素早く小包を取り出せる側扉。",
       "Porte coulissante côté trottoir sur rails aluminium haut et bas pour un accès rapide aux colis."],
      [["Opening on the sidewalk side keeps couriers safely out of active traffic lanes during frequent residential stops.",
        "從人行道側開門取件可讓郵務士遠離車道車流，大幅提升住宅區頻繁臨停的安全性。",
        "Membuka pintu di sisi trotoar menjaga kurir tetap aman dari arus lalu lintas saat berhenti berulang kali.",
        "歩道側から開閉できるため、住宅街での頻繁な停車中も車道へ出ずに安全作業できます。",
        "L'ouverture côté trottoir maintient le facteur à l'abri de la circulation lors des arrêts fréquents."]]
    ),
    mailSortingShelves: P("#ca8a04",
      ["Interior Sorting Shelves & Bags", "車內分區理貨架與帆布郵袋", "Rak Sortir Interior & Karung Pos", "車内ルート仕分け棚と郵袋", "Étagères de Tri & Sacs Postaux"],
      ["Bolted two-tier tubular steel route-sorting racks holding sequence-ordered parcel boxes and green canvas Chunghwa Post mail bags.",
       "鎖固於車廂內壁的雙層鋼管分區理貨架，擺放依街段排序的包裹盒與綠色中華郵政帆布郵袋。",
       "Rak pipa baja dua tingkat yang dibaut di dinding dalam untuk menata paket sesuai rute serta karung pos hijau.",
       "荷室壁面に固定された2段スチール仕分け棚と、配達順の荷物・緑色帆布郵袋のセット。",
       "Rayonnages tubulaires à deux niveaux boulonnés pour les colis classés et sacs postaux verts."],
      [["Pre-sorting parcels by street number before leaving the post office cuts curbside stop times in half.",
        "出車前先依門牌順序完成分類上架，可讓沿途每站臨停找件的時間縮短一半以上。",
        "Menyortir paket sesuai nomor rumah sebelum berangkat memangkas waktu berhenti di tiap alamat hingga setengahnya.",
        "出発前に住所順へ事前仕分けしておくことで、各配達先での停車時間を大幅に短縮できます。",
        "Le pré-tri par numéro de rue au dépôt réduit de moitié le temps d'arrêt à chaque adresse."]]
    ),
    hydraulicTailLift: P("#1e293b",
      ["Hydraulic Tail-Lift & Cage Trolley", "油壓升降尾門與郵務籠車", "Tail-Lift Hidrolik & Troli Sangkar", "油圧テールリフトとカゴ台車", "Hayon Hydraulique & Chariot-Cage"],
      ["Rear-mounted twin hydraulic arms and steel diamond-plate platform raising wheeled postal cage trolleys from ground to deck.",
       "車尾雙油壓舉升臂與花紋鋼板尾門平台，可將重達數百公斤的滿載郵務籠車平順升至車廂地板。",
       "Dua lengan hidrolik belakang dan platform baja antiselip yang mengangkat troli sangkar pos dari tanah ke dek.",
       "後部2本油圧アームと縞鋼板プラットフォームで、満載のカゴ台車を地上から荷台床へ昇降します。",
       "Bras hydrauliques arrière et plateau strié élevant les chariots-cages chargés jusqu'au plancher."],
      [["Rolling a pre-loaded cage trolley straight onto the tail-lift lets one courier load fifty parcels in two minutes.",
        "將整台預裝好的郵務籠車直接推上尾門舉升，單人兩分鐘內就能完成五十件包裹裝車。",
        "Mendorong troli penuh langsung ke tail-lift memungkinkan satu petugas memuat lima puluh paket dalam dua menit.",
        "積み込み済みカゴ台車をそのまま昇降できるため、1人でも数分で大量の小包を積み込めます。",
        "Charger un chariot-cage entier sur le hayon permet d'embarquer cinquante colis en deux minutes."]]
    ),
    registeredLockbox: P("#334155",
      ["Registered-Mail Security Lockbox", "掛號郵件專用安全保險箱", "Brankas Baja Surat Tercatat", "書留郵便用セキュリティ金庫", "Coffre-Fort des Recommandés"],
      ["Heavy-gauge bolted steel safe inside the forward box bay with deadbolt latch and green/red electronic lock indicator.",
       "鎖固於車廂前段的厚鋼板安全保險箱，附機械門閂與紅綠電子上鎖狀態指示燈。",
       "Brankas baja tebal yang dibaut di depan boks dengan gerendel kuat dan lampu indikator kunci elektronik.",
       "荷室前部にボルト固定された重鋼製金庫。デッドボルトと施錠確認LEDを備えます。",
       "Coffre en acier épais boulonné à l'avant avec pêne dormant et voyant de verrouillage électronique."],
      [["Registered mail, cash-on-delivery envelopes, and passports remain locked inside even during busy multi-stop deliveries.",
        "掛號信、代收貨款與證件郵件全程鎖於保險箱內，即使多點密集投遞也能確保萬無一失。",
        "Surat tercatat, dokumen resmi, dan paket bernilai tetap terkunci aman sepanjang rute pengiriman.",
        "書留や代金引換郵便、パスポート等の重要郵便物を配達中も確実に施錠保護します。",
        "Recommandés, contre-remboursements et documents officiels restent protégés tout au long de la tournée."]]
    ),
    pdaScannerTerminal: P("#2563eb",
      ["PDA Barcode Scanner & Terminal", "手持 PDA 條碼掃描器與車載終端", "Pemindai PDA & Terminal Kabin", "ハンディPDAスキャナーと車載端末", "Scanner PDA & Terminal Embarqué"],
      ["Cab-mounted postal route terminal and detachable handheld barcode PDA scanner uploading live delivery confirmation.",
       "駕駛室郵務路線車載終端與可拆式充電座手持 PDA 條碼掃描器，投遞現場即時掃碼上傳簽收紀錄。",
       "Terminal rute pos di kabin bersama pemindai barcode PDA genggam yang mengirim status terima secara langsung.",
       "キャブ内ルート端末と着脱式ハンディPDAバーコードリーダーで配達完了をリアルタイム登録します。",
       "Terminal de tournée en cabine et scanner PDA portable transmettant la preuve de livraison en direct."],
      [["Each barcode scan timestamps the GPS coordinates so recipients can track parcel arrival within seconds.",
        "每次條碼掃描皆同步記錄 GPS 時間戳記，讓收件人幾秒內就能在網路查到投遞狀態。",
        "Setiap pemindaian barcode mencatat waktu dan GPS agar penerima dapat melacak paket seketika.",
        "バーコード読取ごとにGPSと時刻が記録され、受取人が数秒で配達状況を確認できます。",
        "Chaque scan horodate la position GPS pour permettre le suivi instantané par le destinataire."]]
    ),
    rearStepGrabHandle: P("#eab308",
      ["Access Step & Safety Grab Handle", "登車防滑踏階與黃色安全扶手", "Tangga Akses & Pegangan Pengaman", "乗降ステップと黄色安全手すり", "Marchepied & Poignée de Sécurité"],
      ["Non-slip aluminum curbside step beneath the sliding door paired with a yellow powder-coated rear corner grab handle.",
       "側滑門下方防滑鋁板登車踏階與車尾轉角黃色安全扶手，減輕郵務士每日上百次上下車負擔。",
       "Pijakan aluminium antiselip di bawah pintu samping dan pegangan kuning di sudut belakang boks.",
       "側扉下の滑り止めアルミ踏板と後部コーナーの黄色手すりで、頻繁な乗降時の負担と転倒を防ぎます。",
       "Marchepied aluminium antidérapant sous la porte latérale et poignée jaune d'angle arrière."],
      [["Three-point contact with the yellow grab handle prevents slips when stepping down during rainy typhoon deliveries.",
        "雨天執勤時緊握黃色扶手維持三點支撐，可大幅降低上下貨廂滑倒受傷的風險。",
        "Pegangan kuning membantu menjaga tiga titik tumpuan agar petugas tidak terpeleset saat hujan deras.",
        "雨天配達でも黄色手すりで3点支持を確保でき、荷室からの転落事故を防止します。",
        "La poignée jaune assure trois points d'appui pour éviter les glissades par temps de pluie."]]
    ),
    mirrorsReversingCam: P("#059669",
      ["Mirrors, Reversing Cam & Beeper", "廣角後視鏡、倒車顯影與蜂鳴器", "Spion Lebar, Kamera & Bip Mundur", "広角ミラー・後方カメラ・警報音", "Rétroviseurs, Caméra & Bip de Recul"],
      ["Wide-angle dual cab mirrors plus a rear roof-mounted reversing camera and audible warning beeper for blind-spot safety.",
       "駕駛室雙側廣角後視鏡結合車尾頂緣倒車顯影鏡頭與倒車蜂鳴警示音，徹底消除廂式貨車後方死角。",
       "Spion lebar ganda di kabin ditambah kamera mundur atap belakang dan alarm bip untuk mengatasi titik buta.",
       "大型広角サイドミラーと後部上端バックカメラ・警報ブザーにより、箱車の後方死角を補います。",
       "Rétroviseurs grand angle, caméra de recul en haut de caisse et avertisseur sonore de marche arrière."],
      [["Because the solid aluminum box blocks the interior mirror, the roof camera and beeper are essential in crowded alleys.",
        "由於全封閉鋁合金廂體遮擋車內後視鏡視野，車尾顯影鏡頭與蜂鳴器在擁擠巷弄倒車時不可或缺。",
        "Karena boks aluminium menutup pandangan spion tengah, kamera atap dan bunyi bip vital saat mundur di gang padat.",
        "アルミ荷室でルームミラー視界が塞がるため、狭い路地での後退にはカメラとブザーが不可欠です。",
        "La caisse fermée bloquant le rétroviseur intérieur, caméra et bip sont indispensables en ruelle."]]
    ),
    cargoParcelsTrolley: P("#b45309",
      ["Route Parcels & Bulky Consignments", "路線標準包裹與大型快遞件", "Paket Rute & Kiriman Besar", "ルート小包と大型宅配荷物", "Colis de Tournée & Gros Paquets"],
      ["Barcoded postal cardboard parcels and oversized consignments staged for rapid curbside PDA handoff and rear shutter unloading.",
       "貼有追蹤條碼的標準郵務紙箱與大型快遞包裹，依尺寸分別安排側門快取與後捲門搬運卸貨。",
       "Kardus paket berbarcode dan kiriman berukuran besar yang ditata untuk pengambilan samping serta bongkar belakang.",
       "バーコード付き標準小包と大型荷物。サイズに応じて側面扉または後部シャッターから効率よく配達します。",
       "Colis carton à code-barres et paquets volumineux préparés pour la remise latérale ou le déchargement arrière."],
      [["Placing heavy oversized parcels right inside the rear shutter avoids carrying them down the narrow interior aisle.",
        "將笨重的大型包裹置於後捲門內側，可免去在狹窄車廂走道內長距離搬運的風險。",
        "Menaruh paket besar tepat di dekat pintu gulung belakang menghindari pengangkatan jauh lewat lorong sempit.",
        "重量のある大型荷物を後部シャッター直前に配置することで、車内通路での運搬負担を減らします。",
        "Placer les gros colis près du rideau arrière évite de les porter dans l'allée étroite du fourgon."]]
    ),
  },

};

{
  const cat = CATEGORIES.find((c) => c.id === "transport");
  if (cat && !cat.mechanisms.includes("tourCoach")) cat.mechanisms.push("tourCoach");
}
MECHS.tourCoach = {
    icon: "🚌",
    cat: "transport",
    name: L("Tour Coach (Highway Motorcoach)", "遊覽車（高頂長途巴士）", "Bus Pariwisata (Coach Jalan Tol)", "観光バス（ハイデッカー高速コーチ）", "Autocar de tourisme (Grand tourisme)"),
    short: L("Tour Coach", "遊覽車", "Bus Pariwisata", "観光バス", "Autocar"),
    summary: L(
      "Taiwan's high-deck highway motorcoach integrates a welded steel-tube monocoque space-frame body with a rear-mounted diesel engine, automated gearbox, and propshaft driving the rear axle. Front and rear air suspension bellows with leveling valves provide a smooth highway ride and a curbside kneeling drop so passengers embark and disembark easily through the pneumatic plug door. Beneath the raised passenger cabin, parallelogram-hinged under-floor luggage bays hold suitcases while a roof-mounted A/C unit cools the reclining seats through twin ceiling ducts, and a hydraulic retarder controls downhill speed without overheating the wheel brakes.",
      "台灣長途高頂遊覽車採用全鋼管一體式車身骨架，搭配後置柴油引擎、自手排變速箱與傳動軸驅動後軸。前後氣壓懸吊氣囊結合高度調整閥，不僅維持高速平穩行駛，也能在靠站時啟動車身側傾降高度，讓乘客輕鬆經由氣動外擺塞門上下車。高地板客艙下方配置平行四連桿掀門的行李艙，車頂大型空調機組透過雙側風道為可仰式座椅客艙降溫，下長坡時則由液壓減速器與排氣煞車穩定控速，避免輪煞過熱。",
      "Bus pariwisata dek-tinggi jalan tol Taiwan menggabungkan rangka ruang monocoque tabung baja dengan mesin diesel belakang, transmisi otomatis, dan poros penggerak ke gardan belakang. Suspensi udara depan-belakang dengan katup perata menghadirkan laju halus dan fitur kneeling di sisi trotoar agar penumpang mudah naik-turun lewat pintu plug pneumatik. Di bawah kabin tinggi terdapat bagasi berpintu engsel paralelogram, AC atap mendinginkan kursi rebah melalui saluran plafon, dan retarder menjaga kecepatan saat turunan panjang.",
      "台湾のハイデッカー観光バスは、鋼管スペースフレームのモノコック車体にリア搭載ディーゼルエンジン、AMT自動変速機、プロペラシャフトを統合しています。前後エアサスペンションとレベリングバルブにより高速走行の快適性と停車時のニーリング降下を両立し、空圧プラグドアから楽に乗降できます。高床客室下には平行リンク式トランクルーム、屋根上には大型エアコンと天井ダクトを備え、長い下り坂ではリターダーと排気ブレーキが安全に減速します。",
      "L'autocar de grand tourisme à plancher surélevé associe une caisse monocoque en tubes d'acier à un moteur diesel arrière, une boîte robotisée et un arbre de transmission. La suspension pneumatique à coussins d'air avec valves de niveau assure le confort sur autoroute et l'agenouillement latéral devant la porte louvoyante pneumatique. Les soutes à bagages à charnières parallélogrammes, la climatisation de toit à gaines doubles pour les sièges inclinables et le ralentisseur en descente garantissent sécurité et endurance."
    ),
    facts: [
      L("An integral steel-tube space-frame monocoque carries bending and torsional loads across the entire shell, eliminating heavy separate chassis rails while creating deep pass-through under-floor luggage bays.",
        "一體式鋼管桁架車身由整體結構共同承受彎矩與扭轉力，免去笨重獨立大樑，同時騰出寬敞的貫通式底盤行李艙。",
        "Rangka ruang monocoque tabung baja memikul beban lentur dan torsi secara merata sehingga menciptakan ruang bagasi bawah lantai yang luas.",
        "鋼管スペースフレーム構造が車体全体で荷重を受け持つため、床下に広大な貫通式トランクルームを確保できます。",
        "La caisse autoportante en tubes d'acier répartit les efforts de flexion et libère de vastes soutes à bagages traversantes."),
      L("Kneeling vents air from the curbside suspension bellows to drop the entrance step closer to the curb, then the leveling valves refill the bellows from the air tank to restore level highway ride height.",
        "車身降高度功能會先釋放靠站側氣壓囊空氣以降低登車踏步，關門後高度調整閥再從儲氣筒補氣，自動回復標準行駛車高。",
        "Fitur kneeling melepas udara dari kantung suspensi sisi trotoar agar pijakan lebih rendah, lalu katup perata mengisi ulang ke tinggi jalan.",
        "ニーリング機構は乗降側エアバッグの空気を抜いてステップを下げ、発車前にレベリングバルブが標準車高へ復帰させます。",
        "L'agenouillement purge les coussins côté trottoir pour abaisser la marche, puis les valves rétablissent l'assiette de route."),
      L("On long mountain grades, the driveline retarder and exhaust brake absorb kinetic energy continuously without friction pad wear, keeping service wheel brakes cool for emergency stops.",
        "行駛長下坡路段時，傳動軸減速器與排氣煞車可持續吸收動能且不磨耗來令片，讓主煞車保持低溫以備緊急制動。",
        "Saat menuruni lereng panjang, retarder dan rem gas buang menyerap energi gerak terus-menerus tanpa memanaskan kampas rem roda.",
        "長い下り坂ではリターダーと排気ブレーキが非接触で減速力を生み、フットブレーキのフェード現象を防ぎます。",
        "En longue descente, le ralentisseur et le frein sur échappement absorbent l'énergie sans échauffer les freins de service."),
    ],
    steps: [
      {
        title: L("Kneel & Plug Door Boarding", "車身降高度與氣動門上車", "Kneeling & Naik Pintu Plug", "ニーリング＆プラグドア乗車", "Agenouillement et embarquement"),
        text: L("Curbside air suspension bellows vent to lower the entrance step while the pneumatic plug door swings outward and passengers board the high-deck motorcoach.",
          "靠站側氣壓懸吊放氣執行車身降高度，氣動外擺塞門同步開啟，讓旅客沿著照明階梯輕鬆登上高頂遊覽車。",
          "Suspensi udara sisi trotoar menurunkan lantai masuk saat pintu plug pneumatik membuka ke luar agar penumpang mudah naik ke bus.",
          "乗降側のエアサスペンションがニーリング降下し、空圧プラグドアが外側へ開いて乗客がハイデッカー客室へ乗車します。",
          "Les coussins d'air s'abaissent côté trottoir tandis que la porte louvoyante pneumatique s'ouvre pour l'embarquement."),
      },
      {
        title: L("Parallelogram Luggage Bays", "平行連桿行李艙裝載", "Muat Bagasi Engsel Paralelogram", "平行リンク式トランク積載", "Soutes à charnières parallélogrammes"),
        text: L("Parallelogram-hinged under-floor luggage doors lift upward parallel to the body on gas struts so suitcases slide smoothly into the pass-through bays.",
          "底盤下方的平行四連桿行李艙門在氣壓撐桿輔助下貼近車身垂直上掀，不佔據路側空間即可將大型行李箱推入貫通艙內。",
          "Pintu bagasi berengsel paralelogram terangkat sejajar bodi dengan pegas gas sehingga koper mudah masuk ke kompartemen bawah lantai.",
          "平行リンク式トランクドアがガスダンパーで車体に沿って垂直に持ち上がり、スーツケースを床下貫通室へ積み込みます。",
          "Les portillons à charnières parallélogrammes se lèvent le long de la caisse sur vérins à gaz pour charger les valises."),
      },
      {
        title: L("Level Up & Roof A/C Cooling", "回復車高與車頂空調降溫", "Naikkan Suspensi & AC Atap", "車高復帰と屋根エアコン冷房", "Mise à niveau et climatisation"),
        text: L("Doors close flush, the air tank refills the suspension bellows to ride height, and the roof A/C condenser and evaporator circulate cool air through twin ceiling ducts.",
          "車門與行李艙關閉密合後，儲氣筒為氣壓囊補氣回復行駛高度，車頂空調冷凝風扇與蒸發器啟動，沿雙側天花板風道吹送冷氣。",
          "Pintu menutup rapat, tangki udara mengisi ulang suspensi ke tinggi normal, dan AC atap mengalirkan udara sejuk lewat saluran plafon.",
          "ドア閉鎖後にエアタンクから車高を復帰させ、屋根上エアコンのコンデンサーと蒸発器が天井ダクトから冷気を送ります。",
          "Les portes se ferment, les coussins retrouvent leur hauteur de route et la climatisation de toit diffuse l'air frais par les gaines."),
      },
      {
        title: L("Highway Cruise — Rear Driveline", "高速巡航與後置動力傳動", "Melaju di Tol — Penggerak Belakang", "高速巡航とリア駆動系", "Croisière autoroutière"),
        text: L("On the highway, the rear-mounted diesel engine, automated gearbox, and propshaft drive the rear axle smoothly while the radiator fan keeps coolant temperatures steady.",
          "駛上高速公路後，後置直列六缸柴油引擎透過自手排變速箱與傳動軸平順驅動後軸，側置水箱散熱風扇持續維持引擎工作溫度。",
          "Di jalan tol, mesin diesel belakang, transmisi otomatis, dan poros penggerak memutar gardan belakang dengan kipas radiator menjaga suhu stabil.",
          "高速道路ではリア搭載ディーゼルエンジン、AMT変速機、プロペラシャフトが後輪を滑らかに駆動し、冷却ファンが水温を保ちます。",
          "Sur autoroute, le moteur diesel arrière, la boîte robotisée et l'arbre entraînent l'essieu arrière tandis que le ventilateur refroidit le radiateur."),
      },
      {
        title: L("Downhill Retarder & Exhaust Brake", "下坡液壓減速器與排氣煞車", "Retarder & Rem Gas Buang Turunan", "下り坂リターダー＆排気ブレーキ", "Ralentisseur en descente"),
        text: L("Descending a mountain grade, the driver engages the driveline retarder and exhaust brake to hold safe speed smoothly without overheating the service wheel brakes.",
          "進入長下坡路段時，駕駛撥動減速器撥桿啟動傳動軸液壓減速器與排氣煞車，以非摩擦方式穩定控速並保護輪煞免於熱衰竭。",
          "Saat menuruni bukit, pengemudi mengaktifkan retarder dan rem gas buang untuk menahan kecepatan aman tanpa memanaskan rem roda.",
          "長い下り坂では運転手がリターダーと排気ブレーキを作動させ、フットブレーキを過熱させずに安全な速度を維持します。",
          "En descente, le conducteur enclenche le ralentisseur et le frein sur échappement pour maîtriser l'allure sans surchauffer les freins."),
      },
      {
        title: L("Arrive, Kneel & Unload", "抵達降高度與下客卸行李", "Tiba, Kneeling & Turunkan Muatan", "到着・ニーリング＆降車荷下ろし", "Arrivée, agenouillement et déchargement"),
        text: L("At the destination stop, the motorcoach halts, kneels toward the curb, and opens both the plug door and luggage bays so passengers disembark and collect their suitcases.",
          "抵達目的地停靠站後，遊覽車平穩停妥並再度側傾降高度，同步開啟氣動塞門與底盤行李艙門，讓旅客安全下車領取行李。",
          "Setiba di tujuan, bus berhenti, melakukan kneeling ke sisi trotoar, dan membuka pintu masuk serta bagasi agar penumpang turun dan mengambil koper.",
          "目的地に到着すると停車後にニーリングし、プラグドアと床下トランクを同時に開いて乗客の降車と荷物の受け渡しを行います。",
          "À destination, l'autocar s'arrête, s'agenouille côté trottoir et ouvre porte et soutes pour le débarquement et le retrait des bagages."),
      },
    ],
    parts: {
      monocoqueSpaceFrame: P("#1d4ed8",
        ["Monocoque Space-Frame Body", "一體式鋼管車身骨架", "Rangka Ruang Monocoque", "モノコック鋼管車体骨格", "Caisse monocoque en tubes d'acier"],
        ["Welded rectangular steel-tube skeleton forming an integral monocoque coach body with pearl-white, royal-blue, and crimson-gold highway livery.",
         "由矩形鋼管焊接而成的一體式桁架車身結構，搭配珍珠白、寶藍與紅金長途遊覽車塗裝，兼具高剛性與翻覆防護能力。",
         "Kerangka tabung baja las yang membentuk bodi bus monocoque utuh dengan corak putih mutiara, biru royal, dan aksen merah-emas.",
         "角形鋼管を溶接した高剛性モノコック骨格で、ロールオーバー強度を確保しつつ白・青・赤金の高速コーチ塗装を備えます。",
         "Ossature soudée en tubes d'acier formant une caisse autoportante rigide habillée d'une livrée blanc perle, bleu roi et rouge-or."],
        [["Welded roof bows and side pillars act as a unified roll cage while leaving the lower bay open for luggage.",
          "車頂弧形橫樑與側柱構成完整防滾籠結構，同時讓車身下半部保有寬敞行李空間。",
          "Pilar samping dan lengkung atap menyatu sebagai pelindung terguling sekaligus membuka ruang bagasi bawah.",
          "ルーフボウとサイドピラーが一体で強度を保ちつつ床下空間を確保します。",
          "Les arceaux de toit et montants latéraux forment une cage rigide tout en libérant les soutes."]]
      ),
      rearDieselRadiator: P("#b91c1c",
        ["Rear Diesel Engine & Radiator", "後置柴油引擎與水箱風扇", "Mesin Diesel Belakang & Radiator", "リアディーゼルエンジン＆ラジエーター", "Moteur diesel arrière et radiateur"],
        ["Rear-mounted inline-6 turbo-diesel engine paired with a side-mounted aluminum radiator core and multi-blade cooling fan to keep cabin noise low.",
         "配置於車尾的直列六缸渦輪增壓柴油引擎，搭配側置鋁合金水箱與多葉片冷卻風扇，大幅降低高地板客艙內的噪音與震動。",
         "Mesin diesel turbo 6-silinder segaris di buritan dengan radiator aluminium samping dan kipas pendingin agar kabin penumpang tetap senyap.",
         "車体後部に搭載された直列6気筒ターボディーゼルと側面ラジエーター・冷却ファンにより、客室の静粛性を高めます。",
         "Moteur six cylindres turbodiesel monté à l'arrière avec radiateur latéral et ventilateur pour isoler l'habitacle du bruit."],
        [["Rear mounting frees the entire front cabin floor for passengers and improves rear drive-axle traction.",
          "引擎後置讓前段客艙完全平坦，同時增加後驅動軸的抓地力。",
          "Posisi mesin di belakang melapangkan kabin depan dan menambah traksi poros penggerak belakang.",
          "リア搭載により前部客室を広く使え、後輪の駆動トラクションも向上します。",
          "Le montage arrière libère l'avant de la cabine et renforce l'adhérence de l'essieu moteur."]]
      ),
      gearboxPropshaft: P("#64748b",
        ["Automated Gearbox & Propshaft", "自手排變速箱與傳動軸", "Transmisi Otomatis & Poros Penggerak", "AMT自動変速機＆プロペラシャフト", "Boîte robotisée et arbre de transmission"],
        ["Multi-speed automated manual transmission (AMT) linked via a short U-joint propshaft to the rear differential and dual-tire drive axle.",
         "多檔位自手排變速箱經由萬向接頭傳動軸連結後差速器與雙輪驅動軸，兼顧手排傳動效率與長途駕駛的平順換檔。",
         "Transmisi manual otomatis (AMT) multi-percepatan yang menyalurkan torsi lewat poros penggerak ke gardan belakang berban ganda.",
         "多段AMT変速機がユニバーサルジョイント付きプロペラシャフトを介して後輪デフへ滑らかに動力を伝達します。",
         "Boîte mécanique robotisée reliée par un arbre à cardans au différentiel arrière à roues jumelées."],
        [["Automated gear shifts optimize diesel torque curves on steep highway climbs and reduce driver fatigue.",
          "自動換檔邏輯可在爬坡時維持最佳柴油扭力區間，減輕長途駕駛疲勞。",
          "Perpindahan gigi otomatis menjaga torsi optimal saat menanjak dan mengurangi kelelahan pengemudi.",
          "自動変速制御が登坂時のトルクを最適化し、運転手の疲労を軽減します。",
          "Le passage automatisé maintient le moteur dans sa plage de couple optimale en côte."]]
      ),
      airSuspensionKneeling: P("#0284c7",
        ["Air Suspension & Kneeling System", "氣壓懸吊、高度閥與降高度系統", "Suspensi Udara & Sistem Kneeling", "エアサスペンション＆ニーリング機構", "Suspension pneumatique et agenouillement"],
        ["Front and rear rubber air-spring bellows, mechanical leveling valves, and a compressed-air reservoir tank enabling smooth highway damping and curbside kneeling.",
         "前後輪配置橡膠氣壓彈簧囊、高度調整閥與高壓儲氣筒，隨載客重量自動維持水平車高，並在靠站時放氣降低登車高度。",
         "Kantung pegas udara karet depan-belakang, katup perata, dan tangki udara bertekanan untuk peredaman halus dan fitur kneeling di halte.",
         "前後ゴム製エアバッグ、レベリングバルブ、圧縮エアタンクにより、積載量に応じた車高維持と停車時ニーリングを実現します。",
         "Coussins d'air avant et arrière, valves de niveau et réservoir d'air comprimé assurant confort et agenouillement au trottoir."],
        [["Leveling valves automatically add air pressure as passengers and luggage increase so ride height stays constant.",
          "高度調整閥會依乘客與行李重量自動補氣，維持恆定車身高度與平穩濾震。",
          "Katup perata otomatis menambah tekanan udara saat beban bertambah agar ketinggian bodi tetap konstan.",
          "レベリングバルブが乗客数に応じて空気圧を自動調整し、一定の車高を保ちます。",
          "Les valves compensent automatiquement la charge de passagers pour garder une assiette constante."]]
      ),
      retarderExhaustBrake: P("#d97706",
        ["Retarder & Exhaust Brake", "液壓減速器與排氣煞車", "Retarder & Rem Gas Buang", "リターダー＆排気ブレーキ", "Ralentisseur et frein sur échappement"],
        ["Non-friction driveline hydraulic retarder paired with an exhaust-manifold butterfly valve providing sustained downhill braking power.",
         "裝設於傳動軸旁的非摩擦式液壓減速器搭配排氣歧管蝶閥煞車，在下長坡時提供連續穩定的輔助制動力。",
         "Retarder hidrolik non-gesek pada driveline dipadukan katup rem gas buang untuk pengereman turunan yang tahan lama.",
         "駆動系に組み込まれた非接触式油圧リターダーと排気ブレーキ弁が、長い下り坂で安定した制動力を発揮します。",
         "Ralentisseur hydraulique sans friction couplé au volet d'échappement pour une retenue continue en descente."],
        [["Multi-stage retarder control handles up to 80% of highway deceleration, multiplying brake pad life.",
          "多段式減速器可分擔高達八成的高速減速需求，大幅延長煞車來令片壽命。",
          "Retarder multi-tahap menangani sebagian besar perlambatan di tol sehingga kampas rem jauh lebih awet.",
          "多段リターダーが通常減速の大半を担い、ブレーキパッドの寿命を大きく延ばします。",
          "Le ralentisseur multi-étages assure l'essentiel du ralentissement autoroutier et préserve les plaquettes."]]
      ),
      underfloorLuggageBays: P("#e11d48",
        ["Under-Floor Luggage Bays", "貫通式底盤行李艙與平行連桿門", "Bagasi Bawah Lantai & Pintu Paralelogram", "床下トランクルーム＆平行リンク扉", "Soutes à bagages à charnières parallélogrammes"],
        ["Pass-through under-floor cargo compartments sealed by parallelogram-hinged outward-lifting doors assisted by twin gas struts.",
         "位於高地板客艙下方的貫通式大型行李艙，採用平行四連桿上掀門與雙氣壓撐桿，在狹窄路邊也能貼近車身安全開啟。",
         "Kompartemen bagasi tembus bawah lantai dengan pintu engsel paralelogram yang terangkat rapi dibantu pegas gas kembar.",
         "高床客室下の貫通式荷室で、ガスダンパー付き平行リンク扉が車体脇へ張り出さずに大きく開きます。",
         "Soutes traversantes fermées par des portillons à charnières parallélogrammes assistés par vérins à gaz."],
        [["Parallelogram hinges lift the bay doors vertically close to the coach flank so passengers are safe on narrow curbs.",
          "平行四連桿鉸鏈讓艙門貼近車側垂直上舉，避免在狹窄停靠站碰撞路人或障礙物。",
          "Engsel paralelogram mengangkat pintu merapat ke bodi sehingga aman di tepi jalan yang sempit.",
          "平行リンク構造により狭い停車帯でも歩道側へ大きく張り出さず安全に開閉できます。",
          "Les charnières parallélogrammes lèvent les portillons au ras de la caisse en toute sécurité."]]
      ),
      pneumaticPlugDoor: P("#0ea5e9",
        ["Pneumatic Entrance Plug Door", "氣動外擺塞門與致動器", "Pintu Masuk Plug Pneumatik", "空圧式プラグドア＆アクチュエーター", "Porte d'entrée louvoyante pneumatique"],
        ["Front curbside outward-swinging pneumatic plug door driven by an overhead air actuator that seals flush against the coach body at highway speed.",
         "前車門採用頂置氣動致動器驅動的外擺式塞門，開啟時提供寬敞登車入口，關閉時完全齊平車身以降低高速風切聲。",
         "Pintu plug pneumatik di sisi depan kiri yang digerakkan aktuator udara atas dan menutup rata dengan bodi untuk meredam angin.",
         "上部の空圧アクチュエーターで外開きするプラグドアで、閉鎖時は車体と面一に密着して風切り音を抑えます。",
         "Porte avant louvoyante à vérin pneumatique supérieur qui s'affleure parfaitement à la carrosserie sur autoroute."],
        [["A pressure-sensitive rubber edge automatically reverses the plug door if it detects an obstacle while closing.",
          "門緣內建防夾感應膠條，關門時若偵測到阻礙會立即自動反向開啟。",
          "Karet tepi peka tekanan otomatis membuka kembali pintu jika mendeteksi penghalang saat menutup.",
          "戸先の安全エッジが挟み込みを検知すると、即座にドアを反転開放します。",
          "Un bord sensible inverse automatiquement la fermeture en cas d'obstacle."]]
      ),
      highDeckCabinSeats: P("#2563eb",
        ["High-Deck Cabin & Reclining Seats", "高地板客艙與可仰式座椅", "Kabin Dek Tinggi & Kursi Rebah", "ハイデッカー客室＆リクライニングシート", "Cabine surélevée et sièges inclinables"],
        ["Elevated panoramic passenger cabin equipped with rows of upholstered reclining seats, headrests, and individual safety seat belts.",
         "抬高視野的高地板全景客艙，配置多排包覆式可仰式絨布座椅、頭枕與獨立安全帶，提供長途旅遊舒適乘坐體驗。",
         "Kabin penumpang dek tinggi berjendela panoramik dengan deretan kursi rebah empuk, sandaran kepala, dan sabuk pengaman tiap kursi.",
         "見晴らしの良い高床パノラマ客室に、ヘッドレストとシートベルト付きリクライニングシートを整然と配置しています。",
         "Habitacle panoramique surélevé doté de rangées de sièges inclinables avec appuie-tête et ceintures de sécurité."],
        [["Raising the cabin floor above the luggage bays gives passengers sweeping highway views while separating noise from the road.",
          "將客艙墊高於行李艙之上，不僅拓展旅途視野，也進一步隔絕路面與輪胎噪音。",
          "Lantai kabin yang ditinggikan memberi pandangan luas sekaligus meredam kebisingan ban dari aspal.",
          "床面を高くすることで眺望が良くなり、路面騒音の侵入も抑えられます。",
          "Le plancher surélevé offre une vue dégagée tout en filtrant les bruits de roulement."]]
      ),
      roofAcEvaporatorDucts: P("#06b6d4",
        ["Roof A/C Unit & Ceiling Ducts", "車頂空調機組與雙側風道", "Unit AC Atap & Saluran Plafon", "屋根上エアコン＆天井ダクト", "Climatisation de toit et gaines"],
        ["Aerodynamic roof-mounted HVAC pod housing condenser fans and evaporator coils that feed chilled air down twin interior ceiling ducts.",
         "流線型車頂大型空調模組內含冷凝器風扇與蒸發器盤管，透過車廂左右兩側天花板風道將冷氣均勻送達每個座位。",
         "Unit HVAC atap aerodinamis berisi kipas kondensor dan evaporator yang menyalurkan udara dingin lewat saluran plafon ganda.",
         "空力形状のルーフエアコン内にコンデンサーファンと蒸発器を収め、左右の天井ダクトから全席へ冷風を届けます。",
         "Bloc climatique profilé sur le toit intégrant condenseur et évaporateur alimentant deux gaines de plafond."],
        [["High-capacity roof cooling maintains comfortable cabin temperatures even under humid subtropical highway sun.",
          "大風量車頂空調即使在亞熱帶烈日高溫下也能迅速讓整車客艙保持涼爽。",
          "Kapasitas pendinginan besar menjaga kabin tetap sejuk meski melaju di bawah terik matahari tropis.",
          "大容量ルーフエアコンが真夏の高速走行でも客室全体を快適に保ちます。",
          "La forte puissance frigorifique maintient le confort même sous un fort ensoleillement."]]
      ),
      emergencyHatchHammer: P("#ef4444",
        ["Emergency Hatch & Window Hammers", "車頂逃生口與擊窗器", "Palka Darurat Atap & Palu Kaca", "非常用ルーフハッチ＆脱出ハンマー", "Trappe de secours et marteaux brise-vitre"],
        ["Pop-up roof emergency escape hatch combined with bright-red tempered-glass window hammers mounted on the cabin pillars.",
         "車頂設有可向上推開的緊急逃生天窗，客艙側柱則配置醒目紅色強化玻璃擊窗器，符合台灣遊覽車嚴格安全規範。",
         "Palka darurat atap yang dapat didorong terbuka dipadukan palu pemecah kaca berwarna merah terang di pilar kabin.",
         "押し上げ式の非常用ルーフハッチと、客室ピラーに備えられた赤色の強化ガラス破砕ハンマーを装備しています。",
         "Trappe d'évacuation sur le toit associée aux marteaux brise-vitre rouges fixés sur les montants."],
        [["Pointed hardened-steel tips shatter tempered side windows cleanly at the corners during an emergency evacuation.",
          "擊窗器尖端採用硬化鋼針，緊急時敲擊強化玻璃四角即可瞬間碎裂開闢逃生出口。",
          "Ujung baja keras memecahkan kaca tempered dengan cepat saat mengetuk sudut jendela dalam keadaan darurat.",
          "焼き入れ鋼の先端で強化ガラスの隅を叩くと、緊急時に素早く脱出口を確保できます。",
          "La pointe en acier trempé brise net le verre trempé en frappant l'angle de la vitre."]]
      ),
      driverCockpit: P("#475569",
        ["Driver Cockpit & Controls", "駕駛艙與操作儀表台", "Kokpit Pengemudi & Panel Kontrol", "運転席コックピット＆操作系", "Poste de conduite"],
        ["Lower-deck ergonomic cockpit with air-ride driver seat, angled steering wheel, digital cluster, retarder stalk, and door/kneeling switches.",
         "配置於車頭低地板區的獨立駕駛艙，整合氣壓減震座椅、傾斜方向盤、數位儀表、減速器撥桿與車門及降高度開關。",
         "Kokpit ergonomis dek bawah dengan kursi suspensi udara, setir miring, panel instrumen digital, tuas retarder, dan sakelar pintu.",
         "低床前部に配置された運転席にはエアサスシート、デジタル計器、リターダーレバー、ドア・ニーリングスイッチが集約されます。",
         "Poste ergonomique en partie basse avec siège pneumatique, tableau numérique, commodo de ralentisseur et commandes de porte."],
        [["Placing the cockpit slightly lower than the passenger deck gives the driver direct curb visibility at busy stops.",
          "駕駛座略低於客艙高度，讓駕駛在繁忙站區能清楚掌握路緣與行人動態。",
          "Posisi kokpit sedikit lebih rendah memberi pandangan langsung ke tepi jalan dan pejalan kaki saat berhenti.",
          "客室より一段低い運転席により、停車時の縁石や歩行者の視認性が高まります。",
          "La position légèrement basse offre au conducteur une excellente visibilité directe du trottoir."]]
      ),
      sideMirrorsArms: P("#3b82f6",
        ["Long-Arm Coach Side Mirrors", "前伸式長臂廣角後視鏡", "Spion Samping Berlengan Panjang", "ロングアーム大型サイドミラー", "Rétroviseurs latéraux sur bras longs"],
        ["Twin swept-forward tubular mirror arms carrying main flat and lower wide-angle convex glass for full-length blind-spot coverage.",
         "車頭左右前伸的管狀長臂雙鏡片後視鏡，結合主平面鏡與下方廣角凸面鏡，消除長軸距遊覽車兩側與車頭死角。",
         "Dua lengan spion tubular menjorok ke depan dengan kaca utama dan cermin cembung sudut lebar untuk memantau titik buta bodi panjang.",
         "前方へ張り出したパイプアーム式の大型ミラーで、平面鏡と広角曲面鏡により長い車体側面の死角を減らします。",
         "Bras tubulaires avancés portant miroirs principaux et grand-angle convexes pour couvrir toute la longueur de l'autocar."],
        [["Swept-forward mounting places the mirrors right inside the driver's natural forward sightline through the windshield.",
          "前伸式安裝位置讓後視鏡正好落在前擋風玻璃自然視線內，轉頭幅度更小。",
          "Posisi menjorok ke depan menempatkan spion tepat dalam garis pandang alami pengemudi lewat kaca depan.",
          "前方突き出し配置により、フロントガラス越しの自然な視線移動で後方を確認できます。",
          "Le montage avancé place les miroirs dans le champ visuel naturel à travers le pare-brise."]]
      ),
    },
  };
