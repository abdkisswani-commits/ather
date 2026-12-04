/* منصة أثر: بيانات استوديو تصميم الفعاليات (تصاميم واقعية مبنية على تنفيذات سعودية موثّقة). الوحدات بالسنتيمتر */
// منصة أثر: بيانات العينة الواقعية. الوحدات بالسنتيمتر: x عرض، y عمق (0 = الواجهة)، z ارتفاع
// مكوّن: [اسم عربي, EN label, x,y,z, w,d,h, material/spec, shape('b' صندوق | 'c' أسطوانة)]
window.EVT = [
{
 id:'fd', name:'يوم التأسيس', en:'FOUNDING DAY', date:'22 فبراير', color:'#7A4E2D', accent:'#1F6B3A',
 idmark:'يوم التأسيس · ١٧٢٧',
 concept:'«سوق الدرعية» داخل مقر الجهة: بوابة طينية نجدية، وبسطات للحرف والسدو والخط، ومحمصة قهوة بأطعمة نجدية، وعرضة قصيرة على مسرح، ومسار حكاية يمر بمراحل الدولة السعودية، وركن صورة بالزي التأسيسي مع صورة مولّدة بالذكاء الاصطناعي.',
 refs:[
  ['هيئة تطوير بوابة الدرعية: فعاليات يوم التأسيس 2026','https://www.dgda.gov.sa/ar/media-room/dgda-founding-day-2026','بوابة طينية بالأبواب النجدية والأثل، وإضاءة دافئة، وعرضة حية'],
  ['جامعة الملك فهد للبترول: يوم التأسيس يحيي التراث في الحرم','https://news.kfupm.edu.sa/news/saudi-founding-day-brings-heritage-to-life/291','سوق تراثي داخل جهة عمل، وحرف يدوية، وأزياء تأسيسية'],
  ['نهج: فعاليات يوم التأسيس للشركات','https://nahj-ksa.com/resources/founding-day-corporate-events','صيغة الفعالية المؤسسية ومكوناتها المعتادة'],
  ['واس: احتفالات يوم التأسيس','https://www.spa.gov.sa/en/N2267052','العرضة السعودية والمسارات التاريخية'],
  ['واس: فعاليات التأسيس في المناطق','https://www.spa.gov.sa/en/N2512498','ركن الصورة والزي التأسيسي'],
  ['الهيئة الملكية للجبيل وينبع: يوم التأسيس','https://www.rcrc.gov.sa/0198130-2','محمصة القهوة والأطعمة النجدية'],
  ['سعودي جازيت: يوم التأسيس','https://saudigazette.com.sa/article/659121','هوية يوم التأسيس ورموزها الخمسة']
 ],
 mods:[
 {id:'fd-gate', name:'بوابة الدرعية', en:'DIRIYAH ENTRANCE GATE', img:'fd-gate', W:600,D:300,H:420, cap:'مدخل لـ 40 شخصًا في الدقيقة', staff:2, days:3,
  desc:'برجان بلياسة طينية نجدية وشرافات، وباب خشبي منقوش مفتوح، وعارضة أثل، وأعلام المملكة وفوانيس نحاسية. لوحة الشعار المشترك فوق الباب.',
  panel:[262,116,1010,250],
  c:[
   ['البرج الأيمن','LEFT TOWER',0,0,0,150,150,420,'MDF/PLY FRAME + MUD-PLASTER TEXTURE FINISH'],
   ['البرج الأيسر','RIGHT TOWER',450,0,0,150,150,420,'MDF/PLY FRAME + MUD-PLASTER TEXTURE FINISH'],
   ['لوحة الشعار المشترك','CO-BRAND LOGO PANEL',160,0,300,280,15,80,'FOREX 10mm, UV PRINT, CLIENT LOGO + EVENT ID'],
   ['عارضة الأثل','ATHL WOOD BEAM',150,10,270,300,30,25,'NATURAL ATHL WOOD / FAUX-WOOD PU'],
   ['ضلفة الباب اليمنى','DOOR LEAF R',150,30,0,15,120,270,'CARVED NAJDI DOOR, PRINTED MDF 6mm'],
   ['ضلفة الباب اليسرى','DOOR LEAF L',435,30,0,15,120,270,'CARVED NAJDI DOOR, PRINTED MDF 6mm'],
   ['سارية علم يمين','FLAG POLE R',110,190,0,12,12,260,'BRASS POLE + SAUDI FLAG 90x150','c'],
   ['سارية علم يسار','FLAG POLE L',478,190,0,12,12,260,'BRASS POLE + SAUDI FLAG 90x150','c'],
   ['أصيص نخلة يمين','PALM POT R',15,200,0,80,80,190,'CLAY POT D80 + DATE PALM','c'],
   ['أصيص نخلة يسار','PALM POT L',505,200,0,80,80,190,'CLAY POT D80 + DATE PALM','c'],
   ['سجادة المدخل','ENTRY RUG',170,150,0,260,150,1,'SADU-PATTERN RUG 260x150']
  ]},
 {id:'fd-sadu', name:'ركن الحرف والسدو', en:'SADU & CRAFTS STALL', img:'fd-sadu', W:400,D:300,H:280, cap:'12 زائرًا في وقت واحد', staff:2, days:2,
  desc:'نول سدو حقيقي تعمل عليه حِرفية، وخلفية من نسيج السدو، وطاولة خط عربي، ومقاعد أرضية. ورش قصيرة كل 20 دقيقة.',
  c:[
   ['الجدار الخلفي','BACK WALL',0,0,0,400,20,280,'MDF 18mm + SADU FABRIC PRINT'],
   ['مظلة سعف','PALM-FROND CANOPY',0,0,240,400,150,30,'TIMBER FRAME + PALM FROND (SAAF) COVER'],
   ['قائم مظلة يمين','CANOPY POST R',0,130,0,15,15,240,'TIMBER 15x15'],
   ['قائم مظلة يسار','CANOPY POST L',385,130,0,15,15,240,'TIMBER 15x15'],
   ['نول السدو','SADU LOOM',40,40,0,150,80,120,'TRADITIONAL GROUND LOOM (RENTED)'],
   ['طاولة الخط العربي','CALLIGRAPHY TABLE',240,50,0,130,60,75,'ATHL-FINISH TABLE'],
   ['مقاعد أرضية','FLOOR CUSHIONS',30,180,0,340,60,40,'SADU CUSHIONS x6'],
   ['سجادة','RUG',20,30,0,360,250,1,'HANDWOVEN RUG']
  ]},
 {id:'fd-coffee', name:'محمصة القهوة والأطعمة النجدية', en:'COFFEE ROASTING & NAJDI FOOD', img:'fd-coffee', W:400,D:250,H:260, cap:'120 فنجانًا و80 طبقًا في الساعة', staff:3, days:2,
  desc:'محماس فحم أمام الضيوف بالهيل والزعفران، ودلال وفناجيل، وقرصان ومرقوق وكليجا في أوانٍ نحاسية. يحتاج مطفأة حريق ومسافة أمان.',
  c:[
   ['الكاونتر','SERVICE COUNTER',50,80,0,300,70,95,'MDF + MUD-PLASTER FACE, ATHL WOOD TOP'],
   ['رف الدلال','DALLAH SHELF',50,0,0,300,40,220,'TIMBER SHELVING + BRASS DALLAH DISPLAY'],
   ['محمصة الفحم','CHARCOAL ROASTER',0,170,0,60,60,110,'STEEL STAND + MAHMASA, FIRE BLANKET + EXTINGUISHER','c'],
   ['حافظات الطعام','FOOD WARMERS',120,85,95,160,55,35,'COPPER CHAFING DISHES x4'],
   ['منطقة الضيوف','GUEST ZONE',80,170,0,320,80,1,'SADU RUG']
  ]},
 {id:'fd-ardah', name:'مسرح العرضة ومسار الحكاية', en:'ARDAH STAGE & STORY PATH', img:'fd-ardah', W:800,D:600,H:400, cap:'20 مؤديًا و150 مشاهدًا', staff:4, days:3,
  desc:'منصة عرضة بارتفاع 40 سم وخلفية طينية، وخمس لوحات مضيئة للمسار: 1727، 1818، 1824، 1902، 1932. ينتهي المسار عند المسرح.',
  c:[
   ['منصة المسرح','STAGE PLATFORM',100,0,0,600,300,40,'MODULAR STAGE DECK 40cm, CARPET FINISH, SKIRTING'],
   ['خلفية المسرح','STAGE BACKDROP',100,0,40,600,20,360,'TRUSS + MUD-TEXTURE PRINT, LOGO ZONE'],
   ['حامل الطبول','DRUM RACK',150,220,40,120,50,60,'TIMBER RACK x8 TARS'],
   ['لوحة 1727','STORY PANEL 1727',0,480,0,120,30,220,'DOUBLE-SIDED FABRIC LIGHTBOX 120x200'],
   ['لوحة 1818','STORY PANEL 1818',170,480,0,120,30,220,'DOUBLE-SIDED FABRIC LIGHTBOX 120x200'],
   ['لوحة 1824','STORY PANEL 1824',340,480,0,120,30,220,'DOUBLE-SIDED FABRIC LIGHTBOX 120x200'],
   ['لوحة 1902','STORY PANEL 1902',510,480,0,120,30,220,'DOUBLE-SIDED FABRIC LIGHTBOX 120x200'],
   ['لوحة 1932','STORY PANEL 1932',680,480,0,120,30,220,'DOUBLE-SIDED FABRIC LIGHTBOX 120x200'],
   ['سماعات','PA SPEAKERS',30,100,0,50,50,180,'ACTIVE PA ON STAND x2','c']
  ]},
 {id:'fd-photo', name:'ركن الصورة بالزي التأسيسي', en:'FOUNDING ATTIRE PHOTO CORNER', img:'fd-photo', W:400,D:300,H:300, cap:'60 صورة في الساعة', staff:2, days:2,
  desc:'جدار طيني بشرافات ونافذة خشبية، وعلّاقة أزياء تأسيسية للرجال والنساء والأطفال، وسرج وصندوق مبيّت، وكشك يولّد صورة بالزي التأسيسي بالذكاء الاصطناعي.',
  panel:[228,52,512,226],
  c:[
   ['الجدار الخلفي','BACK WALL',0,0,0,400,30,300,'MDF FRAME + MUD-PLASTER TEXTURE, CRENELLATIONS'],
   ['لوحة الشعار','LOGO PANEL',40,0,190,150,10,90,'FOREX 10mm UV PRINT IN ATHL FRAME'],
   ['النافذة النجدية','NAJDI WINDOW',240,0,90,110,10,140,'CARVED WOOD WINDOW (PRINTED MDF)'],
   ['علّاقة الأزياء','COSTUME RACK',0,60,0,150,50,180,'BRASS RAIL + 20 FOUNDING COSTUMES (S-XL, KIDS)'],
   ['السرج والصندوق','SADDLE & CHEST',260,60,0,100,60,80,'LEATHER SADDLE + MUBAYYAT CHEST'],
   ['كشك الصورة الذكية','AI PORTRAIT KIOSK',330,220,0,50,40,160,'21.5in TOUCH KIOSK + CAMERA + PRINTER'],
   ['سجادة التصوير','PHOTO RUG',100,90,0,250,180,1,'RED SADU RUG 250x180']
  ]}
 ]
},
{
 id:'pd', name:'دوري البادل بين الإدارات', en:'INTER-DEPARTMENT PADEL LEAGUE', date:'14 يناير', color:'#0B3D91', accent:'#E21B22',
 idmark:'دوري البادل · ثنائيات المجلس',
 concept:'«ثنائيات المجلس»: كل ثنائي مدير وموظف من إدارتين مختلفتين بالقرعة. دور مجموعات ثم إقصائيات، ثم «ليلة البادل» الختامية مع العائلات، ومجلس ضيافة شعبي، وتحليل ضربات بالذكاء الاصطناعي، ولوحة صدارة حية.',
 refs:[
  ['بطولة SAIB للبادل في اليوم الوطني 2026 (روديان)','https://rodyan.com/en/media/saib-padel-national-day-2026/','بطولة بادل مؤسسية بين موظفي بنك، وجدار قرعة، وتتويج'],
  ['بطولة بوبا للبادل 2026: محطة جدة وختام الرياض','https://www.saudiarabiapr.com','صيغة دوري شركات بمراحل ومحطة ختامية'],
  ['الهيئة العامة للترفيه: بريمير بادل P1','https://www.gea.gov.sa','ملعب نهائي بمدرجات وشاشة نتائج وإضاءة بث'],
  ['الاتحاد الدولي للبادل: موسم الرياض P1 2026','https://www.padelfip.com/events/riyadh-season-p1-2026/','مقاسات الملعب الدولية 10×20 م ومنصة التتويج']
 ],
 mods:[
 {id:'pd-court', name:'ملعب النهائي والمدرجات', en:'FINAL COURT & BLEACHERS', img:'pad-court', W:2600,D:1700,H:600, cap:'4 لاعبين و120 مشاهدًا جالسًا', staff:6, days:1,
  desc:'ملعب بادل زجاجي بالمقاس الدولي 10×20 م (يُستأجر من نادٍ)، ومدرج ألمنيوم بثلاثة صفوف، وشاشة LED للنتائج، ورايات الهوية على السياج.',
  c:[
   ['أرضية الملعب','COURT SURFACE',300,150,0,2000,1000,2,'EXISTING PADEL COURT 10x20m (RENTED CLUB)'],
   ['جدار زجاجي خلفي 1','BACK GLASS WALL A',300,150,0,10,1000,300,'TEMPERED GLASS 12mm + MESH TO 400'],
   ['جدار زجاجي خلفي 2','BACK GLASS WALL B',2290,150,0,10,1000,300,'TEMPERED GLASS 12mm + MESH TO 400'],
   ['المدرج','BLEACHER 3 ROWS',300,1250,0,2000,350,150,'ALUMINIUM BLEACHER 3 ROWS, 120 SEATS'],
   ['شاشة النتائج','LED SCOREBOARD',1100,0,300,400,40,230,'P3.9 LED 4x2.25m ON GROUND-STACK TRUSS'],
   ['رايات السياج','FENCE BANNERS',300,1160,0,2000,5,100,'MESH PVC BANNERS x10, 200x100'],
   ['طاولة الحكم','REFEREE DESK',50,600,0,180,70,75,'BLACK DRAPED TABLE + 2 CHAIRS']
  ]},
 {id:'pd-draw', name:'جدار القرعة والتسجيل', en:'DRAW & REGISTRATION WALL', img:'pad-draw', W:600,D:250,H:300, cap:'30 لاعبًا في 15 دقيقة', staff:2, days:3,
  desc:'جدار أسود مطفي بحافة LED حمراء، عليه شجرة الإقصائيات بصور الثنائيات، ولوحة الشعار المشترك. أمامه طاولة القرعة بالوعاء الزجاجي والقمصان والمضارب.',
  panel:[237,133,680,587],
  c:[
   ['الجدار','WALL',0,0,0,600,30,300,'MDF 18mm ON TIMBER FRAME, BLACK MATT VINYL, RED LED STRIP EDGE'],
   ['لوحة الشعار المشترك','CO-BRAND LOGO PANEL',30,0,40,170,5,175,'WHITE FOREX 5mm, UV PRINT'],
   ['شجرة الإقصائيات','BRACKET BOARD',230,0,60,350,5,200,'VINYL CUT + MAGNETIC PHOTO PLATES'],
   ['طاولة القرعة','DRAW TABLE',190,120,0,350,80,90,'BLACK BOX COUNTER, LAMINATE TOP'],
   ['وعاء القرعة','DRAW BOWL',260,140,90,35,35,30,'ACRYLIC BOWL D35','c']
  ]},
 {id:'pd-lounge', name:'مجلس الضيافة الشعبي', en:'COURTSIDE MAJLIS LOUNGE', img:'pad-lounge', W:600,D:450,H:280, cap:'24 ضيفًا جالسًا', staff:2, days:1,
  desc:'مجلس عربي بجانب الملعب للعائلات والجمهور: كنب سدو، وقهوة وتمر، ولقيمات، وعصير ليمون بالنعناع. مظلة قماشية وإضاءة دافئة.',
  c:[
   ['مظلة','SHADE CANOPY',0,0,250,600,450,20,'TENSION FABRIC SHADE ON 4 POSTS'],
   ['كنب جانبي يمين','MAJLIS SOFA R',0,0,0,80,450,75,'SADU UPHOLSTERED MAJLIS SEATING'],
   ['كنب خلفي','MAJLIS SOFA BACK',80,0,0,440,80,75,'SADU UPHOLSTERED MAJLIS SEATING'],
   ['كنب جانبي يسار','MAJLIS SOFA L',520,0,0,80,450,75,'SADU UPHOLSTERED MAJLIS SEATING'],
   ['طاولة وسط','CENTER TABLE',200,180,0,200,90,40,'WOOD TABLE, BRASS TRAY'],
   ['ركن القهوة','COFFEE STATION',220,360,0,160,60,90,'COUNTER + DALLAH, DATES, LUQAIMAT, LEMON-MINT'],
   ['سجادة','RUG',80,80,0,440,280,1,'RED SADU RUG']
  ]},
 {id:'pd-coach', name:'محطة تحليل الضربات بالذكاء الاصطناعي', en:'AI SHOT-ANALYSIS STATION', img:'pad-coach', W:500,D:400,H:250, cap:'20 لاعبًا في الساعة', staff:2, days:3,
  desc:'كاميرا على حامل تصوّر الضربة، وشاشة 75 بوصة تعرض الهيكل الحركي ومقارنة الضربة، ومدرّب يقدّم ملاحظة في دقيقتين، وأقماع وعربة كرات.',
  c:[
   ['منطقة الضرب','HITTING LANE',0,0,0,350,400,1,'COURT ZONE / TURF MAT 3.5x4m'],
   ['شاشة 75 بوصة','75in SCREEN ON STAND',380,100,0,170,70,190,'75in 4K DISPLAY, MOBILE STAND'],
   ['كاميرا وحامل','CAMERA TRIPOD',150,330,0,60,60,170,'4K CAMERA / PHONE + TRIPOD','c'],
   ['عربة الكرات','BALL CART',20,330,0,60,50,90,'BALL CART 150 BALLS'],
   ['جهاز التحليل','ANALYSIS LAPTOP',390,20,0,90,60,75,'LAPTOP + POSE-ANALYSIS APP ON HIGH TABLE']
  ]},
 {id:'pd-podium', name:'منصة التتويج', en:'AWARDS PODIUM', img:'pad-podium', W:500,D:350,H:450, cap:'6 فائزين و80 مشاهدًا', staff:2, days:1,
  desc:'منصة بثلاث درجات، وخلفية سوداء بإطار ضوئي وشعار مشترك عريض، ومدفع قصاصات ذهبية، وإضاءة متحركة.',
  panel:[368,12,1122,318],
  c:[
   ['الخلفية','BACKDROP',0,0,0,500,40,450,'TRUSS 30x30 + BLACK FABRIC, LED LINEAR FRAME'],
   ['لوحة الشعار المشترك','CO-BRAND LOGO PANEL',80,0,290,340,5,140,'BACKLIT FABRIC 340x140'],
   ['الدرجة الأولى','PODIUM 1ST',190,120,0,120,90,60,'MDF BOX, BLACK + RED LINE'],
   ['الدرجة الثانية','PODIUM 2ND',70,120,0,120,90,40,'MDF BOX, BLACK + RED LINE'],
   ['الدرجة الثالثة','PODIUM 3RD',310,120,0,120,90,25,'MDF BOX, BLACK + RED LINE'],
   ['إضاءة متحركة','MOVING HEADS',0,280,0,40,40,60,'MOVING HEAD x4 + CONFETTI CANNON x2','c']
  ]}
 ]
},
{
 id:'ai', name:'يوم الذكاء الاصطناعي', en:'SAUDI AI DAY', date:'أكتوبر', color:'#0E7C86', accent:'#C9A44C',
 idmark:'ديوانية الذكاء',
 concept:'«ديوانية الذكاء»: يفتتح الرئيس التنفيذي بـ«القهوة الأولى» في مجلس أمام جدار LED، ثم «مختبر الساعة الواحدة» بفرق مختلطة، ثم «سوق الحلول» ببسطات شعبية والتصويت بالفناجيل، ويُختم بتوقيع «ميثاق الاستخدام المسؤول».',
 refs:[
  ['القمة العالمية للذكاء الاصطناعي GAIN 2026','https://www.arabnews.pk/node/2622473','جدار LED منحنٍ ومجلس افتتاح، وهوية بصرية للذكاء الاصطناعي'],
  ['معرض الذكاء الاصطناعي العالمي بالرياض 2026 (زاوية)','https://www.zawya.com','أكشاك تسجيل ذكية وبوابة دخول تقنية'],
  ['ليب 2026 (المجلة)','https://en.majalla.com/node/332960','مناطق عرض حلول بصيغة الأكشاك، ومختبرات تحدٍّ قصيرة'],
  ['منشآت وسدايا: أسبوع الذكاء الاصطناعي (سبق)','https://sabq.org/article/HkaVYk0','ورش عملية للموظفين وميثاق الاستخدام المسؤول']
 ],
 mods:[
 {id:'ai-diwan', name:'ديوانية الافتتاح والقهوة الأولى', en:'OPENING DIWANIYA', img:'ai-diwan', W:1000,D:800,H:350, cap:'60 جالسًا', staff:3, days:2,
  desc:'مجلس بشكل حرف U أمام جدار LED منحنٍ يعرض شبكة عصبية بألوان الهوية، وطاولة قهوة ودلال وتمر في المنتصف. يقف المتحدث بلا منبر.',
  c:[
   ['جدار LED منحنٍ','CURVED LED WALL',100,0,0,800,60,300,'P2.6 INDOOR LED 8x3m, CURVED R=12m, GROUND STACK'],
   ['منصة المتحدث','SPEAKER SPOT',400,90,0,200,120,10,'LOW RISER 10cm, CARPET'],
   ['مجلس يمين','MAJLIS RIGHT',0,250,0,90,550,75,'SADU MAJLIS SEATING'],
   ['مجلس خلفي','MAJLIS BACK',90,710,0,820,90,75,'SADU MAJLIS SEATING'],
   ['مجلس يسار','MAJLIS LEFT',910,250,0,90,550,75,'SADU MAJLIS SEATING'],
   ['طاولة القهوة','COFFEE TABLE',350,380,0,300,120,45,'BLACK + BRASS TABLE, DALLAH x4, DATES'],
   ['سجادة','RUG',150,260,0,700,420,1,'RED PERSIAN-STYLE RUG']
  ]},
 {id:'ai-lab', name:'مختبر الساعة الواحدة', en:'ONE-HOUR AI LAB', img:'ai-lab', W:1000,D:700,H:300, cap:'6 فرق × 5 = 30 مشاركًا', staff:3, days:2,
  desc:'ست طاولات مرتفعة، وعدّاد تنازلي على شاشة كبيرة، وسبورتان لخرائط الأفكار. لكل فريق مرشد ومهمة حقيقية من الجهة.',
  c:[
   ['شاشة العدّاد','COUNTDOWN SCREEN',300,0,60,400,40,230,'LED/LCD VIDEO WALL 4x2.3m'],
   ['طاولة 1','TABLE 1',80,180,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['طاولة 2','TABLE 2',440,180,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['طاولة 3','TABLE 3',800,180,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['طاولة 4','TABLE 4',80,450,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['طاولة 5','TABLE 5',440,450,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['طاولة 6','TABLE 6',800,450,0,120,120,105,'HIGH ROUND TABLE D120 + 5 STOOLS','c'],
   ['سبورة يمين','WHITEBOARD R',0,20,0,150,60,190,'MOBILE WHITEBOARD 150x100'],
   ['سبورة يسار','WHITEBOARD L',850,20,0,150,60,190,'MOBILE WHITEBOARD 150x100']
  ]},
 {id:'ai-souq', name:'سوق الحلول والتصويت بالفناجيل', en:'SOLUTIONS SOUQ (BASTAT)', img:'ai-souq', W:1200,D:450,H:280, cap:'6 فرق تعرض و100 زائر', staff:2, days:3,
  desc:'بسطات خشبية على عجلات بمظلات سعف وفوانيس، على كل بسطة شاشة لعرض الحل. أمام كل بسطة أسطوانة شفافة يضع فيها الزائر فنجانه صوتًا.',
  c:[
   ['بسطة 1','BASTA 1',0,0,0,250,120,260,'TIMBER CART ON WHEELS + PALM-FROND ROOF + LANTERN'],
   ['بسطة 2','BASTA 2',320,0,0,250,120,260,'TIMBER CART ON WHEELS + PALM-FROND ROOF + LANTERN'],
   ['بسطة 3','BASTA 3',640,0,0,250,120,260,'TIMBER CART ON WHEELS + PALM-FROND ROOF + LANTERN'],
   ['بسطة 4','BASTA 4',960,0,0,240,120,260,'TIMBER CART ON WHEELS + PALM-FROND ROOF + LANTERN'],
   ['أسطوانات التصويت','FINJAN VOTE TUBES',100,200,0,30,30,120,'ACRYLIC TUBE D30 x4, 300 FINJANS','c'],
   ['ممر الزوار','VISITOR AISLE',0,250,0,1200,200,1,'CARPET RUNNER 2m']
  ]},
 {id:'ai-charter', name:'جدار ميثاق الاستخدام المسؤول', en:'RESPONSIBLE-AI CHARTER WALL', img:'ai-charter', W:500,D:200,H:320, cap:'300 توقيع', staff:1, days:2,
  desc:'جدار بلمسة رخامية وإطار نحاسي، وعنوان الميثاق والشعار في الأعلى، ولوحة توقيع بيضاء، وكشك QR لمن يوقّع رقميًا. يُعلّق بعد الفعالية في المقر.',
  panel:[373,36,1137,233],
  c:[
   ['الجدار','WALL',0,0,0,420,30,320,'MDF + MARBLE-EFFECT VINYL, BRASS TRIM, TEAL LED BASE'],
   ['لوحة العنوان والشعار','TITLE & LOGO PANEL',90,0,250,240,5,60,'FOREX 5mm UV PRINT'],
   ['لوحة التوقيع','SIGNING BOARD',30,0,40,360,5,190,'WHITE DRY-ERASE / PVC BOARD 360x190'],
   ['كشك QR','QR KIOSK',440,60,0,50,40,150,'BRASS KIOSK + 21in SCREEN, DIGITAL SIGN']
  ]},
 {id:'ai-arch', name:'بوابة الدخول والتسجيل الذكي', en:'SMART ENTRANCE ARCH', img:'ai-arch', W:700,D:300,H:350, cap:'50 شخصًا في الدقيقة', staff:3, days:3,
  desc:'قوس بلون حجري ونقش هندسي مضاء بالتركوازي، وفوقه الشعار المشترك. كشكا تسجيل بالتعرّف السريع، وركن قهوة وتمر عند المدخل.',
  panel:[488,28,973,177],
  c:[
   ['القوس','ARCH FRAME',100,0,0,400,60,340,'MDF CNC GEOMETRIC PATTERN, STONE PAINT, TEAL LED BACKLIGHT'],
   ['لوحة الشعار المشترك','CO-BRAND LOGO PANEL',160,0,270,280,5,60,'FOREX 10mm UV PRINT'],
   ['كشك تسجيل يمين','KIOSK R',0,120,0,50,40,160,'27in TOUCH KIOSK + QR / FACE CHECK-IN'],
   ['كشك تسجيل يسار','KIOSK L',550,120,0,50,40,160,'27in TOUCH KIOSK + QR / FACE CHECK-IN'],
   ['ركن القهوة والتمر','COFFEE & DATES',600,200,0,100,80,95,'BACKLIT CNC COUNTER, DALLAH + DATES'],
   ['شجرة زيتون','OLIVE TREE',30,220,0,60,60,200,'OLIVE TREE IN POT','c']
  ]}
 ]
}];

// مكتبة الأنماط المعمارية الإقليمية (المصدر: دليل الهويات المعمارية للمملكة، اعتماد 15 أكتوبر 2022)
// colors: [رمز RAL, hex, الدور]
window.REG = {
 'central-najdi': {
  name:'النجدي الوسطى', en:'CENTRAL NAJDI', cities:'الرياض، الدرعية، القصيم، الخرج، شقراء',
  colors:[['9010','#F1ECE1','جص الشرفات والأشرطة'],['1015','#E6D2B5','لياسة فاتحة'],['1001','#D0B084','لياسة طينية رئيسية'],['1011','#8A6642','طين داكن'],['1002','#D2AA6D','لياسة رملية'],['8023','#A65E2E','أبواب وتفاصيل'],['3009','#6D342D','نقوش الأبواب'],['1017','#F5A947','زخرفة الأبواب'],['7032','#B8B799','القاعدة الحجرية'],['7040','#9DA3A6','عناصر معدنية'],['5014','#637D96','لمسات زرقاء']],
  feats:['شرفات مسننة من الطين مغطاة بجص أبيض','أشرطة مثلثة منفردة أو مركبة','فتحات هندسية صغيرة للتهوية والإضاءة','أبواب خشبية من الأثل مرسومة بزخارف هندسية (2 × 2.6 م)','تيجان أعمدة حجرية منحوتة','قاعدة حجرية والجدران بنسبة مصمت 65–90%','أجنحة على السطح بمادة أخف من القاعدة'],
  spec:{wall:'MUD-PLASTER TEXTURE RAL 1001 / 1011',trim:'WHITE GYPSUM CRENELLATION + TRIANGULAR BAND RAL 9010',door:'ATHL TIMBER DOOR 200x260, PAINTED GEOMETRIC RAL 8023/3009/1017',base:'STONE-EFFECT BASE RAL 7032'}
 },
 'northern-najdi': {
  name:'النجدي الشمالي', en:'NORTHERN NAJDI', cities:'حائل، الجوف، سكاكا، دومة الجندل، الحدود الشمالية',
  colors:[['9002','#E7EBDA','جص فاتح'],['1015','#E6D2B5','لياسة فاتحة'],['1001','#D0B084','لياسة طينية'],['1002','#D2AA6D','لياسة رملية'],['1020','#A08F65','حجر زيتوني'],['1024','#BA8F4C','مغرة'],['2001','#BA481B','زخرفة حمراء'],['8008','#6F4F28','خشب داكن'],['8029','#763C28','مصاريع'],['7001','#8F999F','حجر رمادي'],['7032','#B8B799','قاعدة حجرية']],
  feats:['شرفات كثيفة التسنين مع تسنين الأركان','شريط مثلث واحد بسيط في أعلى الواجهة أو وسطها','«الطرمة»: نافذة بارزة مغلقة بالخشب بثقوب صغيرة','فتحات مثلثة أو مربعة بسيطة','نوافذ بمصاريع خشبية مزخرفة','باب رئيسي بإطار زخرفي ومصاريع خشبية داكنة','حجر غير مشغول في الجزء السفلي'],
  spec:{wall:'MUD/STONE PLASTER RAL 1001 / 1002',trim:'DENSE CRENELLATION, SINGLE TRIANGULAR BAND RAL 9002',door:'FRAMED MAIN DOOR, DARK TIMBER SHUTTERS RAL 8008/8029',base:'UNWORKED STONE BASE RAL 7001'}
 },
 'tabuk-coast': {
  name:'ساحل تبوك', en:'TABUK COAST', cities:'الوجه، ضباء، أملج',
  colors:[['9016','#F7F4EF','جدران بيضاء'],['080 80 05','#D0CDC6','حجر فاتح'],['1013','#DCD3C4','لياسة'],['080 70 40','#C6A266','خشب طبيعي'],['000 15 00','#0B0B09','تفاصيل داكنة'],['230 50 20','#4E7789','مصاريع زرقاء'],['270 40 40','#2F5D98','أبواب زرقاء'],['075 90 20','#EEDABF','رملي'],['7044','#BEBDB8','رمادي'],['250 80 10','#AEC2CD','أزرق فاتح'],['210 50 25','#55868A','أخضر بحري'],['250 70 20','#7EA2BA','أزرق سماوي']],
  feats:['كتل مستطيلة بسيطة وأسطح مستوية بدروات أفقية','واجهات غير متماثلة','جدران بيضاء مصمتة ونوافذ مستطيلة منفردة','أعتاب بارزة وفتحات تهوية فوق النوافذ والأبواب','تفاصيل بألوان الخشب والأزرق','رواشين منفردة نادرة (في الوجه فقط) وشرفات بارزة','أقواس خارجية نادرة'],
  spec:{wall:'SMOOTH WHITE PLASTER RAL 9016',trim:'EXPRESSED LINTELS + VENT OPENINGS, TIMBER RAL 080 70 40',door:'TIMBER DOOR + SHUTTERS BLUE RAL 270 40 40 / 230 50 20',base:'CORAL-STONE EFFECT RAL 080 80 05'}
 },
 'inner-madinah': {
  name:'المدينة الداخلية', en:'INNER MADINAH', cities:'المدينة المنورة',
  est:true,
  colors:[['9001','#E9E0D2','لياسة أوف وايت (تقديري)'],['7021','#2E3234','حجر بازلت داكن (تقديري)'],['8014','#4A3526','خشب الرواشين (تقديري)'],['1013','#E3D9C6','لياسة فاتحة (تقديري)'],['7006','#766A5E','حجر رمادي (تقديري)']],
  feats:['أسطح مستوية قابلة للاستخدام','دروات مرتفعة ساترة بفتحات مستطيلة صغيرة على محور النوافذ','جدران إطارية بفتحات مستطيلة مظللة بعناصر خشبية ومصاريع','رواشين منفردة في الأدوار العليا ورواشين أفقية','مشربيات وزخارف بسيطة بنقوش هندسية','واجهات عريضة متلاصقة تشكّل شوارع منتظمة','لياسة أوف وايت مع حجر البازلت الرمادي الداكن','مداخل مقوسة','عراميس أوف وايت بارزة للتنويع في الحجر'],
  spec:{wall:'OFF-WHITE RENDER + DARK GREY BASALT STONE',trim:'TIMBER ROSHAN / MASHRABIYA SCREENS',door:'ARCHED DOORWAY, TIMBER',base:'BASALT STONE, PROJECTING OFF-WHITE JOINTS'}
 },
 'madinah-rural': {
  name:'المدينة الريفية', en:'MADINAH RURAL', cities:'خيبر، العلا القديمة، مهد الذهب، الحناكية',
  colors:[['1002','#CEAF7E','لياسة رملية'],['1011','#A78356','طين داكن'],['1019','#A59483','حجر رمادي بني'],['5004','#3B3E44','داكن'],['1014','#DBC8A3','عاجي'],['6010','#5D754C','أخضر للأبواب'],['5015','#3880AF','أزرق للأبواب'],['5007','#50728F','أزرق رمادي'],['3012','#C08E7A','وردي ترابي'],['8003','#815C46','خشب'],['9006','#A5A5A3','معدني'],['7024','#54575B','رمادي داكن']],
  feats:['كتل بسيطة منخفضة بدرجات في خط السطح','أفنية داخلية بأسوار بين الكتل','صخور حجرية في قاعدة المباني','جدران سفلية بالحجر الرمادي وعلوية بلون ترابي','فتحات تهوية مثلثة ومثلثة الرأس ومشكاوات في صفوف','نوافذ صغيرة بسيطة بأربعة تقسيمات وأعتاب بارزة','واجهات أفقية غير رسمية بنسب مربعة','إطارات أبواب ونوافذ بلون الخشب','دروات مستوية مع قمم نادرة في الأركان','زخرفة قليلة'],
  spec:{wall:'EARTH-TONE PLASTER RAL 1002 / 1011 ABOVE GREY STONE RAL 1019',trim:'TRIANGULAR VENTS IN ROWS, EXPRESSED LINTELS',door:'TIMBER FRAME DOOR, PAINTED RAL 6010 / 5015',base:'STONE BOULDER BASE RAL 1019'}
 }
};
window.REG_ALL = ['النجدي الشمالي','النجدي الوسطى','ساحل تبوك','المدينة الريفية','المدينة الداخلية','الساحل الحجازي','مرتفعات الطائف','جبال السروات','منحدرات عسير','سفوح تهامة','ساحل تهامة','جزر فرسان','مرتفعات أبها','صحراء بيشة','نجران','واحة الأحساء','واحة القطيف','الساحل الشرقي','النجدي الشرقي'];

/* تحديث صور بلا بشت + لوحات الشعار */
(function(){ const P={'fd-ardah':[493,133,470,143],'fd-photo':[657,172,448,200],'ai-diwan':[1027,55,120,290]};
  window.EVT.forEach(e=>e.mods.forEach(m=>{ if(P[m.id]) m.panel=P[m.id]; }));
  const ai=window.EVT.find(e=>e.id==='ai'); const d=ai&&ai.mods.find(m=>m.id==='ai-diwan'); if(d) d.desc=(d.desc||'')+' الجلسة قسمان منفصلان: قسم للنساء وقسم للرجال يفصل بينهما ساتر خشبي.';
})();
window.EVT.push({
 id:'rm', name:'ليالي الطُّرمة', en:'TURMAH NIGHTS · RAMADAN', date:'رمضان ١٤٤٨هـ', color:'#6F4F28', accent:'#BA481B', region:'northern-najdi',
 idmark:'ليالي الطُّرمة · رمضان',
 concept:'أمسية رمضانية للشركات: بوابة «الطرمة»، وسفرتا إفطار منفصلتان للرجال والنساء، ومجلسا غبقة منفصلان مع الحكواتي، وجدار تصوير، وركن «سلة الخير» للتطوع. الجلسات منفصلة دائمًا بين الرجال والنساء.',
 refs:[
  ['مجموعة البواردي: الإفطار السنوي للموظفين 2026 (قرية التراث، الدمام)','https://www.albawardi.com/en/abgs-annual-iftar-gathering-2026','إفطار مؤسسي سنوي في موقع تراثي'],
  ['صحيفة درة: شركة اليمامة تقيم «ليالي رمضانية» (غبقة)','https://dora.sa/128227','غبقة رمضانية تقيمها شركة سعودية'],
  ['نهج: دليل فعاليات رمضان للشركات في السعودية','https://nahj-ksa.com/resources/ramadan-corporate-event-guide/','صيغ الإفطار والغبقة وتوقيتها وبروتوكولها الثقافي'],
  ['أمانة منطقة الجوف: عن المنطقة ومعالمها','https://amanataljouf.gov.sa/about-alamanah.php?lang=en','قلعة مارد وقصر كاف ومرجع العمارة الشمالية'],
  ['دليل الهويات المعمارية للمملكة (2022): النجدي الشمالي','','الشرفات المسننة والطرمة والشريط المثلث وألوان RAL']
 ],
 aerial:'rm-aerial', detail:'rm-detail', tour:'rm-tour', prod:'rm-production',
 mods:[
 {id:'rm-gate', name:'بوابة الطرمة', en:'TURMAH GATE', W:700,D:350,H:520, cap:'استقبال 40 ضيفًا في الدقيقة', staff:2, days:2, panel:[570,198,400,132],
  desc:'برجان مسننان على قاعدة حجرية، وطرمة خشبية بارزة، وباب نجدي داكن بإطار، وهلال نحاسي، وفوانيس وسجادة سدو. لوحة الشعار المشترك فوق الباب.',
  c:[['البرج الأيمن','TOWER R',0,0,0,200,200,520,'PLY FRAME, STONE BASE RAL 7001 H180 + MUD PLASTER RAL 1001'],['البرج الأيسر','TOWER L',500,0,0,200,200,520,'PLY FRAME, STONE BASE RAL 7001 H180 + MUD PLASTER RAL 1001'],['جدار الباب','DOOR WALL',200,40,0,300,30,480,'MUD PLASTER RAL 1002, CRENELLATION RAL 9002'],['الباب','DOOR LEAVES',250,60,0,200,10,260,'DARK TIMBER RAL 8029 + RAL 2001 PATTERN'],['لوحة الشعار','LOGO PANEL',225,55,300,250,5,70,'FOREX 10mm UV PRINT'],['الطرمة','TURMAH BOX',40,-40,260,120,40,120,'PERFORATED TIMBER RAL 8008'],['سجادة سدو','SADU RUG',250,120,0,200,200,1,'SADU RUG 200x200']]},
 {id:'rm-iftar', name:'سفرة الإفطار (منفصلة)', en:'IFTAR SUFRA · SEPARATED', W:1200,D:800,H:450, cap:'60 صائمًا: سفرة للرجال وسفرة للنساء', staff:6, days:2, panel:[588,250,326,101],
  desc:'جدار خلفي نجدي شمالي بنوافذ ومصاريع وطرمة، وسفرتان أرضيتان على السدو يفصل بينهما ساتر خشبي ونخيل، وفوانيس معلقة وهلال.',
  c:[['الجدار الخلفي','BACK WALL',0,0,0,1200,40,420,'STONE BASE RAL 7001 + PLASTER RAL 1001, BAND RAL 9002'],['الطرمة','TURMAH',520,-50,230,160,50,160,'PERFORATED TIMBER RAL 8008'],['لوحة الشعار','LOGO PANEL',450,40,320,300,5,100,'FOREX 10mm UV PRINT'],['سفرة الرجال','MEN SUFRA',650,250,0,450,120,30,'FLOOR SUFRA + SADU CUSHIONS'],['سفرة النساء','WOMEN SUFRA',100,250,0,450,120,30,'FLOOR SUFRA + SADU CUSHIONS'],['ساتر فاصل','DIVIDER SCREEN',580,150,0,40,600,180,'TIMBER LATTICE + PALMS']]},
 {id:'rm-ghabqa', name:'مجلس الغبقة للرجال', en:'MEN GHABQA MAJLIS', W:600,D:500,H:400, cap:'20 رجلًا', staff:2, days:2, panel:[655,237,374,120],
  desc:'جدار على شكل L بشرفات وشريط مثلث ومشكاوات بالفوانيس، ومجلس سدو على شكل U، والحكواتي، وطاولتا كيرم ودومينو، والقهوة.',
  c:[['الجدار L','L-WALL',0,0,0,600,30,400,'PLASTER RAL 1001, CRENELLATION RAL 9002'],['المجلس U','U MAJLIS',60,150,0,480,300,45,'SADU CUSHIONS RAL 2001/RED/BLACK'],['لوحة الشعار','LOGO PANEL',200,30,300,200,5,80,'FOREX 10mm UV PRINT']]},
 {id:'rm-ghabqaw', name:'مجلس الغبقة للنساء', en:'WOMEN GHABQA MAJLIS', W:600,D:500,H:400, cap:'20 امرأة', staff:2, days:2, panel:[683,248,421,159],
  desc:'مجلس مستقل للنساء بالهوية نفسها: قهوة وحنّاء وألعاب شعبية وحكايات، بعيدًا عن مجلس الرجال.',
  c:[['الجدار L','L-WALL',0,0,0,600,30,400,'PLASTER RAL 1001, CRENELLATION RAL 9002'],['المجلس U','U MAJLIS',60,150,0,480,300,45,'SADU CUSHIONS'],['لوحة الشعار','LOGO PANEL',200,30,300,200,5,80,'FOREX 10mm UV PRINT']]},
 {id:'rm-turmah', name:'جدار الطرمة للتصوير', en:'TURMAH PHOTO WALL', W:400,D:200,H:340, cap:'60 صورة في الساعة', staff:1, days:1, panel:[283,250,249,120],
  desc:'جدار بتسنين متدرج في الأركان، وطرمة مضاءة من الخلف في الوسط، ومقعد بوسائد سدو، وفوانيس.',
  c:[['الجدار','WALL',0,0,0,400,30,340,'PLASTER RAL 1001, CORNER CRENELLATION'],['الطرمة المضاءة','BACKLIT TURMAH',120,-50,120,160,50,180,'TIMBER RAL 8008 + LED BACKLIGHT'],['المقعد','BENCH',80,80,0,240,60,45,'TIMBER + SADU CUSHIONS'],['لوحة الشعار','LOGO PANEL',30,30,250,140,5,60,'FOREX 10mm UV PRINT']]},
 {id:'rm-sallah', name:'ركن سلة الخير', en:'CHARITY BASKET CORNER', W:600,D:250,H:400, cap:'300 سلة في الأمسية: محطة للرجال ومحطة للنساء', staff:6, days:1, panel:[573,241,407,125],
  desc:'كاونتر بقاعدة حجرية وسطح خشبي، وجدار خلفي مسنن بطرمة، ورفوف ولوحة تقدّم. محطتا تجهيز منفصلتان للرجال والنساء.',
  c:[['الكاونتر','COUNTER',50,120,0,500,80,100,'STONE BASE RAL 7001 + TIMBER TOP RAL 8008'],['الجدار الخلفي','BACK WALL',0,0,0,600,30,400,'PLASTER RAL 1002 + CRENELLATION'],['لوحة الشعار','LOGO PANEL',175,30,280,250,5,70,'FOREX 10mm UV PRINT']]}
 ]});
