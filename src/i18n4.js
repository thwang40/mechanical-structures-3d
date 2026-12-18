import { MECHS, CATEGORIES } from "./i18n.js";
const L = (en, zh, id, ja, fr) => ({ en, "zh-TW": zh, id, ja, fr });
const P = (color, name, fn, facts) => ({ color, name: L(...name), fn: L(...fn), facts: facts.map((f) => L(...f)) });
const S = (title, text) => ({ title: L(...title), text: L(...text) });

CATEGORIES[0].mechanisms.push("doorCloser", "tapeMeasure", "foldingUmbrella", "zipper", "nailClipper");

MECHS.doorCloser = { icon: "🚪", color: "#f0a830",
  name: L("Hydraulic Door Closer", "油壓門弓器", "Penutup Pintu Hidrolik", "油圧ドアクローザー", "Ferme-porte hydraulique"),
  summary: L(
    "A hydraulic door closer hides a strong closing spring inside an oil-filled tube, braked by forcing oil back through a tiny straw so the door shuts smoothly instead of slamming. Pushing the door open turns an arm and pinion gear, sliding a toothed rack piston sideways to compress the heavy main spring while hydraulic oil flows easily through a one-way check valve into the rear chamber. When you let go, the main spring pushes the piston back to close the door—but the check valve snaps shut immediately! Trapped oil must now squeeze through a narrow, adjustable sweep-speed needle valve, braking the door into a calm, steady swing from 90° to 15°. Near the frame, oil shifts to a second latch-speed valve for a gentle final click with zero slam.",
    "油壓門弓器就像「門裡藏著一條強力彈簧負責關門，但旁邊的油管被調成細吸管，讓門只能慢慢合上不會砰一聲甩門」。推開門時，折臂帶動小齒輪轉動，推動內部的齒條活塞把強力主彈簧壓緊蓄力；同時油室裡的液壓油透過一顆「單向止回閥」順暢流到另一側，所以開門很輕鬆。一放手，主彈簧立刻把活塞往回推準備關門，但這時單向止回閥瞬間關死！液壓油只能被逼著擠過極細的「主關門節流針閥」，就像用細吸管吐油一樣形成阻尼煞車，讓門從 90° 平順優雅地合到 15°；最後靠近門框時再切換到「鎖門段微調閥」，輕輕扣上門鎖不甩門。",
    "Penutup pintu hidrolik menyembunyikan pegas penutup kuat yang direm dengan memaksa oli kembali lewat saluran sekecil sedotan agar pintu menutup mulus tanpa membanting. Mendorong pintu memutar lengan dan roda gigi pinion, menggeser piston bergigi untuk menekan pegas utama sementara oli mengalir bebas lewat katup cek satu arah. Saat dilepas, pegas mendorong piston balik—tetapi katup cek langsung menutup rapat! Oli terpaksa merembes lewat katup jarum kecepatan ayun yang sempit untuk mengerem pintu dari 90° ke 15°. Mendekati kusen, oli beralih ke katup kecepatan kunci agar pintu mengklik lembut tanpa banting.",
    "油圧ドアクローザーは、強力な閉扉バネの力を「細いストローのような油路」でブレーキをかけ、バタンと閉まらず静かに閉じる仕組みです。ドアを開けるとアームとピニオン歯車がラック付きピストンを動かし、主バネを圧縮しながら油圧オイルが逆止弁を自由に通り抜けます。手を離すと主バネがドアを閉じようとしますが、逆止弁が即座に閉止。オイルは細い第 1 速度調整弁（ニードル弁）を少しずつ通るしかなくなり、90° から 15° まで一定の速さで静かに閉まります。最後はラッチ速度弁へ切り替わり、確実にカチッと閉まります。",
    "Un ferme-porte hydraulique associe un puissant ressort de fermeture à un frein à huile qui empêche la porte de claquer. Ouvrir la porte fait tourner le bras et le pignon, déplaçant un piston à crémaillère qui comprime le ressort pendant que l’huile passe librement par un clapet anti-retour. Dès qu’on lâche la porte, le ressort repousse le piston mais le clapet se ferme net ! L’huile doit alors s’écouler par une étroite vanne à pointeau réglable qui freine la fermeture de 90° à 15°, puis par une seconde vanne d’à-coup final pour verrouiller doucement sans claquer."
  ),
  facts: [
    L("Two brass screws on the end cap independently tune Sweep speed (90°→15°) and Latch speed (15°→0°) with a screwdriver.", "端蓋上那兩顆黃銅螺絲，用螺絲起子就能分別微調「主關門速度（90°→15°）」和「最後鎖門速度（15°→0°）」。", "Dua sekrup kuningan di ujung bodi mengatur kecepatan ayun (90°→15°) dan kecepatan kunci (15°→0°) secara terpisah.", "側面の 2 本の調整ネジで、第 1 速度（90°→15°）とラッチ速度（15°→0°）をドライバーで個別に調整できます。", "Deux vis en laiton règlent indépendamment la vitesse de balayage (90°→15°) et celle de verrouillage final (15°→0°)."),
    L("Never yank a hydraulic closer shut faster than its oil allows—forcing oil past tiny valves can blow the piston seals.", "別硬把裝了油壓門弓器的門用力拉關，硬擠細針閥裡的液壓油容易把油封撐壞漏油。", "Jangan menarik pintu berpenutup hidrolik secara paksa agar tekanan oli tidak merusak segel piston.", "油圧ドアを無理やり手で閉めると内部油圧が上がり、パッキンが傷んで油漏れの原因になります。", "Ne forcez jamais la fermeture d’un ferme-porte hydraulique : la surpression d’huile peut endommager les joints.")
  ],
  bi: {
    analogy: [
      "把油壓門弓器想像成「門裡藏著一條強力彈簧負責關門，但旁邊的油管被調成細吸管，讓門只能慢慢合上不會砰一聲甩門」：推門開的時候有一扇大捷徑讓油秒過，關門時捷徑鎖死、油只能擠過細吸管慢慢流，幫門踩穩煞車！",
      "Picture a hydraulic door closer as a strong closing spring braked by forcing oil back through a tiny straw: opening the door opens a wide shortcut so oil rushes through effortlessly, while closing snaps that shortcut shut so oil has to ooze through a tiny straw, braking the door smoothly!"
    ],
    glossary: [
      ["小齒輪與齒條活塞", "pinion gear & rack piston", "把門軸旋轉動作轉成活塞直線左右推進的齒輪齒條組", "the gear-and-tooth-bar pair turning door swing rotation into straight piston motion"],
      ["強力主彈簧", "heavy main spring", "推門時被活塞壓縮蓄力、放手後負責把門推回關上的粗彈簧", "the stiff coil spring compressed while opening the door to power automatic closing"],
      ["液壓油", "hydraulic oil", "裝滿整個金屬缸體的專用油，幾乎不可壓縮，用來平穩提供阻尼煞車", "incompressible oil filling the cylinder to damp and control closing speed"],
      ["單向止回閥（鋼珠閥）", "one-way check valve", "開門時讓液壓油自由快速通過、一要關門就立刻封死的單向鋼珠閥", "a ball valve that lets oil bypass freely during opening but seals shut on closing"],
      ["節流針閥", "needle valve", "用尖頭螺絲把油道口徑調得像針眼一樣細的限流閥，用來控制關門快慢", "a tapered screw valve that throttles oil flow through a tiny gap to set closing speed"],
      ["節流限速", "throttle", "刻意把液體通道收窄、限制流量來幫機械動作降速煞車的技巧", "restricting fluid flow through a narrow passage to slow and control motion"],
      ["主關門段（90°→15°）", "sweep zone (90° → 15°)", "門從全開一路平順合到接近門框這一大段，由主關門針閥控制速度", "the main closing swing from wide open down to 15°, regulated by the sweep valve"],
      ["鎖門微調段（15°→0°）", "latch zone (15° → 0°)", "最後 15° 貼近門框的區間，切換到第二顆針閥決定輕聲合上或有力上鎖", "the final 15° before the frame, tuned by a second valve for a gentle, sure click"],
      ["液壓阻尼", "hydraulic damping", "利用油擠過細孔產生的阻力吸收多餘動能、防止砰一聲甩門的效果", "smooth braking created by forcing oil through narrow passages so the door never slams"],
      ["折疊連桿臂", "scissor / articulated arm", "連接門框與門弓器轉軸、隨門開合自動彎折伸展的兩段式金屬臂", "the two-piece hinged arm linking the closer spindle to the door frame"]
    ]
  },
  steps: [
    S(["Pushing door open rotates pinion, compressing heavy main spring", "推開門帶動小齒輪與齒條活塞，把強力主彈簧壓緊蓄力", "Mendorong pintu memutar pinion dan menekan pegas utama", "ドアを開けるとピニオン歯車がラックを押し、主バネを圧縮", "Ouvrir la porte comprime le ressort via pignon et crémaillère"],
      ["When you push the door open to 90°, the folding arm turns the vertical pinion gear. Its teeth mesh with the rack cut into the steel piston, sliding the piston sideways to compress the heavy coil spring and store closing energy.",
       "當你把門推開到 90°，折疊臂會轉動「小齒輪」，齒輪咬合鋼製活塞上的「齒條」把它往右推，把裡面的強力主彈簧壓縮蓄力，準備好待會兒關門的力氣。",
       "Saat pintu didorong terbuka hingga 90°, lengan lipat memutar roda gigi pinion. Giginya mendorong piston bergerigi ke samping untuk menekan pegas utama dan menyimpan tenaga penutup.",
       "ドアを 90° まで開けるとアームがピニオン歯車を回し、かみ合うラック付きピストンが横へ動いて強力な主バネを圧縮し、閉じる力を蓄えます。",
       "En ouvrant la porte à 90°, le bras fait tourner le pignon qui entraîne le piston à crémaillère et comprime le puissant ressort principal."]),
    S(["Piston sweeps hydraulic oil freely through one-way check valve", "開門時單向止回閥大開，液壓油輕鬆流往另一側不費力", "Oli hidrolik mengalir bebas lewat katup cek satu arah", "開扉時は逆止弁が開き、オイルが抵抗なく反対側へ移動", "L’huile passe librement par le clapet anti-retour à l’ouverture"],
      ["As the piston slides during opening, the hydraulic oil ahead of it pushes a tiny steel check-valve ball off its seat. Oil rushes effortlessly through that wide bypass into the rear chamber, so opening the door feels light and smooth.",
       "開門活塞移動時，前方的液壓油會把活塞裡的一顆「單向止回鋼珠」推開，整缸油順著大捷徑輕鬆流到另一側油室，所以你推門完全不會覺得卡手費力。",
       "Saat piston bergeser membuka pintu, oli hidrolik mendorong bola katup cek hingga terbuka lebar. Oli mengalir mudah ke ruang belakang sehingga pintu terasa ringan saat didorong.",
       "開ける動きではオイルがピストン内の逆止弁（鋼球）を押し開け、広いバイパスを通って反対室へ楽に流れるため、ドアを軽く開けられます。",
       "Pendant l’ouverture, l’huile repousse la bille du clapet anti-retour et passe sans effort dans l’autre chambre : la porte s’ouvre en douceur."]),
    S(["Letting go lets main spring push piston back to close door", "放手後，壓緊的主彈簧立刻把活塞往回推、準備關門", "Saat dilepas, pegas utama mendorong piston balik menutup pintu", "手を離すと主バネがピストンを押し戻し、閉扉が始まる", "En lâchant, le ressort repousse le piston pour fermer la porte"],
      ["The moment you walk through and let go, the compressed main spring expands, pushing the rack piston back toward its starting end. Through the pinion and arm, that steady push starts swinging the door closed.",
       "人走過去一放手，被壓緊的主彈簧立刻回彈，把齒條活塞往回推。這股力量再透過小齒輪與折臂傳回門扇，開始把門往回拉上。",
       "Begitu Anda melepas pintu, pegas utama yang tertekan mulai mengembang, mendorong piston kembali ke posisi awal dan mulai mengayunkan pintu menutup.",
       "手を離した瞬間、縮んでいた主バネが伸びてラック付きピストンを押し戻し、ピニオン歯車とアームを通してドアを閉じ始めます。",
       "Dès qu’on lâche la porte, le ressort comprimé se détend et repousse le piston, amorçant le mouvement de fermeture."]),
    S(["Check valve snaps shut; oil must squeeze through narrow needle valve", "單向止回閥瞬間關死！油被逼著擠過極細的節流針閥", "Katup cek menutup rapat; oli dipaksa melewati katup jarum sempit", "逆止弁が即座に閉じ、オイルは細いニードル弁へ強制迂回", "Le clapet se ferme : l’huile doit passer par la vanne à pointeau"],
      ["Reversing direction immediately presses the one-way check ball tight against its seat, sealing the shortcut shut. Now the trapped hydraulic oil has only one escape route: squeezing slowly through the tiny gap of the adjustable sweep-speed needle valve.",
       "活塞一往回推，液壓油立刻把單向止回鋼珠緊緊壓回閥座、封死捷徑！現在油完全無路可逃，只能被迫慢慢擠過端蓋上那顆可調式的細小「主關門節流針閥」。",
       "Arah balik langsung menekan bola katup cek hingga menutup jalur pintas rapat-rapat. Oli yang terperangkap kini hanya bisa merembes lewat celah sempit katup jarum kecepatan ayun.",
       "逆方向に押されると逆止弁の鋼球がすぐ弁座を塞ぎます。行き場を失ったオイルは、細い第 1 速度調整弁（ニードル弁）の隙間を少しずつ通るしかありません。",
       "En sens inverse, la bille du clapet se plaque sur son siège et bloque le raccourci : l’huile piégée doit s’écouler par l’étroite vanne à pointeau de balayage."]),
    S(["Restricted oil flow brakes the door into a smooth closing swing", "被節流的油道像細吸管一樣踩穩煞車，90°→15° 平順緩關", "Aliran oli terhambat mengerem pintu menutup mulus 90°→15°", "絞られたオイルがブレーキとなり、90°→15° を静かに閉扉", "Le débit d’huile freiné assure une fermeture fluide de 90° à 15°"],
      ["Because incompressible hydraulic oil can only trickle past that narrow needle valve, it acts like a silky-smooth liquid brake against the strong spring. Instead of whipping shut, the door glides evenly from 90° down to 15°.",
       "因為液壓油幾乎無法被壓縮，只能像透過細吸管一樣一滴一滴擠過針閥，替強大的彈簧加上平順的「液壓煞車」，讓門從 90° 到 15° 穩定優雅地慢慢合上。",
       "Karena oli hidrolik tidak dapat dimampatkan dan hanya bisa merembes pelan, ia menjadi rem cair yang sangat halus—pintu meluncur tenang dari 90° hingga 15°.",
       "非圧縮性のオイルが細い隙間を少しずつしか通れないため、強力なバネに対する滑らかなブレーキとなり、ドアは 90° から 15° まで一定速度で静かに閉じます。",
       "Incompressible, l’huile freinée par ce mince passage agit comme un frein hydraulique régulier : la porte se referme calmement de 90° à 15°."]),
    S(["Near frame, oil shifts to latch valve for a gentle click without slamming", "最後 15° 切換至鎖門微調閥，輕聲扣上門鎖絕不甩門", "Dekat kusen, oli beralih ke katup kunci agar mengklik lembut", "残り 15° でラッチ速度弁へ切替、バタンと鳴らず確実に閉鎖", "À 15°, la vanne finale assure un verrouillage doux sans claquer"],
      ["For the last 15° before the frame, the piston uncovers a second port controlled by the latch-speed needle valve. You can tune this final stretch to give just enough gentle speed to click the door latch securely shut—never slamming.",
       "最後 15° 快貼到門框時，活塞會露出第二條連通「鎖門微調針閥」的油路。這一段能獨立調出剛剛好的輕柔速度，讓門舌順利喀噠上鎖，又完全不會砰一聲甩門！",
       "Pada 15° terakhir sebelum kusen, piston membuka jalur kedua menuju katup kecepatan kunci—cukup bertenaga untuk mengklik gerendel rapat tanpa pernah membanting pintu.",
       "閉まる直前の 15° でピストンが第 2 のラッチ速度弁ポートを開きます。枠に当たる直前の速さを独立調整でき、バタンと鳴らさず確実にラッチを掛けられます。",
       "Sur les 15 derniers degrés, le piston ouvre le conduit de la vanne de verrouillage final : juste assez de vitesse pour enclencher le pêne en douceur, sans claquer."])
  ],
  parts: {
    housing: P("#d8dde6", ["Hydraulic cylinder housing", "油壓缸本體", "Rumah silinder hidrolik", "油圧シリンダー本体", "Corps du vérin"], ["A cast-aluminium body with mounting ears that holds the oil, piston and spring.", "附固定耳的鑄鋁本體，內裝油、活塞與彈簧。", "Badan aluminium cor dengan telinga pemasangan berisi oli, piston, dan pegas.", "取付け耳付きのアルミ鋳物で、油・ピストン・ばねを収めます。", "Un corps en aluminium avec pattes de fixation contenant huile, piston et ressort."], [["A drilled passage in the wall carries oil around the piston.", "壁內鑽有油道讓油繞過活塞。", "Saluran bor di dinding mengalirkan oli memutari piston.", "壁にあけた油路で油がピストンを回り込みます。", "Un canal percé dans la paroi fait contourner l’huile."]]),
    oil: P("#f0a830", ["Hydraulic oil", "液壓油", "Oli hidrolik", "作動油", "Huile hydraulique"], ["Fills the cylinder; forcing it through small holes is what slows the door.", "充滿油缸；迫使它通過小孔就是讓門變慢的原因。", "Mengisi silinder; memaksanya lewat lubang kecil membuat pintu lambat.", "シリンダーを満たし、小さな穴を通すことでドアを遅くします。", "Elle remplit le cylindre ; la forcer par de petits trous ralentit la porte."], [["A leaking seal shows as oil stains and a door that slams.", "油封漏油會出現油漬，門也會猛然關上。", "Seal bocor tampak sebagai noda oli dan pintu membanting.", "シール漏れは油じみとバタンと閉まるドアで分かります。", "Un joint qui fuit laisse des taches et la porte claque."]]),
    piston: P("#c9ced6", ["Rack piston & O-rings", "齒條活塞與 O 型環", "Piston rak & O-ring", "ラックピストンと O リング", "Piston à crémaillère"], ["A piston with gear teeth cut along one side, sealed by rubber O-rings.", "一側刻有齒條的活塞，以橡膠 O 型環密封。", "Piston dengan gigi di satu sisi, disekat O-ring karet.", "片側に歯を刻んだピストンで、ゴムの O リングで密閉します。", "Un piston denté sur un côté, étanché par des joints toriques."], [["It converts the pinion's rotation into straight-line motion.", "把齒輪的旋轉變成直線運動。", "Mengubah putaran pinion menjadi gerak lurus.", "歯車の回転を直線運動に変えます。", "Il transforme la rotation du pignon en translation."]]),
    pinion: P("#d6a94e", ["Pinion shaft", "齒輪軸", "Poros pinion", "ピニオン軸", "Arbre à pignon"], ["A toothed shaft meshed with the rack; its square end carries the arm.", "與齒條嚙合的齒輪軸；方形軸端裝連桿。", "Poros bergigi yang bertautan dengan rak; ujung persegi memegang lengan.", "ラックとかみ合う歯車軸で、角形の端にアームが付きます。", "Un arbre denté engrené avec la crémaillère ; son carré porte le bras."], [["Rack and pinion is the same principle as car steering.", "齒輪齒條與汽車轉向機原理相同。", "Rak dan pinion sama prinsipnya dengan setir mobil.", "ラック＆ピニオンは車のステアリングと同じ原理です。", "Même principe que la direction automobile."]]),
    arm: P("#5b6270", ["Scissor arm & shoe", "剪式連桿與座", "Lengan gunting & sepatu", "アームとブラケット", "Bras compas et sabot"], ["The top arm and forearm link the closer to a shoe on the frame, turning door swing into shaft rotation.", "主臂與前臂把門弓器連到門框座上，把門的擺動轉成軸的旋轉。", "Lengan atas dan lengan depan menghubungkan penutup ke kusen, mengubah ayunan pintu menjadi putaran poros.", "上腕と前腕が本体と枠のブラケットをつなぎ、ドアの動きを軸の回転に変えます。", "Le bras et l’avant-bras relient le ferme-porte au cadre."], [["Arm geometry sets how hard the door is to push.", "連桿幾何決定門推起來的輕重。", "Geometri lengan menentukan berat pintu didorong.", "アームの形でドアの押しやすさが決まります。", "La géométrie du bras fixe l’effort d’ouverture."]]),
    spring: P("#3557a8", ["Main compression spring", "主壓縮彈簧", "Pegas tekan utama", "メインばね", "Ressort principal"], ["A heavy coil spring that stores the energy of opening and closes the door.", "粗大的螺旋彈簧，儲存開門的能量並把門關上。", "Pegas spiral besar yang menyimpan energi pembukaan dan menutup pintu.", "開ける時のエネルギーをためてドアを閉める強いコイルばね。", "Un gros ressort qui stocke l’énergie de l’ouverture."], [["Closer sizes (EN 1–7) mainly differ in spring strength.", "門弓器號數（EN 1–7）主要差在彈簧強度。", "Ukuran penutup (EN 1–7) terutama beda kekuatan pegas.", "サイズ（EN1〜7）は主にばねの強さの違いです。", "Les tailles (EN 1–7) diffèrent surtout par le ressort."]]),
    valves: P("#d6a94e", ["Check valve & needle valves", "單向閥與針閥", "Katup searah & katup jarum", "逆止弁とニードル弁", "Clapet et pointeaux"], ["A steel ball lets oil pass one way only; tapered needle screws throttle the return flow.", "鋼珠只讓油單向通過；錐形針閥螺絲限制回流。", "Bola baja hanya meloloskan oli satu arah; sekrup jarum membatasi aliran balik.", "鋼球が一方向だけ油を通し、テーパーのねじが戻りの流れを絞ります。", "Une bille ne laisse passer qu’un sens ; les pointeaux freinent le retour."], [["Turn clockwise to slow the door, counter-clockwise to speed it up.", "順時針轉變慢，逆時針轉變快。", "Putar searah jarum jam untuk lambat, berlawanan untuk cepat.", "時計回りで遅く、反時計回りで速くなります。", "Sens horaire pour ralentir, inverse pour accélérer."]]),
    door: P("#8a6a4a", ["Door & frame", "門板與門框", "Pintu & kusen", "ドアと枠", "Porte et cadre"], ["Reference door leaf and frame header that the closer and shoe mount to.", "門弓器與連桿座安裝的門板與門框（參考用）。", "Daun pintu dan kusen tempat penutup dipasang.", "本体とブラケットを取り付けるドアと枠（参考）。", "La porte et la traverse où se fixent le ferme-porte et le sabot."], [["Shown translucent for clarity.", "以半透明呈現。", "Ditampilkan transparan.", "見やすいよう半透明で表示。", "Affiché translucide."]]),
  } };

MECHS.tapeMeasure = { icon: "📏", color: "#f5c518",
  name: L("Retractable Tape Measure", "捲尺", "Meteran Gulung", "コンベックス（巻尺）", "Mètre ruban"),
  summary: L(
    "A retractable tape measure is a stiff, curved steel ribbon wound on a clockwork spool, tipped with a clever floating hook that shifts by 1 millimeter to cancel its own thickness. Pulling the yellow steel blade out rotates the inner drum and winds a flat spiral clock spring tighter around the fixed center post. The blade’s shallow concave U-curve acts like a miniature arch, keeping it stiff enough to stand out straight without buckling. Sliding the thumb lock pushes a rubber wedge down to pinch the blade firmly at your exact measurement, while the loose riveted end hook slides by its own 1 mm thickness so both inside-butt and outside-hook readings stay dead accurate. Release the thumb lock and the wound spiral spring snaps the drum back to reel the blade cleanly home.",
    "捲尺就像「把一條微彎的硬鐵片捲在發條轉輪上，前面加一個會自動移動 1 毫米補厚度的活動小掛鉤」。把黃色鋼尺帶往外拉時，內部的捲筒跟著旋轉，把中心固定軸上的扁平發條越捲越緊；尺帶橫切面刻意做成微彎的 U 型弧度，就像迷你拱橋一樣增加挺直度，拉出去不會馬上軟掉折彎。推下拇指鎖鍵，橡膠楔塊會把尺帶穩穩夾住固定長度；前端鉚釘故意留出 1 毫米鬆動的小掛鉤，頂住內牆會往內縮、鉤住外緣會往外伸，剛好抵銷掛鉤本身厚度讓內外量都精準。鬆開鎖鍵，蓄滿力的發條瞬間反轉，把鋼尺帶俐落收進殼裡！",
    "Meteran gulung seperti pita baja melengkung yang digulung pada roda pegas jam, dilengkapi kait ujung yang bisa bergeser 1 milimeter untuk meniadakan ketebalannya sendiri. Saat pita ditarik keluar, drum berputar dan menggulung pegas spiral makin kencang. Lengkungan cekung huruf U membuat pita tetap kaku dan lurus tanpa menekuk. Menggeser kunci jempol menekan baji karet untuk menjepit pita tepat di ukuran, sedangkan kait berlubang longgar bergeser 1 mm agar pengukuran dalam maupun luar sama-sama akurat. Lepaskan kunci, dan pegas spiral langsung menggulung pita masuk dengan rapi.",
    "コンベックス（巻尺）は、わずかに反った硬い鋼テープをゼンマイ軸に巻き、先端に「自分の厚み 1 mm 分だけ動くフック」を付けた道具です。テープを引き出すと内部のドラムが回り、中心軸に固定された渦巻きゼンマイがどんどん巻き締まります。断面が浅い U 字に湾曲しているため、長く伸ばしても折れずに真っすぐ自立します。親指ロックを押すとゴムくさびがテープを挟んで固定し、先端のガタつく 0 点補正フックが押し当て・引っ掛けで 1 mm ズレて誤差を打ち消します。ロックを離せばゼンマイが勢いよくテープを巻き戻します。",
    "Un mètre ruban est un ruban d’acier courbé enroulé sur un tambour à ressort, muni d’un crochet flottant qui coulisse de 1 millimètre pour annuler sa propre épaisseur. Tirer le ruban fait tourner le tambour et tend un ressort spiral autour de l’axe fixe. Sa section concave en U le raidit pour qu’il reste droit sans flamber. Le bouton poussoir coince le ruban sous un patin en caoutchouc, tandis que le crochet riveté mobile glisse de 1 mm afin que mesures intérieures et extérieures soient toutes deux exactes. Relâchez le blocage et le ressort rembobine le ruban d’un coup."
  ),
  facts: [
    L("That wobbly end hook is NOT broken! Its slotted rivet holes let it slide exactly 1 mm—its own thickness—so inside and outside measurements share the exact same zero.", "捲尺前端掛鉤鬆鬆的會晃「絕對不是壞掉」！長條鉚釘孔讓它剛好能滑動 1 毫米（等於掛鉤厚度），內量外量零點才不會差 1 毫米。", "Kait ujung yang goyang bukan rusak! Lubang paku kelingnya sengaja longgar 1 mm agar ukuran dalam dan luar sama-sama tepat dari nol.", "先端フックのガタつきは故障ではありません！フックの厚み（約 1 mm）ぶんだけ動くことで、押し当て測定も引っ掛け測定も正確に 0 点が合います。", "Le jeu du crochet n’est pas un défaut ! Il coulisse exactement de son épaisseur (1 mm) pour que les mesures intérieures et extérieures partent du vrai zéro."),
    L("A flat steel strip bends under its own weight in centimeters, but curving it into a shallow U-shape lets a tape stand out over 2 meters straight before buckling.", "平直的薄鋼片拉幾公分就會下垂，但壓出淺淺的 U 型弧度後，就能一口氣挺直伸出 2 公尺以上不折彎。", "Pita baja datar cepat melengkung, tetapi bentuk cekung U membuatnya bisa menjulur lurus lebih dari 2 meter tanpa menekuk.", "平らな鋼帯は数センチで垂れますが、断面を浅い U 字に反らせるだけで 2 メートル以上まっすぐ伸ばせます。", "Un ruban plat plie en quelques centimètres, mais son profil concave en U lui permet de rester droit sur plus de 2 mètres.")
  ],
  bi: {
    analogy: [
      "把捲尺想像成「把一條微彎的硬鐵片捲在發條轉輪上，前面加一個會自動移動 1 毫米補厚度的活動小掛鉤」：拉出來幫發條上緊、微彎弧度讓它像拱橋一樣挺直不垂頭，活動掛鉤還會聰明抵銷自身厚度！",
      "Picture a tape measure as a stiff curved steel ribbon wound on a clockwork spool with a clever floating hook that shifts 1 mm to cancel its own thickness: pulling winds the spring, the U-curve keeps it standing straight like an arch, and the sliding hook guarantees true zero!"
    ],
    glossary: [
      ["鋼製尺帶", "steel blade", "印有公制與英制刻度、帶有彈性與弧度的薄彈簧鋼帶", "the printed spring-steel measuring ribbon wound inside the case"],
      ["扁平渦捲發條", "spiral clock spring", "藏在捲筒中央的發條鋼片，拉尺時上緊蓄力、放手後負責強力回捲", "the flat coiled steel spring that winds tighter as you pull and powers recoil"],
      ["捲筒", "drum / spool", "繞著中心軸轉動、收納整捲尺帶與發條的圓盤轉輪", "the rotating wheel inside the case that stores the wound tape and spring"],
      ["固定中心軸", "fixed arbor / center post", "固定在外殼中央不動的軸心，用來扣住渦捲發條的內端", "the stationary central shaft anchoring the inner end of the spiral spring"],
      ["凹面 U 型截面", "concave U-shaped cross-section", "尺帶橫切面略呈 U 字形彎曲，像拱橋一樣大幅提升抗彎挺直度", "the shallow curved profile that stiffens the steel blade against buckling"],
      ["挺直伸出長度", "standout", "尺帶在沒有人扶的情況下，能水平伸出多長而不下垂折彎的能力", "how far the blade extends unsupported in mid-air before sagging or buckling"],
      ["拇指鎖定鍵", "thumb lock", "外殼上方用大拇指往下推就能煞車固定尺帶長度的滑動開關", "the sliding switch pressed by your thumb to hold the blade at any length"],
      ["橡膠煞車楔塊", "rubber brake wedge", "鎖鍵往下推時緊壓住尺帶、靠摩擦力擋住發條回彈的橡膠墊", "the angled rubber pad pushed down to pinch and hold the blade against recoil"],
      ["活動鉚釘掛鉤", "floating riveted end hook", "用長孔鉚釘固定在尺頭、刻意能前後滑動約 1 毫米的 L 型金屬鉤", "the loose L-shaped tip hook on slotted rivets that shifts by its own thickness"],
      ["內外零點補償", "inside / outside zero compensation", "頂住內側時掛鉤內縮、鉤住外側時掛鉤外伸，讓兩種量法都從真 0 開始", "the automatic ±1 mm hook shift keeping both push-against and hook-on readings exact"]
    ]
  },
  steps: [
    S(["Pulling steel blade out rotates drum and winds internal spiral spring", "往外拉出鋼尺帶，帶動捲筒旋轉並把內部發條越捲越緊", "Menarik pita baja memutar drum dan menggulung pegas spiral", "テープを引き出すとドラムが回り内部のゼンマイが巻き締まる", "Tirer le ruban fait tourner le tambour et tend le ressort spiral"],
      ["As you pull the yellow steel blade out of the case, the inner drum spins around the fixed center arbor. Because the flat spiral clock spring is anchored to both the arbor and the drum, every centimeter you pull winds the spring tighter and stores elastic recoil energy.",
       "當你把黃色鋼尺帶往外拉時，裡面的捲筒會繞著固定中心軸轉動。因為扁平發條的內端扣在中心軸、外端扣在捲筒上，每多拉出一公分，發條就被捲得更緊、存進更多回彈能量。",
       "Saat pita baja kuning ditarik keluar, drum bagian dalam berputar mengelilingi poros tetap. Pegas spiral pipih ikut tergulung makin kencang dan menyimpan energi pegas untuk menarik pita kembali.",
       "黄色の鋼テープを引き出すと内部のドラムが固定軸の周りを回転します。軸とドラムをつなぐ渦巻きゼンマイが 1 cm ごとに強く巻き締まり、巻き戻しの力を蓄えます。",
       "En tirant le ruban d’acier hors du boîtier, le tambour tourne autour de l’axe fixe. Le ressort spiral, ancré à l’axe et au tambour, se tend à chaque centimètre pour emmagasiner l’énergie de rappel."]),
    S(["Curved U-shaped cross-section keeps blade stiff so it stands out straight", "尺帶微彎的 U 型弧面像迷你拱橋，伸長也不會軟塌折彎", "Penampang cekung huruf U membuat pita kaku dan lurus tanpa menekuk", "浅い U 字断面の反りが剛性を生み、折れずに真っすぐ自立する", "Le profil concave en U raidit le ruban pour qu’il reste bien droit"],
      ["Look end-on at the blade and you will notice a gentle concave U-curve. Just like folding a sheet of paper into a trough, this camber gives the thin steel high bending stiffness so it stands out straight across a gap—yet flattens smoothly to wrap onto the drum.",
       "從正面看尺帶的橫切面，會發現它有個淺淺的 U 型凹弧。就像把一張軟紙微微捲成拱形就能挺起來一樣，這個弧度讓薄鋼帶能筆直伸出兩公尺不垂頭，一彎進捲筒卻又能平順壓扁收好。",
       "Jika dilihat dari ujung, pita memiliki lengkungan cekung seperti huruf U. Lengkungan ini memberi kekakuan tinggi sehingga pita mampu menjulur lurus di udara tanpa menekuk, namun tetap bisa memipih saat digulung.",
       "テープを正面から見ると浅い U 字形に反っています。紙を丸めるとピンと立つのと同じ原理で、薄い鋼帯でも垂れずに長く伸ばせ、ドラムに巻かれるときは平らにしなやかに収まります。",
       "Vue de face, la lame présente une courbure concave en U. Comme une feuille pliée en gouttière, ce galbe lui donne une grande rigidité pour rester droite dans le vide tout en s’aplatissant sur le tambour."]),
    S(["Sliding thumb lock pushes rubber wedge down to pinch blade firmly", "往下推拇指鎖定鍵，橡膠楔塊壓緊尺帶穩穩停在目標長度", "Menggeser kunci jempol menekan baji karet untuk menjepit pita", "親指ロックを押し下げるとゴムくさびがテープを挟んで固定", "Le verrou pousse un patin en caoutchouc qui pince le ruban"],
      ["To keep the spring from yanking the blade back while you read or mark a line, slide the red thumb lock down. It drives an angled rubber brake wedge straight onto the steel blade, pinching it tight against the lower case lip.",
       "想騰出雙手讀刻度或畫線時，把紅色拇指鎖鍵往下推。鎖鍵會帶著斜面的橡膠煞車楔塊往下壓，把鋼尺帶緊緊夾在出尺口底部，牢牢對抗發條的回拉力量。",
       "Agar pegas tidak menarik pita saat Anda membaca angka, geser tombol kunci merah ke bawah. Baji karet miring langsung menjepit pita baja kuat-kuat pada bibir casing.",
       "目盛りを読んだり印を付けたりするときは赤い親指ロックを下げます。傾斜したゴムくさびがテープをケース底面に強く押し付け、ゼンマイの引き戻し力を確実に止めます。",
       "Pour lire ou tracer sans que le ressort ne rembobine, poussez le bouton rouge vers le bas : un patin en caoutchouc coince fermement le ruban d’acier contre le bord du boîtier."]),
    S(["Loose riveted end hook shifts 1 mm so inside and outside readings match", "鬆動的鉚釘掛鉤會滑動 1 毫米，自動抵銷厚度讓內外量都精準", "Kait berlubang longgar bergeser 1 mm agar ukur dalam & luar tepat", "ガタつく先端フックが 1 mm 動き、押し当て・引っ掛け両方の誤差をゼロに", "Le crochet flottant coulisse de 1 mm pour un zéro exact dedans et dehors"],
      ["Notice how the metal end hook rattles back and forth on its brass rivets? That 1 mm play equals the hook’s exact thickness: when you hook the outside edge of a board it pulls out 1 mm, and when you butt it against an inside wall it slides in 1 mm—keeping true zero exact either way!",
       "別以為前端金屬掛鉤鬆鬆的是瑕疵！那 1 毫米的滑動量剛好等於掛鉤鐵片本身的厚度：鉤住木板外緣量時它會拉出 1 毫米，頂住牆角內側量時它會推進 1 毫米，兩種量法都從真正的 0 開始算！",
       "Kait logam di ujung memang sengaja longgar sekitar 1 mm—persis setebal pelatnya. Saat mengait tepi luar ia tertarik keluar 1 mm, dan saat menempel dinding dalam ia tergeser masuk 1 mm sehingga titik nol selalu akurat!",
       "先端フックの約 1 mm の遊びは、フック板の厚みそのものです。板の外側に引っ掛けると 1 mm 外へ伸び、壁の内側に押し当てると 1 mm 内へ引っ込み、どちらの測り方でも 0 点が狂いません。",
       "Le jeu de 1 mm du crochet sur ses rivets correspond exactement à son épaisseur : en accrochant un bord il sort de 1 mm, en butant contre un mur il rentre de 1 mm, gardant un zéro parfait dans les deux cas."]),
    S(["Releasing thumb lock lifts brake wedge free of the steel blade", "往上推開拇指鎖定鍵，抬起橡膠楔塊釋放尺帶", "Melepas kunci jempol mengangkat baji karet dari pita baja", "ロックを戻すとゴムくさびが持ち上がりテープが解放される", "Relâcher le verrou soulève le patin et libère le ruban"],
      ["Finished measuring? Slide the thumb lock back up. The rubber brake wedge lifts clear off the steel blade, removing the friction hold so the wound spiral spring is free to unwind.",
       "量完收工！把拇指鎖定鍵往回推上，橡膠煞車楔塊就會抬起來離開鋼尺帶，解除摩擦力壓制，讓裡頭蓄滿扭力的發條準備釋放能量。",
       "Selesai mengukur? Geser kembali kunci jempol ke atas. Baji karet terangkat lepas dari pita baja sehingga cengkeraman gesekan hilang dan pegas spiral siap berputar balik.",
       "測定が終わったら親指ロックを押し上げます。ゴムくさびがテープから離れて摩擦ブレーキが解除され、巻き締まっていたゼンマイが一気に解き放たれます。",
       "La mesure terminée, remontez le verrou du pouce : le patin en caoutchouc se soulève, libère le ruban et laisse le ressort spiral se détendre."]),
    S(["Wound spiral spring snaps drum back and reels steel blade cleanly home", "蓄滿力的發條瞬間反轉捲筒，將鋼尺帶俐落收回外殼", "Pegas spiral memutar balik drum dan menggulung pita masuk rapi", "蓄えたゼンマイがドラムを逆転させ、鋼テープを勢いよく収納", "Le ressort spiral fait tourner le tambour et rembobine le ruban"],
      ["With the brake off, the coiled spiral spring unwinds with brisk torque, spinning the drum backward and reeling the entire steel blade smoothly into the housing until the rubber bumper stops the end hook.",
       "煞車一鬆開，蓄滿扭力的扁平發條立刻快速反轉捲筒，把整條鋼尺帶俐落捲回外殼裡，直到前端小掛鉤撞上防撞膠墊停好，隨時準備下一次測量。",
       "Begitu rem terlepas, pegas spiral melepaskan torsinya, memutar drum mundur dan menggulung seluruh pita baja kembali rapi ke dalam casing hingga kait ujung berhenti di bantalan.",
       "ブレーキが外れると渦巻きゼンマイが勢いよく戻り、ドラムを逆回転させて鋼テープをケース内へ一気に巻き取り、先端フックがバンパーに当たって収まります。",
       "Sans frein, le ressort spiral se déroule vivement, entraîne le tambour en sens inverse et rembobine tout le ruban dans le boîtier jusqu’à la butée du crochet."])
  ],
  parts: {
    case: P("#f7c948", ["Outer case", "外殼", "Wadah luar", "ケース", "Boîtier"], ["A rubber-armoured ABS case that protects the mechanism and guides the blade out.", "包覆橡膠的 ABS 外殼，保護機構並引導尺帶出入。", "Wadah ABS berlapis karet yang melindungi mekanisme dan memandu pita.", "ゴムで保護した ABS ケースで、機構を守りテープを導きます。", "Un boîtier ABS gainé de caoutchouc qui protège et guide le ruban."], [["Its length is often printed on the back for inside measurements.", "背面常標示外殼長度，方便內側量測。", "Panjang wadah sering tercetak untuk ukur dalam.", "内寸測定用にケースの長さが裏に書かれていることがあります。", "Sa longueur est souvent indiquée pour les mesures intérieures."]]),
    clip: P("#c9ced6", ["Belt clip", "腰夾", "Klip sabuk", "ベルトクリップ", "Clip de ceinture"], ["A spring-steel clip for hanging the tape on a belt or pocket.", "彈簧鋼夾，可夾在腰帶或口袋上。", "Klip baja pegas untuk digantung di sabuk atau saku.", "ベルトやポケットに掛けるばね鋼のクリップ。", "Un clip en acier pour l’accrocher à la ceinture."], [["Screws hold it to the case halves.", "以螺絲固定在外殼上。", "Dikencangkan dengan sekrup ke wadah.", "ねじでケースに固定されています。", "Il est vissé au boîtier."]]),
    arbor: P("#c9ced6", ["Centre arbor post", "中心軸柱", "Tiang poros tengah", "中心軸", "Axe central"], ["A fixed post in the case; the inner end of the spring hooks into its slot.", "固定在外殼中的柱子；彈簧內端勾在它的槽裡。", "Tiang tetap di wadah; ujung dalam pegas dikaitkan ke celahnya.", "ケースに固定された軸で、ばねの内端がその溝に掛かります。", "Un axe fixe ; l’extrémité intérieure du ressort s’y accroche."], [["It never turns — only the drum rotates around it.", "它不會轉動——只有捲筒繞著它轉。", "Tidak berputar — hanya drum yang berputar.", "軸は回らず、ドラムだけがまわりを回ります。", "Il ne tourne jamais : seul le tambour tourne."]]),
    spring: P("#3557a8", ["Flat spiral spring", "平面渦捲彈簧", "Pegas spiral datar", "渦巻きばね", "Ressort spiral"], ["A coiled strip of blue tempered steel that stores energy as the tape is pulled out.", "回火藍鋼捲成的彈簧鋼片，拉出尺帶時儲存能量。", "Pita baja biru yang dikeraskan, menyimpan energi saat pita ditarik.", "焼き入れした青い鋼帯を巻いたもので、引き出すとエネルギーをためます。", "Une lame d’acier bleui qui stocke l’énergie quand on tire le ruban."], [["The same kind of spring powers wind-up clocks.", "上發條的時鐘也用同類彈簧。", "Jenis pegas yang sama menggerakkan jam putar.", "ぜんまい時計も同じ種類のばねで動きます。", "Le même type de ressort anime les horloges mécaniques."]]),
    drum: P("#5b6270", ["Drum (reel)", "捲筒", "Drum (gulungan)", "ドラム", "Tambour"], ["The reel the blade is wound on; it holds the outer end of the spring.", "捲尺帶的捲筒，固定彈簧外端。", "Gulungan tempat pita dililit; memegang ujung luar pegas.", "テープを巻くリールで、ばねの外端を固定します。", "La bobine du ruban, qui tient l’extrémité extérieure du ressort."], [["More tape out means more spring windings — and more pull.", "拉越長彈簧捲越多圈，回拉力越大。", "Makin panjang pita keluar, makin kuat tarikan pegas.", "引き出すほどばねが巻かれ、戻る力が強くなります。", "Plus de ruban sorti, plus de tension."]]),
    blade: P("#f5c518", ["Steel blade & end hook", "鋼尺帶與尺鉤", "Pita baja & pengait", "鋼製テープとツメ", "Ruban et crochet"], ["A curved, painted steel tape printed with cm and inch marks, ending in a riveted hook.", "印有公分與英吋刻度的弧形烤漆鋼尺，末端鉚有尺鉤。", "Pita baja melengkung bercetak cm dan inci dengan pengait berpaku keling.", "cm とインチの目盛りを印刷した反りのある鋼テープで、先端にリベット留めのツメ。", "Un ruban d’acier bombé gradué en cm et pouces, avec crochet riveté."], [["A nylon coating protects the numbers from wear.", "尼龍塗層保護刻度不易磨損。", "Lapisan nilon melindungi angka dari aus.", "ナイロンコートで目盛りの摩耗を防ぎます。", "Un revêtement nylon protège les chiffres."]]),
    lock: P("#c8352e", ["Thumb lock & brake shoe", "拇指鎖與煞車塊", "Kunci jempol & sepatu rem", "ロックボタンとブレーキ", "Blocage et patin"], ["A sliding button that pushes a wedge brake onto the blade to hold it at any length.", "滑動按鈕把楔形煞車壓在尺帶上，可停在任何長度。", "Tombol geser yang menekan rem baji ke pita agar berhenti di panjang mana pun.", "スライドボタンがくさびのブレーキをテープに押し当て、好きな長さで止めます。", "Un bouton qui pousse un patin en coin sur le ruban pour le maintenir."], [["Some tapes lock automatically and release with a button instead.", "也有自動鎖定、按鈕才放開的款式。", "Ada juga yang mengunci otomatis dan dilepas dengan tombol.", "自動でロックし、ボタンで外すタイプもあります。", "Certains se bloquent seuls et se libèrent par un bouton."]]),
  } };

MECHS.foldingUmbrella = { icon: "☂️", color: "#3b6fd8",
  name: L("Folding Umbrella", "摺疊傘", "Payung Lipat", "折りたたみ傘", "Parapluie pliant"),
  summary: L(
    "A folding umbrella links a circle of collapsible arms onto one telescopic pole, locking at the top with a spring button to pop into a tight wind-resisting dome. Pushing the runner ring up the telescopic shaft lifts eight angled stretcher struts, which act as a four-bar linkage to swing every outer rib outward at the exact same instant. At the top of its travel, a spring-loaded catch pops out of a slot in the shaft to lock the runner open. The curved canopy fabric pulls the flexible ribs into elastic tension, turning slender rods into a rigid dome. Press the release button to depress the catch, slide the runner down, and the hinged ribs fold neatly back around the shaft.",
    "摺疊傘就像「把好幾根會同時張開的摺疊小手臂串在同一根伸縮柱上，推到頂用彈簧卡榫扣緊撐出圓頂」。把滑環沿著伸縮中棒往上推時，八根斜撐骨像四連桿機構一樣同步頂起外圈傘骨，讓整把傘瞬間一起展開；推到頂端時，中棒凹槽裡的小彈簧卡榫「喀噠」彈出卡住滑環，不讓它滑落。張緊的弧形傘布會把細傘骨拉進彈性張力裡，組合成抗風的堅固圓頂。按下釋放鈕把卡榫壓平，滑環順著中棒滑下，帶鉸鏈的傘骨就會整齊收折貼回中棒旁！",
    "Payung lipat menghubungkan lingkaran lengan lipat pada satu tiang teleskopik, lalu dikunci di puncak oleh kancing pegas hingga membentuk kubah yang kokoh. Mendorong runner naik sepanjang batang mengangkat delapan penyangga (stretcher) yang bekerja sebagai tautan empat batang untuk membuka semua rusuk secara serempak. Di puncak, kait pegas mencuat dari celah batang untuk mengunci runner. Kain kanopi yang melengkung menarik rusuk dalam tegangan elastis hingga kuat menahan angin. Tekan tombol pelepas agar kait masuk, runner turun, dan rusuk berengsel melipat rapi mengelilingi batang.",
    "折りたたみ傘は、同時に開く何本もの関節付きアームを 1 本の伸縮ポールにまとめ、頂上のバネ式ストッパーで留めて頑丈なドームを作る仕組みです。ロクロ（滑環）を伸縮シャフトに沿って押し上げると、8 本の受骨が 4 節リンクとして一斉に親骨を外へ押し広げます。頂点でシャフトの穴からバネ式ストッパーが飛び出してロクロを固定し、張られた傘布が親骨に弾性張力を与えて風に強いドームが完成します。ボタンを押してストッパーを引っ込めれば、関節付きの骨がシャフトの周りにすっきり折りたたまれます。",
    "Un parapluie pliant relie un cercle de bras articulés sur un mât télescopique et se verrouille en haut par un loquet à ressort pour former un dôme tendu. Pousser le coulant le long du mât lève huit fourchettes qui, par un mécanisme à quatre barres, déploient toutes les baleines en même temps. Au sommet, un cliquet à ressort sort de la fente du mât pour bloquer le coulant. La toile courbée met les baleines sous tension élastique, créant un dôme rigide. Appuyez sur le bouton pour libérer le cliquet et replier les baleines autour du mât."
  ),
  facts: [
    L("A telescoping umbrella shaft packs two or three nested metal tubes inside each other—shrinking a full-size canopy down to a bag-sized cylinder.", "伸縮中棒把兩到三節粗細不同的空心金屬管像望遠鏡一樣套在一起，才能把整把大傘縮進隨身小包包裡。", "Batang teleskopik menyarungkan dua atau tiga pipa logam berjenjang sehingga payung besar bisa masuk ke dalam tas kecil.", "伸縮シャフトは太さの違う 2〜3 本の金属パイプを入れ子にしており、大きな傘をバッグに入る長さへ縮められます。", "Le mât télescopique emboîte deux ou trois tubes métalliques pour loger un grand parapluie dans un petit sac."),
    L("Modern windproof umbrellas use flexible fiberglass outer ribs that can invert inside-out in a strong gust and snap back without permanently bending.", "現代抗風傘常在外段傘骨改用有彈性的玻璃纖維，就算遇上強風開花翻過去，也能彈回原狀不會像鐵絲一樣折斷。", "Payung tahan angin modern memakai rusuk fiberglass lentur yang tetap bisa kembali normal meski sempat terbalik diterpa angin kencang.", "最新の耐風傘は先端骨にしなやかなグラスファイバーを使い、強風で裏返っても折れずに元へ戻せます。", "Les parapluies anti-vent modernes utilisent des baleines en fibre de verre souples qui peuvent se retourner sous une rafale sans casser.")
  ],
  bi: {
    analogy: [
      "把摺疊傘想像成「把好幾根會同時張開的摺疊小手臂串在同一根伸縮柱上，推到頂用彈簧卡榫扣緊撐出圓頂」：只要手推一個滑環，透過四連桿就能讓八根傘骨整齊同步展開，靠張緊的傘布和卡榫撐住風雨！",
      "Picture a folding umbrella as a circle of linked folding arms driven up one telescopic pole and locked by a spring button into a tight dome: pushing one sliding ring swings all eight ribs out in unison, and the taut fabric locks the frame into a sturdy arch!"
    ],
    glossary: [
      ["滑環（傘巢）", "runner ring", "套在中棒上、上下滑動就能一口氣帶動所有撐骨開合的圓環零件", "the sliding collar on the shaft that drives all stretcher struts up and down"],
      ["伸縮中棒", "telescopic shaft", "多節金屬管套疊而成的中心柱，撐開時伸長、收納時縮短", "the nested multi-section central pole that extends for use and collapses for storage"],
      ["內撐骨（受骨）", "stretcher strut", "連接滑環與主傘骨中段的短桿，負責把滑環向上的推力轉成傘骨向外張開", "the short inner strut linking the runner to the midpoint of each outer rib"],
      ["四連桿機構", "four-bar linkage", "由中棒、頂巢、主傘骨與內撐骨組成的幾何連桿，決定傘面平順張開軌跡", "the linked triangle/four-bar geometry converting runner slide into smooth rib swing"],
      ["鉸接摺疊傘骨", "hinged folding ribs", "帶有微關節的外圈傘骨，張開時撐出弧線、收傘時可對折或三折縮小體積", "the multi-segment outer ribs with tiny joints that fold cleanly in half or thirds"],
      ["頂端彈簧卡榫", "top spring-loaded catch", "藏在中棒頂端凹槽裡的彈性卡筍，滑環一推過就會彈出擋住它掉下來", "the spring tab popping out of a shaft slot to lock the runner at full open"],
      ["傘頂巢", "crown / top notch", "固定在中棒最頂端、讓所有主傘骨像車輪輻條一樣均勻樞接的圓座", "the top hub anchoring the inner pivot of every outer rib around the shaft"],
      ["弧形傘面布", "curved canopy fabric", "縫在傘骨上的防水布，張開時會把所有傘骨拉緊成一體抗風圓頂", "the waterproof fabric stretched over the ribs to shed rain and stiffen the dome"],
      ["彈性張力圓頂", "tensioned elastic dome", "傘布拉緊微彎的傘骨後形成的拱形結構，比單根細傘骨堅固數倍", "the rigid wind-resisting arch formed when taut fabric pre-loads the flexed ribs"],
      ["釋放按鈕", "release button", "壓下藏在握把或滑環處的按鈕，把卡榫壓平退回槽內讓傘順利收合", "the button that depresses the locking catch so the runner can slide back down"]
    ]
  },
  steps: [
    S(["Pushing runner ring up the telescopic shaft lifts inner stretcher struts", "沿著伸縮中棒往上推滑環，同步頂起八根斜向內撐骨", "Mendorong runner naik sepanjang batang mengangkat penyangga dalam", "ロクロを伸縮シャフトに沿って押し上げ、8 本の受骨を持ち上げる", "Pousser le coulant le long du mât lève les fourchettes internes"],
      ["Grab the sliding runner ring and push it upward along the extended telescopic shaft. Eight steel stretcher struts hinged to the runner immediately tilt upward, transferring your vertical push outward toward the middle of every rib.",
       "手握套在中棒上的滑環往上推，連接在滑環上的八根鋼製內撐骨立刻跟著往上頂，把你往上的直線推力均勻傳送到每一根主傘骨的中段。",
       "Dorong cincin runner ke atas sepanjang batang teleskopik. Delapan batang penyangga (stretcher) yang berengsel pada runner langsung terangkat dan meneruskan dorongan Anda ke tengah setiap rusuk.",
       "伸縮シャフトのロクロを押し上げると、ロクロに蝶番でつながった 8 本の受骨が一斉に持ち上がり、上向きの力がすべての親骨の中央へ伝わります。",
       "Poussez le coulant vers le haut le long du mât télescopique : les huit fourchettes articulées s’élèvent aussitôt et transmettent votre poussée vers le milieu de chaque baleine."]),
    S(["Four-bar linkage unfolds hinged outer ribs simultaneously from compact bundle", "四連桿機構讓所有摺疊傘骨從細長一束瞬間同步向外綻放", "Tautan 4-batang membentangkan semua rusuk lipat secara serempak", "4 節リンク機構がすべての親骨を細長い束から一斉に展開する", "La biellette à 4 barres déploie toutes les baleines simultanément"],
      ["Each shaft–crown–rib–stretcher set works as a compact four-bar linkage. As the runner rises, the stretchers lever the ribs upward from the top crown, unfolding every hinged outer rib segment simultaneously from a neat bundle into a wide circle.",
       "中棒、頂巢、主傘骨和內撐骨構成一組精巧的四連桿機構。滑環越推越高，內撐骨就像槓桿一樣把傘骨往外撐開，讓原本緊貼中棒的摺疊傘骨瞬間同步向外綻放成大圓圈。",
       "Tiap rangkaian batang–mahkota–rusuk–penyangga bekerja sebagai tautan empat batang. Saat runner naik, penyangga mengungkit seluruh rusuk berengsel terbuka serentak dari ikatan ramping menjadi lingkaran lebar.",
       "シャフト・上ロクロ・親骨・受骨の組が 4 節リンクとして働き、ロクロが上がるにつれて折りたたまれていた親骨の節が一斉に外へ広がります。",
       "Chaque ensemble mât–noix–baleine–fourchette forme un mécanisme à quatre barres qui déploie d’un seul mouvement toutes les baleines articulées en un large cercle."]),
    S(["Top spring-loaded catch pops out of shaft slot to lock runner open", "推到頂端時，彈簧卡榫從中棒凹槽「喀噠」彈出鎖定滑環", "Kait pegas di puncak mencuat dari celah batang untuk mengunci runner", "頂点でバネ式ストッパーがシャフトの穴から飛び出しロクロを固定", "Le cliquet à ressort sort du mât pour verrouiller le coulant ouvert"],
      ["When the runner clears the top of its travel, a small triangular spring-loaded catch hidden inside the shaft snaps outward through a slot right below the runner. That tiny metal latch takes the downward load so the canopy stays wide open without you holding it.",
       "當滑環推過最頂端位置時，藏在中棒裡的小三角形彈簧卡榫就會從槽孔裡「喀噠」彈出，穩穩托住滑環下方，撐住所有向下的拉力，你的手就能輕鬆放開握住傘柄。",
       "Begitu runner melewati titik puncak, kait segitiga berpegas di dalam batang langsung mencuat keluar lewat celah tepat di bawah runner, menahan beban agar payung tetap terbuka tanpa perlu dipegang.",
       "ロクロが頂点を通過すると、シャフト内部のバネ式ストッパーが穴からカチッと飛び出してロクロを下から支え、手を離しても開いた状態を保ちます。",
       "Lorsque le coulant atteint le sommet, un petit cliquet à ressort jaillit de la fente du mât juste dessous et bloque le coulant sans que vous ayez à le retenir."]),
    S(["Curved canopy fabric pulls ribs into elastic tension, creating a rigid dome", "張緊的弧形傘布把細傘骨拉進彈性張力，組成抗風堅固圓頂", "Kain kanopi melengkung menarik rusuk dalam tegangan elastis kokoh", "張られた傘布が親骨に弾性張力を与え、風に強いドームが完成", "La toile tendue met les baleines en tension et forme un dôme rigide"],
      ["At full open, the waterproof canopy fabric pulls tight across all eight rib tips, bowing each flexible rib slightly into elastic tension. Together, the stretched skin and flexed skeleton act like a pre-stressed dome that sheds rain and shrugs off wind gusts.",
       "完全撐開時，防水傘布被八根傘骨尖端拉得緊繃，把略帶彈性的傘骨微微拉彎進入「彈性張力」狀態。緊繃的布面加上微彎的骨架就像預力拱頂一樣，雨水順流而下、風吹也不易晃動！",
       "Saat terbuka penuh, kain kanopi tertarik kencang di semua ujung rusuk, melengkungkan rusuk tipis dalam tegangan elastis. Gabungan kain kencang dan rangka lentur ini membentuk kubah kokoh penahan hujan dan angin.",
       "全開になると防水布が 8 本の骨先をピンと引き、しなやかな骨にわずかな弾性張力がかかります。張った布とたわむ骨が一体化したドーム構造となり、雨を弾き風にも強くなります。",
       "En position ouverte, la toile imperméable tend les huit baleines et les courbe légèrement sous tension élastique : toile et armature forment un dôme rigide qui évacue la pluie et résiste aux rafales."]),
    S(["Pressing release button depresses catch so runner can slide down shaft", "按下釋放按鈕壓平彈簧卡榫，讓滑環能順著中棒往下滑", "Menekan tombol pelepas memasukkan kait agar runner bisa meluncur turun", "ボタンを押すとストッパーが引っ込み、ロクロがシャフトを滑り下りる", "Appuyer sur le bouton efface le cliquet pour faire descendre le coulant"],
      ["Ready to step indoors? Pressing the red release button depresses the locking catch back inside the hollow shaft. With the stop cleared, the elastic tension of the ribs and canopy starts pulling the runner smoothly downward.",
       "進室內準備收傘！按下紅色釋放按鈕，彈簧卡榫就被壓平縮回空心中棒裡；失去阻擋後，傘骨和傘布的彈性張力立刻拉著滑環順暢往下滑。",
       "Siap masuk ruangan? Menekan tombol merah mendorong kait pengunci masuk kembali ke dalam batang berongga. Begitu penghalang hilang, tegangan elastis rusuk segera menarik runner meluncur turun.",
       "室内に入るときは赤いボタンを押します。ストッパーが中空シャフトの内側へ引っ込むと、親骨と布の張力がほどけてロクロが滑らかに下がり始めます。",
       "Pour refermer, appuyez sur le bouton rouge : le cliquet rentre dans le mât creux et la tension des baleines amorce aussitôt la descente du coulant."]),
    S(["Hinged ribs fold neatly back around shaft as canopy collapses compactly", "帶鉸鏈的傘骨整齊對折貼回中棒，把整片傘面收成細長小圓筒", "Rusuk berengsel melipat rapi mengelilingi batang saat kanopi menguncup", "関節付きの骨がシャフトの周りにすっきり折りたたまれコンパクトに収納", "Les baleines articulées se replient proprement autour du mât"],
      ["Pull the runner all the way down toward the handle and telescope the shaft closed. The hinged outer rib joints fold back cleanly in half or thirds, tucking the canopy into a slim bundle around the shaft ready to slip into your bag.",
       "把滑環一路拉回握把端並壓縮伸縮中棒，帶有微小鉸鏈的傘骨就會整齊對折或三折貼緊中棒，把整片傘面收成纖細俐落的一束，輕鬆放回包包！",
       "Tarik runner sampai ke gagang lalu dorong batang teleskopik menutup. Sendi engsel rusuk melipat rapi menjadi dua atau tiga bagian, merangkum kanopi ramping mengelilingi batang siap masuk tas.",
       "ロクロを手元まで引き下げて伸縮シャフトを縮めると、関節付きの親骨が 2〜3 段にきれいに折りたたまれ、傘布ごと細長い束になってバッグへ収まります。",
       "Ramenez le coulant jusqu’à la poignée et rentrez le mât télescopique : les articulations des baleines se plient proprement en deux ou trois, formant un cylindre compact prêt à ranger."])
  ],
  parts: {
    canopy: P("#3b6fd8", ["Canopy fabric", "傘布", "Kain kanopi", "傘生地", "Toile"], ["Water-repellent polyester panels stretched over the ribs.", "撐在傘骨上的防潑水聚酯傘布片。", "Panel poliester anti air yang dibentangkan di atas rusuk.", "親骨の上に張られた撥水ポリエステルの布。", "Des panneaux de polyester déperlant tendus sur les baleines."], [["Each panel between two ribs is called a gore.", "兩根傘骨之間的一片布稱為傘片。", "Setiap panel di antara dua rusuk disebut gore.", "骨と骨の間の 1 枚をコマと呼びます。", "Chaque panneau entre deux baleines s’appelle un fuseau."]]),
    shaft: P("#c9ced6", ["Shaft & opening spring", "中棒與開傘彈簧", "Batang & pegas pembuka", "中棒と開きばね", "Mât et ressort"], ["A steel or aluminium tube; the spring inside it provides the opening force.", "鋼或鋁管；裡面的彈簧提供開傘的力。", "Tabung baja atau aluminium; pegas di dalamnya memberi gaya membuka.", "鋼かアルミの管で、中のばねが開く力を生みます。", "Un tube d’acier ou d’alu ; le ressort intérieur fournit la force d’ouverture."], [["Auto-close models add a second spring to fold the canopy too.", "自動收傘款還加一支彈簧把傘收起。", "Model tutup otomatis menambah pegas kedua untuk melipat.", "自動開閉傘は閉じる用のばねも持っています。", "Les modèles auto-fermants ajoutent un second ressort."]]),
    handle: P("#2a2d34", ["Handle & push button", "握把與按鈕", "Gagang & tombol", "持ち手とボタン", "Poignée et bouton"], ["The grip, with a button that releases the runner latch.", "握把，上面的按鈕可放開傘巢卡榫。", "Pegangan dengan tombol pelepas kait runner.", "ろくろの留め具を外すボタン付きの持ち手。", "La poignée et son bouton qui libère le loquet."], [["The button pulls a thin rod or wire running up the shaft.", "按鈕拉動沿中棒上行的細桿或鋼線。", "Tombol menarik batang tipis di dalam batang.", "ボタンは中棒内の細い棒やワイヤーを引きます。", "Le bouton tire une tige qui remonte le mât."]]),
    runner: P("#e0e4ea", ["Runner", "傘巢（下巢）", "Runner", "ろくろ（下はじき）", "Coulant"], ["A sliding collar on the shaft where all the stretchers are hinged.", "套在中棒上滑動的套環，所有支骨都鉸接在這裡。", "Kerah geser di batang tempat semua penyangga berengsel.", "中棒をすべる輪で、すべての受け骨がここにつながります。", "La bague coulissante où s’articulent les baleinettes."], [["Its travel up the shaft is what opens the umbrella.", "它沿中棒上移就是傘打開的動作。", "Gerak naiknya yang membuka payung.", "これが上がることで傘が開きます。", "Sa montée ouvre le parapluie."]]),
    crown: P("#2a2d34", ["Crown (top notch)", "傘頂（上巢）", "Mahkota", "上ろくろ", "Couronne"], ["A fixed hub at the top of the shaft where the ribs are hinged.", "固定在中棒頂端的轂，傘骨在此鉸接。", "Hub tetap di puncak batang tempat rusuk berengsel.", "中棒の先に固定され、親骨がつながるハブ。", "Le moyeu fixe en haut du mât où s’articulent les baleines."], [["A cap called the ferrule covers it on top.", "上方有傘頂帽蓋住。", "Ditutup tutup ferrule di atasnya.", "上は石突き（トップ）で覆われます。", "Un embout la couvre."]]),
    ribs: P("#5b6270", ["Ribs", "傘骨（親骨）", "Rusuk", "親骨", "Baleines"], ["Eight long arms that hold the canopy edge and spread it open.", "8 根長臂，撐住並展開傘布邊緣。", "Delapan lengan panjang yang memegang dan membentangkan kain.", "生地のふちを持って広げる 8 本の長い骨。", "Huit longues tiges qui tendent la toile."], [["The rib tips are capped so they don't poke anyone.", "傘骨尖端有套頭避免戳傷人。", "Ujung rusuk ditutup agar tidak menusuk.", "骨の先は人を突かないようキャップ付きです。", "Les pointes sont protégées."]]),
    stretchers: P("#9aa2ad", ["Stretchers", "支骨（受骨）", "Penyangga", "受け骨", "Baleinettes"], ["Short struts linking the runner to the middle of each rib, forming a lever linkage.", "連接傘巢與每根傘骨中段的短桿，形成槓桿連桿。", "Batang pendek yang menghubungkan runner ke tengah rusuk.", "ろくろと親骨の中ほどをつなぐ短い骨で、リンク機構をつくります。", "Courtes tiges reliant le coulant au milieu des baleines."], [["Shorter stretchers make the umbrella open faster with less runner travel.", "支骨越短，傘巢移動距離越少就能打開。", "Penyangga lebih pendek membuka lebih cepat.", "受け骨が短いほど少ない移動で開きます。", "Plus elles sont courtes, plus l’ouverture est rapide."]]),
  } };

MECHS.zipper = { icon: "🤐", color: "#c99a3c",
  name: L("Zipper", "拉鍊", "Ritsleting", "ファスナー（ジッパー）", "Fermeture éclair"),
  summary: L(
    "A zipper hides a tiny Y-shaped slide inside the slider: pulling up hooks two rows of tiny hands together one by one, and pulling down uses the center point to wedge them cleanly apart. Two fabric tapes carry staggered rows of identical metal teeth, each shaped with a tiny top hook and a matching bottom hollow. Sliding upward guides both rows into the Y-channel’s angled walls, tilting each tooth so its hook drops right into the opposite hollow. Past the narrow throat, the teeth straighten out and lock rock-solid against sideways pull—until pulling down drives the center diamond wedge straight between them to pry every hook free.",
    "拉鍊就像「拉頭裡面藏著一個 Y 字形小溜滑梯，往上拉把左右兩排小手一格一格勾緊，往下拉用中間小尖角把小手一格一格分開」。兩條布帶上釘著左右交錯排列的鍊齒，每一顆都長著朝上的小凸鉤與朝下的小凹槽。往上拉拉頭時，Y 字通道兩側的斜牆會把左右鍊齒微微傾斜，讓小凸鉤剛好卡進對面的小凹槽；一離開狹窄出口，鍊齒立刻拉直緊緊互鎖，你怎麼往左右硬扯都拉不開！往下拉時，拉頭中央的菱形小楔塊正好插進齒縫，把互扣的小手一顆一顆輕鬆撬開。",
    "Ritsleting menyembunyikan saluran berbentuk huruf Y di dalam slider: menarik ke atas mengaitkan dua deret gigi kecil satu per satu, sedangkan menarik ke bawah memakai baji tengah untuk memisahkannya dengan mulus. Dua pita kain membawa deret gigi selang-seling yang masing-masing punya tonjolan atas dan cekungan bawah. Saat slider naik, dinding miring saluran Y memiringkan gigi agar setiap kait masuk tepat ke cekungan seberangnya. Begitu keluar dari leher sempit, gigi kembali lurus dan terkunci kuat melawan tarikan samping—sampai baji berlian didorong turun untuk mencungkilnya satu per satu.",
    "ファスナーは「スライダーの中に小さな Y 字のすべり台を隠し、上げると左右の小さな手を 1 個ずつガッチリ組み、下げると中央のくさびで 1 個ずつ外す」仕組みです。左右のテープには、上に突起（フック）、下にくぼみを持つ務歯（むし）が半ピッチずれて並んでいます。スライダーを上げると Y 字の斜め壁が歯を傾け、突起が向かいのくぼみへカチッと収まります。狭い出口を出て真っすぐ並ぶと横引きにビクともしないロックが完成し、下げるときは中央のひし形くさびが噛み合いを順に押し広げます。",
    "Une fermeture éclair cache un petit canal en Y dans le curseur : en montant il accroche deux rangées de minuscules mains une à une, et en descendant son coin central les écarte en douceur. Deux rubans portent des dents en quinconce, chacune munie d’un crochet en haut et d’un creux en bas. Tirer vers le haut fait basculer les dents contre les parois obliques du Y pour emboîter chaque crochet dans le creux opposé. Une fois droites, elles résistent à toute traction latérale—jusqu’à ce que le coin en losange redescende les séparer une par une."
  ),
  facts: [
    L("Every single tooth is identical—its curved head acts as a hook while its underside forms a hollow, so two halves only unlock when tilted to the exact angle of the slider’s wedge.", "拉鍊上每一顆鍊齒的形狀其實完全一樣：上半是小鉤、下半是凹槽，只有被拉頭斜角撬到特定角度才會分離，平拉時反而越拉越緊。", "Setiap gigi bentuknya identik—kepalanya berupa kait dan bagian bawahnya cekungan—sehingga hanya bisa lepas jika dimiringkan pada sudut baji slider.", "すべての務歯はまったく同じ形をしており、スライダーのくさびと同じ角度に傾けたときだけ外れるため、横に引っ張るほどしっかり噛み合います。", "Toutes les dents sont identiques : elles ne peuvent se décrocher qu’inclinées exactement à l’angle du coin du curseur."),
    L("YKK—founded in Tokyo in 1934—makes roughly half of all zippers on Earth, even smelting its own brass and weaving its own fabric tapes.", "1934 年創立於東京的日本 YKK 公司生產了全球約一半的拉鍊，甚至連黃銅合金和織布帶都自己製造。", "YKK yang berdiri di Tokyo sejak 1934 memproduksi sekitar separuh ritsleting di seluruh dunia.", "東京で 1934 年に創業した YKK は世界のファスナーの約半分を製造しており、真鍮やテープまで自社生産しています。", "Fondée à Tokyo en 1934, l’entreprise YKK fabrique environ la moitié des fermetures éclair de la planète.")
  ],
  bi: {
    analogy: [
      "把拉鍊想像成「拉頭裡面藏著一個 Y 字形小溜滑梯，往上拉把左右兩排小手一格一格勾緊，往下拉用中間小尖角把小手一格一格分開」：拉直時每一隻小手互相卡死不怕橫拉，只有拉頭的斜角能輕鬆解開！",
      "Picture a zipper as a Y-shaped guide channel inside the slider that hooks two rows of tiny hands together going up and wedges them apart going down: once straightened out, the clasped hands resist huge sideways pull until the diamond wedge tilts them free!"
    ],
    glossary: [
      ["布帶", "fabric tape", "縫在衣服或包包邊緣、用來固定整排鍊齒的強韌編織帶", "the woven cloth strips sewn to fabric edges that carry the two rows of teeth"],
      ["交錯排列鍊齒", "staggered teeth", "左右兩排刻意錯開半個齒距的金屬齒，才能一左一右完美互插咬合", "two rows of identical teeth offset by half a pitch so left and right alternate"],
      ["凸鉤與凹槽", "hook & hollow", "每顆鍊齒頂端的小圓凸起與底端的小凹洞，讓對面鍊齒互相套牢", "the tiny bump on top and matching cup underneath each tooth that clasp together"],
      ["拉頭", "slider", "套在兩排鍊齒上、內藏 Y 字通道與分齒楔塊的金屬滑塊", "the moving metal body enclosing the Y-shaped guide channel and diamond wedge"],
      ["Y 字導引通道", "Y-shaped wedge channel", "拉頭內部上寬下窄的 Y 字形空間，決定鍊齒靠攏咬合或分開的角度", "the converging inner track that guides two separate rows into one meshed chain"],
      ["內側斜壁", "angled inner walls", "Y 字通道左右傾斜的金屬壁面，推著鍊齒轉出剛好能套進去的傾角", "the tapered outer guides inside the slider that tilt opposing teeth to engage"],
      ["狹窄喉口", "narrow throat", "Y 字通道最下方剛好只容得下咬合後單排寬度的出口", "the tight lower exit of the slider where meshed teeth emerge straightened"],
      ["抗橫拉鎖定", "side-pull lock", "鍊齒拉直排成直線後，小凸鉤被凹槽上下卡住，往左右用力拉也拉不開", "the mechanical interlock that holds meshed teeth tight against sideways tension"],
      ["中央菱形楔塊", "center diamond wedge", "位於 Y 字通道正中央的菱形小尖角，往下拉時專門負責插進齒縫撬開咬合", "the diamond-shaped center post that splits meshed teeth smoothly when unzipping"],
      ["拉片與止滑凸輪", "pull tab & cam lock", "手指抓握的小金屬片，平放時常帶小卡榫扣進齒縫防止拉鍊自己滑開", "the grip tab you pull, often linked to a tiny lock pin that stops accidental sliding"]
    ]
  },
  steps: [
    S(["Two fabric tapes carry staggered rows of teeth with hooks and hollows", "左右布帶上交錯排著兩排鍊齒，每顆都有頂端小凸鉤與底端小凹槽", "Dua pita kain membawa deret gigi selang-seling dengan kait & cekungan", "左右のテープに、突起とくぼみを持つ務歯が半ピッチずれて並ぶ", "Deux rubans portent des dents en quinconce à crochets et creux"],
      ["Look closely at the two fabric tapes: the left and right brass teeth are identical, yet staggered by half a tooth pitch. Each tooth has a tiny rounded hook on top and a matching hollow cup underneath, ready to alternate like clasped fingers.",
       "仔細看左右兩條布帶：兩排黃銅鍊齒形狀一模一樣，但刻意上下錯開半格齒距。每顆鍊齒上面都有一顆小凸鉤、下面都有一個小凹槽，就像左右手十指準備交替互扣。",
       "Perhatikan kedua pita kain: gigi kuningan kiri dan kanan bentuknya sama persis, namun disusun selang-seling setengah langkah. Tiap gigi punya tonjolan kait di atas dan cekungan di bawah.",
       "左右のテープをよく見ると、まったく同じ形の真鍮の務歯が半ピッチずつ互い違いに並んでいます。各歯の上には小さな突起、下にはぴったり合うくぼみがあります。",
       "Observez les deux rubans : les dents en laiton sont identiques mais décalées d’un demi-pas. Chacune porte un petit crochet sur le dessus et un creux assorti dessous."]),
    S(["Pulling slider up guides left and right teeth into the Y-shaped channel", "往上拉動拉頭，將左右兩排鍊齒導進內部的 Y 字形收斂通道", "Menarik slider ke atas mengarahkan gigi kiri & kanan ke saluran Y", "スライダーを上げると左右の務歯が内部の Y 字ガイド溝へ導かれる", "Monter le curseur guide les deux rangées dans le canal en Y"],
      ["Grab the pull tab and slide it upward. The wide upper arms of the slider’s Y-shaped channel scoop in both separated rows of teeth, steering them smoothly toward the center line.",
       "拉著拉片往上滑動，拉頭裡上寬下窄的 Y 字形通道就會把分開的左右兩排鍊齒溫柔收進來，一路往中央喉口靠攏。",
       "Tarik penarik ke atas. Lengan atas saluran Y yang lebar di dalam slider langsung menyapu kedua deret gigi yang terpisah dan mengarahkannya mendekat ke garis tengah.",
       "引き手を持って上へ引くと、スライダー内部の Y 字ガイドの広い入口が左右の歯列をすくい取り、中央の細い通路へと滑らかに集めていきます。",
       "En tirant la tirette vers le haut, les deux branches supérieures du canal en Y recueillent les rangées séparées et les font converger vers le centre."]),
    S(["Angled inner walls tilt teeth so each hook drops cleanly into opposite hollow", "Y 字斜牆把鍊齒微微傾斜，讓每顆小凸鉤精準落進對面小凹槽", "Dinding miring memiringkan gigi agar tiap kait masuk ke cekungan seberang", "斜めの内壁が歯を傾け、突起が向かいのくぼみへ次々と収まる", "Les parois obliques inclinent les dents pour emboîter chaque crochet"],
      ["Inside the converging Y-walls, opposing teeth are forced to tilt at just the right angle. Because they are staggered by half a pitch, each tooth’s top hook slips cleanly into the hollow pocket of the tooth directly above it on the opposite tape.",
       "在收窄的 Y 字斜牆推擠下，左右鍊齒被轉出剛剛好的斜角；靠著半格交錯的排列，每顆鍊齒的頂端小凸鉤都精準滑進對面上一顆鍊齒的小凹槽裡，一格接一格順暢咬合！",
       "Di dalam dinding miring saluran Y, gigi-gigi yang berhadapan dimiringkan pada sudut yang pas. Karena letaknya selang-seling, kait atas tiap gigi masuk tepat ke cekungan gigi di seberangnya.",
       "狭まる Y 字の斜め壁に押されて歯が絶妙な角度に傾きます。半ピッチずれているおかげで、片方の突起がもう一方の歯のくぼみへ 1 個ずつ滑らかに収まります。",
       "Poussées par les parois obliques, les dents basculent juste au bon angle : grâce au décalage, chaque crochet supérieur glisse proprement dans le creux de la dent opposée."]),
    S(["Past narrow throat, teeth straighten and lock tight against sideways pull", "離開狹窄喉口後鍊齒拉直排齊，往左右怎麼用力扯都鎖死不開", "Keluar dari leher sempit, gigi melurus dan terkunci kuat melawan tarikan", "狭い出口を出て歯が真っすぐ並ぶと、横引きにビクともしないロックが完成", "Sorties du goulet, les dents se redressent et résistent à la traction"],
      ["The instant the meshed teeth exit the slider’s narrow lower throat, the fabric tapes pull them straight again. Straightened out, every hook is trapped inside its neighbor’s hollow—pull sideways as hard as you want and the chain stays locked solid!",
       "咬合好的鍊齒一離開拉頭最下方狹窄的喉口，布帶立刻把它們拉回筆直排列。只要排成直線，小凸鉤就被鄰居的凹槽上下卡得死死的，無論往左右怎麼用力拉扯都絕對不會鬆開！",
       "Begitu gigi yang saling mengait keluar dari leher sempit slider, pita kain meluruskannya kembali. Dalam posisi lurus, setiap kait terkunci rapat di dalam cekungan tetangganya—ditarik ke samping sekuat apa pun tetap tidak terbuka!",
       "噛み合った歯がスライダーの狭い出口を出ると、テープに引かれて真っすぐ並びます。直線状になると突起がくぼみに完全に引っ掛かり、横に強く引っ張っても絶対に開きません。",
       "Dès que les dents sortent du goulet étroit, les rubans les alignent bien droites : chaque crochet reste prisonnier de son creux et résiste à une forte traction latérale."]),
    S(["Pulling slider down drives center diamond wedge straight between teeth", "往下拉拉頭，中央的菱形小楔塊正好直直插進咬合的齒縫之間", "Menarik slider turun mendorong baji berlian tepat di antara gigi", "スライダーを下げると中央のひし形くさびが噛み合った歯の間へ食い込む", "Descendre le curseur enfonce le coin en losange entre les dents"],
      ["Now pull the tab downward. The pointed bottom tip of the center diamond wedge—hidden inside the slider—drives straight between the left and right meshed teeth like a tiny plow.",
       "現在拉著拉片往下拉！藏在拉頭正中央的「菱形小楔塊」會像迷你開路犁一樣，用尖端直直插進緊扣的左右鍊齒縫隙正中央。",
       "Sekarang tarik penarik ke bawah. Ujung runcing baji berbentuk berlian di tengah slider meluncur lurus menembus sela-sela gigi kiri dan kanan yang sedang terkunci.",
       "今度は引き手を下げます。スライダー中央にあるひし形くさびの先端が、ガッチリ噛み合った左右の歯の隙間にまっすぐ食い込んでいきます。",
       "Tirez maintenant la tirette vers le bas : la pointe du coin central en losange s’enfonce droit entre les dents verrouillées comme un petit soc."]),
    S(["Angled wedge pries hooks out of hollows one by one to separate tapes", "楔塊斜面把小凸鉤一顆一顆從凹槽撬出，兩側布帶滑順分開", "Baji miring mencungkil kait keluar satu per satu hingga pita terpisah", "くさびの斜面が突起を 1 個ずつ押し外し、左右のテープが滑らかに開く", "Le coin oblique décroche les dents une par une pour séparer les rubans"],
      ["As the diamond wedge widens, its angled sides tilt each meshed pair back to the exact release angle, prying every hook smoothly out of its hollow one by one so the two tapes part effortlessly.",
       "隨著菱形楔塊往下推進變寬，兩側斜面會把每一對鍊齒再度轉回解鎖斜角，把小凸鉤一顆一顆順暢地從凹槽裡撬出來，左右兩片布帶就輕鬆分開了！",
       "Saat baji berlian yang melebar meluncur turun, sisi miringnya memiringkan kembali tiap pasang gigi ke sudut lepas, mencungkil kait satu per satu agar kedua pita terpisah mulus.",
       "くさびの広がる斜面が噛み合った歯を再び外れる角度へと傾け、突起をくぼみから 1 個ずつ軽やかに押し外して、左右のテープがすっと分かれます。",
       "À mesure que le coin en losange s’élargit, ses flancs obliques redonnent l’angle exact de dégagement et décrochent chaque dent l’une après l’autre sans effort."])
  ],
  parts: {
    tapeL: P("#2f4f8a", ["Left tape", "左布帶", "Pita kiri", "左テープ", "Ruban gauche"], ["Woven polyester tape the left teeth are clamped onto, sewn into the garment.", "夾住左排鍊齒的聚酯織帶，縫在衣物上。", "Pita poliester tenun tempat gigi kiri dijepit.", "左の歯が留められたポリエステル織りのテープ。", "Ruban tissé portant les dents gauches."], [["A thick cord along the edge anchors the teeth.", "邊緣的粗芯線固定鍊齒。", "Tali tebal di tepi mengikat gigi.", "ふちの芯ひもで歯を固定します。", "Un cordon de bord ancre les dents."]]),
    tapeR: P("#2f4f8a", ["Right tape", "右布帶", "Pita kanan", "右テープ", "Ruban droit"], ["The matching tape carrying the right-hand row of teeth.", "帶著右排鍊齒的對應布帶。", "Pita pasangan dengan deret gigi kanan.", "右の歯を持つ対のテープ。", "Le ruban portant la rangée droite."], [["Its teeth are offset half a pitch from the left row.", "鍊齒和左排錯開半個齒距。", "Giginya bergeser setengah jarak dari deret kiri.", "左列と半ピッチずれています。", "Ses dents sont décalées d’un demi-pas."]]),
    teethL: P("#c99a3c", ["Left teeth", "左排鍊齒", "Gigi kiri", "左の務歯", "Dents gauches"], ["Brass scoops, each with a head on top and a cavity underneath.", "黃銅鍊齒，每顆上有凸頭、下有凹槽。", "Gigi kuningan dengan tonjolan di atas dan rongga di bawah.", "上に突起・下にくぼみがある真鍮の歯。", "Dents en laiton, bosse dessus et creux dessous."], [["They are stamped and crimped onto the tape at high speed.", "以高速沖壓並壓合在布帶上。", "Dicetak dan dijepit ke pita dengan cepat.", "高速でプレスしテープに留めます。", "Elles sont serties à grande vitesse."]]),
    teethR: P("#c99a3c", ["Right teeth", "右排鍊齒", "Gigi kanan", "右の務歯", "Dents droites"], ["Identical scoops facing the other way to mesh with the left row.", "方向相反的相同鍊齒，與左排嚙合。", "Gigi identik menghadap arah lain agar bertaut.", "向きが逆の同じ歯で、左列とかみ合います。", "Des dents identiques tournées en sens inverse."], [["Missing one tooth can stop the whole zipper locking.", "少一顆鍊齒就可能整條扣不上。", "Kehilangan satu gigi bisa merusak penguncian.", "1 つ欠けると全体がかみ合わなくなることも。", "Une dent manquante peut tout bloquer."]]),
    stopper: P("#9aa2ad", ["Bottom stopper", "下止", "Penahan bawah", "下止", "Arrêt bas"], ["A metal stop that joins the tapes at the bottom and keeps the slider on.", "在底部連接布帶並防止拉頭脫落的金屬止塊。", "Penahan logam yang menyatukan pita di bawah.", "下でテープをつなぎ、スライダーが抜けないようにする金具。", "Une butée qui relie les rubans en bas."], [["Jackets use a separable box-and-pin end instead.", "外套用的是可分離的插銷與插座。", "Jaket memakai ujung kotak-pin terpisah.", "ジャケットは開き具（箱と蝶棒）を使います。", "Les vestes ont un embout séparable."]]),
    slider: P("#d8dde6", ["Slider & Y-channel wedge", "拉頭與 Y 形楔塊", "Slider & baji saluran Y", "スライダーと Y 字くさび", "Curseur et coin en Y"], ["The body with a Y-shaped channel that merges the teeth and a central wedge that splits them.", "內有 Y 形通道合併鍊齒，中央楔塊負責分開。", "Badan dengan saluran Y yang menyatukan gigi dan baji tengah yang memisahkan.", "歯を合わせる Y 字の通路と、分けるくさびを持つ本体。", "Le corps à canal en Y qui unit les dents et coin central qui les sépare."], [["Squeezing a worn slider slightly with pliers often fixes a gaping zipper.", "拉鍊合不緊時，用鉗子稍微夾緊拉頭常能修好。", "Menjepit slider aus dengan tang sering memperbaikinya.", "開いてしまうときはペンチでスライダーを少し締めると直ることが多いです。", "Pincer légèrement un curseur usé répare souvent."]]),
    pull: P("#9aa2ad", ["Pull tab", "拉片", "Penarik", "引き手", "Tirette"], ["The tab you grip; a cam lock under it can hold the slider in place.", "手拉的拉片；下方的凸輪鎖可固定拉頭。", "Tab yang dipegang; kunci cam di bawahnya menahan slider.", "つまむ部分。下のカムロックでスライダーを止められます。", "La languette ; un verrou à came peut bloquer le curseur."], [["Folding the tab down engages the lock on many jeans zippers.", "很多牛仔褲拉鍊把拉片壓下就會鎖住。", "Melipat tab ke bawah mengunci ritsleting jins.", "多くのジーンズは引き手を倒すとロックされます。", "Rabattre la tirette verrouille beaucoup de jeans."]]),
  } };

MECHS.nailClipper = { icon: "✂️", color: "#9aa2ad",
  name: L("Nail Clipper", "指甲剪", "Pemotong Kuku", "爪切り", "Coupe-ongles"),
  summary: L(
    "A nail clipper is a pocket-sized force multiplier that turns a light thumb press into six to seven times the cutting force at two curved steel jaws. Flipping the top lever 180° turns it into a long Class-2 lever resting on the vertical steel pin. Pressing the far end with your thumb pushes down through a long effort arm while the short curved saddle right behind the pin acts as a tiny load arm—multiplying your thumb force by roughly 6.5×! That amplified force drives the spring-steel upper jaw straight down onto the lower jaw so their razor-ground curved blades shear tough nail cleanly, then spring back open the instant you let go.",
    "指甲剪就像「把大拇指的輕輕一壓，透過省力槓桿放大成六七倍的剪力，讓兩片微彎的鋼刀片輕鬆剪斷指甲」。先把上方的壓柄翻轉 180° 撐在直立鋼銷上，它就變成一支超省力的第二類槓桿：大拇指壓在離支點很遠的尾端（長施力臂），而壓柄前端壓住上刃片的弧形鞍點離支點非常近（短抗力臂），瞬間把你的指力放大約 6.5 倍！這股放大的壓力把彈簧鋼上刃片壓向下刃片，讓兩片研磨鋒利的弧形刀口俐落剪斷堅硬指甲；拇指一放開，彈簧鋼本體自動回彈張開準備下一刀！",
    "Pemotong kuku adalah pelipat ganda gaya berukuran saku yang mengubah tekanan ringan jempol menjadi gaya potong 6–7 kali lipat pada dua rahang baja melengkung. Membalik tuas atas 180° menjadikannya tuas kelas-2 panjang yang bertumpu pada pin vertikal. Menekan ujung jauh tuas dengan jempol menghasilkan lengan kuasa panjang, sementara lengkungan dekat pin menjadi lengan beban sangat pendek—melipatgandakan gaya hingga 6,5×! Gaya besar ini menekan rahang baja pegas atas ke rahang bawah untuk memotong kuku dengan rapi, lalu langsung memantul terbuka saat jempol dilepas.",
    "爪切りは「親指の軽い力を省力てこで 6〜7 倍に増幅し、2 枚のカーブ鋼刃で硬い爪をスパッと切る」ポケットサイズの工具です。上部のてこを 180° 反転して縦ピンに掛けると第 2 種てこが完成します。支点（ピン）から遠い端を親指で押すと、支点すぐ隣の押し当て部（短い作用腕）に約 6.5 倍の力が集中！増幅された力がバネ鋼の上刃を下刃へ押し当てて爪をきれいに剪断し、指を離せばバネ鋼の弾性で自動的に口がパッと開きます。",
    "Un coupe-ongles est un multiplicateur de force de poche qui transforme une légère pression du pouce en une force de coupe 6 à 7 fois plus grande aux mâchoires courbes. Retourner le levier supérieur à 180° forme un levier du deuxième genre appuyé sur l’axe vertical. Presser son extrémité éloignée via un long bras de levier concentre environ 6,5× votre force sur la courte selle près de l’axe, refermant la mâchoire supérieure en acier ressort sur la mâchoire inférieure pour une coupe nette avant de se rouvrir toute seule."
  ),
  facts: [
    L("A nail clipper is actually a compound lever: the top handle is a Class-2 lever (6–8× force gain) driving the spring-steel jaws, which act as a Class-3 lever for precise, clean shearing.", "指甲剪其實是「複合槓桿」：上方壓柄是省力的第二類槓桿（把力放大 6～8 倍），下方彈簧鋼本體則是精準控制刀口的第三類槓桿。", "Pemotong kuku sebenarnya adalah tuas majemuk: tuas atas merupakan tuas kelas-2 (penguat gaya 6–8×) yang menggerakkan rahang baja pegas sebagai tuas kelas-3.", "爪切りは複合てこです。上のてこが力を 6〜8 倍にする第 2 種てこ、下のバネ鋼本体が刃先を精密に動かす第 3 種てことして働きます。", "Un coupe-ongles est un levier composé : le levier supérieur (2e genre, gain 6–8×) actionne les mâchoires en acier ressort (3e genre)."),
    L("The two cutting edges are ground with a gentle curve to match your fingernail’s natural arch—preventing the nail from splitting flat across.", "兩片刀刃刻意研磨出和手指甲弧度相近的彎曲線條，剪起來才不會把指甲硬生生壓裂分岔。", "Kedua bilah diasah melengkung mengikuti bentuk alami kuku agar kuku tidak retak atau terbelah saat dipotong.", "2 枚の刃は爪の自然なカーブに合わせてわずかに湾曲して研がれており、爪が割れたり二枚爪になったりするのを防ぎます。", "Les deux tranchants sont affûtés en arc de cercle pour épouser la courbure naturelle de l’ongle sans le fendre.")
  ],
  bi: {
    analogy: [
      "把指甲剪想像成「把大拇指的輕輕一壓，透過省力槓桿放大成六七倍的剪力，讓兩片微彎的鋼刀片輕鬆剪斷指甲」：手指壓在長力臂尾端，短短的支點距離幫你把力氣瞬間放大，鬆手後彈簧鋼自己彈開！",
      "Picture a nail clipper as a pocket-sized force multiplier lever that turns a light thumb press into 6–7× cutting force at the curved steel jaws: press far from the pin, multiply force at the short saddle, shear cleanly, and let the spring steel rebound open!"
    ],
    glossary: [
      ["第二類省力槓桿", "Class-2 lever", "支點在一端、抗力點在中間、施力點在另一端的槓桿，永遠省力且能大幅放大力量", "a lever with the fulcrum at one end and the load between fulcrum and effort, always multiplying force"],
      ["直立支點銷", "vertical fulcrum pin", "貫穿上下刃片前端、用來扣住上壓柄並承受拉力的垂直鋼銷", "the vertical steel post passing through both jaws that anchors the top lever’s fulcrum"],
      ["施力臂（L1）", "effort arm (L1)", "從直立支點銷到你大拇指壓柄尾端的長距離，越長越省力", "the long distance from the fulcrum pin to your thumb pad at the lever’s far tip"],
      ["抗力臂（L2）", "load arm (L2)", "從支點銷到壓柄弧形鞍座（壓在上刃片的接觸點）的極短距離", "the tiny distance from the pin to the curved saddle pressing the upper jaw"],
      ["機械利益（省力倍率）", "mechanical advantage", "施力臂除以抗力臂的比值，指甲剪約 5～8 倍，10 牛頓指力可變 65 牛頓剪力", "the ratio L1/L2 (~5–8× here) multiplying light thumb effort into strong cutting force"],
      ["弧形鞍座", "curved saddle", "上壓柄前端略微拱起、翻轉後正好緊壓在上刃片背部的施力凸點", "the rounded hump near the front of the lever that pushes down on the upper jaw"],
      ["彈簧鋼上下刃片", "spring-steel jaws", "兩片尾端鉚接在一起、帶有強韌回彈力的硬化鋼片", "the two hardened steel arms riveted at the back that flex shut and spring back open"],
      ["微彎研磨刀口", "curved razor-ground jaws", "前端對準成弧形、經過精密研磨的鋒利雙刃，負責俐落剪斷指甲", "the sharp, gently curved cutting edges shaped to follow your fingernail’s contour"],
      ["剪斷（剪應力）", "shear", "上下兩片銳利刀口幾乎零間隙貼合，把堅硬角質指甲乾淨切斷的作用", "clean cutting action as two sharp blades meet tightly across the tough nail plate"],
      ["彈性自動回彈", "spring-steel rebound", "放開大拇指後，被壓彎的彈簧鋼上刃片靠自身彈性立刻彈回張開狀態", "the automatic reopening of the jaws powered by the flexed spring-steel body"]
    ]
  },
  steps: [
    S(["Flipping top lever 180° turns it into a Class-2 lever on the vertical pin", "把上方壓柄翻轉 180°，撐在直立支點銷上變身省力第二類槓桿", "Membalik tuas atas 180° membentuk tuas kelas-2 di atas pin vertikal", "上のてこを 180° 反転して縦ピンに掛けると第 2 種てこが完成", "Retourner le levier de 180° forme un levier du 2e genre sur l’axe"],
      ["When folded flat for your pocket, the top lever lies flush over the body. Lift it up and spin it 180° around the vertical fulcrum pin: its curved saddle now rests directly atop the upper spring-steel jaw, turning the handle into a long Class-2 lever.",
       "平時收納在口袋裡時，壓柄平貼在剪身上。把它掀起來繞著直立支點銷旋轉 180°，前端的弧形鞍座就會剛好壓在上刃片背部，瞬間組裝成一支長柄省力第二類槓桿！",
       "Saat dilipat di saku, tuas atas rata dengan bodi. Angkat dan putar 180° mengelilingi pin tumpu vertikal: sadel lengkungnya kini menumpu tepat di atas rahang baja pegas, siap bekerja sebagai tuas kelas-2.",
       "収納時は本体に平らに収まっている上のてこを起こし、縦ピンの周りに 180° 回転させます。先端の押し当て部が上刃の背に乗り、長い第 2 種てこの準備が整います。",
       "Replié pour la poche, le levier repose à plat. Soulevez-le et tournez-le de 180° autour de l’axe vertical : sa selle courbe appuie désormais sur la mâchoire supérieure, formant un long levier."]),
    S(["Pressing lever tip down applies light thumb force far from the fulcrum", "大拇指輕壓在離支點最遠的尾端壓紋，建立超長施力臂", "Menekan ujung tuas memberi gaya jempol ringan jauh dari titik tumpu", "支点から最も遠い端を親指で軽く押し、長い力点アームを使う", "Presser le bout du levier applique l’effort du pouce loin du pivot"],
      ["Place your thumb on the knurled pad at the far tail of the lever and press gently down—around 10 newtons is plenty. Because your thumb acts far from the front pin (long effort arm L1), the lever swings easily with minimal finger effort.",
       "大拇指放在壓柄尾端的防滑紋路上輕輕往下一壓——大約只要 10 牛頓的輕力就夠了。因為施力點離前端支點銷非常遠（長施力臂 L1），壓起來完全不費勁。",
       "Letakkan jempol pada bantalan bergerigi di ujung jauh tuas dan tekan pelan—sekitar 10 newton sudah cukup. Karena jarak ke pin sangat panjang (lengan kuasa L1), tuas bergerak sangat ringan.",
       "てこの一番遠い端の滑り止めパッドに親指を乗せ、10 ニュートンほどの軽い力で押します。支点ピンからの距離（力点腕 L1）が長いため、わずかな力で軽く動きます。",
       "Posez le pouce sur la zone striée à l’extrémité du levier et appuyez doucement (environ 10 N) : grâce au long bras de levier L1, la pression reste presque sans effort."]),
    S(["Short distance between pin and curved saddle multiplies force ~6.5×", "支點到弧形鞍座距離極短，把拇指力道瞬間放大約 6.5 倍", "Jarak pendek pin ke sadel melipatgandakan gaya hingga sekitar 6,5×", "ピンと押し当て部の短い距離が親指の力を約 6.5 倍に増幅する", "Le très court bras près de l’axe multiplie la force par environ 6,5"],
      ["Here is the mechanical magic: the vertical pin holds the lever’s nose from rising, while the curved saddle pressing the upper jaw sits just millimeters behind it (short load arm L2). Dividing L1 by L2 multiplies your 10 N thumb press into ~65 N of downward force!",
       "這就是省力的秘密！直立支點銷牢牢拉住壓柄最前端不讓它翹起，而壓在下刃上方的弧形鞍座離支點只有短短幾毫米（短抗力臂 L2）。L1 除以 L2 的倍率，把你 10 牛頓的拇指輕壓瞬間放大成約 65 牛頓的強大下壓力！",
       "Inilah keajaiban mekanisnya: pin menahan ujung depan tuas, sedangkan sadel lengkung hanya berjarak beberapa milimeter di belakangnya (lengan beban L2). Rasio L1/L2 melipatgandakan tekanan 10 N menjadi sekitar 65 N!",
       "ここが最大の仕組みです。縦ピンがてこの先端を支え、すぐ数ミリ後ろの押し当て部（短い作用腕 L2）が上刃を押します。L1÷L2 のてこ比で、10 N の親指の力が約 65 N へ増幅されます！",
       "Voici l’astuce mécanique : l’axe retient le bout du levier tandis que la selle courbe n’est qu’à quelques millimètres derrière (bras court L2). Le rapport L1/L2 transforme vos 10 N en environ 65 N !"]),
    S(["Multiplied downward force presses upper spring-steel jaw onto lower jaw", "放大後的 65 牛頓壓力，將彈簧鋼上刃片穩穩壓向下刃片", "Gaya berlipat menekan rahang baja pegas atas rapat ke rahang bawah", "増幅された力がバネ鋼の上刃を下刃へ向かって力強く押し下げる", "La force amplifiée abaisse la mâchoire supérieure sur l’inférieure"],
      ["Driven by that 65 N load, the upper hardened spring-steel arm flexes smoothly downward about its rear brass rivet, closing the 2.6 mm gap until both curved blades align edge-to-edge.",
       "在這股 65 牛頓強大下壓力的推動下，尾端鉚接固定的彈簧鋼上刃片平順往下彎折，讓原本約 2.6 毫米的刃口間隙迅速縮小，直到上下兩片弧形鋼刃精準對齊貼近。",
       "Didorong gaya 65 N tersebut, lengan atas berbahan baja pegas melentur mulus ke bawah pada poros paku keling belakang, menutup celah 2,6 mm hingga kedua bilah lengkung sejajar rapat.",
       "65 N の力に押され、後端リベットを支点にバネ鋼の上刃が滑らかにたわみ、約 2.6 mm あった刃の隙間がぐっと閉じて上下のカーブ刃がぴたりと重なります。",
       "Sous ces 65 N, le bras supérieur en acier ressort fléchit autour du rivet arrière et referme l’écart de 2,6 mm jusqu’à aligner parfaitement les deux tranchants courbes."]),
    S(["Curved razor-ground jaws shear the tough nail plate cleanly", "鋒利的微彎鋼刀口零間隙貼合，沿著自然弧線俐落剪斷指甲", "Bilah tajam melengkung memotong lempeng kuku keras dengan rapi", "鋭く研がれたカーブ刃が硬い爪を自然な曲線に沿ってスパッと切断", "Les mâchoires courbes affûtées cisaillent l’ongle net sans effort"],
      ["At the bottom of the stroke, the razor-ground upper and lower jaws meet cleanly under high shear stress, slicing straight through tough keratin nail plate along a smooth natural curve without crushing or splitting it.",
       "壓到底的瞬間，精密研磨的上下弧形刀口在高剪應力下緊密合攏，沿著指甲自然的彎曲線條「喀」一聲俐落剪斷堅硬角質，切口平整又不會把指甲壓裂！",
       "Di akhir tekanan, bilah atas dan bawah yang tajam bertemu rapat dengan gaya geser tinggi, memotong kuku keratin keras secara mulus mengikuti lengkungan alami tanpa membuatnya retak.",
       "押し切った瞬間、鋭く研がれた上下の刃が隙間なく合わさり、高い剪断力で硬い爪を自然なカーブに沿ってパチンと割れずにきれいに切り落とします。",
       "En fin de course, les deux tranchants affûtés se rejoignent sous forte contrainte de cisaillement et coupent l’ongle net suivant sa courbe naturelle, sans l’écraser ni le fendre."]),
    S(["Releasing thumb lets spring-steel body rebound open automatically", "鬆開大拇指，彈簧鋼剪身靠自身彈性自動回彈張開準備下一刀", "Melepas jempol membuat bodi baja pegas memantul terbuka otomatis", "親指を離すとバネ鋼本体の弾性で刃が自動的にパッと開く", "Relâcher le pouce laisse l’acier ressort rouvrir les mâchoires"],
      ["Lift your thumb and there is no coil spring needed: the flexed spring-steel upper jaw stores its own elastic energy and immediately rebounds open to its 2.6 mm gap, lifting the lever back up ready for your next clip.",
       "一放開大拇指，裡頭其實完全不需要額外裝彈簧！剛才被壓彎的彈簧鋼上刃片自己就存著回彈力，瞬間自動彈回張開 2.6 毫米，順便把上壓柄頂回原位，馬上就能剪下一刀。",
       "Angkat jempol Anda—tidak perlu per tambahan! Rahang atas berbahan baja pegas yang tadi melentur menyimpan energi elastis sendiri dan langsung memantul terbuka kembali ke celah 2,6 mm, siap untuk potongan berikutnya.",
       "親指を離せば、別にバネ部品は不要です。たわんでいたバネ鋼の上刃が自身の弾性で一気に元の 2.6 mm の隙間へ跳ね戻り、上のてこも押し上げて次の 1 回に備えます。",
       "Relevez le pouce, nul besoin de ressort supplémentaire : le bras en acier ressort libère son énergie élastique, rouvre aussitôt les mâchoires de 2,6 mm et relève le levier pour la coupe suivante."])
  ],
  parts: {
    lowerJaw: P("#c9ced6", ["Lower jaw", "下刃片", "Rahang bawah", "下刃", "Mâchoire inférieure"], ["The bottom spring-steel blade with a curved cutting edge.", "下方彈簧鋼刃，前端為弧形刃口。", "Bilah baja pegas bawah dengan mata potong melengkung.", "先が曲線の刃になった下のばね鋼。", "La lame inférieure en acier à tranchant courbe."], [["The pin is anchored in it.", "插銷固定在它上面。", "Pin tertanam di sini.", "ピンはここに固定されています。", "L’axe y est ancré."]]),
    upperJaw: P("#c9ced6", ["Upper jaw", "上刃片", "Rahang atas", "上刃", "Mâchoire supérieure"], ["The top blade; its springiness opens the clipper again after each cut.", "上方刃片；它的彈性讓每剪一次後自動張開。", "Bilah atas; kelenturannya membuka kembali gunting.", "上の刃で、そのばね性で切ったあと自動で開きます。", "La lame supérieure, dont l’élasticité rouvre l’outil."], [["The pin passes through a hole in it.", "插銷穿過它的孔。", "Pin melewati lubangnya.", "ピンがその穴を通ります。", "L’axe traverse son trou."]]),
    rivet: P("#8a8f98", ["Rear rivet", "尾端鉚釘", "Paku keling belakang", "後ろのリベット", "Rivet arrière"], ["Joins the two jaws at the back — the fulcrum of the jaw lever.", "在尾端連接兩片刃——刃片槓桿的支點。", "Menyatukan dua rahang di belakang — titik tumpu rahang.", "2 枚の刃を後ろでつなぐ、刃のてこの支点。", "Relie les mâchoires à l’arrière : pivot des mâchoires."], [["The force from the lever lands between the rivet and the edge: a Class 3 lever.", "槓桿施力點在鉚釘和刃口之間：第三類槓桿。", "Gaya tuas jatuh di antara keling dan mata: tuas kelas 3.", "力点がリベットと刃先の間：第 3 種てこ。", "La force agit entre rivet et tranchant : 3e genre."]]),
    pin: P("#d6a94e", ["Pin & crossbar", "插銷與橫桿", "Pin & palang", "ピンと横棒", "Axe et traverse"], ["A post through both jaws with a crossbar that forms the lever's pivot.", "穿過兩片刃的柱，頂端橫桿是槓桿的支點。", "Tiang melewati kedua rahang dengan palang sebagai poros tuas.", "両方の刃を通る軸で、横棒がてこの支点になります。", "Un axe traversant les mâchoires, sa traverse sert de pivot."], [["It lets the lever swivel round for storage.", "它讓槓桿能轉向收納。", "Memungkinkan tuas diputar untuk disimpan.", "てこを回してしまえるようにします。", "Il permet de pivoter le levier pour le ranger."]]),
    lever: P("#9aa2ad", ["Lever & thumb pad", "槓桿與拇指壓片", "Tuas & bantalan jempol", "てこと親指パッド", "Levier et appui"], ["The long top lever with a knurled pad; its lip presses on the upper jaw.", "附防滑紋的長上槓桿；前緣壓在上刃片上。", "Tuas atas panjang dengan bantalan bergerigi; bibirnya menekan rahang atas.", "ギザギザのパッド付きの長いてこで、先端が上刃を押します。", "Le long levier strié ; sa lèvre appuie sur la mâchoire."], [["Long arm to pad, short arm to lip: force is multiplied.", "到壓片的力臂長、到前緣的短：力被放大。", "Lengan panjang ke bantalan, pendek ke bibir: gaya berlipat.", "パッドまでが長く先端までが短いので力が増えます。", "Bras long au pouce, court à la lèvre : force multipliée."]]),
    file: P("#5b6270", ["Nail file", "指甲銼", "Kikir kuku", "爪やすり", "Lime"], ["A textured strip on the underside of the lever for smoothing edges.", "槓桿底面的粗紋片，用來磨平指甲邊緣。", "Strip bertekstur di bawah tuas untuk menghaluskan.", "てこの裏にあるざらざらの面で、爪の角を整えます。", "Une surface striée sous le levier pour limer."], [["It moves with the lever.", "它隨槓桿一起動。", "Bergerak bersama tuas.", "てこと一緒に動きます。", "Elle bouge avec le levier."]]),
    ring: P("#c9ced6", ["Key ring", "鑰匙圈", "Cincin kunci", "キーリング", "Anneau"], ["A split ring through the rear hole for hanging on keys.", "穿過尾孔的開口環，可掛在鑰匙上。", "Cincin belah melalui lubang belakang untuk digantung.", "後ろの穴に通した二重リング。", "Un anneau brisé pour l’accrocher aux clés."], [["Handy, but it can scratch other keys.", "方便但可能刮傷其他鑰匙。", "Praktis tetapi bisa menggores kunci lain.", "便利ですが他の鍵を傷つけることも。", "Pratique, mais il raye les clés."]]),
  } };
