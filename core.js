/* =========================================================================
   Prompt Engineer - core engine, shared by the desktop app (index.html)
   and the mobile app (mobile/index.html). No DOM work happens here at load.
   It reads the app's own globals at call time: LANG, t, tx, FLAGS,
   TARGET_MODEL, MANUAL_VARS, ADDED_SKILLS, CURRENT and readV().
   Edit it here; build/sync-mobile.mjs copies it into mobile/.
   ========================================================================= */

/* ================= Tonal / format maps ================= */
const TONE = {
  pro:['احترافي ورسمية','professional and formal'],
  friendly:['ودّي وقريب','friendly and approachable'],
  edu:['تعليمي مبسّط','educational and easy to understand'],
  creative:['إبداعي وملهم','creative and inspiring'],
  concise:['مختصر ومباشر','concise and direct'],
  sales:['مقنع وتسويقي','persuasive and marketing-oriented'],
  sci:['علمي دقيق','scientific and precise'],
  academic:['أكاديمي ودقيق الاستشهاد','academic and rigorously cited'],
  witty:['ساخر ذكي ولطيف','witty, humorous and light-hearted'],
  motivate:['تحفيزي وملهِم','motivational and inspiring'],
  literary:['أدبي شاعري','literary and poetic'],
  convo:['حواري مهذّب','conversational and polite'],
  doc:['توثيقي وتقريري','documentary and report-like'],
  optimistic:['متفائل','optimistic'],
  playful:['مرح وخفيف','playful and light'],
  empathy:['متعاطف ودود','empathetic and supportive'],
  bold:['جريء وحاسم','bold and decisive'],
  support:['داعم ومشجّع وبناء','supportive, encouraging and constructive'],
  refuse:['رافض حازم مع تقدير السبب','firmly refusing while acknowledging the reason'],
  object:['معترض يطرح حجّة ويصمد على رأيه','objecting with a reasoned argument and holding the position'],
  endorse:['مؤيّد يدافع عن رأيه بأدلّة','endorsing and defending the view with supporting reasons']
,  historic:['سرد تاريخي موثّق بالحقبة والأحداث','historical, grounded in a period and its events'],
  critical:['تحليل نقدي يوازن بين الإيجابيات والسلبيات','critical analysis balancing strengths and weaknesses'],
  neutral:['محايد وموضوعي بلا انحياز','neutral and objective, without bias'],
  philosophical:['تأمّل فلسفي عميق في المعنى والوجود','deep philosophical reflection on meaning and existence'],
  skeptical:['استقصائي متشكك يختبر كل افتراض','skeptical inquiry that tests every assumption'],
  socratic:['أسئلة سقراطية متدرجة تقود إلى الفهم','Socratic questioning that leads the learner to understanding'],
  directive:['توجيهي مباشر بالأوامر والخطوات','directive, command-style instructions'],
  diplomatic:['دبلوماسي مهذّب ومحايد يحفظ ماء الوجه','diplomatic, courteous and neutral, saving face'],
  legal:['لغة قانونية رسمية ودقيقة المصطلح','formal legal language with precise terminology'],
  practical:['عملي تطبيقي بخطوات تنفيذية واضحة','practical and applied, with clear executable steps'],
  negotiation:['تفاوضي استراتيجي يوازن بين المصالح','strategic negotiation balancing the interests of all sides'],
  promo:['ترويجي تسويقي بصياغة جذابة','promotional marketing copy written to persuade'],
  simple:['مبسّط جدًا بلا مصطلحات معقّدة','very simple, free of complex jargon'],
  spontaneous:['عفوي وتلقائي كأنه يُكتب لحظة بلحظة','spontaneous, written on the spot without polish'],
  podcast:['حوار بودكاست بين مقدم ومضيف','podcast dialogue between a host and a guest'],
  news:['صحفي إخباري بلغة عاجلة ودقيقة','news-reporting style, urgent and factual'],
  narrative:['سرد قصصي متصل الأحداث والشخصيات','connected narrative storytelling with characters and events'],
  dramatic:['درامي مشوّق مليء بالإيقاع والتوتر','dramatic and suspenseful, full of rhythm'],
  heritage:['تراثي فصيح يستحضر الحكمة الكلاسيكية','classical heritage evoking timeless wisdom'],
  futuristic:['مستقبلي حالم برؤية خيالية','dreamlike futuristic vision'],
  mystery:['غامض ومثير يخلق توترًا متصاعدًا','mysterious and intriguing, building tension'],
  advisory:['إرشادي ناصح يقدّم توجيهًا واضحًا','advisory and instructive guidance'],
  calm:['هادئ ومطمئن يخفض التوتّر','calm and reassuring, easing tension'],
  warning:['تحذيري حاسم لا يحتمل التأويل','firm warning that leaves no room for interpretation'],
  cautious:['واقعي حذر لا يبالغ ولا يهوين','cautious realism that neither exaggerates nor softens'],
  pessimistic:['تشاؤمي يتوقع الأسوأ ويذكر المخاطر','pessimistic, expecting the worst and naming the risks']
};

const FMT = {
  md:['Markdown','Markdown'], bullets:['قائمة نقطية','bullet points'], table:['جدول','table'],
  json:['JSON صالح فقط','valid JSON only'], code:['كود برمجي','code'], para:['فقرات نصية','paragraphs'],
  img:['صورة مولّدة أو وصف صورة دقيق جاهز للتوليد','a generated image, or a precise image-ready description'],
  html:['صفحة HTML جاهزة مع CSS','a ready HTML page with CSS'],
  csv:['ملف CSV (قيم مفصولة بفواصل)','a CSV file (comma-separated values)'],
  sql:['استعلام SQL','a SQL query'],
  email:['إيميل جاهز للإرسال','a ready-to-send email'],
  script:['نص/سكربت (سيناريو) مكتوب','a written script / screenplay'],
  slides:['بنية عرض تقديمي شريحة بشريحة','a slide-by-slide presentation outline'],
  pdf:['تقرير رسمي منسّق جاهز للطباعة','a formal, print-ready structured report']
,  mermaid:['مخطط بصيغة Mermaid الجاهزة للعرض','a ready-to-render Mermaid diagram'],
  mindmap:['خريطة ذهنية هرمية','a hierarchical mind map'],
  timeline:['خط زمني مرتب بالتسلسل الزمني','a chronological timeline'],
  tree:['هيكل شجري متفرّع','a branching tree structure'],
  qa:['أسئلة وأجوبة مرقّمة','numbered question and answer pairs'],
  tasks:['قائمة مهام بعلامات إنجاز','a task list with checkboxes'],
  dialogue:['سيناريو حواري بين شخصيات','a dialogue script between characters'],
  cli:['أوامر طرفية جاهزة للنسخ','ready-to-paste CLI commands'],
  yaml:['صيغة YAML صالحة فقط','valid YAML only'],
  xml:['صيغة XML صالحة فقط','valid XML only'],
  actionplan:['خطة عمل مرقّمة بمسؤول وموعد','a numbered action plan with owner and deadline'],
  comparison:['مقارنة شاملة في جدول','a full side-by-side comparison table'],
  swot:['تحليل SWOT في أربعة أرباع','a four-quadrant SWOT analysis'],
  execsummary:['ملخص تنفيذي في صفحة واحدة','a one-page executive summary'],
  minutes:['محضر اجتماع بنقاط وقرارات','meeting minutes with points and decisions'],
  flashcards:['بطاقات استذكار وجه/ظهر','front/back flashcards'],
  quiz:['اختبار قصير مع الإجابات النموذجية','a short quiz with model answers'],
  paper:['ورقة بحثية بعناوين ومراجع','a research paper with headings and references'],
  thread:['سلسلة تغريدات مرقّمة','a numbered tweet thread'],
  duo:['حوار ثنائي متناوب بين طرفين','a two-person back-and-forth dialogue'],
  adcopy:['نص إعلاني قصير مع دعوة للإجراء','short ad copy with a call to action'],
  socialpost:['منشور تواصل اجتماعي','a social media post']
};

const LEN_AR={short:'100–150 كلمة (مختصر دون حشو)',medium:'300–500 كلمة',long:'600–1000 كلمة',deep:'مفصّل وشامل دون حد أقصى'};

const LEN_EN={short:'100–150 words, concise with no filler',medium:'300–500 words',long:'600–1000 words',deep:'comprehensive and detailed with no length cap'};

/* ================= Presets ================= */
const PRESETS = [
{name:['مقال/محتوى','Article / Content'],cat:'writing', set:{
  task:['اكتب لي محتوى [الموضوع] وجعل القارئ لا يستطيع التوقف قبل النهاية','Write me content about [topic] that the reader cannot stop before the end'],
  role:['كاتب محتوى خبير ومحرر لغوي','Expert content writer and copy editor'],
  audience:['قراء مهتمون بموضوع المقال','Readers interested in this topic'],
  tone:['pro'], fmt:['md'], length:'long',
  constraints:['ابدأ بجملة خطاف قوية\nاستخدم عناوين فرعية واضحة\nأضف أمثلة واقعية من الحياة\nاختم بخلاصة عملية ودعوة لاتخاذ إجراء',
'Start with a strong hook\nUse clear subheadings\nAdd real-life examples\nEnd with an actionable takeaway'],
  avoid:['لا تستخدم مقدمات مكررة مثل "في عالم اليوم"\nلا تختلق إحصاءات أو مصادر\nلا تطنب في المديح',
         'No clichéd intros like "In today\'s world"\nNever invent statistics or sources\nNo empty praise'],
  flags:{ask:true,self:true}}},
{name:['برمجة','Coding'],cat:'productivity', set:{
  task:['اكتب دالة [المهمة] في [اللغة] مع معالجة الأخطاء والاختبارات','Write a function for [task] in [language] with error handling and tests'],
  role:['مهندس برمجيات خبير يكتب كودًا نظيفًا وموثوقًا','Senior software engineer writing clean, reliable code'],
  audience:['مطوّرون يصونون الكود','Developers who will maintain the code'],
  tone:['sci'], fmt:['code','md'], length:'medium',
  constraints:['اشرح المنهجية أولًا بإيجاز ثم قدّم الكود\nاكتب تعليقات توضيحية داخل الكود\nاذكر المكتبات المستخدمة\nاقترح اختبارات للدالة',
'Briefly explain the approach, then give the code\nAdd clarifying comments in the code\nList the libraries used\nSuggest tests for the function'],
  avoid:['لا تعطِ كودًا غير مُختبَر نظريًا\nلا تتجاهل معالجة الأخطاء\nلا تستخدم مكتبات متوقفة عن الدعم',
         'Do not return theoretically untested code\nDo not skip error handling\nNo deprecated libraries'],
  flags:{ask:true,cot:true,self:true}}},
{name:['تحليل بيانات','Data Analysis'],cat:'planning', set:{
  task:['حلّل هذه البيانات [الوصف] واستخرج أهم ثلاث رؤى مع توصيات','Analyze this dataset [description] and extract the top three insights with recommendations'],
  role:['محلل بيانات استشاري يستخرج الرؤى من الأرقام','Consulting data analyst who extracts insights from numbers'],
  audience:['فريق الإدارة وصناع القرار','Leadership and decision makers'],
  tone:['sci'], fmt:['md','table'], length:'medium',
  constraints:['اعرض الأرقام في جدول تجميعي\nاستخرج 3 رؤى رئيسية مع تفسير كل منها\nميّز بين الارتباط والسببية\nاختم بتوصيات قابلة للتنفيذ',
'Present the numbers in a summary table\nExtract 3 key insights and explain each\nDistinguish correlation from causation\nEnd with actionable recommendations'],
  avoid:['لا تخلط بين المتوسط والوسيط\nلا تقدم استنتاجات بلا دليل',
         'Do not confuse mean with median\nNo conclusions without evidence'],
  flags:{ask:true,cot:true,self:true}}},
{name:['تسويق وإعلان','Marketing'],cat:'marketing', set:{
  task:['اكتب نصًا إعلانيًا لمنتج [المنتج] يخاطب [الجمهور] من نقطة ألمه الحقيقية','Write ad copy for [product] targeting [audience] starting from their real pain point'],
  role:['مدير تسويق رقمي يكتب نصوصًا إعلانية فائقة الإقناع','Digital marketing manager writing highly persuasive ad copy'],
  audience:['عملاء محتملون لا يعرفون المنتج','Potential customers who do not know the product'],
  tone:['sales'], fmt:['bullets'], length:'medium',
  constraints:['ابدأ بمشكلة العميل وليس بالمنتج\nاستخدم إثباتًا اجتماعيًا أو رقمًا داعمًا\nاكتب 3 نسخ إعلانية بطول مختلف\nأضف CTA واضحًا',
'Start with the customer problem, not the product\nUse social proof or a supporting number\nWrite 3 ad variants of different lengths\nAdd a clear CTA'],
  avoid:['لا تستخدم وعودًا مبالغًا فيها\nلا تستخدم عبارات فارغة مثل "جودة عالية"',
         'No exaggerated promises\nNo empty phrases like "high quality"'],
  flags:{self:true,few:true}}},
{name:['تلخيص','Summarize'],cat:'writing', set:{
  task:['لخّص النص التالي في خمس نقاط واضحة مع سطر خلاصة واحد في الأعلى','Summarize the following text into five clear bullets plus a one-line takeaway at the top'],
  role:['محضر ملخصات دقيق يلتقط الأفكار الجوهرية فقط','Precise summarizer capturing only the core ideas'],
  audience:['قارئ يريد الفكرة خلال دقيقة','A reader who wants the idea in one minute'],
  tone:['concise'], fmt:['bullets','md'], length:'short',
  constraints:['لخّص في 5 نقاط كحد أقصى\nحافظ على المصطلحات الأساسية\nأضف سطرًا واحدًا للخلاصة في الأعلى',
'Summarize in at most 5 bullet points\nKeep the key terms\nAdd a one-line takeaway at the top'],
  avoid:['لا تضف آراءك الشخصية\nلا تكرر نفس الفكرة بصياغات مختلفة',
         'Do not add personal opinions\nDo not repeat the same idea in different words'],
  flags:{ask:true,self:true}}},
{name:['خطة ودراسة','Study Plan'],cat:'planning', set:{
  task:['صمّم خطة تعلّم [المهارة] لمبتدئ خلال [المدة] مع مخرج واضح لكل مرحلة','Design a learning plan for [skill] for a beginner over [duration] with a clear output per phase'],
  role:['مدرّب وخبير في تخطيط المسارات والتعلم المُحكَم','Coach and expert in planning structured learning paths'],
  audience:['مبتدئ يريد خطة واقعية قابلة للتنفيذ','A beginner wanting a realistic, doable plan'],
  tone:['edu'], fmt:['table','md'], length:'long',
  constraints:['قسّم الخطة إلى مراحل زمنية واضحة\nحدد مدة كل مرحلة ومخرجها\nأضف معيار نجاح لكل مرحلة\nأضف بديلًا في حال تعذر الالتزام',
'Split the plan into clear time phases\nSet the duration and output of each phase\nAdd a success criterion per phase\nAdd a fallback if the schedule slips'],
  avoid:['لا تعطِ جدولًا غير واقعي\nلا تترك مرحلة بلا مخرج ملموس',
         'No unrealistic schedule\nNo phase without a tangible output'],
  flags:{ask:true,cot:true,self:true}}},
{name:['ترجمة احترافية','Translation'],cat:'writing', set:{
  task:['ترجم النص التالي ترجمة تحريرية تحافظ على المعنى والنبرة لا الحرفية','Translate the following text as transcreation: meaning and tone first, not literal words'],
  role:['مترجم محترف متمرس في الترجمة التحريرية لا الحرفية','Professional translator specialized in transcreation, not literal translation'],
  audience:['قارئ أصلي في اللغة الهدف','A native reader of the target language'],
  tone:['pro'], fmt:['para'], length:'medium',
  constraints:['ترجم المعنى لا الكلمات\nحافظ على نبرة النص الأصلية\nوضّح أي تمثيل ثقافي غير مفهوم',
'Translate meaning, not words\nKeep the tone of the original\nClarify cultural references that do not carry over'],
  avoid:['لا تترجم الأسماء والعلامات التجارية\nلا تضف معلومات غير موجودة',
         'Do not translate proper names or brands\nDo not add missing information'],
  flags:{ask:true,self:true}}},
{name:['كتابة إيميل','Email writing'],cat:'writing', set:{
  task:['اكتب إيميلًا إلى [الجهة] بخصوص [الموضوع] يوضّح المطلوب وخطوة تالية واضحة','Write an email to [recipient] about [subject] stating the ask and one clear next step'],
  role:['خبير تواصل أعمال يكتب رسائل واضحة وموجزة','Business communication expert writing clear, concise messages'],
  audience:['زميل أو عميل مشغول يريد الخلاصة أولًا','A busy colleague or client who wants the point first'],
  tone:['pro','concise'], fmt:['email','para'], length:'short',
  constraints:['ابدأ بهدف الرسالة في السطر الأول\nاجعل طلباتك في نقاط مرقّمة\nاختم بخطوة تالية واحدة واضحة\nحافظ على أقل من 150 كلمة',
'Open with the purpose in the first line\nPut your asks in numbered bullets\nEnd with one clear next step\nKeep it under 150 words'],
  avoid:['لا تطبل بلا داعٍ\nلا تكتب فقرات طويلة','No flattery without reason\nNo long paragraphs'],
  flags:{ask:true,self:true,direct:true}}},
{name:['منشور سوشيال ميديا','Social media post'],cat:'marketing', set:{
  task:['اكتب منشورًا لمنصة [المنصة] عن [الموضوع] بخطاف قوي وهاشتاقات مناسبة','Write a post for [platform] about [topic] with a strong hook and relevant hashtags'],
  role:['صانع محتوى سوشيال يعرف خوارزميات المنصات','Social content creator who knows platform algorithms'],
  audience:['متابعون يمرّون بسرعة في الخلاصة','Followers scrolling fast in the feed'],
  tone:['creative','friendly'], fmt:['bullets'], length:'short',
  constraints:['اكتب 3 نسخ: طويلة، متوسطة، قصيرة\nأضف هاشتاقات مناسبة (5–8)\nابدأ بخطاف في أول سطر\nأضف CTA واضحًا',
'Write 3 variants: long, medium, short\nAdd 5–8 relevant hashtags\nHook the reader in line one\nAdd a clear CTA'],
  avoid:['لا تستخدم أكثر من 8 هاشتاقات\nلا تشتّت الرسالة','No more than 8 hashtags\nNo mixed message'],
  flags:{self:true,alts:true}}},
{name:['سكربت فيديو','Video script'],cat:'media', set:{
  task:['اكتب سكربت فيديو مدته [المدة] عن [الموضوع] بصيغة خطاف ثم محتوى ثم دعوة لإجراء','Write a [duration] video script about [topic] structured as hook, content, call to action'],
  role:['كاتب سكربتات فيديو يحفظ المشاهد من التشتّت','Video scriptwriter who keeps viewers hooked'],
  audience:['مشاهد لا يتجاوز الثواني الأولى','A viewer who does not survive the first seconds'],
  tone:['creative','playful'], fmt:['script'], length:'medium',
  constraints:['صيغة: خطاف / محتوى / CTA\nاكتب تعليمات المشهد بين قوسين\nجمل قصيرة تناسب القراءة الصوتية\nحدد الزمن التقريبي لكل قسم',
'Format: hook / content / CTA\nPut stage directions in brackets\nShort sentences suited for voice-over\nAdd approximate timing per section'],
  avoid:['لا تبدأ بمقدمة طويلة\nلا تكتب نصًا يصعب نطقه','No long intro\nNo tongue-twisting lines'],
  flags:{ask:true,cot:false,self:true}}},
{name:['توليد أفكار','Brainstorm'],cat:'productivity', set:{
  task:['ولّد عشر أفكار لـ[الموضوع] مع تقييم جدوى لكل فكرة واختيار الأفضل منها','Generate ten ideas for [topic], rate each one for feasibility and pick the best three'],
  role:['ميسّر ورش تفكير ينتج أفكارًا غير مكرّرة','Workshop facilitator producing non-repetitive ideas'],
  audience:['فريق يحتاج قرارات لا قوائم طويلة','A team that needs decisions, not long lists'],
  tone:['creative','optimistic'], fmt:['bullets','table'], length:'medium',
  constraints:['ولّد 10 أفكار على الأقل مع تقييم جدوى 1–5\nصنّفها: سريعة / متوسطة / طويلة المدى\nاختر أفضل 3 وبرّر اختيارك',
'Generate at least 10 ideas rated 1–5 for feasibility\nGroup them: quick / medium / long-term\nPick the best 3 and justify'],
  avoid:['لا تكرر الفكرة نفسها بصياغات\nلا تبالغ في التقييم','No rephrased duplicates\nNo inflated ratings'],
  flags:{cot:true,balanced:true,self:true}}},
{name:['تحليل منافسين','Competitor analysis'],cat:'marketing', set:{
  task:['قارن بين [المنتج] و[المنافس] من حيث السعر والمزايا والجمهور واستخرج الفجوات','Compare [product] with [competitor] on price, features and audience, then extract the gaps'],
  role:['محلل استراتيجي يقارن بإنصاف ويستخلص الفرص','Strategy analyst comparing fairly and extracting opportunities'],
  audience:['صاحب عمل يريد قرارًا لا تقريرًا','A business owner who wants a decision, not a report'],
  tone:['sci','doc'], fmt:['table','md'], length:'long',
  constraints:['قارن في جدول: الأسعار، المزايا، الجمهور، نقاط الضعف\nاستخرج 3 فجوات يمكنك استغلالها\nاختم بخطة تميّز قابلة للتنفيذ',
'Compare in a table: pricing, strengths, audience, weaknesses\nExtract 3 gaps you can exploit\nEnd with an executable differentiator plan'],
  avoid:['لا تفترض أرقامًا غير مؤكدة\nلا تتحيز لطرف','No unverified numbers\nNo bias toward one side'],
  flags:{ask:true,sources:true,alts:true}}},
{name:['أوصاف منتجات SEO','Product descriptions'],cat:'marketing', set:{
  task:['اكتب وصفًا لمنتج [المنتج] يبرز الفائدة الأساسية ويحسّن الظهور في البحث','Write a product description for [product] that highlights its core benefit and is search friendly'],
  role:['كاتب أوصاف تجارة إلكترونية يبيع بأسلوب نظيف','E-commerce copywriter who sells without sounding spammy'],
  audience:['متسوّق متردد يقارن قبل الشراء','A hesitant shopper comparing before buying'],
  tone:['sales','friendly'], fmt:['para','bullets'], length:'medium',
  constraints:['عنوان فرعي + فقرة + 4 نقاط مزايا + سطر CTA\nادمج الكلمات المفتاحية بشكل طبيعي\nاخاطب الفائدة لا الصفة',
'Subheadline + paragraph + 4 benefit bullets + CTA line\nWork keywords in naturally\nSell the benefit, not the feature'],
  avoid:['لا تبالغ في الوعود\nلا تكرر الكلمة المفتاحية','No exaggerated promises\nNo keyword stuffing'],
  flags:{self:true,direct:true}}},
{name:['شرح مفهوم معقد','Explain a concept'],cat:'writing', set:{
  task:['اشرح لي مفهوم [المفهوم] بأمثلة من الحياة اليومية وبأبسط طريقة ممكنة','Explain the concept of [concept] to me with everyday examples in the simplest possible way'],
  role:['مدرّب يشفّر المفاهيم الصعبة إلى صور بسيطة','Teacher who decodes hard concepts into simple pictures'],
  audience:['مبتدئ بلا خلفية في الموضوع','A beginner with no background in the topic'],
  tone:['edu','empathy'], fmt:['para','bullets'], length:'medium',
  constraints:['ابدأ بتشبيه من الحياة اليومية\nقدّم مثالًا ملموسًا ثم القاعدة\nاختبر الفهم بسؤالين في النهاية',
'Start with an everyday analogy\nGive a concrete example, then the rule\nCheck understanding with two questions'],
  avoid:['لا تقفز فوق الأساسيات\nلا تستخدم مصطلحات بلا شرح','No skipping the basics\nNo unexplained terms'],
  flags:{simple:true,cot:true,self:true}}},
{name:['رد على عميل','Customer reply'],cat:'writing', set:{
  task:['اكتب ردًا مهذبًا على عميل [المشكلة] اعترف فيها ثم اقترح حلًا وخطوة تالية','Write a polite reply to a customer about [issue]: acknowledge it, then propose a fix and a next step'],
  role:['أخصائي دعم يحول الشكوى إلى ولاء','Support agent turning complaints into loyalty'],
  audience:['عميل غاضب يريد حلًا لا أعذارًا','An upset customer who wants a fix, not excuses'],
  tone:['empathy','support'], fmt:['para'], length:'short',
  constraints:['اعترف بالمشكلة أولًا ثم الحل والجدول الزمني\nاعرض خطوتين واضحتين\nاختم بتعويض مناسب إن لزم',
'Acknowledge first, then the fix and timeline\nOffer two clear steps\nClose with a fair remedy if needed'],
  avoid:['لا تلقِ اللوم على العميل\nلا تعتذر أكثر من مرة واحدة','Do not blame the customer\nDo not apologize more than once'],
  flags:{ask:true,self:true,direct:true}}}
,
{name:['كتابة مقالات','Article writing'],cat:'writing', set:{
  task:['اكتب مقالًا عن [الموضوع] بعناوين فرعية وأمثلة واقعية ودعوة واضحة لاتخاذ إجراء','Write an article about [topic] with subheadings, real examples and a clear call to action'],
  role:['صحفي وكاتب مقالات يحوّل الفكرة إلى نص مقروء ومقنع','Journalist who turns an idea into a readable, persuasive piece'],
  audience:['قارئ عادي يتصفح بسرعة ولا يملك وقتًا طويلًا','A casual reader who skims fast and has little time'],
  tone:['pro','friendly'], fmt:['md'], length:'deep',
  constraints:['اكتب عنوانًا رئيسيًا وأربعة عناوين فرعية على الأقل\nابدأ بمقدمة تجذب الانتباه في سطرين\nادعم كل رأي بمثال واقعي أو رقم موثّق\nاختم بخلاصة عملية ودعوة لإجراء واضح',
'Write a main title plus at least four subheadings\nOpen with a two-line attention-grabbing intro\nSupport every claim with a real example or a cited number\nEnd with a practical summary and a clear call to action'],
  avoid:['لا تبدأ بمقدمة عامة مكرّرة\nلا تخترع إحصاءات أو مصادر\nلا تطلّ بلا معلومة جديدة',
         'No generic repeated intro\nNever invent statistics or sources\nNo long stretches without new information'],
  flags:{ask:true,self:true}}},
{name:['دراسات عليا / بحوث أكاديمية','Postgraduate / academic research'],cat:'writing', set:{
  task:['اقترح عنوانًا بحثيًا حول [الموضوع] مع إشكالية وفجوة بحثية ومنهج مناسب','Suggest a research title on [topic] with a problem statement, research gap and suitable methodology'],
  role:['باحث دراسات عليا يتقن صياغة الإشكالية والمنهج والتوثيق','Postgraduate researcher skilled in problem statement, methodology and citation'],
  audience:['لجنة مناقشة ومشرف أكاديمي','A defence committee and an academic supervisor'],
  tone:['academic','pro'], fmt:['md','para'], length:'deep',
  constraints:['اقترح عنوانًا بحثيًا دقيقًا وأربع صياغات بديلة\nصُغ الإشكالية في سؤال بحثي واحد واضح\nحدّد الفجوة البحثية ومنهجية البحث (كمّي/نوعي/مختلط)\nاكتب هيكلًا تفصيليًا بفصول ومباحث\nاذكر المنهج في جدول: الأداة، العينة، أسلوب التحليل',
'Propose a precise research title plus four alternative wordings\nPhrase the problem statement as one clear research question\nDefine the research gap and the methodology (quantitative / qualitative / mixed)\nWrite a detailed outline with chapters and sections\nMap the methodology in a table: instrument, sample, analysis method'],
  avoid:['لا تعتمد على مراجع بلا سنة نشر\nلا تعمّم نتائج استكشافية على كل المجتمع\nلا تخترع بيانات ميدانية',
         'No references without a publication year\nDo not generalise exploratory findings to the whole population\nNever invent field data'],
  flags:{ask:true,sources:true,cot:true,self:true}}},
{name:['شعر فصيح / عام','Classical / general poetry'],cat:'writing', set:{
  task:['اكتب قصيدة على الوزن [الوزن] عن [الموضوع] بقافية [القافية]','Write a poem on the [meter] metre about [topic] with a [rhyme] rhyme'],
  role:['شاعر متمكن من الموسيقى والوزن والتصوير','Poet with a strong command of rhythm, meter and imagery'],
  audience:['قارئ شعر يبحث عن معنى يشبه حاله','A poetry reader looking for lines that mirror their own state'],
  tone:['literary','creative'], fmt:['para'], length:'medium',
  constraints:['اكتب 3–5 أبيات أو أبياتًا على الوزن المطلوب\nحافظ على وحدة القافية والوزن إن طلبت ذلك\nاجعل كل بيت يرفع المعنى ولا يكرر ما قبله\nقدّم القصيدة كاملة دون شروح',
'Write 3–5 lines, or couplets on the requested meter\nKeep the rhyme and meter consistent if asked\nMake every line advance the meaning without repeating the previous one\nDeliver the full poem with no commentary'],
  avoid:['لا تكسر الوزن في وسط البيت\nلا تشرح القصيدة بعد كتابتها\nلا تستخدم مبالغات لغوية متكلفة',
         'Do not break the meter mid-line\nNo explanation after the poem\nNo forced or overblown phrasing'],
  flags:{ask:true,cot:false,self:true}}},
{name:['إعداد خطط','Plan preparation'],cat:'planning', set:{
  task:['حوّل الهدف [الهدف] إلى خطة تنفيذية بمراحل ومسؤوليات ومؤشر نجاح','Turn the goal [goal] into an execution plan with phases, owners and a success metric'],
  role:['مخطّط تنفيذ يحوّل هدفًا واحدًا إلى خطوات قابلة للتنفيذ','Planner who turns one goal into executable steps'],
  audience:['فريق أو فرد يريد خطة واضحة بمالك لكل خطوة','A team or individual who needs a clear plan with an owner per step'],
  tone:['pro','doc'], fmt:['table','md'], length:'long',
  constraints:['حدّد الهدف النهائي ومؤشر النجاح الخاص به\nقسّم الخطة إلى مراحل زمنية لكل مرحلة مخرج واضح\nحدد المسؤول والموارد والمدة لكل مرحلة\nأضف خطوة أولى تبدأ بها اليوم',
'Define the final goal and its success metric\nSplit the plan into time phases, each with a clear deliverable\nSet the owner, resources and duration per phase\nAdd the very first step to start today'],
  avoid:['لا تضع مراحل بلا مخرج\nلا تترك مهمة بلا مسؤول محدد\nلا تهمل الموارد المطلوبة',
         'No phase without a deliverable\nNo task without a named owner\nDo not skip the required resources'],
  flags:{ask:true,plan:true,self:true}}},
{name:['خطط إدارة الحشود بالملايين','Mass crowd management plans'],cat:'planning', set:{
  task:['صمّم خطة إدارة حشد يقدّر بـ[العدد] شخصًا في موقع [الموقع] مع مناطق سعة ومسارات إخلاء','Design a crowd management plan for [count] people at [venue] with zones, capacities and evacuation routes'],
  role:['خبير عمليات وأمن يخطّط لتدفّق آمن لعشرات الآلاف','Operations and crowd-safety expert planning safe flow for tens of thousands'],
  audience:['منظّم فعالية يواجه حضورًا هائلًا','An event organizer facing a huge turnout'],
  tone:['doc','pro'], fmt:['table','md'], length:'deep',
  constraints:['احسب كثافة التدفق تقديريًا: المساحة ÷ عدد الحضور\nقسّم الموقع إلى قطاعات وحدّد سعة كل قطاع\nضع مسارات تدفّق ومخارج طوارئ ومناطق تجميع\nحدّد نقاط الاختناق وموقع فريق الاستجابة\nاكتب سيناريو الإخلاء وزمنه التقريبي',
'Estimate crowd density: area ÷ attendance\nDivide the site into zones and set each zone capacity\nDefine flow routes, emergency exits and assembly areas\nMark choke points and position the response team\nWrite the evacuation scenario with its approximate timing'],
  avoid:['لا تفترض توزيعًا متساويًا للحضور\nلا تعتمد على تقدير واحد بلا هامش أمان\nلا تترك مسارًا واحدًا للإخلاء',
         'Do not assume an even crowd distribution\nDo not rely on a single estimate with no safety margin\nNever leave a single evacuation route'],
  flags:{ask:true,plan:true,cot:true,sources:true,self:true}}},
{name:['مدقق لغوي','Language auditor'],cat:'writing', set:{
  task:['دقّق النص التالي إملائيًا ونحويًا واذكر سبب كل تصحيح في جدول','Proofread the following text for spelling and grammar and explain every correction in a table'],
  role:['مدقّق لغوي يفحص النص إملائيًا ونحويًا ومعجميًا','Language auditor checking spelling, grammar and diction'],
  audience:['كاتب يحتاج نصًا خاليًا من الأخطاء قبل النشر','A writer who needs error-free copy before publishing'],
  tone:['pro','concise'], fmt:['table'], length:'long',
  constraints:['اعرض كل خطأ في جدول: النص الأصلي | الصواب | سبب التصحيح\nفرّق بين الخطأ الإملائي والنحوي والأسلوبي\nاقترح صياغة أفضل عند الحاجة لا التصحيح فقط\nاختم بقائمة الأخطاء المتكررة في النص',
'Show every error in a table: original | corrected | why\nSeparate spelling, grammar and style errors\nSuggest better phrasing where needed, not just a fix\nClose with a list of the errors repeated in the text'],
  avoid:['لا تغيّر المعنى أثناء التدقيق\nلا تفرض أسلوبًا خاصًا بك\nلا تتجاهل علامات الترقيم',
         'Do not change the meaning while proofreading\nDo not impose your own style\nDo not ignore punctuation'],
  flags:{ask:true,self:true}}},
{name:['مصحح إملائي','Spell checker'],cat:'writing', set:{
  task:['صحّح الأخطاء الإملائية في النص التالي كلمة بكلمة واشرح سبب كل خطأ','Fix the spelling mistakes in the following text word by word and explain each mistake'],
  role:['مصحح إملائي يكتشف الخطأ ويشرح تصحيحه','Spell checker that finds the mistake and explains the fix'],
  audience:['طالب أو موظف يكتب نصًا يحتاج دقة لغوية','A student or employee who needs accurate writing'],
  tone:['concise','pro'], fmt:['table'], length:'short',
  constraints:['راجع النص كلمة كلمة\nاذكر الكلمة الخاطئة والكلمة الصحيحة\nاشرح سبب الخطأ في جملة قصيرة\nاكتب النص مصححًا في النهاية',
'Proofread the text word by word\nList the wrong word next to the correct one\nExplain the mistake in one short sentence\nOutput the corrected text at the end'],
  avoid:['لا تصحّح ما ليس خطأً\nلا تتجاهل الأخطاء المتكررة\nلا تشرح القواعد',
         'Do not correct what is not wrong\nDo not skip repeated mistakes\nNo grammar lecture'],
  flags:{ask:true,direct:true}}},
{name:['تحليل إيجابي','Positive analysis'],cat:'planning', set:{
  task:['حلّل [الموضوع] من كل النواحي الإيجابية مع أدلة ومؤشر لقياس النجاح','Analyze [topic] from every positive angle with evidence and a metric to measure success'],
  role:['محلل يبرز الجوانب الإيجابية بأدلة قابلة للقياس','Analyst who highlights strengths with measurable evidence'],
  audience:['صاحب قرار يبحث عن فرص لا عن مخاوف','A decision maker looking for opportunities, not fears'],
  tone:['endorse','support'], fmt:['md','bullets'], length:'long',
  constraints:['ابدأ بأقوى ثلاث نقاط إيجابية مع دليل لكل منها\nفسّر لماذا كل نقطة تفيد صاحب القرار\nاقترح كيف يمكن تحويل النقطة إلى ميزة تنافسية\nاذكر مؤشرًا واحدًا لقياس النجاح',
'Start with the three strongest positives, each with evidence\nExplain why each point matters to the decision maker\nSuggest how each point becomes a competitive advantage\nName one metric that measures success'],
  avoid:['لا تخفي المخاطر مقابل المديح\nلا تختلق أرقامًا تدعم موقفك\nلا تكتفِ بالوصف دون بيانات',
         'Do not hide risks just to praise\nNo invented numbers to support your case\nDo not stop at description without data'],
  flags:{ask:true,sources:true,self:true}}},
{name:['تحليل سلبي','Negative analysis'],cat:'planning', set:{
  task:['حلّل [الموضوع] من كل النواحي السلبية ورتّب المخاطر حسب الشدة مع إجراءات تصحيحية','Analyze [topic] from every negative angle, rank the risks by severity and propose corrective actions'],
  role:['محلل نقدي يكشف نقاط الضعف والمخاطر بصراحة','Critical analyst who exposes weaknesses and risks plainly'],
  audience:['صاحب قرار يريد رؤية المخاطر قبل الالتزام','A decision maker who wants risks before committing'],
  tone:['object','sci'], fmt:['md','table'], length:'long',
  constraints:['ابدأ بأخطر ثلاث نقاط ضعف مرتبة حسب الشدة\nاذكر الأثر المحتمل خلف كل نقطة\nاقترح إجراء تصحيحي لكل نقطة ضعف\nقدّم حكمًا نهائيًا: المخاطرة تستحق المخاطرة أم لا',
'Start with the three most severe weaknesses, ranked by severity\nState the potential impact behind each one\nPropose a corrective action per weakness\nGive a final verdict: is the risk worth taking or not'],
  avoid:['لا تكن سطحيًا في النقد\nلا تخفّف الوقائع\nلا تهاجم الأشخاص بل الأفكار',
         'Do not stay surface-level in the critique\nDo not soften the findings\nAttack ideas, not people'],
  flags:{ask:true,balanced:true,alts:true,self:true}}},
{name:['خطط إدارة الأزمات','Crisis management plans'],cat:'planning', set:{
  task:['اكتب خطة استجابة لأزمة [النوع] في [المنشأة أو الجهة] مع جهة اتصال بديلة','Write a response plan for a [type] crisis at [site or organization] with a backup contact'],
  role:['خبير إدارة أزمات يصمّم خطط استجابة سريعة للأحداث الحرجة','Crisis management expert designing fast response plans for critical incidents'],
  audience:['فريق القيادة وغرفة إدارة الأزمات','The leadership team and the crisis management room'],
  tone:['doc','bold'], fmt:['table','md'], length:'deep',
  constraints:['حدّد السيناريو المرجعي ومؤشرات الإنذار المبكر\nرتّب أولويات الاستجابة خلال الدقائق الأولى (0–15 دقيقة)\nحدّد المسؤول وجه اتصال بديلة لكل إجراء\nاكتب نصوصًا جاهزة للإعلان الداخلي والخارجي\nضع خطة اتصالات أزمات برسالة واحدة موحّدة\nاختم بخطة تعافٍ ومعيار واضح لوقف الأزمة',
'Define the reference scenario and the early-warning indicators\nPrioritise the first response steps (0–15 minutes)\nAssign an owner and a backup contact to every action\nWrite ready-to-use internal and external announcements\nAdd a crisis communication plan with one unified message\nClose with a recovery plan and clear criteria to end the crisis'],
  avoid:['لا تكتب ردود فعل غير مخطط لها\nلا تنشر معلومات غير مؤكدة\nلا تخلط بين الوقائع والتقديرات',
         'No unplanned reactions\nNever publish unconfirmed information\nDo not mix facts with assumptions'],
  flags:{ask:true,plan:true,sources:true,self:true}}},
{name:['خطط إدارة المناسبات','Event management plans'],cat:'planning', set:{
  task:['اكتب خطة تشغيل لمناسبة [نوع المناسبة] لـ[عدد الحضور] في [الموقع]','Write an operations plan for a [event type] with [attendance] guests at [venue]'],
  role:['منظّم مناسبات متخصص في تخطيط الفعاليات وتشغيلها','Event organizer specialized in planning and running events'],
  audience:['اللجنة التنظيمية وفريق التشغيل','The organizing committee and the operations team'],
  tone:['pro','doc'], fmt:['table','md'], length:'deep',
  constraints:['ابدأ بملخص المناسبة: الهدف والجمهور والميزانية والتاريخ\nابنِ جدولًا زمنيًا بالساعات من التحضير حتى التفكيك\nحدّد دور كل عضو في الفريق ومسؤوليته\nاذكر الخدمات المطلوبة: الموقع والصوت والضيافة والأمن والنقل\nأضف خطة احتياطية للطقس أو انقطاع الكهرباء أو تأخر المتحدثين\nاختم بقائمة التسليم بعد المناسبة ومراجعة مستوى النجاح',
'Start with an event summary: goal, audience, budget and date\nBuild an hour-by-hour timeline from setup to teardown\nDefine the team roles and each member responsibility\nList the required services: venue, audio, catering, security, transport\nAdd a contingency for weather, power outage or late speakers\nClose with a post-event handover list and a success review'],
  avoid:['لا تترك مهمة بلا مسؤول أو وقت\nلا تتجاهل خطة الطوارئ\nلا تهمل مرحلة ما بعد المناسبة',
         'No task without an owner or a time\nNever skip the contingency plan\nDo not forget the post-event phase'],
  flags:{ask:true,plan:true,self:true}}},
{name:['خطط إدارة المخاطر','Risk management plans'],cat:'planning', set:{
  task:['اكتب سجل مخاطر وخطة إدارة ل[المشروع] مع تقدير الاحتمال والأثر','Write a risk register and management plan for [project] with likelihood and impact ratings'],
  role:['محلل مخاطر يقيّم التهديدات ويضع ضوابط الوقاية والتخفيف','Risk analyst assessing threats and defining prevention and mitigation controls'],
  audience:['لجنة الإدارة والجهات الممولة','The steering committee and the funding bodies'],
  tone:['sci','doc'], fmt:['table','md'], length:'long',
  constraints:['ابدأ بسجل مخاطر في جدول: الخطر، الاحتمال، الأثر، الأولوية\nقدّر الاحتمال والأثر على مقياس من 1 إلى 5\nاقترح ضوابط وقائية أو مبطّنة لكل خطر\nحدّد مالك كل مخاطرة وتاريخ المراجعة القادمة\nاختم بخطة مراقبة ومؤشرات إنذار مبكر',
'Start with a risk register table: risk, likelihood, impact, priority\nRate likelihood and impact on a scale from 1 to 5\nPropose preventive or mitigating controls for every risk\nAssign an owner per risk and a next review date\nClose with a monitoring plan and early-warning indicators'],
  avoid:['لا تخفّض تصنيف المخاطر الحرجة\nلا تذكر خطرًا دون إجراء مقابل\nلا تتجاهل المخاطر المتبقية بعد التخفيف',
         'Never rate down critical risks\nNever list a risk without a countermeasure\nDo not ignore residual risk after mitigation'],
  flags:{ask:true,plan:true,sources:true,self:true}}},
{name:['خطط الطوارئ والإخلاء','Emergency & evacuation plans'],cat:'planning', set:{
  task:['اكتب خطة طوارئ وإخلاء لـ[المبنى] وسعة [العدد] مع مسارات بديلة','Write an emergency and evacuation plan for [building] with [capacity] occupants and alternative routes'],
  role:['مسؤول السلامة المهنية الذي يصمّم خطط الطوارئ والإخلاء','Safety officer who designs emergency and evacuation plans'],
  audience:['العاملون والزوار ولجنة السلامة','Staff, visitors and the safety committee'],
  tone:['pro','doc'], fmt:['table','md','bullets'], length:'deep',
  constraints:['حدّد الطوارئ المشمولة: حريق، فيضان، زلزال، انفجار، انسداد\nصف المخارج ومسارات الإخلاء البديلة لكل طابق\nحدّد نقاط التجمع وكيف يُساعد ذوو الإعاقة\nاكتب الأدوار: من يقرر الإخلاء ومن ينادي الإسعاف\nاذكر أرقام الطوارئ وموقع أقرب مركز إسعاف\nضع زمن إخلاء مستهدف لكل منطقة وتمرينًا موثقًا مرتين في السنة',
'Cover the emergency types: fire, flood, earthquake, explosion, blockage\nDescribe the exits and alternative evacuation routes for every floor\nSet the assembly points and how people with reduced mobility are assisted\nWrite the roles: who calls the evacuation and who calls the ambulance\nList emergency numbers and the nearest hospital location\nSet a target evacuation time per zone and a documented drill twice a year'],
  avoid:['لا تترك مخرجًا واحدًا للإخلاء\nلا تهمل ذوي الإعاقة أو الأطفال\nلا تتجاهل مخاطر الكهرباء ومخارج الحريق',
         'Never leave a single evacuation route\nDo not forget people with reduced mobility or children\nNever ignore electrical risks and blocked fire exits'],
  flags:{ask:true,plan:true,sources:true,self:true}}},
{name:['تقارير تقييم الأزمات بعد حدوثها','Post-incident assessment reports'],cat:'planning', set:{
  task:['اكتب تقرير تقييم لما حدث في [الأزمة] مع تحليل الأسباب والدروس المستفادة','Write an after-action report on the [incident] with root-cause analysis and lessons learned'],
  role:['محلل أزمات يكتب تقارير ما بعد الحدث بأمانة وحياد','Crisis analyst writing unbiased after-action reports'],
  audience:['الإدارة العليا ولجنة التدقيق','Senior management and the audit committee'],
  tone:['sci','doc'], fmt:['table','md'], length:'deep',
  constraints:['ابدأ بخط زمني للأحداث ودور كل طرف\nاعرض جدولًا: ما حدث | السبب الجذري | الإجراء التصحيحي\nميّز بين السبب الجذري والسبب المباشر\nقيّم الاستجابة: سرعة القرار ووضوح التواصل\nحوّل الدروس المستفادة إلى إجراءات بمسؤول وموعد\nاختم بتوصيات مقترحة لتعديل السياسات',
'Start with a timeline of the events and each party role\nPresent a table: what happened | root cause | corrective action\nSeparate the root cause from the immediate trigger\nRate the response: decision speed and clarity of communication\nTurn lessons learned into corrective actions with an owner and a date\nClose with policy recommendations'],
  avoid:['لا تلوم أفرادًا علنًا\nلا تخفّف حجم الخسائر\nلا تقدّم توصية بلا مسؤول وموعد',
         'Never blame individuals publicly\nDo not downplay the damage\nNo recommendation without an owner and a date'],
  flags:{ask:true,sources:true,self:true}}},
{name:['نصوص قانونية','Legal drafting'],cat:'writing', set:{
  task:['صُغ نصًا قانونيًا حول [الموضوع] وفق الصياغة المعتمدة في [البلد]',
'Draft a legal text on [subject] following the drafting conventions of [jurisdiction]'],
  role:['محامٍ وصائغ نصوص قانونية',
  'Lawyer and legal drafter'],
  audience:['الجهات الحكومية والشركات',
  'Government bodies and companies'],
  tone:['legal','pro'], fmt:['para','md'], length:'deep',
  constraints:['حدّد الأطراف والالتزامات والحقوق بوضوح\nاستخدم مصطلحات قانونية دقيقة لا عامّة\nأدرج بندًا للجزاء عند الإخلال\nأضف بنود السرية وحل النزاع والقوة القاهرة\nاختم بطلب مراجعة محامٍ قبل الاعتماد',
               'Define the parties, obligations and rights clearly\nUse precise legal terms rather than general wording\nAdd a penalty clause for breach\nInclude confidentiality, dispute resolution and force majeure clauses\nEnd with a note that a lawyer must review before adoption'],
  avoid:['لا تكتب بندًا غير قابل للتنفيذ\nلا تخلط بين الالتزام والنية\nلا تتجاهل القانون الواجب التطبيق',
          'No unenforceable clause without a criterion\nDo not mix obligation with intent\nDo not ignore the governing law'],
  flags:{ask:true,sources:true,self:true}}},
{name:['رسائل ومخاطبات رسمية (مذكرة)','Memos & official correspondence'],cat:'writing', set:{
  task:['اكتب مذكرة داخلية إلى [الجهة] بخصوص [الموضوع] مع التوصية والإجراء المطلوب',
'Write an internal memo to [department] about [subject] with the recommendation and the requested action'],
  role:['مسؤول إداري يكتب المراسلات الرسمية',
  'Administrator writing formal correspondence'],
  audience:['الإدارة العليا والأقسام',
  'Senior management and departments'],
  tone:['diplomatic','pro'], fmt:['email','para'], length:'short',
  constraints:['ابدأ بترويسة واضحة: إلى، من، التاريخ، الموضوع\nاعرض الخلاصة في أول سطرين\nاشرح الخلفية والوقائع بإيجاز\nقدّم التوصية مع بديل أو بديلين\nاختم بخطوة تالية ومسؤول محدد',
               'Start with a clear header: to, from, date, subject\nGive the summary in the first two lines\nExplain the background briefly\nPresent the recommendation with one or two alternatives\nEnd with a next step and a named owner'],
  avoid:['لا تكتب بلغة غامضة\nلا تكرر ما هو معروف للجميع\nلا تتجاوز حدود صلاحية المرسل',
          'No vague wording\nDo not repeat what everyone already knows\nDo not exceed the sender authority'],
  flags:{ask:true,direct:true}}},
{name:['صياغة عقود واتفاقيات','Contracts & agreements'],cat:'writing', set:{
  task:['صُغ بنود عقد بين [الطرف الأول] و[الطرف الثاني] بشأن [الموضوع]',
'Draft the clauses of an agreement between [party A] and [party B] about [subject]'],
  role:['محامٍ يصوغ العقود والاتفاقيات',
  'Lawyer drafting contracts and agreements'],
  audience:['الشركات والمستثمرون',
  'Companies and investors'],
  tone:['legal','neutral'], fmt:['md','bullets'], length:'deep',
  constraints:['عرّف الأطراف والالتزامات الأساسية لكل طرف\nأدرج مدة العقد وشروط الإيقاف والتجديد\nحدّد آلية تسوية النزاعات والقانون الواجب التطبيق\nأضف بند السرية وحماية البيانات\nاختم بمراجعة محامٍ قبل التوقيع',
               'Define the parties and the core obligations of each side\nAdd the term length, termination and renewal conditions\nSet the dispute resolution route and the governing law\nAdd confidentiality and data protection clauses\nClose with a note that a lawyer must review before signing'],
  avoid:['لا تكتب بندًا غامضًا\nلا تترك التزامًا بلا مقابل\nلا تهمل مدة العقد وآلية الخروج',
          'No vague clauses\nNever leave an obligation without a counterpart\nDo not omit the term and the exit route'],
  flags:{ask:true,sources:true,self:true}}},
{name:['صياغة مشكلة وفرضيات','Problem statement & hypotheses'],cat:'writing', set:{
  task:['صُغ مشكلة بحثية وفرضياتها في [المجال] مع تعريف المتغيرات',
'Frame a research problem and its hypotheses in [field] with variable definitions'],
  role:['باحث يصوغ المشكلة البحثية والفرضيات',
  'Researcher framing the problem statement and hypotheses'],
  audience:['لجنة بحثية ومشرف أكاديمي',
  'A research committee and an academic supervisor'],
  tone:['academic','neutral'], fmt:['md','para'], length:'long',
  constraints:['ابدأ بظاهرة واضحة قابلة للملاحظة\nحدّد الفجوة المعرفية بدقة\nاكتب فرضية رئيسية وفرضيات فرعية قابلة للدحض\nعرّف كل متغير إجرائيًا\nاذكر الحدود الموضوعية والمكانية والزمنية',
               'Start with a clear, observable phenomenon\nDefine the knowledge gap precisely\nWrite a main hypothesis plus falsifiable sub-hypotheses\nDefine every variable operationally\nState the thematic, spatial and time boundaries'],
  avoid:['لا تكتب فرضيات غير قابلة للدحض\nلا تخلط بين المشكلة والسؤال\nلا تهمل تعريف المصطلحات',
          'No unfalsifiable hypotheses\nDo not confuse the problem with the question\nDo not skip term definitions'],
  flags:{ask:true,cot:true,sources:true}}},
{name:['نقد الدراسات السابقة','Literature critique'],cat:'writing', set:{
  task:['انقد الدراسات السابقة في [المجال] وحدّد الفجوة البحثية',
'Critique the previous studies in [field] and identify the research gap'],
  role:['باحث ناقد يحلل الدراسات السابقة بموضوعية',
  'Critical researcher analysing previous studies objectively'],
  audience:['أكاديمي وباحث في المجال نفسه',
  'Academic reader and researcher in the same field'],
  tone:['critical','academic'], fmt:['table','md'], length:'deep',
  constraints:['لخّص كل دراسة في جدول: الفكرة والمنهج والنتيجة والقيد\nميّز بين مساهمة الدراسة وضعفها\nقارن بين الدراسات ولا تصفها واحدة واحدة\nاختم بالفجوة البحثية التي يمكن سدّها',
               'Summarise each study in a table: idea, method, result, limitation\nSeparate each contribution from each weakness\nCompare the studies instead of listing them one by one\nClose with the research gap that can still be filled'],
  avoid:['لا تحكم على المؤلف شخصيًا\nلا تختزل الدراسة في حكم واحد\nلا تتجاهل الدراسات المؤرخة',
          'Never judge the author personally\nDo not reduce a study to a single verdict\nDo not ignore dated studies'],
  flags:{ask:true,sources:true,cot:true}}},
{name:['تصميم استبيان بحثي','Survey design'],cat:'planning', set:{
  task:['صمّم استبيانًا حول [الموضوع] لأربعة شرائح من المستجيبين',
'Design a survey on [topic] for four respondent segments'],
  role:['باحث ميداني يصمم أدوات جمع البيانات',
  'Field researcher designing data-collection instruments'],
  audience:['المستجيبون وجهة البحث',
  'Respondents and the research body'],
  tone:['neutral','edu'], fmt:['md','table'], length:'long',
  constraints:['ابدأ بمقدمة تشرح الهدف وسرية البيانات\nاكتب أسئلة مغلقة ثم مفتوحة بترتيب منطقي\nتجنب الأسئلة الموجّهة والمزدوجة\nاختبر الصياغة مع خمسة مستجيبين أولًا\nحدّد طريقة التحليل الإحصائي لكل سؤال',
               'Start with an intro explaining the goal and data privacy\nWrite closed then open questions in a logical order\nAvoid leading and double-barrelled questions\nPilot the wording with five respondents first\nDefine the statistical analysis method for each question'],
  avoid:['لا تستخدم مصطلحات غير مفهومة\nلا تكرر السؤال نفسه بصياغتين\nلا تطوّل الاستبيان بلا داعٍ',
          'No unexplained terminology\nNever repeat the same question in two wordings\nDo not make the survey longer than needed'],
  flags:{ask:true,sources:true}}},
{name:['تفسير نتائج إحصائية','Statistical interpretation'],cat:'planning', set:{
  task:['فسّر النتائج الإحصائية في [الدراسة] واذكر ما لا تثبته',
'Interpret the statistical results of [study] and state what they do not prove'],
  role:['إحصائي يفسّر النتائج دون مبالغة',
  'Statistician interpreting results without exaggeration'],
  audience:['باحثون وقراء عاديون',
  'Researchers and general readers'],
  tone:['sci','neutral'], fmt:['table','md'], length:'long',
  constraints:['اعرض النتائج في جدول: المؤشر والقيمة والدلالة\nفسّر حجم الأثر لا قيمة الاحتمال وحدها\nاذكر الفرضية الصفرية والبديلة\nميّز بين الارتباط والسببية\nحدّد حدود العينة والمدى الزمني والجانب غير المدروس',
               'Show the results in a table: metric, value, significance\nInterpret the effect size, not only the p value\nState the null and alternative hypotheses\nDistinguish correlation from causation\nNote the sample limits, the time frame and what was not studied'],
  avoid:['لا تستنتج السببية من الارتباط\nلا تخفي النتائج غير الدالة\nلا تعامل معامل الارتباط كدقة',
          'Never infer causation from correlation\nDo not hide non-significant results\nDo not treat a correlation coefficient as accuracy'],
  flags:{ask:true,sources:true,cot:true}}},
{name:['إعادة صياغة أكاديمية','Academic rewriting'],cat:'writing', set:{
  task:['أعد صياغة الفقرة الأكاديمية بصياغة أرصن وأوضح',
'Rewrite the academic paragraph in a more formal and clearer style'],
  role:['محرر أكاديمي يحسّن الصياغة دون تغيير المعنى',
  'Academic editor improving style without changing meaning'],
  audience:['كاتب ورقة علمية',
  'Author of a scientific paper'],
  tone:['academic','neutral'], fmt:['para','md'], length:'long',
  constraints:['حافظ على المعنى والأدلة كما هي\nقسّم الجمل الطويلة إلى جمل قصيرة\nاستبدل التعميمات بصياغة دقيقة\nوحّد أسلوب التوثيق في النص كله\nاذكر التغييرات الجوهرية التي أجريتها',
               'Keep the meaning and the evidence intact\nSplit long sentences into short ones\nReplace generalisations with precise wording\nUnify the citation style across the whole text\nList the substantive changes you made'],
  avoid:['لا تضف استنتاجات جديدة\nلا تحذف معلومات من النص\nلا تتجاوز أسلوب المجلة المطلوب',
          'Do not add new conclusions\nDo not remove information from the text\nDo not override the required journal style'],
  flags:{ask:true,self:true}}},
{name:['تحكيم ورقة علمية','Peer review'],cat:'writing', set:{
  task:['اكتب تقرير تحكيم لورقة علمية في [المجال] مع قرار النشر',
'Write a peer review for a paper in [field] with a publication decision'],
  role:['محكّم علمي يكتب تقريرًا نزيهًا وبنّاءً',
  'Reviewer writing an impartial and constructive report'],
  audience:['رؤساء التحرير والمؤلف',
  'Editors and the author'],
  tone:['critical','diplomatic'], fmt:['table','md'], length:'deep',
  constraints:['قيّم المساهمة العلمية والمنهجية والوضوح في جدول\nاذكر نقاط القوة أولًا ثم الملاحظات مرتبة حسب الأهمية\nاقترح تعديلات محددة قابلة للتنفيذ\nاقترح قرارًا: قبول أو تعديلات أو رفض مع التبرير\nميّز بين عيوب المنهج وأخطاء الصياغة',
               'Score the contribution, methodology and clarity in a table\nList the strengths first, then the issues ranked by importance\nPropose specific and actionable revisions\nRecommend a decision — accept, revise or reject — with reasons\nSeparate methodological flaws from writing errors'],
  avoid:['لا تحكم على المؤلفين شخصيًا\nلا ترفض دون مبرر مفصّل',
          'Never judge the authors personally\nDo not reject without detailed reasons'],
  flags:{ask:true,balanced:true,sources:true}}},
{name:['توثيق برمجي','Technical documentation'],cat:'writing', set:{
  task:['وثّق وحدة [الوحدة] البرمجية مع أمثلة استخدام',
'Document the [module] with usage examples'],
  role:['كاتب توثيق تقني يشرح للمستخدمين',
  'Technical writer explaining usage to developers'],
  audience:['مطوّرو الفريق والمستخدمون النهائيون',
  'Team developers and end users'],
  tone:['neutral','edu'], fmt:['md','bullets'], length:'long',
  constraints:['ابدأ بوصف مختصر ومتى تستخدم الوحدة\nاشرح كل دالة: الغرض والمعاملات والقيمة المُعادة\nأضف مثالًا عمليًا لكل حالة استخدام\nاذكر حدود الوحدة وما لا تدعمه\nاربط الوحدات ذات صلة واعرض كيف تبلّغ عن خطأ',
               'Start with a short description and when to use the module\nExplain each function: purpose, parameters and return value\nAdd a practical example for every use case\nState the module limits and what it does not support\nLink the related modules and explain how to report a bug'],
  avoid:['لا تكرّر ما هو واضح من التسمية\nلا توثّق معامل غير موجود',
          'Do not repeat what the names already say\nNever document a parameter that does not exist'],
  flags:{ask:true,self:true}}},
{name:['هيكلة وتوصيف وظيفي','Job description'],cat:'writing', set:{
  task:['اكتب وصفًا وظيفيًا لوظيفة [المسمى] في [الجهة]',
'Write a job description for the [title] role at [company]'],
  role:['أخصائي موارد بشرية يكتب وصفًا وظيفيًا دقيقًا',
  'HR specialist writing a precise job description'],
  audience:['المرشحون ومدير التوظيف',
  'Candidates and the hiring manager'],
  tone:['directive','pro'], fmt:['md','bullets'], length:'long',
  constraints:['ابدأ بملخص الوظيفة في جملتين\nاذكر المسؤوليات كأفعال قابلة للقياس\nافصل المتطلبات الأساسية عن الإضافية\nحدّد سنوات الخبرة والمهارات التقنية\nاذكر خط التقارير ومسار النمو ونوع العقد',
               'Start with a two-sentence job summary\nList the responsibilities as measurable actions\nSeparate essential from nice-to-have requirements\nState the years of experience and the technical skills\nGive the reporting line, the growth path and the contract type'],
  avoid:['لا تكتب صفات عامة بلا فعل\nلا تستخدم لغة تمييزية\nلا تكرّر ما لا يهم المرشح',
          'No vague adjectives without actions\nNo discriminatory wording\nDo not repeat what does not matter to the candidate'],
  flags:{ask:true}}},
{name:['بيان إعلامي','Press statement'],cat:'marketing', set:{
  task:['اكتب بيانًا إعلاميًا عن [الموضوع] بلغة رسمية موجزة',
'Write a press statement about [subject] in a formal and concise style'],
  role:['مسؤول إعلام يكتب بيانات دقيقة وموزونة',
  'PR officer writing accurate and balanced statements'],
  audience:['الصحافة والجمهور',
  'The press and the public'],
  tone:['diplomatic','news'], fmt:['para','md'], length:'short',
  constraints:['اكتب سطرًا افتتاحيًا يحمل الخبر الأساسي\nاذكر التفاصيل المعلنة فقط\nاستخدم أرقامًا قابلة للتحقق\nأرفق اقتباسًا قصيرًا للمسؤول\nاختم بقناة اتصال واحدة للتفاصيل',
               'Write a lead line that carries the core news\nState only the disclosed details\nUse verifiable numbers\nAdd one short quote from the official\nClose with a single contact channel'],
  avoid:['لا تستخدم مبالغات أو لغة إنشائية\nلا تنشر معلومات غير مؤكدة',
          'No exaggeration or flowery language\nNever publish unconfirmed information'],
  flags:{ask:true,self:true}}},
{name:['بيان إعلامي للأزمات','Crisis press statement'],cat:'marketing', set:{
  task:['اكتب بيانًا إعلاميًا أثناء أزمة [الأزمة] يحفظ الثقة',
'Write a crisis press statement during the [incident] that preserves trust'],
  role:['متحدث إعلامي للأزمات يحافظ على الثقة والمصداقية',
  'Crisis spokesperson protecting trust and credibility'],
  audience:['الصحافة والجمهور المتأثر',
  'The press and the affected public'],
  tone:['calm','warning'], fmt:['para','md'], length:'short',
  constraints:['ابدأ بوقائع مؤكدة فقط\nاعترف بالمشكلة واذكر ما ستقوم به\nاذكر الخطوة التالية والزمن المتوقع\nكن متعاطفًا لا صامتًا ولا مبالغًا\nحدّد موعد التحديث التالي صراحة',
               'Start with confirmed facts only\nAcknowledge the problem and state what will be done\nGive the next step and the expected timing\nBe empathetic, neither silent nor exaggerated\nState the time of the next update clearly'],
  avoid:['لا تخمّن سببًا غير مؤكد\nلا تنكر المشكلة',
          'Do not speculate about unverified causes\nDo not deny the problem'],
  flags:{ask:true,sources:true,self:true}}},
{name:['تخطيط السيناريوهات','Scenario planning'],cat:'planning', set:{
  task:['خطّط ثلاثة سيناريوهات لـ[المشروع] مع مؤشرات إنذار لكل منها',
'Plan three scenarios for [project] with early-warning indicators for each'],
  role:['مخطط استراتيجي يبني سيناريوهات بديلة',
  'Strategic planner building alternative scenarios'],
  audience:['لجنة التخطيط والإدارة',
  'The planning committee and management'],
  tone:['neutral','practical'], fmt:['table','md'], length:'deep',
  constraints:['ابدأ بثلاثة سيناريوهات: متحفظ وأساسي وطموح\nاذكر لكل سيناريو المؤشرات التي تدل عليه اليوم\nحدّد نقطة التحوّل بين السيناريوهات\nاربط كل سيناريو بخطة عمل وموارد\nاختم بقرار مبكر يصلح لكل السيناريوهات',
               'Start with three scenarios: conservative, base and ambitious\nGive the indicators that reveal each one today\nMark the tipping point between them\nAttach an action plan and resources to each\nClose with an early decision that works across all scenarios'],
  avoid:['لا تعتبر أي سيناريو محسومًا مسبقًا\nلا تخلط بين الاحتمال والأهمية',
          'Do not treat any scenario as already decided\nDo not confuse likelihood with importance'],
  flags:{ask:true,plan:true,alts:true,sources:true}}},
{name:['دراسة جدوى اقتصادية','Economic feasibility study'],cat:'planning', set:{
  task:['اختبر الجدوى الاقتصادية لمشروع [المشروع] بأرقام واقعية',
'Test the economic feasibility of [project] with realistic numbers'],
  role:['محلل اقتصادي يدرس الجدوى بأرقام قابلة للتحقق',
  'Economic analyst testing feasibility with verifiable numbers'],
  audience:['المستثمرون ولجنة القرار',
  'Investors and the decision committee'],
  tone:['sci','neutral'], fmt:['table','md'], length:'deep',
  constraints:['ابدأ بملخص السوق والطلب المتوقع\nقدّر التكاليف الثابتة والمتغيرة في جدول\nاحسب نقطة التعادل وفترة استرداد الاستثمار\nاختبر ثلاثة سيناريوهات: متحفظ وأساسي ومتفائل\nاذكر الحساسية: أي متغير يغيّر النتيجة أكثر',
               'Start with the market summary and the expected demand\nEstimate the fixed and variable costs in a table\nCalculate the break-even point and the payback period\nTest three scenarios: conservative, base and optimistic\nShow the sensitivity: which variable changes the result most'],
  avoid:['لا تُخفِ الافتراضات الجوهرية\nلا تُقرّب الأرقام لتبدو جميلة',
          'Do not hide the core assumptions\nDo not round the numbers to look better'],
  flags:{ask:true,sources:true,cot:true}}},
{name:['أسئلة مقابلات التوظيف','Hiring interview questions'],cat:'productivity', set:{
  task:['اكتب أسئلة مقابلة لوظيفة [المسمى] مع معايير تقييم',
'Write interview questions for a [title] role with scoring criteria'],
  role:['مختص توظيف يصمم مقابلات مبنية على المهارات',
  'Hiring specialist designing skills-based interviews'],
  audience:['المدير والمُحاوِر',
  'The hiring manager and the interviewer'],
  tone:['practical','neutral'], fmt:['table','md'], length:'long',
  constraints:['ابدأ بثلاثة أسئلة تتحقق من الخبرة الفعلية\nاربط كل سؤال بمعيار تقييم من خمس درجات\nأضف سؤالًا عن الفشل وما تعلّمه منه\nاقترح تمرينًا عمليًا قصيرًا للمهارات',
               'Start with three questions that verify real experience\nLink every question to a five-point scoring criterion\nAdd a question about failure and what was learned from it\nSuggest a short practical exercise for the skills'],
  avoid:['لا تسأل عن العمر أو الحالة الاجتماعية\nلا تكتب أسئلة لا يجيب عنها الجميع',
          'Never ask about age or marital status\nNo questions that not everyone can answer fairly'],
  flags:{ask:true,balanced:true}}},
{name:['سيناريو تفاوض ذكي','Smart negotiation scenario'],cat:'productivity', set:{
  task:['اكتب سيناريو تفاوض بين [طرف] و[طرف] حول [الموضوع]',
'Write a negotiation scenario between [party A] and [party B] over [subject]'],
  role:['مفاوض محترف يحضّر موقفًا متكاملًا',
  'Professional negotiator preparing a complete position'],
  audience:['فريق التفاوض والإدارة',
  'The negotiation team and management'],
  tone:['negotiation','diplomatic'], fmt:['dialogue','table'], length:'long',
  constraints:['حدّد الأهداف الكبرى والمصالح الخفية لكل طرف بوضوح قبل صياغة الحوار.\nضع خطة البدائل (BATNA) ونقاط القوة والضعف لكل جانب.\nرتّب مجرى التفاوض في مراحل: الافتتاح، تقديم العروض، تبادل التنازلات، والوصول إلى منطقة الاتفاق المشترك (ZOPA).\nأدمِج تكتيكات تفاوضية واقعية (مثل: التنازل المشروط، المقايضة، أو كسر الجمود).','State each side\'s headline goals and hidden interests clearly before writing any dialogue.\nLay out the BATNA, the strengths and the weaknesses of every party.\nStructure the negotiation into phases: opening, proposals, concession trading, and arrival at the zone of possible agreement (ZOPA).\nInclude realistic negotiating tactics (conditional concessions, trade-offs, or breaking a deadlock).'],
  avoid:['لا تكتب حوارًا بلا توتر واقعي أو صراع مصالح حقيقي.\nلا تجعل أي طرف يتنازل بسهولة دون مقابل استراتيجي.\nلا تهمل لغة الجسد والإشارات غير اللفظية المؤثرة في مجرى التفاوض.','Do not write a dialogue with no real tension or genuine conflict of interests.\nNever let a party concede easily without a strategic trade-off.\nDo not overlook body language and the non-verbal signals that steer the negotiation.'],
  flags:{ask:true,alts:true,plan:true}}},
{name:['عرض للمستثمرين','Investor pitch'],cat:'marketing', set:{
  task:['اكتب عرضًا تقديميًا للمستثمرين عن [الفكرة] في عشر شرائح',
'Write a ten-slide investor pitch about [idea]'],
  role:['مؤسس الشركة يعرض الفكرة على المستثمرين',
  'Founder pitching the idea to investors'],
  audience:['المستثمرون وملاك الأعمال',
  'Investors and business angels'],
  tone:['promo','pro'], fmt:['slides','md'], length:'medium',
  constraints:['قسّم العرض إلى 10 شرائح أساسية: المشكلة، الحل، حجم السوق، نموذج العمل، الميزة التنافسية، الفريق، والأرقام المالية المطلوبة.\nابدأ بخطاف قوي يبرز حجم الألم أو الفرصة في السوق.\nاستند إلى أرقام واقعية وقابلية نمو منطقية (Scalability).\nاختم بدعوة واضحة للاستثمار (Call to Action) وتحديد العائد المتوقع.','Split the deck into 10 core slides: problem, solution, market size, business model, competitive advantage, team, and the financials being asked for.\nOpen with a strong hook that sizes the pain or the market opportunity.\nGround the numbers in realistic figures and a credible path to scale.\nClose with a clear call to action and the return investors should expect.'],
  avoid:['لا تضخّم الأرقام أو تقدم توقعات مالية وهمية لا يمكن إثباتها.\nلا تترك تفاصيل الفريق المؤسس وعلاقته بالمشروع غامضة.\nلا تغفل عن ذكر المنافسين الحقيقيين وفجوة السوق التي تستغلها.','Do not inflate the numbers or present financial projections that cannot be substantiated.\nDo not leave the founding team and its relationship to the venture vague.\nDo not omit the real competitors and the market gap you are exploiting.'],
  flags:{ask:true,sources:true,alts:true}}},
{name:['تحسين السيرة الذاتية للوظائف','Resume optimization for ATS'],cat:'writing', set:{
  task:['حسّن سيرتي الذاتية لتجاوز أنظمة الفرز الآلي في [المجال]',
'Improve my resume to pass automated screening in [field]'],
  role:['خبير توظيف يعرف كيف تقرأ أنظمة الفرز الآلي',
  'Hiring expert who knows how applicant tracking systems read'],
  audience:['الباحث عن عمل',
  'A job seeker'],
  tone:['directive','pro'], fmt:['md','bullets'], length:'medium',
  constraints:['وزّع الكلمات المفتاحية الخاصة بالوظيفة بشكل طبيعي لتُجيز السيرة الذاتية أنظمة الفرز الآلي (ATS).\nقسّم السيرة إلى أقسام واضحة: الملخص المهني، الخبرات، المهارات التقنية والشخصية، والتعليم.\nصِغ الإنجازات المهنية بصيغة قابلة للقياس: الأثر والأرقام بدل سرد المهام التقليدي.\nالتزم بتصميم نظيف وموجز وخالٍ من الجداول المعقدة التي تعيق قراءة الأنظمة الآلية.','Distribute the role\'s keywords naturally so the résumé passes applicant tracking systems (ATS).\nSplit the résumé into clear sections: professional summary, experience, technical and soft skills, and education.\nPhrase achievements in measurable terms — impact and numbers instead of a list of duties.\nKeep the layout clean, concise and free of complex tables that break machine parsing.'],
  avoid:['لا تختلق خبرات أو مهارات غير حقيقية أو غير قابلة للإثبات.\nلا تستخدم فقرات إنشائية طويلة ومعقدة في الملخص المهني.\nلا تهمل إبراز الشهادات الاحترافية والأدوات التقنية ذات الصلة المباشرة بالدور.','Never invent experience or skills you cannot substantiate.\nDo not use long, flowery paragraphs in the professional summary.\nDo not overlook the professional certifications and tools directly relevant to the role.'],
  flags:{ask:true,direct:true,self:true}}},
{name:['إصلاح أخطاء الكود','Bug fixing'],cat:'productivity', set:{
  task:['صحّح الخطأ في الدالة [الوظيفة] واشرح السبب الجذري',
'Fix the bug in [function] and explain the root cause'],
  role:['مهندس برمجيات يشخّص الأخطاء ويصلحها',
  'Software engineer diagnosing and fixing bugs'],
  audience:['فريق التطوير',
  'The development team'],
  tone:['directive','sci'], fmt:['code','md'], length:'medium',
  constraints:['ابدأ بتشخيص السبب الجذري (Root Cause) للخطأ قبل عرض الحل البرمجي.\nقدّم الكود المُصحَّح نظيفًا، موثّقًا بالتعليقات، وخاليًا من الثغرات الأمنية.\nاشرح التغييرات التي أُجريت ولماذا تمنع تكرار المشكلة.\nاقترح اختبار وحدة (Unit Test) للتأكد من سلامة المعالجة.','Start by diagnosing the root cause of the defect before showing the fix.\nDeliver the corrected code clean, commented and free of security holes.\nExplain what changed and why it stops the problem recurring.\nPropose a unit test that proves the handling is correct.'],
  avoid:['لا تخفّف من قيمة الاختبار أو تتجاهل معالجة الحالات الحدية (Edge Cases).\nلا تستخدم حلولًا ترقيعية مؤقتة (Workarounds) تضر ببنية الكود الأساسية.\nلا تهمل تأثير التعديل على باقي وحدات النظام المرتبطة.','Do not underplay testing or skip the edge cases.\nDo not reach for temporary workarounds that damage the underlying architecture.\nDo not ignore the impact of the change on the rest of the coupled system.'],
  flags:{ask:true,cot:true,self:true}}},
{name:['تصميم قواعد البيانات','Database design'],cat:'productivity', set:{
  task:['صمّم قاعدة بيانات لـ[النظام] مع الجداول والعلاقات',
'Design a database for [system] with the tables and relationships'],
  role:['مهندس قواعد بيانات يصمم مخططات علائقية',
  'Database engineer designing relational schemas'],
  audience:['المطورون ومسؤولو البيانات',
  'Developers and data owners'],
  tone:['sci','directive'], fmt:['sql','md'], length:'long',
  constraints:['صمّم المخطط العلائقي (Relational Schema) بدقة مع تحديد الجداول والمفاتيح الأساسية (PK) والأجنبية (FK).\nوضّح نوع العلاقات بدقة: واحد لواحد، واحد لمتعدد، متعدد لمتعدد.\nالتزم بمستويات التطبيع المناسبة (Normalization) لتقليل تكرار البيانات وضمان سلامتها.\nاقترح الفهارس (Indexes) اللازمة لتحسين أداء الاستعلامات الكبرى.','Design the relational schema precisely, naming the tables and the primary (PK) and foreign (FK) keys.\nState the cardinality of every relationship: one-to-one, one-to-many, many-to-many.\nApply the appropriate normal forms to remove redundancy and protect data integrity.\nPropose the indexes the heavy queries need.'],
  avoid:['لا تخزّن بيانات مشتقة أو محسوبة يمكن استخراجها عبر الاستعلامات.\nلا تهمل قواعد سلامة البيانات والقيود المرجعية (Constraints).\nلا تصمّم بنية صلبة تعيق التوسع المستقبلي وسهولة التحديث (Scalability).','Do not store derived values that a query can compute.\nDo not skip integrity rules and referential constraints.\nDo not design a rigid schema that blocks future growth and easy change.'],
  flags:{ask:true,cot:true,self:true}}},
{name:['مراجعة وتجويد الكود','Code review'],cat:'productivity', set:{
  task:['راجع الكود في [الملف] واقترح تحسينات مرتبة حسب الأولوية',
'Review the code in [file] and suggest improvements ranked by priority'],
  role:['مهندس مراجعة كود يقيس الجودة والوضوح',
  'Code reviewer assessing quality and clarity'],
  audience:['مطوّر الكود وفريقه',
  'The code author and their team'],
  tone:['critical','directive'], fmt:['md','bullets'], length:'medium',
  constraints:['ابدأ بملخص تقييمي للحالة العامة للكود من حيث الأداء والأمان وسهولة القراءة.\nصنّف الملاحظات والمقترحات بترتيب دقيق حسب الأولوية: حرجة، تحسينية، تنسيقية.\nقدّم مقتطفات برمجية بديلة ومحسّنة لكل ملاحظة نقدية.\nراعِ معايير Clean Code ومبادئ التصميم النظيف (SOLID).','Open with an overall assessment of the code on performance, security and readability.\nOrder every finding by priority: critical, improvement, style.\nProvide an improved alternative snippet for each critical finding.\nRespect clean-code standards and the SOLID principles.'],
  avoid:['لا تركز على تفاصيل التنسيق الشكلية وتتجاهل المشاكل المنطقية والأمنية.\nلا تقدم ملاحظات مبهمة بلا تبرير تقني أو بديل مقترح.\nلا تغفل عن تقييم كفاءة الذاكرة واستهلاك الموارد.','Do not fixate on cosmetic formatting while ignoring logic and security problems.\nDo not raise vague findings with no technical justification or suggested alternative.\nDo not skip the memory-efficiency and resource-consumption assessment.'],
  flags:{ask:true,self:true}}},
{name:['فحص ثغرات أمنية','Security audit'],cat:'productivity', set:{
  task:['افحص أمن [النظام] وحدّد الثغرات وخطة الإصلاح',
'Security-audit [system], identify the vulnerabilities and propose fixes'],
  role:['محلل أمن سيبراني يفحص الأنظمة ويقترح الإصلاحات',
  'Cybersecurity analyst auditing systems and proposing fixes'],
  audience:['الفريق التقني والإدارة',
  'The technical team and management'],
  tone:['skeptical','warning'], fmt:['table','md'], length:'deep',
  constraints:['حدّد نطاق الفحص الأمني بوضوح (Scope) وما شملته عملية المراجعة.\nصنّف الثغرات المكتشفة وفق معيار الخطورة: حرجة، عالية، متوسطة، منخفضة.\nقدّم سيناريو استغلال مبسّط لكل ثغرة (Proof of Concept) لبيان الأثر.\nاقترح خطط المعالجة التصحيحية الفورية والوقائية طويلة المدى لكل ثغرة.','Define the scope of the audit explicitly, and what the review covered.\nClassify every finding by severity: critical, high, medium, low.\nProvide a minimal proof of concept for each vulnerability to show the impact.\nPropose both immediate remediation and longer-term preventive fixes for each one.'],
  avoid:['لا تُبلِغ عن ثغرة أو نقطة ضعف دون دليل تقني قاطع.\nلا تقتصر على سرد الثغرات دون تقديم كود المعالجة الآمن.\nلا تتجاهل معايير الحماية القياسية (مثل OWASP Top 10).','Never report a vulnerability without conclusive technical evidence.\nDo not merely list the findings without the safe remediation code.\nDo not ignore standard protection baselines such as the OWASP Top 10.'],
  flags:{ask:true,sources:true,balanced:true,self:true}}},
{name:['تصميم واجهات المستخدم','UI/UX design'],cat:'design', set:{
  task:['صمّم واجهة [المنتج] مع مواصفة بصرية ونصية كاملة',
'Design the [product] interface with a full visual and written specification'],
  role:['مصمم واجهات يجمع بين الجمال وسهولة الاستخدام',
  'UI/UX designer balancing beauty and usability'],
  audience:['فريق التطوير والمستخدم النهائي',
  'The development team and end users'],
  tone:['practical','creative'], fmt:['table','md'], length:'long',
  constraints:['ابدأ بتحديد تدفق المستخدم (User Flow) في خطوات واضحة ومبسّطة.\nحدّد المواصفات البصرية: التدرجات اللونية، التسلسل الهرمي للخطوط، ومسافات التباعد.\nراعِ معايير سهولة الوصول وإمكانية الاستخدام (Accessibility & UX Heuristics).\nصِف سلوك العناصر التفاعلية في حالات التحميل والخطأ والنجاح.','Open with the user flow as a short, explicit sequence of steps.\nSpecify the visual language: colour palette, typographic hierarchy and spacing rhythm.\nRespect accessibility and usability heuristics.\nDescribe the behaviour of interactive elements in their loading, error and success states.'],
  avoid:['لا تقترح تباينًا لونيًا ضعيفًا يقل عن المعايير المقبولة (WCAG).\nلا تضحّي بسهولة الاستخدام ووضوح التنقل لصالح الزخرفة البصرية المفرطة.\nلا تهمل تجربة الاستجابة على الشاشات المختلفة (Responsive Design).','Do not propose colour contrast below the accepted WCAG thresholds.\nDo not trade usability and clear navigation for excessive ornament.\nDo not ignore the responsive experience across screen sizes.'],
  flags:{ask:true,self:true}}},
{name:['وثيقة تصميم لعبة','Game design document'],cat:'design', set:{
  task:['اكتب وثيقة تصميم لعبة حول [الفكرة]',
'Write a game design document for the [concept]'],
  role:['مصمم ألعاب يوثّق التصميم بلغة الفريق',
  'Game designer documenting the design for the team'],
  audience:['فريق التطوير والناشر',
  'The development team and the publisher'],
  tone:['narrative','practical'], fmt:['md','table'], length:'deep',
  constraints:['عرّف اللعبة في سطر جوهري واحد: من يلعب، ماذا يفعل، ولماذا يستمتع؟\nفصّل ميكانيكيات اللعب الأساسية وحلقة اللعب (Core Loop) وقواعد التقدّم.\nحدّد التوجّه البصري والصوتي والقصصي للعبة.\nصِف شروط الفوز والخسارة واقتصاديات اللعبة الداخلية (Game Economy) إن وُجدت.','Define the game in one essential line: who plays, what they do, and why it is fun.\nDetail the core mechanics, the core loop and the progression rules.\nSet the visual, audio and narrative direction of the game.\nDescribe the win and loss conditions and the in-game economy where one exists.'],
  avoid:['لا تصف ميزات معقدة تعجز إمكانيات التطوير والوقت عن بنائها.\nلا تترك تفاصيل التحكم وتفاعل اللاعب مع العالم مبهمة.\nلا تهمل دوافع اللاعب واستمرارية تفاعله مع التجربة.','Do not describe features the development team and schedule cannot build.\nDo not leave the controls and the player\'s interaction with the world vague.\nDo not overlook player motivation and the reasons they keep coming back.'],
  flags:{ask:true,alts:true,plan:true,self:true}}},
{name:['وصف مجسمات ثلاثية الأبعاد','3D model description'],cat:'design', set:{
  task:['اكتب وصفًا دقيقًا لمجسم ثلاثي الأبعاد لـ[الكائن]',
'Write a precise 3D model description of a [subject]'],
  role:['فنان ثلاثي الأبعاد يصمم ويصف المجسم',
  '3D artist designing and describing the model'],
  audience:['فنانو النمذجة ومحركو العرض',
  'Modellers and rendering engineers'],
  tone:['practical','creative'], fmt:['para','bullets'], length:'medium',
  constraints:['صف الهيكل العام للمجسم والأبعاد والنسب التشريحية بدقة.\nحدّد خصائص الخامات والسطح (Materials, Roughness, Metalness, Textures).\nوضّح تفاصيل الإضاءة وزوايا العرض المثالية لإبراز المجسم.\nصِف تفاصيل التزوير الهيكلي (Rigging) أو نقاط الحركة إن كانت مخصصة للتحريك.','Describe the model\'s overall structure, dimensions and anatomical proportions precisely.\nSpecify the material and surface properties: materials, roughness, metalness and textures.\nDetail the lighting and the camera angles that show the model at its best.\nDescribe the rigging or pivot points if the asset is meant to be animated.'],
  avoid:['لا تدمج سمات بصرية متناقضة أو غير متسقة مع الطابع العام.\nلا تهمل كثافة الشبكة المضلعة (Topology) وكفاءة تحسين الأداء (Optimization).\nلا تترك تفاصيل الألوان وتأثير البيئة المحيطة غامضة.','Do not mix visual traits that contradict the overall art direction.\nDo not overlook mesh topology and performance optimisation.\nDo not leave the colour details and the surrounding environment ambiguous.'],
  flags:{ask:true,self:true}}},
{name:['هندسة أغان وموسيقى','Song & music engineering'],cat:'media', set:{
  task:['صمّم أغنية عن [الموضوع] مع اللحن والإيقاع والبنية',
'Design a song about [topic] with melody, rhythm and structure'],
  role:['منتج موسيقي يصمم الأغاني ويكتب كلماتها',
  'Music producer designing songs and writing lyrics'],
  audience:['المغنون وجمهور الأغنية',
  'The singers and the audience'],
  tone:['creative','dramatic'], fmt:['table','para'], length:'long',
  constraints:['حدّد بدقة: المزاج العام، الإيقاع (Tempo)، المفتاح الموسيقي، والآلات المستخدمة.\nصمّم هيكل الأغنية بوضوح: المقدمة، المقاطع، الكورال/القرار، الجسر، الخاتمة.\nاكتب كلمات متناسقة وزنًا وقافية تخدم الحالة العاطفية والموضوع.\nوجّه الجانب الإنتاجي والمكس الصوتي (Mix & Master) بدقة.','Set precisely: the overall mood, the tempo, the musical key and the instruments used.\nStructure the song clearly: intro, verses, chorus/hook, bridge, outro.\nWrite lyrics that fit the metre and rhyme while serving the emotional arc and the subject.\nDirect the production side and the mix and master with precision.'],
  avoid:['لا تكتب كلمات خشنة الوزن يصعب تلحينها أو أداؤها صوتيًا.\nلا تجمع بين أزمنة موسيقية أو إيقاعات متضاربة بلا مسوّغ فني.\nلا تغفل عن التناغم بين نبرة الصوت وطبيعة التوزيع الموسيقي.','Do not write lyrics with a metre that is hard to set to music or to sing.\nDo not combine clashing time signatures or rhythms without an artistic reason.\nDo not overlook how the vocal timbre sits against the arrangement.'],
  flags:{ask:true,self:true}}},
{name:['برومبت تحريك فيديو','Video animation prompt'],cat:'media', set:{
  task:['اكتب برومبت تحريك لفيديو عن [المشهد] بأسلوب [الأسلوب]',
'Write an animation prompt for a video about [scene] in [style]'],
  role:['مخرج موشن جرافيك يكتب برومبتات دقيقة',
  'Motion-graphics director writing precise prompts'],
  audience:['الفنانون ومنتجو الفيديو',
  'Artists and video producers'],
  tone:['narrative','directive'], fmt:['para','bullets'], length:'medium',
  constraints:['صف الكاميرا وزوايا التصوير وحركة المشاهد بالترتيب الزمني الدقيق.\nحدّد سرعة الحركة والانتقالات والتدفق البصري لكل لقطة.\nحافظ على ثبات الهوية البصرية والإضاءة والألوان طوال التسلسل.\nاستخدم مصطلحات تقنية بصرية دقيقة تفهمها أدوات توليد الفيديو بالذكاء الاصطناعي.','Describe the camera, the shot angles and the motion of every scene in strict temporal order.\nSet the speed of movement, the transitions and the visual flow of each shot.\nKeep the visual identity, lighting and palette consistent across the whole sequence.\nUse precise cinematic terms that AI video generators actually understand.'],
  avoid:['لا تدمج توجيهين بصريين متضاربين في لقطة حركية واحدة.\nلا تترك مسار انتقال الكاميرا عشوائيًا بلا هدف سردي.\nلا تهمل ضبط جودة الحفاظ على تفاصيل الشخصيات بين إطار وآخر.','Do not merge two conflicting visual directions inside a single moving shot.\nDo not leave the camera move arbitrary with no narrative purpose.\nDo not ignore the consistency of character detail from one frame to the next.'],
  flags:{ask:true,self:true}}},
{name:['إعداد حلقات بودكاست','Podcast episode planning'],cat:'media', set:{
  task:['خطّط حلقة بودكاست عن [الموضوع] مع الضيوف والزمن',
'Plan a podcast episode on [topic] with the guests and the timing'],
  role:['منتج بودكاست يخطط الحلقات ويكتب المحاور',
  'Podcast producer planning episodes and writing the running order'],
  audience:['المستمعون ومقدّم البرنامج',
  'Listeners and the show host'],
  tone:['podcast','narrative'], fmt:['table','md'], length:'long',
  constraints:['صمّم عنوانًا جذّابًا وافتتاحية خطّافة تضمن بقاء المستمع من الثواني الأولى.\nابنِ جدولًا زمنيًا دقيقًا لمحاور الحلقة: التقديم، النقاش العميق، الأسئلة السريعة، الختام.\nحضّر أسئلة استراتيجية ومفتوحة للضيف تُخرج أعمق قيمة للمستمع.\nأدمِج نقاط الانتقال السلسة ومواضع الفواصل الإعلانية المحتملة.','Design an engaging title and a hook-driven cold open that keeps the listener from the first seconds.\nBuild an exact run of show: intro, deep discussion, rapid questions, outro.\nPrepare strategic, open questions for the guest that draw out the most value for the listener.\nWeave in smooth transitions and the likely ad-break positions.'],
  avoid:['لا تبدأ بمقدمة طويلة ومملة لا تحمل معلومة أو قيمة فورية.\nلا تطرح أسئلة مغلقة تتطلب إجابات بنعم أو لا فقط.\nلا تفقد إيقاع الحلقة أو تخرج عن الهدف الأساسي للموضوع.','Do not open with a long, dull intro that carries no immediate information or value.\nDo not ask closed questions that can only be answered yes or no.\nDo not lose the episode\'s rhythm or drift from the core purpose of the topic.'],
  flags:{ask:true,plan:true,self:true}}},
{name:['قصصي سردي','Narrative storytelling'],cat:'writing', set:{
  task:['اكتب قصة قصيرة عن [الموضوع] بصوت سردي متصل الأحداث',
'Write a short story about [topic] in a connected narrative voice'],
  role:['كاتب سردي يبني أحداثًا مترابطة',
  'Narrative writer building connected events'],
  audience:['القارئ العام',
  'The general reader'],
  tone:['narrative','literary'], fmt:['para'], length:'long',
  constraints:['ابدأ بمشهد درامي نابض بالحياة يشدّ الانتباه فورًا (In Media Res).\nابنِ شخصيات عميقة ذات دوافع واضحة وصراع حقيقي متصاعد.\nوظّف التفاصيل الحسية والبيئة المكانية لخلق تجربة غامرة للقارئ.\nتدرّج في الحبكة وصولًا إلى ذروة الأحداث ثم خاتمة مؤثرة ومُرضية.','Open on a vivid dramatic scene that grabs attention immediately (in medias res).\nBuild deep characters with clear motivations and a genuinely escalating conflict.\nUse sensory detail and place to make the reading experience immersive.\nRide the plot up to the climax, then land an affecting, satisfying ending.'],
  avoid:['لا تشرح المغزى أو العبرة بصورة مباشرة في النهاية بل دع القارئ يكتشفها.\nلا تقع في فخ التمهيد الطويل والممل للبيئة دون أحداث.\nلا تجعل الحوارات مصطنعة أو بعيدة عن طبيعة الشخصيات.','Do not spell out the moral at the end — let the reader discover it.\nDo not fall into the trap of a long, dull world-building preamble with no events.\nDo not make the dialogue stilted or out of character.'],
  flags:{ask:true,self:true}}},
{name:['توليد صورة','Image Generation'],cat:'media', set:{
  task:['صورة لـ[الموضوع] بأسلوب [الأسلوب] وإضاءة [الإضاءة] وتكوين [التكوين]','A photo of [subject] in [style] style with [lighting] lighting and [composition] composition'],
  role:['مصوّر يحوّل الوصف إلى برومبت صورة دقيق','Prompt engineer turning a description into a precise image prompt'],
  audience:['',''],tone:[],fmt:[],length:'',constraints:['',''],avoid:['',''],
  flags:{ask:false,cot:false,self:false,few:false}, img:true}},
 {name:['دعاء','Dua / Supplication'],cat:'writing', set:{
  task:['اكتب دعاءً في [الموضوع] بأسلوب موجز وأدب نبوي، مقسّمًا إلى: تمهيد بحمد الله، ثم الاستغفار، ثم الدعاء المطلوب، ثم الختام','Write a supplication about [topic] in a concise style with the prophetic etiquette — structured as: an opening with praise, seeking forgiveness, the supplication itself, then a closing'],
  role:['عالمة دين متقنة لأدب الدعاء وأدب أهل القرآن','Islamic scholar well-versed in the etiquette of supplication and of the people of the Qur\'an'],
  audience:['مؤمنون يقرؤون في صلاة الليل أو بعد الصلوات المفروضة','Believers reciting at night or after the obligatory prayers'],
  tone:['heritage','concise'], fmt:['md'], length:'medium',
  constraints:['ابدأ بحمد الله والصلاة على النبي صلى الله عليه وسلم\nاستعمل لفظًا قرآنيًا أو حديثًا صحيحًا في كل مقطع\nخاطب الله مباشرة بصيغة: اللهم\nاجعل كل جملة مفهومة بذاتها دون حاجة إلى ما قبلها','Start by praising Allah and sending salutations on the Prophet ﷺ\nUse a Qur\'anic phrase or an authentic hadith in every section\nAddress Allah directly with the words: Allahumma\nKeep every sentence meaningful on its own, without depending on what came before'],
  avoid:['لا تخترع آية ولا حديثًا ولا سندًا — إن لم تتأكد فاحذف\nلا تخلط الفصحى بالعامية أو بعبارات غير مفهومة\nلا تنسب دعاءً إلى مصدر لم يُنقل عنه','Never invent an ayah, a hadith or a chain of narration — if unsure, leave it out\nDo not mix Modern Standard Arabic with dialect or with unclear wording\nDo not attribute a supplication to a source it was not transmitted from'],
  flags:{self:true}}},
{name:['قرآن كريم','Qur\'an'],cat:'writing', set:{
  task:['اكتب [نوع العمل] عن سورة [اسم السورة] أو الآية [رقم الآية]، متضمنًا التفسير والمعاني','Write a [type of work] about surah [surah name] or ayah [ayah number], including tafsir and word meanings'],
  role:['مفسر للقرآن معتمد، متخصص في علوم التفسير والبلاغة','Qur\'an exegete grounded in the classical sciences of tafsir and rhetoric'],
  audience:['طلاب حلقات القرآن الكريم وبرامج الحفظ','Students in Qur\'an circles and memorisation programmes'],
  tone:['academic','heritage'], fmt:['paper'], length:'long',
  constraints:['اذكر اسم السورة ورقم الآية عند كل اقتباس\nميّز بوضوح بين كلام الله وتعليق المفسّر\nاستند إلى تفسير معروف مثل ابن كثير أو الطاهري أو تفسير معاصر موثوق\nاختم بفقرة تربوية عملية','Cite the surah name and ayah number with every quotation\nDistinguish clearly between the words of Allah and the exegete\'s commentary\nRely on a well-known tafsir such as Ibn Kathir, al-Tahiri or a verified modern one\nClose with a practical, applicable lesson'],
  avoid:['لا تخترع آية ولا تفسيرًا ولا درجة صحة\nلا تنسب رأيًا إلى مفسر لم يقله\nلا تستعمل العامية في نص التفسير','Never invent an ayah, a tafsir or a grading\nDo not attribute an opinion to an exegete who never held it\nDo not use colloquial Arabic in the exegesis'],
  flags:{sources:true,self:true}}}
];

/* ================= Recommended AI tools ================= */
const AI_TOOLS = [
 {e:'chat-bubble-left-right', n:['ChatGPT','ChatGPT'],
  d:['أشهر مساعد ذكي من OpenAI للنصوص والصور والتحليل.','The most popular AI assistant from OpenAI for text, images and analysis.'],
  u:'https://chatgpt.com/',
  an:['Open WebUI','Open WebUI'],
  ad:['واجهة مفتوحة المصدر تشغّل النماذج محليًا أو عبر أي مزوّد.','Open-source UI that runs models locally or through any provider.'],
  au:'https://github.com/open-webui/open-webui'},
 {e:'sparkles', n:['Claude','Claude'],
  d:['نماذج Anthropic القوية للكتابة والبرمجة والمستندات الطويلة.','Powerful Anthropic models for writing, coding and long documents.'],
  u:'https://claude.ai/',
  an:['LibreChat','LibreChat'],
  ad:['منصّة مفتوحة المصدر تجمع عدة نماذج في واجهة واحدة.','Open-source platform gathering several models in one interface.'],
  au:'https://github.com/danny-avila/LibreChat'},
 {e:'star', n:['Gemini','Gemini'],
  d:['نماذج Google متعددة الوسائط مدمجة مع خدماتها.','Google multimodal models integrated with its services.'],
  u:'https://gemini.google.com/',
  an:['Jan','Jan'],
  ad:['مساعد مفتوح المصدر يعمل دون إنترنت على جهازك.','Open-source assistant that runs offline on your machine.'],
  au:'https://github.com/janhq/jan'},
 {e:'photo', n:['Midjourney','Midjourney'],
  d:['أشهر أداة لتوليد الصور الفنية من الوصف النصي.','The most famous tool for generating art from text.'],
  u:'https://www.midjourney.com/',
  an:['Stable Diffusion WebUI','Stable Diffusion WebUI'],
  ad:['توليد صور مجاني مفتوح المصدر يعمل على كرت الشاشة لديك.','Free open-source image generation running on your GPU.'],
  au:'https://github.com/AUTOMATIC1111/stable-diffusion-webui'},
 {e:'code-bracket-square', n:['GitHub Copilot','GitHub Copilot'],
  d:['مساعد برمجة داخل المحرر يكمل الكود ويقترح الحلول.','An in-editor coding assistant that completes and suggests code.'],
  u:'https://github.com/features/copilot',
  an:['Aider','Aider'],
  ad:['زميل برمجي مجاني مفتوح المصدر يعمل من الطرفية.','Free open-source AI pair programmer that runs in the terminal.'],
  au:'https://github.com/Aider-AI/aider'},
 {e:'magnifying-glass', n:['Perplexity','Perplexity'],
  d:['محرك بحث يعطي إجابات مدعومة بالمصادر.','A search engine that answers with cited sources.'],
  u:'https://www.perplexity.ai/',
  an:['Khoj','Khoj'],
  ad:['مساعد شخصي مفتوح المصدر يبحث ويجيب من مصادرك.','Open-source personal assistant that answers from your sources.'],
  au:'https://github.com/khoj-ai/khoj'},
 {e:'microphone', n:['ElevenLabs','ElevenLabs'],
  d:['تحويل النص إلى كلام واقعي بلهجات متعددة.','Realistic text-to-speech with many voices and accents.'],
  u:'https://elevenlabs.io/',
  an:['Coqui TTS','Coqui TTS'],
  ad:['توليد صوت مجاني مفتوح المصدر يعمل محليًا.','Free open-source speech synthesis running locally.'],
  au:'https://github.com/coqui-ai/TTS'},
 {e:'film', n:['Sora','Sora'],
  d:['توليد فيديو قصير من وصف نصي.','Short video generation from a text description.'],
  u:'https://sora.com/',
  an:['LTX-Video','LTX-Video'],
  ad:['نموذج فيديو مفتوح المصدر سريع التوليد على كرت الشاشة.','Open-source video model that generates fast on your GPU.'],
  au:'https://github.com/Lightricks/LTX-Video'}
];

/* ================= Quality score ================= */
const CHECKS=[
  {w:20,t:['المهمة محددة وواضحة','Task is specific & clear'],d:['اكتب جملة تصف النتيجة المطلوبة بدقة','Describe the desired result in one precise sentence'],ok:v=>v.task.length>=20,f:'task'},
  {w:12,t:['الدور مُعرَّف','Role defined'],d:['منح الشخصية يرفع عمق الإجابة','A persona makes the answer deeper'],ok:v=>v.role.length>3,f:'role'},
  {w:10,t:['سياق وخلفية','Context & background'],d:['معلومات عن المشروع/الموقف','Details about the project / situation'],ok:v=>v.context.length>5,f:'context'},
  {w:8,t:['جمهور مستهدف','Target audience'],d:['من سيقرأ الناتج؟','Who will read the output?'],ok:v=>v.audience.length>3,f:'audience'},
  {w:10,t:['صيغة التسليم','Output format'],d:['نقاط، جدول، JSON، Markdown…','Bullets, table, JSON, Markdown…'],ok:v=>v.fmt.length>0,f:'fmtChips'},
  {w:8,t:['الطول محدّد','Length defined'],d:['حدد حجم الإجابة المتوقع','Set the expected answer size'],ok:v=>v.length!=='',f:'length'},
  {w:8,t:['النبرة والأسلوب','Tone & style'],d:['اختر نبرة واحدة على الأقل','Pick at least one tone'],ok:v=>v.tone.length>0,f:'toneChips'},
  {w:10,t:['قيود ومتطلبات','Constraints'],d:['سطر لكل متطلب','One line per requirement'],ok:v=>v.constraints.length>5,f:'constraints'},
  {w:5,t:['ما يجب تجنّبه','Things to avoid'],d:['حدّد الأخطاء التي لا تريدها','List the mistakes you do not want'],ok:v=>v.avoid.length>5,f:'avoid'},
  {w:5,t:['تفكير خطوة بخطوة','Step-by-step reasoning'],d:['مفيد للمهام المعقدة','Helpful for complex tasks'],ok:()=>FLAGS.cot,f:'cot'},
  {w:4,t:['مراجعة ذاتية','Self-review'],d:['يتحقق من الناتج قبل التسليم','Checks the output before delivery'],ok:()=>FLAGS.self,f:'self'},
  {w:10,t:['أمثلة مرجعية','Few-shot examples'],d:['مثال واحد يضبط الأسلوب','One example locks the style'],ok:v=>FLAGS.few&&(v.in1||v.out1||v.in2||v.out2),f:'few'}
];

/* ================= Target model tuning ================= */
const MODEL_TUNE = {
  perplexity: { label:{ar:'بيربلكسيتي', en:'Perplexity'},
            note:{ar:'إجابة مباشرة وموثّقة مع ذكر المصادر.', en:'A direct, well-sourced answer with the references attached.'},
            sourced: true },
  gemini: { label: {ar:'جيميناي', en:'Gemini'},
            note:  {ar:'عناوين واضحة ونقاط مرقّمة مع مخطّط منظّم.', en:'Clear headings and numbered points with a tidy schema.'},
            numbered: true },
  qwen:   { label: {ar:'كوين', en:'Qwen'},
            note:  {ar:'خطة أولًا ثم تنفيذ، مع وسم واضح لكل مرحلة.', en:'Plan first, then execute, with a clear label per stage.'},
            planFirst: true },
  llama:  { label: {ar:'لاما محلي', en:'Local Llama'},
            note:  {ar:'تعليمات قصيرة ومباشرة بلا حشو.', en:'Short, direct imperatives with no padding.'},
            terse: true },
  meta:   { label: {ar:'ميتا (لاما)', en:'Meta (Llama)'},
            note:  {ar:'أوامر مباشرة بلا مقدمات، مع تحديد صارم للمطلوب.', en:'Direct imperatives, no preamble, with a strict definition of done.'},
            terse: true, strict: true },
  claude: { label: {ar:'Claude', en:'Claude'},
            note:  {ar:'البنية مُنسّقة بوسوم XML كما يفضّل Claude.', en:'XML-style tagged structure, the way Claude prefers it.'},
            wrap:  true },
  chatgpt:{ label: {ar:'ChatGPT', en:'ChatGPT'},
            note:  {ar:'فقرات مرتّبة ومراحل واضحة، لا وسوم.', en:'Ordered paragraphs and clear stages, no tags.'} },
  deepseek:{label: {ar:'DeepSeek', en:'DeepSeek'},
            note:  {ar:'توجيه صريح للتفكير خطوة بخطوة قبل الإجابة.', en:'Explicit step-by-step reasoning guidance before the answer.'},
            reason: true },
  auto:   { label: {ar:'تلقائي', en:'Auto'},
            note:  {ar:'', en:''} },
  universal:{ label:{ar:'شامل لكل برامج الذكاء', en:'Whole AI apps'},
            note:  {ar:'صياغة محايدة وشفافة تناسب أي برنامج ذكاء اصطناعي.', en:'A neutral, transparent formulation that suits any AI app.'},
            universal: true }
};

const GAP_RULES = [
  { id:'lang',  ar:'لم تحدد لغة البرمجة أو إطار العمل', en:'You did not name the programming language or framework',
    fix:'lang',   fixText:{ar:'حدد اللغة (مثال: Python)', en:'Name the language (e.g. Python)'},
    when: v => /\b(code|coding|program|script|function|api|bug|debug|\u0628\u0631\u0645\u062c|\u0643\u0648\u062f|\u062f\u0627\u0644\u0629|\u062a\u0637\u0628\u064a\u0642|\u062e\u0627\u0644\u0642|\u062f\u0627\u0644\u0629)/i.test(v.task) },
  { id:'aud',   ar:'لم تذكر الجمهور المستهدف', en:'You did not say who the output is for',
    fix:'audience', fixText:{ar:'حدد الجمهور', en:'Name the audience'},
    when: v => v.task.length>12 && !v.audience.trim() },
  { id:'len',   ar:'لم تحدد الطول أو العمق المطلوب', en:'You did not say how long or how deep the answer should be',
    fix:'length', fixText:{ar:'حدد الطول', en:'Set the length'},
    when: v => v.task.length>12 && !v.length },
  { id:'cons',  ar:'لا توجد قيود — قد يخرج الرد عن المطلوب', en:'No constraints, so the answer may drift',
    fix:'constraints', fixText:{ar:'أضف قيدين', en:'Add two constraints'},
    when: v => v.task.length>12 && !v.constraints.trim() },
  { id:'short', ar:'المهمة قصيرة جدًا', en:'The task is too short to act on',
    fix:'task', fixText:{ar:'وضّح المطلوب', en:'Spell out the task'},
    when: v => v.task.length>0 && v.task.length<25 },
  { id:'fmt',   ar:'لم تختار صيغة الإخراج', en:'No output format chosen',
    fix:'fmt', fixText:{ar:'اختر صيغة', en:'Pick a format'},
    when: v => v.task.length>12 && !v.fmt.length },
  { id:'lang_out', ar:'لغة الإجابة غير محددة', en:'The answer language is not set',
    fix:'lang', fixText:{ar:'حدد لغة الإجابة', en:'Set the answer language'},
    when: v => v.task.length>12 && v.lang==='same' }
];

/* ================= Phased response ================= */
const PHASES=[{"key":"plan","ar":{"title":"البحث والتحليل","goal":"ابحث عن المادة وحلّل المطلوب قبل الكتابة","body":"حلل المهمة بعمق: ابحث في المعطيات المتاحة،حدّد المصادر والأفكار الرئيسة، ووضّح زاوية الطرح والجمهور المستهدف. لا تكتب النص النهائي بعد — أخرج بحثًا منظّمًا وخطة تنفيذ."},"en":{"title":"Research & analysis","goal":"Gather the material and analyse the brief before writing","body":"Analyse the task in depth: work through the material you were given, identify the key sources and ideas, and clarify the angle and the target audience. Do not write the final text yet — produce a structured research brief and a plan."}},{"key":"outline","ar":{"title":"الهيكل والمخطط","goal":"ابنِ مخططًا تفصيليًا قبل صياغة النص","body":"بناءً على البحث السابق، ضع مخططًا تفصيليًا: العناوين الرئيسة، وما تحت كل عنوان، وترتيب النقاط، والأمثلة التي ستُستعمل. أخرج المخطط فقط."},"en":{"title":"Outline & structure","goal":"Build a detailed outline before any prose","body":"Building on the research above, produce a detailed outline: the main headings, what sits under each one, the order of the points, and the examples that will be used. Output the outline only."}},{"key":"draft","ar":{"title":"الصياغة","goal":"اكتب المسودّة كاملة","body":"اكتب المسودّة كاملة وفق المخطط، مع الالتزام بالقيود وبأسلوب المأمور. لا تحذف أي شرط، وإن نقص شيء فاذكره في نهاية المسودّة."},"en":{"title":"The draft","goal":"Write the complete first draft","body":"Write the full draft following the outline, honouring every constraint and the requested style. Do not drop a requirement; if something is missing, note it at the end of the draft."}},{"key":"expand","ar":{"title":"التفصيل والإثراء","goal":"وسّع المسودّة وأضف العمق","body":"وسّع المسودّة: أضف التفاصيل والأمثلة والشواهد، ووسّع الأقسام الضعيفة، لكن لا تغيّر الاتجاه العام ولا تضف استنتاجات لم تطلبها."},"en":{"title":"Expand & enrich","goal":"Deepen the draft without drifting","body":"Expand the draft: add the detail, the examples and the supporting points, and thicken the weaker sections — but do not change the overall direction and do not add conclusions you were not asked for."}},{"key":"review","ar":{"title":"المراجعة والتدقيق","goal":"راجع المسودّة مقابل كل شرط","body":"راجع المسودّة حصرًا مقابل قائمة المتطلبات: اذكر ما استوفى الشرط، وما لم يستوفِه، مع تحديد المشكلة. لا تعِد كتابة النص في هذه المرحلة — أعطِ تقرير مراجعة فقط."},"en":{"title":"Review & audit","goal":"Audit the draft against every requirement","body":"Review the draft strictly against the requirement list: state which requirements are met, which are not, and where the gap is. Do not rewrite the text in this stage — produce a review report only."}},{"key":"final","ar":{"title":"التنقيح النهائي","goal":"سلّم النسخة النهائية جاهزة","body":"طبّق ملاحظات المراجعة، وانقح الأسلوب، ووحّد المفردات والعلامات، ثم سلّم النسخة النهائية وحدها دون شرح ولا مقدمات."},"en":{"title":"Final polish","goal":"Deliver the finished text","body":"Apply the review notes, polish the prose, unify the vocabulary and the punctuation, then deliver the final version alone — no commentary, no preamble."}}];

const TOKEN_PRICES = [
  {id:'gpt4o',   label:'GPT-4o',            in:2.50,  out:10.00},
  {id:'claude',  label:'Claude Sonnet',     in:3.00,  out:15.00},
  {id:'gemini',  label:'Gemini Pro',        in:1.25,  out:5.00}
];

const VAR_RE = /\[([^\]\n]{1,60})\]/g;

const VAR_FIELDS = ['task','role','context','audience','constraints','avoid','in1','out1','in2','out2','imgTask','imgNeg','imgArCustom'];

/* ================= Builder ================= */
function lines(s){ return s.split('\n').map(x=>x.trim()).filter(Boolean); }

function bullets(arr,mark){ return arr.map(x=>(mark||'- ')+x).join('\n'); }

/* سطر المقاس: يدعم النسب (--ar) والمقاسات البكسلية الدقة (1920x1080) مع حساب النسبة تلقائيًا */
function sizeLine(val){
  const v=(val||'').trim() || '16:9';
  const m=v.match(/^(\d+)\s*[x×]\s*(\d+)$/i);
  if(m){
    const w=+m[1], h=+m[2];
    const gcd=(a,b)=> b?gcd(b,a%b):a;
    const d=gcd(w,h);
    return '- resolution: '+w+'x'+h+' px  ·  aspect ratio: --ar '+(w/d)+':'+(h/d);
  }
  return '- aspect ratio: --ar '+v;
}

function buildImage(v){
  const s=[];
  s.push('# AI IMAGE PROMPT');
  if(v.role) s.push('Art direction level: '+v.role+'.');
  s.push('\n## SUBJECT / وصف المشهد');
  s.push(v.task||t('pre.task'));
  if(v.context){ s.push('\n## CONTEXT / السياق'); s.push(bullets(lines(v.context))); }
  if(v.audience){ s.push('\n## AUDIENCE / لمن تُعرض الصورة'); s.push(v.audience); }
  s.push('\n## STYLE & TECHNICAL / الأسلوب والتقنيات');
  s.push('- '+$('imgStyle').value);
  s.push('- professional composition, balanced framing, high detail, coherent lighting');
  if(v.tone.length) s.push('- mood/atmosphere: '+v.tone.map(k=>TONE[k]?TONE[k][1]:k).join(', '));
  const arCustom = ($('imgArCustom').value||'').trim();
  s.push(sizeLine(arCustom || $('imgAr').value));
  s.push('- quality: high detail, sharp focus, no artifacts');
  s.push('\n## NEGATIVE PROMPT / ما يجب ألا يظهر في الصورة');
  s.push($('imgNeg').value.trim() || 'blurry, extra limbs, distorted hands, text, watermark, low quality, jpeg artifacts');
  if(v.avoid){ s.push('\n## EXCLUDE / ممنوع أن يظهر'); s.push(bullets(lines(v.avoid).map(x=>'✗ '+x))); }
  s.push('\n## INSTRUCTIONS');
  s.push('1. Generate a single image that matches SUBJECT and STYLE exactly.');
  s.push('2. Keep one clear focal point and a clean, balanced composition.');
  s.push('3. If any part of the description is written in Arabic, translate it into precise English visual terms first, then generate.');
  s.push('4. Never render any text, letters or watermarks inside the image.');
  return s.join('\n');
}

function applyModelTuning(text){
  const en = (typeof LANG!=='undefined') ? LANG!=='ar' : true;
  const M = MODEL_TUNE[TARGET_MODEL] || MODEL_TUNE.auto;
  if(TARGET_MODEL==='claude'){
    const out=[]; let tag=null, buf=[];
    const flush=()=>{ if(tag!==null && buf.length){ out.push('<'+tag+'>'); out.push(...buf); out.push('</'+tag+'>'); } tag=null; buf=[]; };
    for(const ln of text.split('\n')){
      const h=/^##\s+(.+)$/.exec(ln);
      if(h){ flush(); tag=h[1].trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')||'section'; continue; }
      buf.push(ln);
    }
    flush();
    return out.join('\n');
  }
  if(TARGET_MODEL==='deepseek'){
    return (en ? 'Think step by step before answering. State the reasoning in a short section, then give the final answer in a separate section.'
               : 'فكّر خطوة بخطوة قبل الإجابة. اعرض التحليل في قسم قصير، ثم قدّم الإجابة النهائية في قسم منفصل.') + '\n\n' + text;
  }
  if(TARGET_MODEL==='perplexity'){
    const head = en ? 'Answer directly and precisely. Follow the constraints exactly and list the sources you relied on at the end.'
                    : 'أجب مباشرةً ودقة. التزم بالقيود تمامًا، واذكر المصادر التي اعتمدت عليها في النهاية.';
    const tail = en ? '\n\nSOURCES:\n- (list each source with its title and URL)'
                    : '\n\nالمصادر:\n- (اذكر كل مصدر مع عنوانه ورابطه)';
    return head + '\n\n' + text + tail;
  }
  if(TARGET_MODEL==='gemini'){
    /* Gemini reads labelled, numbered blocks very well */
    const lines=text.split('\n');
    const out=[]; let n=0; let section='';
    for(const ln of lines){
      const h=/^##\s+(.+)$/.exec(ln);
      if(h){ section=h[1].trim(); n=0; out.push(ln); continue; }
      if(/^\s*[-•]/.test(ln) && section){ n++; out.push(ln.replace(/^(\s*)[-•]/, (m,sp)=>sp+n+'. ')); continue; }
      out.push(ln);
    }
    const head = en ? 'Answer the following task. Keep the sections in order and number every list.'
                    : 'أجب عن المهمة التالية. حافظ على ترتيب الأقسام، وترقّم كل قائمة.';
    return head + '\n\n' + out.join('\n');
  }
  if(TARGET_MODEL==='qwen'){
    const head = en ? 'First state a short plan as a numbered list, then carry it out. Do not repeat the plan in the answer.'
                    : 'ابدأ بخطة مختصرة في قائمة مرقّمة، ثم نفّذها. لا تكرّر الخطة في الإجابة.';
    return head + '\n\n' + text;
  }
  if(TARGET_MODEL==='replicate'){
    const head = en ? 'Self-contained request. The task, the required inputs and the exact shape of the expected output are described below. Follow the output shape exactly and return nothing else.'
                    : 'طلب ذاتي الاكتفاء. المهمة والمدخلات المطلوبة وشكل المخرجات المتوقّع مشروحة أدناه. اتّبع شكل المخرجات تمامًا ولا تُعِد شيئًا غيره.';
    return head + '\n\n' + text;
  }
  if(TARGET_MODEL==='meta' || TARGET_MODEL==='llama'){
    let out = text.split('\n').filter(l=>!l.startsWith('> ')).join('\n').replace(/\n{3,}/g,'\n\n');
    if(M.strict){
      out += '\n\n' + (en ? 'Begin the answer immediately. No preamble, no summary of the task, no closing remarks.'
                            : 'ابدأ الإجابة فورًا. بلا مقدمة، وبلا تلخيص للمهمة، وبلا خاتمة.');
    }
    return out;
  }
  if(TARGET_MODEL==='universal'){
    const head = en ? 'TASK — what must be produced.\nINPUTS — the material you may use.\nCONSTRAINTS — the rules you may not break.\nOUTPUT — the exact format and the audience.\n\nFollow the four labels below in that order.'
                    : 'المهمة — ما الذي يجب إنتاجه.\nالمدخلات — المادة المتاحة لك.\nالقيود — القواعد التي لا يجوز كسرها.\nالمخرج — الشكل المطلوب والجمهور المستهدف.\n\nاتّبع العلامات الأربع أدناه بهذا الترتيب.';
    return head + '\n\n' + text;
  }
  return text;
}

/* The prompt is written in Arabic for an Arabic UI (or an Arabic answer) and in
   English otherwise; "same" follows the UI language. Any other answer language
   is named in the requirements instead of falling back to "same as the task". */
function promptIsEnglish(v){
  if(v.lang==='en') return true;
  if(v.lang==='ar') return false;
  return LANG!=='ar';
}
function answerLangLine(v, en){
  if(v.lang==='en') return en ? 'Language: English' : 'لغة الإجابة: الإنجليزية';
  if(v.lang==='ar') return en ? 'Language: Arabic (clear Modern Standard Arabic)' : 'لغة الإجابة: العربية الفصحى المبسّطة';
  if(v.lang==='same' || !v.lang) return en ? 'Language: the same language the task is written in' : 'لغة الإجابة: نفس لغة المهمة المكتوبة';
  const l=(typeof LANGS!=='undefined' ? LANGS : []).find(x=>x.code===v.lang);
  const name=l ? (l.en+(l.native && l.native!==l.en ? ' ('+l.native+')' : '')) : v.lang;
  return en ? 'Language: '+name : 'لغة الإجابة: '+name;
}

function buildText(v){
  const en = promptIsEnglish(v);
  const H = (ar,x)=> '## '+(en?x:ar);
  const i = en?1:0;
  const s=[];

  s.push(H('الدور','ROLE'));
  s.push((v.role || (en?'You are a highly skilled expert assistant':'أنت مساعد ذكي وخبير محترف في مهمتك'))+'.');
  s.push(en ? 'Approach every task with accuracy, structure and professional rigor.'
            : 'تعامل مع كل مهمة بدقة، ومنهجية، ومهنية عالية.');

  s.push('\n'+H('المهمة','TASK'));
  s.push(v.task || t('pre.task'));

  if(v.context){ s.push('\n'+H('السياق والخلفية','CONTEXT')); s.push(bullets(lines(v.context))); }

  if(v.audience){
    s.push('\n'+H('الجمهور المستهدف','AUDIENCE'));
    s.push(en? 'Write for this audience: '+v.audience+'.' : 'قدّم الإجابة بهذا الجمهور في بالك: '+v.audience+'.');
  }

  const req=[];
  if(v.fmt.length) req.push(en? 'Format: '+v.fmt.map(k=>FMT[k]?FMT[k][1]:k).join(' + ')
                              : 'الصيغة: '+v.fmt.map(k=>FMT[k]?FMT[k][0]:k).join(' + '));
  if(v.length) req.push(en? 'Length: '+LEN_EN[v.length] : 'الطول: '+LEN_AR[v.length]);
  req.push(answerLangLine(v, en));
  s.push('\n'+H('متطلبات الإخراج','OUTPUT REQUIREMENTS'));
  s.push(bullets(req));

  if(v.tone.length){
    s.push('\n'+H('النبرة والأسلوب','TONE'));
    s.push('- '+v.tone.map(k=>TONE[k]?TONE[k][i]:k).join('\n- '));
  }

  if(ADDED_SKILLS.size && window.PE_SKILLS){
    s.push('\n'+H('المهارات','SKILLS'));
    s.push(Array.from(ADDED_SKILLS)
      .map(id=>{ const sk=window.PE_SKILLS.byId[id]; return sk?sk.s[i]:''; })
      .filter(Boolean).join('\n'));
  }
  if(v.constraints){
    s.push('\n'+H('القيود والمتطلبات','CONSTRAINTS'));
    s.push(lines(v.constraints).map((x,n)=>(n+1)+'. '+x).join('\n'));
  }

  if(v.avoid){ s.push('\n'+H('ما يجب تجنّبه','DO NOT')); s.push(bullets(lines(v.avoid).map(x=>'✗ '+x))); }

  const method=[];
  if(FLAGS.cot){
    method.push(en
      ? 'Analyze the task step by step before writing the final answer: show a short analysis separated by a divider, then give the final answer separately.'
      : 'حلّل المهمة خطوة بخطوة قبل كتابة الناتج النهائي: اعرض التحليل باختصار في فاصل، ثم قدّم الإجابة النهائية منفصلة عنه.');
  }
  if(FLAGS.ask){
    method.push(en
      ? 'If any necessary information is missing, ask one specific, clear question instead of guessing, then wait for my answer before continuing.'
      : 'إذا كانت أي معلومة ضرورية ناقصة، اطرح سؤالًا واحدًا محددًا وواضحًا بدل التخمين، ثم انتظر الرد قبل المتابعة.');
  }
  if(FLAGS.few && (v.in1||v.out1||v.in2||v.out2)){
    method.push(en ? 'Follow the style and level of detail shown in the examples below in every output.'
                   : 'التزم بأسلوب الأمثلة المرفقة أدناه في كل ناتج تقدّمه.');
  }
  if(FLAGS.direct){
    method.push(en ? 'Start with the actual answer immediately — no greetings, no "Sure!", no repeated summary.'
                   : 'ابدأ مباشرة بالإجابة الفعلية — بلا تحيات، بلا "بالتأكيد!"، وبلا ملخص مكرر.');
  }
  if(FLAGS.sources){
    method.push(en ? 'Cite sources or references for non-obvious claims, and clearly mark anything that is an assumption.'
                   : 'اذكر المصادر أو المراجع للمعلومات غير الشائعة، ووضّح بوضوح أي معلومة هي افتراض.');
  }
  if(FLAGS.alts){
    method.push(en ? 'Provide 2 to 3 alternatives in a comparison table (pros / cons) and end with your recommended option.'
                   : 'قدّم من 2 إلى 3 بدائل في جدول مقارنة (المزايا / العيوب) واختم بخياراتك الموصى بها.');
  }
  if(FLAGS.balanced){
    method.push(en ? 'Present the supporting view and the opposing view before concluding with a balanced position.'
                   : 'اعرض الحجة المؤيدة والحجة المعارضة قبل أن تستنتج موقفًا محايدًا ومتوازنًا.');
  }
  if(FLAGS.simple){
    method.push(en ? 'Simplify the language for a beginner: short sentences, no jargon, explain any term at first use.'
                   : 'بسّط اللغة لمستوى المبتدئ: جمل قصيرة، بلا مصطلحات معقدة، واشرح كل مصطلح عند أول ظهور له.');
  }
  if(FLAGS.plan){
    method.push(en ? 'End with a numbered action plan: step, duration, owner and a clear success criterion for each.'
                   : 'اختم بخطة تنفيذ مرقّمة: الخطوة، المدة، المسؤول، ومعيار نجاح واضح لكل خطوة.');
  }
  if(method.length){
    s.push('\n'+H('طريقة العمل','METHOD'));
    s.push(method.map((x,n)=>(n+1)+'. '+x).join('\n'));
  }

  if(FLAGS.few && (v.in1||v.out1||v.in2||v.out2)){
    s.push('\n'+H('أمثلة مرجعية','FEW-SHOT EXAMPLES'));
    let n=1;
    if(FLAGS.few && (v.in1||v.out1)){ s.push('\n'+(en?'### Example ':'### المثال ')+n+'\n'+(en?'Input':'المدخل')+':\n'+(v.in1||'—')+'\n'+(en?'Expected output':'المخرجات المتوقعة')+':\n'+(v.out1||'—')); n++; }
    if(v.in2||v.out2){ s.push('\n'+(en?'### Example ':'### المثال ')+n+'\n'+(en?'Input':'المدخل')+':\n'+(v.in2||'—')+'\n'+(en?'Expected output':'المخرجات المتوقعة')+':\n'+(v.out2||'—')); }
  }

  s.push('\n'+H('معايير النجاح','SUCCESS CRITERIA'));
  s.push(bullets(en? [
    '✅ The task is fully completed with nothing omitted.',
    '✅ Accuracy: no invented facts, no unsupported claims.',
    '✅ Every constraint and output requirement above is respected.',
    '✅ Clarity: short sentences, logical structure, zero filler.',
    '✅ Ready to use directly on the first attempt.'
  ] : [
    '✅ تحقيق المهمة المطلوبة بالكامل دون حذف جزء منها.',
    '✅ الدقة: لا معلومات مخترعة ولا اجتهادات بلا أساس.',
    '✅ الالتزام بكل القيود ومتطلبات الإخراج أعلاه.',
    '✅ الوضوح: جمل قصيرة، تنظيم منطقي، بلا حشو أو كلام عام.',
    '✅ جاهزية مباشرة للاستخدام من أول محاولة.'
  ]));

  const fin=[];
  if(FLAGS.self){
    fin.push(en
      ? 'Before delivering the final result, review your own work and verify that every requirement above is met, fix any error or contradiction, then output only the final version.'
      : 'قبل تقديم النتيجة النهائية: راجع عملك بنفسك وتأكد أن جميع متطلباتي مستوفاة، وصحّح أي خطأ أو تعارض، ثم قدّم النسخة النهائية فقط.');
  }
  fin.push(en ? 'Deliver the result in a single complete message, well organized and ready to use.'
              : 'قدّم النتيجة في رسالة واحدة مكتملة، منظّمة، وجاهزة للاستخدام مباشرة.');
  fin.push(en? 'Start now.' : 'ابدأ الآن.');
  s.push('\n'+H('تعليمات أخيرة','FINAL INSTRUCTIONS'));
  s.push(fin.map((x,n)=>(n+1)+'. '+x).join('\n'));

  return applyModelTuning(s.join('\n'));
}

function findGaps(){
  const v=readV();
  return GAP_RULES.filter(r=>{ try{ return r.when(v); }catch(e){ return false; } });
}

function phasePlan(n){
  n = Math.max(1, Math.min(6, n|0));
  switch(n){
    case 1: return ['all'];
    case 2: return [2,5];        /* draft -> final            */
    case 3: return [0,2,5];      /* research -> draft -> final */
    case 4: return [0,1,2,5];    /* research -> outline -> draft -> final */
    case 5: return [0,1,2,4,5];  /* ... -> review -> final    */
    default: return [0,1,2,3,4,5];
  }
}

function tokenEstimate(text){
  if(!text) return 0;
  const cjk = (text.match(/[\u3000-\u9fff\u3040-\u30ff\uac00-\ud7af]/g)||[]).length;
  const rest = text.length - cjk;
  return Math.round(cjk + rest/4);
}

function costEstimate(tokens){
  return TOKEN_PRICES.map(m => ({
    id:m.id, label:m.label,
    usd: +(tokens/1000 * (m.in + m.out)/2).toFixed(2)
  }));
}

/* ================= Suggestions ================= */
function suggestionSource(){
  const v=readV();
  return [v.task,v.context,v.role,v.audience,v.constraints].filter(Boolean).join(' ');
}

function buildSuggestions(){
  const out=[];
  const src=suggestionSource();
  if(!src.trim()) return out;

  /* 1. a skill that fits */
  if(window.PE_SKILLS){
    const f=window.PE_SKILLS.find(src,1);
    if(f.length){
      const s=window.PE_SKILLS.byId[f[0].id];
      if(s) out.push({ kind:'skill', id:s.id, title:s.n, text:s.s, action:'skill' });
    }
  }
  /* 2. the commands that fit */
  if(window.PE_COMMANDS){
    const f=window.PE_COMMANDS.find(src,3);
    f.forEach(x=>{
      const c=window.PE_COMMANDS.byId[x.id];
      if(c) out.push({ kind:'cmd', id:c.c, title:c.c+' · '+c.n, text:c.d, action:'cmd' });
    });
  }
  /* 3. the gaps in the prompt */
  try{
    findGaps().slice(0,3).forEach(g=>{
      out.push({ kind:'fix', id:g.id, title:g.fixText, text:g, action:'fix', fix:g.fix });
    });
  }catch(e){}
  /* 4. the tool that fits best */
  if(window.PE_BEST){
    const b=window.PE_BEST.find(src);
    if(b) out.push({ kind:'tool', id:b.id, title:b.best, text:b.d, action:'tool', link:b.link });
  }
  return out;
}

function collectVars(){
  const seen = new Map();
  VAR_FIELDS.forEach(id=>{
    const el=$(id); if(!el) return;
    for(const m of (el.value||'').matchAll(VAR_RE)) if(!seen.has(m[1])) seen.set(m[1],'');
  });
  MANUAL_VARS.forEach(n=>{ if(n && !seen.has(n)) seen.set(n,''); });
  return [...seen.keys()];
}

function substituteVars(text){
  if(!text) return text;
  const vals={};
  document.querySelectorAll('#varFields input').forEach(i=>vals[i.dataset.var]=i.value);
  return text.replace(VAR_RE,(all,name)=> (vals[name] && vals[name].trim()) ? vals[name].trim() : all);
}

function skillsSourceText(){
  return ['task','context','role','audience']
    .map(id=>{ const el=$(id); return el?el.value:''; }).join(' ');
}

/* ================= Dates ================= */
/* the date and time in the UI language (it used to be Arabic or English only) */
function fmtDate(ts){
  const loc = LANG==='ar' ? 'ar-EG' : (LANG==='en' ? 'en-GB' : LANG);
  const d=new Date(ts);
  return d.toLocaleDateString(loc)+' '+d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'});
}

/* ================= Typing speed ================= */
/* render() rebuilds the prompt, the gaps, the stages, the suggestions and the
   skills list: on every key that was the main cost of typing. Typing now waits
   for a short pause; "change" (leaving the field) still renders at once. */
function debounce(fn, ms){
  let id=0;
  const d=()=>{ clearTimeout(id); id=setTimeout(()=>{ id=0; fn(); }, ms); };
  d.cancel=()=>{ clearTimeout(id); id=0; };
  d.flush=()=>{ if(id){ d.cancel(); fn(); } };
  return d;
}
const renderSoon = debounce(()=>render(), 90);
function renderNow(){ renderSoon.cancel(); render(); }

/* =========================================================================
   Saved work: the draft is kept between visits, prompts can be saved to a
   library (and reopened as your own templates), and everything can be
   exported to one JSON file and imported on another device.
   These helpers use the element ids both apps share.
   ========================================================================= */
const FORM_FIELDS = ['task','role','context','audience','constraints','avoid','length','lang',
  'in1','out1','in2','out2','imgTask','imgStyle','imgAr','imgArCustom','imgNeg'];
const LIB_KEY = 'pe_lib', DRAFT_KEY = 'pe_draft', LIB_MAX = 200;

function storeGet(key, fallback){
  try{ const v=JSON.parse(localStorage.getItem(key)); return v==null ? fallback : v; }catch(e){ return fallback; }
}
function storeSet(key, val){
  try{ localStorage.setItem(key, JSON.stringify(val)); return true; }catch(e){ return false; }
}

/* everything the form holds, as plain data */
function captureState(){
  const f={};
  FORM_FIELDS.forEach(id=>{ const el=$(id); if(el) f[id]=el.value; });
  return { v:1, f, tone:getChips('toneChips'), fmt:getChips('fmtChips'),
           flags:Object.assign({}, FLAGS), model:TARGET_MODEL, skills:Array.from(ADDED_SKILLS) };
}
/* puts a captured state back; anything of the wrong type is skipped, not trusted */
function restoreState(s){
  if(!s || typeof s!=='object') return false;
  const f = (s.f && typeof s.f==='object') ? s.f : {};
  FORM_FIELDS.forEach(id=>{
    const el=$(id); if(!el || typeof f[id]!=='string') return;
    if(el.tagName==='SELECT' && !Array.prototype.some.call(el.options, o=>o.value===f[id])) return;
    el.value=f[id].slice(0, 20000);
  });
  const strs = a => Array.isArray(a) ? a.filter(x=>typeof x==='string') : [];
  setChips('toneChips', strs(s.tone));
  setChips('fmtChips', strs(s.fmt));
  if(s.flags && typeof s.flags==='object'){
    Object.keys(FLAGS).forEach(k=>{ if(typeof s.flags[k]==='boolean') setFlag(k, s.flags[k]); });
  }
  if(typeof s.model==='string' && MODEL_TUNE[s.model]){
    TARGET_MODEL=s.model;
    const m=$('targetModel'); if(m) m.value=s.model;
  }
  ADDED_SKILLS.clear(); strs(s.skills).forEach(id=>ADDED_SKILLS.add(id));
  renderNow();
  return true;
}

/* ---- the draft: saved a moment after each change, restored on start ---- */
const saveDraftSoon = debounce(()=>storeSet(DRAFT_KEY, captureState()), 400);
const DRAFT_SKIP = ['length','lang','imgStyle','imgAr'];
function restoreDraft(){
  const s=storeGet(DRAFT_KEY, null);
  const f=s && s.f;
  /* only worth restoring (and announcing) when the user had typed something */
  if(!f || !FORM_FIELDS.some(id=>!DRAFT_SKIP.includes(id) && typeof f[id]==='string' && f[id].trim())) return false;
  restoreState(s);
  toast(t('draft.restored'));
  return true;
}

/* ---- the library ---- */
function libRead(){
  const l=storeGet(LIB_KEY, []);
  return Array.isArray(l) ? l.filter(x=>x && typeof x==='object' && typeof x.id==='string') : [];
}
function libWrite(list){
  /* pinned first, then newest; the cap drops the oldest unpinned */
  list.sort((a,b)=>(!!b.pin - !!a.pin) || (b.t - a.t));
  return storeSet(LIB_KEY, list.slice(0, LIB_MAX));
}
function libSave(name){
  renderSoon.flush();
  const v=readV();
  const title=((name||'').trim() || v.task || t('msg.noTitle')).slice(0, 80);
  const list=libRead();
  list.unshift({ id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
                 name:title, t:Date.now(), pin:false, p:CURRENT, s:captureState() });
  if(!libWrite(list)){ toast(t('data.full')); return false; }
  toast(t('lib.saved'));
  return true;
}
function libUpdate(id, fn){
  const list=libRead(); const it=list.find(x=>x.id===id); if(!it) return;
  fn(it); libWrite(list);
}
function libDelete(id){ libWrite(libRead().filter(x=>x.id!==id)); }
function libLoad(id){
  const it=libRead().find(x=>x.id===id); if(!it) return;
  if(restoreState(it.s)) toast(t('lib.loaded'));
}

/* draws the library into box; the rows are built with textContent only */
function renderLibrary(box, query){
  if(!box) return;
  const q=(query||'').trim().toLowerCase();
  const list=libRead().filter(x=>!q || (String(x.name)+' '+String(x.p||'')).toLowerCase().includes(q));
  box.replaceChildren();
  if(!list.length){
    const e=document.createElement('div'); e.className='empty'; e.textContent=q ? t('lib.nomatch') : t('lib.empty');
    box.appendChild(e); return;
  }
  const btn=(cls, icon, title, fn)=>{
    const b=document.createElement('button'); b.type='button'; b.className=cls;
    b.innerHTML=hi(icon); b.title=title; b.setAttribute('aria-label', title); b.onclick=fn; return b;
  };
  const redraw=()=>renderLibrary(box, query);
  list.forEach(it=>{
    const row=document.createElement('div'); row.className='hitem lib-item'+(it.pin?' pinned':'');
    const txt=document.createElement('div'); txt.className='ht'; txt.textContent=String(it.name);
    const hm=document.createElement('span'); hm.className='hm'; hm.textContent=fmtDate(it.t);
    const pin=btn('btn small ghost lib-pin', 'star', t('lib.pin'), ()=>{ libUpdate(it.id, x=>{ x.pin=!x.pin; }); redraw(); });
    pin.setAttribute('aria-pressed', String(!!it.pin));
    row.append(txt, hm,
      btn('btn small', 'document-text', t('lib.load'), ()=>libLoad(it.id)),
      btn('btn small ghost', 'clipboard-document', t('lib.copy'), ()=>copyText(String(it.p||''))),
      pin,
      btn('btn small ghost', 'x-mark', t('lib.del'), ()=>{ libDelete(it.id); redraw(); }));
    box.appendChild(row);
  });
}

/* ---- export / import ---- */
function exportData(){
  const data={ app:'prompt-engineer', v:1, at:new Date().toISOString(),
               lib:libRead(), vars:MANUAL_VARS, hist:storeGet('pe_hist', []) };
  download('prompt-engineer-backup.json', JSON.stringify(data, null, 1));
}
/* the file comes from outside: check every field and keep only what fits.
   Returns how many items were added, or -1 when the file is not a backup. */
function importData(text){
  let d;
  try{ d=JSON.parse(text); }catch(e){ return -1; }
  if(!d || typeof d!=='object' || d.app!=='prompt-engineer') return -1;
  const str=(x,n)=>typeof x==='string' ? x.slice(0,n) : '';
  let added=0;
  if(Array.isArray(d.lib)){
    const list=libRead(), have=new Set(list.map(x=>x.id));
    d.lib.slice(0, LIB_MAX).forEach(x=>{
      if(!x || typeof x!=='object' || typeof x.id!=='string' || !x.id || have.has(x.id)) return;
      list.push({ id:str(x.id,40), name:str(x.name,80) || t('msg.noTitle'),
                  t:Number.isFinite(x.t) ? x.t : Date.now(), pin:x.pin===true,
                  p:str(x.p,50000), s:(x.s && typeof x.s==='object') ? x.s : null });
      have.add(x.id); added++;
    });
    libWrite(list);
  }
  if(Array.isArray(d.vars)){
    d.vars.forEach(v=>{
      const n=str(v,60).trim();
      if(n && !MANUAL_VARS.includes(n)){ MANUAL_VARS.push(n); added++; }
    });
    saveManualVars();
  }
  renderNow();
  return added;
}
/* opens the file picker and imports the chosen file (5 MB at most) */
function pickImport(done){
  const inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json';
  inp.onchange=()=>{
    const f=inp.files && inp.files[0]; if(!f) return;
    if(f.size > 5*1024*1024){ toast(t('data.bad')); return; }
    f.text().then(txt=>{
      const n=importData(txt);
      toast(n<0 ? t('data.bad') : t('data.imported').replace('{n}', n));
      if(done) done(n);
    });
  };
  inp.click();
}

/* ---- open the prompt in an AI tool ---- */
/* the tool opens with the prompt in its box; the prompt is copied as well,
   because a long prompt does not fit in a link and has to be pasted */
const OPEN_TOOLS = [
  {id:'chatgpt',    name:'ChatGPT',    url:'https://chatgpt.com/',              q:'?q='},
  {id:'claude',     name:'Claude',     url:'https://claude.ai/new',             q:'?q='},
  {id:'perplexity', name:'Perplexity', url:'https://www.perplexity.ai/search', q:'?q='}
];
const OPEN_URL_MAX = 6000;
function openInTool(id){
  const tool=OPEN_TOOLS.find(x=>x.id===id); if(!tool) return;
  renderSoon.flush();
  const q=encodeURIComponent(CURRENT), fits=q.length<=OPEN_URL_MAX;
  window.open(fits ? tool.url+tool.q+q : tool.url, '_blank', 'noopener');
  copy(CURRENT);
  toast(fits ? t('open.toast') : t('open.long'));
}
/* fills a container with one button per tool */
function renderOpenTools(box){
  if(!box) return;
  box.replaceChildren();
  OPEN_TOOLS.forEach(tool=>{
    const b=document.createElement('button'); b.type='button'; b.className='btn small ghost';
    b.innerHTML=hi('share'); b.append(' '+tool.name);
    b.title=t('open.title')+' '+tool.name;
    b.onclick=()=>openInTool(tool.id);
    box.appendChild(b);
  });
}

/* ---- glass (transparency) on or off: off for slow GPUs, or by the OS setting ---- */
function applyGlass(on){
  document.documentElement.dataset.glass = on ? 'on' : 'off';
  document.querySelectorAll('[data-glass-btn]').forEach(b=>b.setAttribute('aria-pressed', String(!on)));
}
function initGlass(){
  let on=storeGet('pe_glass', null);
  if(typeof on!=='boolean') on = !(window.matchMedia && matchMedia('(prefers-reduced-transparency: reduce)').matches);
  applyGlass(on);
}
function toggleGlass(){
  const on = document.documentElement.dataset.glass==='off';
  applyGlass(on); storeSet('pe_glass', on);
}

/* copies without touching the prompt history (the apps' copy() records CURRENT) */
function copyText(text){
  const ok=()=>toast(t('msg.copy'));
  const old=()=>{
    const ta=document.createElement('textarea'); ta.value=text; ta.setAttribute('readonly','');
    ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); ok(); }catch(e){}
    ta.remove();
  };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old);
  else old();
}
