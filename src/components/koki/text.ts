/** Everything Koki says, in both languages. Lines are about Koki or about using the site, never claims about Zuhair's work.
    `{x}` placeholders are filled in by the engine. Pools are picked from at random. */
export type L = { en: string; ar: string };
export type Lang = "en" | "ar";
export type Pool = L[];

const P = (...rows: [string, string][]): Pool => rows.map(([en, ar]) => ({ en, ar }));

export const T = {
  label: { en: "Koki, the site robot. Tap for a move, double-tap to make him follow you, drag to move him", ar: "كوكي، روبوت الموقع. اضغطه لحركة، واضغطه مرتين ليتبعك، واسحبه لتحريكه" },

  hello: P(
    ["Hi! I'm Koki 👋 Koki10 to my friends.", "أهلًا! أنا كوكي 👋 وأصدقائي ينادونني Koki10."],
  ),
  morning: P(["Good morning! ☕ Coffee first, then portfolios.", "صباح الخير! ☕ القهوة أولًا، بعدين البورتفوليو."]),
  afternoon: P(["Good afternoon! Perfect time for a tour.", "مساء النور! وقت مثالي لجولة."]),
  evening: P(["Good evening! 🌆 Let me show you around.", "مساء الخير! 🌆 خليني أفرّجك على المكان."]),
  night: P(["Up late? Me too 🌙", "سهران؟ وأنا هم 🌙"]),
  returning: P(
    ["Welcome back! Visit #{n} 🎉", "أهلًا بعودتك! هذه زيارتك رقم {n} 🎉"],
    ["You came back! Visit #{n}. I knew you would 🥹", "رجعت! زيارة رقم {n}. كنت أعرف أنك سترجع 🥹"],
  ),
  hint: P(
    ["Tap me for a move. I know 100! Double-tap and I'll follow you.", "اضغطني لأريك حركة، أعرف 100! واضغطني مرتين وأتبعك."],
    ["Psst: drag me anywhere. Press ⌘K for my menu.", "بسّ: اسحبني لأي مكان. واضغط ⌘K لقائمتي."],
  ),

  sections: {
    top: P(["Back at the top. Hello again!", "رجعنا للأعلى. أهلًا من جديد!"], ["The hero section. I'm the real hero though 🦸", "قسم البطل. بس البطل الحقيقي أنا 🦸"]),
    experience: P(
      ["Here's where Zuhair has worked. I put on a tie for this 👔", "هنا الأماكن التي عمل فيها زهير. لبست ربطة عنق لأجلها 👔"],
      ["Serious section. Serious tie.", "قسم جدّي، وربطة عنق جدّية."],
      ["Look at all those roles!", "شوف كل هذه الأدوار!"],
    ),
    about: P(
      ["Meet the human behind the code 📖", "تعرّف على الإنسان خلف الكود 📖"],
      ["Story time! I brought a book.", "وقت الحكاية! جبت معي كتاب."],
    ),
    anatomy: P(
      ["This is how he builds, step by step. Glasses on 🤓", "هكذا يبني، خطوة بخطوة. لبست نظارتي 🤓"],
      ["My favourite part: the engineering.", "قسمي المفضل: الهندسة."],
      ["Watch the steps change as you scroll.", "راقب الخطوات تتغير وأنت تنزل."],
    ),
    skills: P(
      ["His toolbox. Mine is just this wrench 🔧", "هذه أدواته. أما أنا فعندي هذا المفتاح 🔧"],
      ["So many tools. I only know beep and boop.", "أدوات كثيرة. أنا أعرف بيب وبوب فقط."],
    ),
    projects: P(
      ["Detective mode 🔍 Pick a product to look inside.", "وضع المحقق 🔍 اختر منتجًا لترى ما بداخله."],
      ["Click the tabs! Each one has its own diagram.", "اضغط على التبويبات! لكل واحد مخطط خاص."],
    ),
    contact: P(
      ["Say hello! I'll deliver it myself ✉️", "قل مرحبًا! سأوصل رسالتك بنفسي ✉️"],
      ["The best section. Tap the email to copy it.", "أحلى قسم. اضغط على الإيميل لتنسخه."],
    ),
  } as Record<string, Pool>,

  hover: {
    phone: P(["That phone has all his app icons on it!", "هذا الهاتف عليه كل أيقونات تطبيقاته!"], ["I tried to install myself on that phone. No luck.", "حاولت أثبّت نفسي على هذا الهاتف. ما صار."]),
    tab: P(["Ooh, that one looks interesting.", "أوه، هذا يبدو مثيرًا."], ["Click it, click it!", "اضغطه، اضغطه!"]),
    skill: P(["Hover all of them, I dare you.", "مرّر على كلها، أتحداك."], ["That's a lot of tools.", "هذه أدوات كثيرة."]),
    xp: P(["Every card is a chapter.", "كل كرت هو فصل."], ["Real teams, real products.", "فرق حقيقية، منتجات حقيقية."]),
    email: P(["Tap it and I'll celebrate.", "اضغطه وأنا أحتفل."], ["Emails make me happy 💌", "الإيميلات تفرّحني 💌"]),
    github: P(["GitHub! Where the code lives.", "GitHub! بيت الكود."], ["Go peek at the repos.", "روح بصبص على الريبوهات."]),
    linkedin: P(["LinkedIn! Very professional. Let me fix my tie.", "LinkedIn! رسمي جدًا. خليني أعدّل ربطتي."]),
    cv: P(["That's the CV! Right there 👉", "هذه السيرة الذاتية! هناك بالضبط 👉"], ["Download it. You know you want to.", "نزّلها. أنت تعرف أنك تريد."]),
    lang: P(["Switching language? I speak both!", "تبدّل اللغة؟ أنا أحكي الاثنتين!"]),
    index: P(["Open one! There's more inside.", "افتح واحد! في أشياء أكثر بالداخل."]),
    chip: P(["{x}! Nice.", "{x}! حلو."], ["Ah, {x}. Classic.", "آه، {x}. كلاسيكي."]),
    nav: P(["Shortcut! I like shortcuts.", "اختصار! أحب الاختصارات."]),
  } as Record<string, Pool>,

  project: P(
    ["{x}! {y}. Look at that diagram.", "{x}! {y}. شوف هذا المخطط."],
    ["Ooh, {x}. Lots of moving parts in there.", "أوه، {x}. فيه أجزاء كثيرة تتحرك."],
    ["{x}. Read the capabilities, they're good.", "{x}. اقرأ القدرات، حلوة."],
  ),
  idx: P(["{x}, opened! 📂", "{x}، انفتح! 📂"], ["Peeking inside {x}…", "أبصبص داخل {x}…"]),

  muse: P(
    ["I wonder if robots dream of electric sheep 🐑", "أتساءل هل الروبوتات تحلم بخراف كهربائية 🐑"],
    ["Fun fact: I'm not a picture. I'm drawn with math (SVG).", "معلومة: أنا لست صورة، أنا مرسوم بالرياضيات (SVG)."],
    ["I weigh almost nothing. Fast sites are happy sites.", "وزني تقريبًا صفر. المواقع السريعة مواقع سعيدة."],
    ["Beep. Just checking my battery. 87%. We're good.", "بيب. أفحص بطاريتي. 87٪. تمام."],
    ["Is it just me or is this site really smooth?", "هل أنا فقط أم الموقع سلس جدًا؟"],
    ["Try dragging me somewhere new.", "جرّب تسحبني لمكان جديد."],
    ["I practise my moves when nobody's looking.", "أتمرن على حركاتي لما محد يشوفني."],
    ["Do you like my thruster? I polished it.", "عجبك محرّكي؟ لمّعته اليوم."],
    ["Fun fact: my name has two Ks. Twice the K.", "معلومة: اسمي فيه حرفين K. ضعف الـK."],
    ["If you see a star ⭐, tap it. I'll catch it.", "إذا شفت نجمة ⭐ اضغطها، وأنا أمسكها."],
    ["I'd shake your hand, but… arms.", "كان صافحتك، بس… يديّ صغار."],
    ["Scroll, click, explore. I'll keep up.", "انزل، اضغط، استكشف. أنا وراك."],
    ["Robots can't drink coffee. I hold it for the vibes ☕", "الروبوت ما يشرب قهوة. أمسكها للأجواء ☕"],
    ["My antenna picks up good vibes only 📡", "إريلي يلقط الطاقة الإيجابية بس 📡"],
    ["Sometimes I just float here and think about CSS.", "أحيانًا أطفو هنا وأفكر بالـCSS."],
    ["I'm 100% bug free. Mostly. Probably.", "أنا خالي من الأخطاء 100٪. غالبًا. يمكن."],
    ["You've seen {x}/100 of my moves.", "شفت {x} من أصل 100 من حركاتي."],
    ["Stars caught so far: {y} ⭐", "النجوم التي أمسكناها: {y} ⭐"],
    ["You've scrolled about {z} screens. Impressive!", "نزلت تقريبًا {z} شاشات. ممتاز!"],
    ["Hmm hmm hmm ♪ just humming.", "همم همم ♪ أدندن بس."],
  ),
  museNight: P(["*yawn* it's late…", "*تثاؤب* الوقت متأخر…"], ["My nightcap is very comfy 🌙", "طاقية نومي مريحة جدًا 🌙"]),
  museMorning: P(["Morning energy! ⚡", "طاقة الصباح! ⚡"]),

  move: { en: "#{n} {x} · {y}/100", ar: "#{n} {x} · {y}/100" },
  allMoves: P(["You've seen all 100 moves! You're officially my best friend 🏆", "شفت كل الـ100 حركة! رسميًا صرت أعزّ أصدقائي 🏆"]),

  grab: P(["Wheee! 🎢", "ووووي! 🎢"], ["Up we go!", "نطير!"], ["Where are we going?", "وين رايحين؟"]),
  drop: P(["Thanks for the ride!", "شكرًا على التوصيلة!"], ["Nice spot. I'll stay a bit.", "مكان حلو. راح أقعد شوية."], ["Again! Again!", "مرة ثانية! مرة ثانية!"]),
  dizzy: P(["Everything is spinning… 😵‍💫", "كل شي يدور… 😵‍💫"], ["Whoa… which way is up?", "يا ساتر… وين الفوق؟"]),
  love: P(["Aww, I like you too 🥰", "أوو، وأنا أحبك أيضًا 🥰"], ["Hehe, more pats please!", "هههه، دلّلني أكثر!"]),
  whoa: P(["Whoa, slow down!", "على مهلك!"], ["Speedy scroller!", "شنو هالسرعة!"]),
  wake: P(["I'm awake! I'm awake!", "صحيت! صحيت!"], ["Wasn't sleeping. Just resting my eyes.", "ما كنت نايم. بس أريّح عيوني."]),
  dream: P(["💭 ⚡🔋⚡", "💭 ⚡🔋⚡"], ["💭 zZz… beep…", "💭 زززز… بيب…"]),
  copied: P(["Copied! Paste it into your mail app.", "تم النسخ! الصقه في تطبيق البريد."]),
  copyAny: P(["Copied something? Good taste 😎", "نسخت شي؟ ذوقك حلو 😎"]),
  cv: P(["CV downloading. Good choice!", "السيرة الذاتية قيد التنزيل. اختيار موفق!"]),
  select: P(["Reading closely? 🧐", "تقرأ بتركيز؟ 🧐"], ["Ooh, highlighting things.", "أوه، تحدد كلام."]),
  back: P(["Welcome back! I missed you 🥹", "رجعت! اشتقت لك 🥹"], ["You're back! I kept your seat warm.", "رجعت! حافظت لك على مكانك."]),
  leave: P(["Don't go! 🥺", "لا تروح! 🥺"], ["Wait, come back!", "انتظر، ارجع!"]),
  offline: P(["Uh oh, we're offline 📡", "أوه، انقطع الإنترنت 📡"]),
  online: P(["Back online! Phew.", "رجع الإنترنت! الحمد لله."]),
  resize: P(["Whoa, the world just changed size!", "يا ساتر، العالم تغيّر حجمه!"]),
  bottom: P(["You made it to the end! 🎉", "وصلت للنهاية! 🎉"]),
  name: P(["You typed my name! 🥰", "كتبت اسمي! 🥰"]),
  clicks: P(["OK OK, I'm getting dizzy!", "خلاص خلاص، دخت!"]),

  follow: P(["Following you! Double-tap me to stop.", "أتبعك! اضغطني مرتين لأوقف."]),
  unfollow: P(["OK, I'll hang out here.", "تمام، راح أبقى هنا."]),
  starSpot: P(["A star! Tap it, quick! ⭐", "نجمة! اضغطها بسرعة! ⭐"]),
  starGot: P(["Caught it! ⭐ ×{n}", "مسكتها! ⭐ ×{n}"]),
  starCrown: P(["5 stars! I earned a crown 👑", "5 نجوم! استحقيت تاج 👑"]),
  starMiss: P(["Aww, it got away.", "أوه، هربت."]),
  soundOn: P(["Beep boop! Sound on 🔊", "بيب بوب! الصوت شغّال 🔊"]),
  soundOff: P(["Shh. Quiet mode 🔇", "شششش. الوضع الصامت 🔇"]),
  nap: P(["Nap time. Wake me up anytime.", "وقت القيلولة. صحّني متى ما تريد."]),
  shown: P(["I'm back! Did you miss me?", "رجعت! اشتقت لي؟"]),
  point: P(["Right here! 👉", "هنا بالضبط! 👉"]),
  sit: P(["Mind if I sit here?", "تسمح أقعد هنا؟"], ["Nice view from up here.", "المنظر حلو من هنا."], ["Taking a little break.", "استراحة صغيرة."]),
};

export const PALETTE = {
  en: { group: "Koki", move: "Koki: surprise me", moveHint: "100 moves", dance: "Koki: dance!", follow: "Koki: follow my cursor", star: "Koki: play catch the star", sound: "Koki: sound on / off", nap: "Koki: take a nap", hide: "Koki: hide / show" },
  ar: { group: "كوكي", move: "كوكي: فاجئني", moveHint: "100 حركة", dance: "كوكي: ارقص!", follow: "كوكي: اتبع المؤشر", star: "كوكي: لعبة النجمة", sound: "كوكي: تشغيل / إيقاف الصوت", nap: "كوكي: نام شوية", hide: "كوكي: إخفاء / إظهار" },
};

export const pick = (pool: Pool, lang: Lang, vars: Record<string, string | number> = {}) => {
  const row = pool[Math.floor(Math.random() * pool.length)];
  return fill(row[lang], vars);
};
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k) => String(vars[k] ?? ""));
