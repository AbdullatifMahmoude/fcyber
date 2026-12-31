export type CyberLabId = 'dh' | 'syslog' | 'chmod' | 'hash' | 'firewall' | 'risk';

export interface CyberModeMeta {
  id: string;
  label: string;
  shortDesc: string;
}

export interface CyberNoteSection {
  titleAr: string;
  termEn: string;
  bullets: string[];
  formula?: string;
}

export interface CyberLectureMeta {
  id: number;
  titleAr: string;
  titleEn: string;
  shortTitle: string;
  slides: number;
  summary: string;
  examTrap: string;
  sections: CyberNoteSection[];
  keyTakeaways: string[];
  modes: CyberModeMeta[];
  recommendedLab?: CyberLabId;
}

export const CYBER_LECTURES: CyberLectureMeta[] = [
  {
    id: 1,
    titleAr: 'مقدمة في الأمن السيبراني',
    titleEn: 'Introduction to Cybersecurity',
    shortTitle: 'المقدمة و CIA',
    slides: 25,
    summary:
      'الفرق الدقيق بين أمن المعلومات والأمن السيبراني وأمن البرمجيات والاختراق الأخلاقي، ونطاقات الأمن السيبراني العشرة، وثالوث CIA، وأسباب اختراقات 2025.',
    examTrap:
      'انتبه للتسلسل المتداخل: Information Security (الأشمل: رقمي + ورقي + مادي) ⊃ Cybersecurity (الفضاء الرقمي والشبكات) ⊃ Software Security (تأمين الكود) + Ethical Hacking (أسلوب اختبار عملي).',
    sections: [
      {
        titleAr: 'التسلسل المتداخل لمفاهيم الأمن',
        termEn: 'Nested Security Hierarchy',
        bullets: [
          'Information Security (أمن المعلومات): المظلة الأوسع التي تحمي البيانات في كل صورها (الرقمية والورقية والمادية).',
          'Cybersecurity (الأمن السيبراني): فرع داخل أمن المعلومات يركز على الفضاء السيبراني (الأنظمة الرقمية، الشبكات، البيانات).',
          'Software Security (أمن البرمجيات): كتابة كود آمن واتباع SSDLC لمنع ثغرات مثل SQLi وXSS وBuffer Overflow.',
          'Ethical Hacking (الاختراق الأخلاقي): منهجية اختبار عملية ومصرّح بها داخل الأمن السيبراني لاكتشاف الثغرات قبل المهاجمين.',
        ],
      },
      {
        titleAr: 'ثالوث CIA (ركائز الأمن الأساسية)',
        termEn: 'CIA Triad',
        bullets: [
          'Confidentiality (السرية): ضمان عدم اطلاع غير المصرح لهم على البيانات — مثال: تشفير WhatsApp من طرف إلى طرف (E2EE).',
          'Integrity (السلامة): حماية البيانات من التعديل أو التلاعب غير المصرح به — مثال: تغيير تحويل بنكي من 100$ إلى 1000$.',
          'Availability (التوافر): إتاحة الأنظمة والخدمات للمستخدمين الشرعيين وقت الحاجة — مثال: هجوم DoS يكسر التوافر.',
        ],
      },
      {
        titleAr: 'مجالات نطاق الأمن السيبراني العشرة',
        termEn: '10 Cybersecurity Scope Areas',
        bullets: [
          '1) Network Security • 2) Application Security • 3) Data Security • 4) Cloud Security • 5) Endpoint Security (EDR).',
          '6) Identity & Access Management — IAM (MFA/SSO) • 7) Critical Infrastructure Protection.',
          '8) Incident Response & Digital Forensics • 9) Ethical Hacking / Pentesting • 10) Cyber Law, Governance & Policy (GDPR, HIPAA).',
        ],
      },
      {
        titleAr: 'أبرز الدروس التقنية من حوادث 2025',
        termEn: '2025 Breach Root Causes',
        bullets: [
          'توقف مصانع JLR (بريطانيا) ومركز الائتمان الفيتنامي CIC: تأثير الهجمات على البنية التشغيلية والمالية.',
          'Qantas (طرف ثالث): مخاطر سلسلة الإمداد (Third-Party Risk) حين يُخترق شريك خارجي.',
          'Oracle Cloud (SSO/LDAP): سرقة بيانات اعتماد الهويات المركزية يتيح الوصول لعشرات الآلاف من المستأجرين.',
          'قاعدة Elasticsearch المكشوفة: خطأ إعدادات وترك قاعدة بيانات على الإنترنت دون مصادقة أو تشفير.',
        ],
      },
    ],
    keyTakeaways: [
      'Information Security ⊃ Cybersecurity ⊃ Software Security + Ethical Hacking.',
      'CIA: Confidentiality (E2EE) • Integrity (تحويل 100→1000) • Availability (DoS).',
      'نطاق الأمن السيبراني يشمل 10 مجالات منها EDR وIAM (MFA/SSO) وGDPR/HIPAA.',
    ],
    modes: [
      { id: 'hierarchy', label: 'التسلسل والمدى', shortDesc: 'حلقات Information Security ⊃ Cybersecurity ⊃ Software & Ethical Hacking.' },
      { id: 'cia', label: 'ثالوث CIA', shortDesc: 'حاكِ هجومًا مباشرًا على السرية أو السلامة أو التوافر.' },
    ],
  },
  {
    id: 2,
    titleAr: 'التهديدات السيبرانية (الجزء الأول)',
    titleEn: 'Cybersecurity Threats – Part 01',
    shortTitle: 'Malware و MitM',
    slides: 40,
    summary:
      'المصطلحات الأساسية ومعادلة المخاطر، تصنيف القراصنة، القانون المصري 175 لسنة 2018، أنواع البرمجيات الخبيثة التسعة وأعراضها، الهندسة الاجتماعية السبعة، وهجمات MitM الخمسة.',
    examTrap:
      'ميّز جيدًا في الامتحان: Virus يحتاج ملفًا مضيفًا • Worm مستقل وينتشر ذاتيًا عبر الشبكة • Trojan لا يكرر نفسه إطلاقًا • Piggybacking بعِلم الموظف المصرح له أما Tailgating فبدون علمه!',
    sections: [
      {
        titleAr: 'المصطلحات الأساسية ومعادلة المخاطرة',
        termEn: 'Core Terms & Risk Formula',
        bullets: [
          'Vulnerability (الثغرة): ضعف في النظام/الكود/التصميم (50% أخطاء برمجية، 50% عيوب تصميم).',
          'Threat (التهديد): خطر محتمل (مهاجم + دافع + قدرة). Exploit: أداة/طريقة لاستغلال الثغرة.',
          'Attack (الهجوم): Passive (تنصت فقط) vs Active (تعديل/تعطيل)؛ وInsider (داخلي) vs Outsider (خارجي).',
          'Defense / Countermeasure: الضوابط والإجراءات التي تقلل المخاطر وتصد الهجمات.',
        ],
        formula: 'Risk = Probability × Impact',
      },
      {
        titleAr: 'أنواع القراصنة والقانون المصري',
        termEn: 'Hackers & Egypt Law 175/2018',
        bullets: [
          'White Hat (أخلاقي بتصريح) • Black Hat (إجرامي مثل LockBit) • Grey Hat (بدون إذن حتى لو بنية طيبة — يظل غير قانوني!).',
          'Script Kiddies (أدوات جاهزة دون فهم عميق) • Hacktivists (دوافع سياسية/اجتماعية) • State-Sponsored (مدعومون من دول).',
          'قانون مكافحة جرائم تقنية المعلومات المصري رقم 175 لسنة 2018: غرامات من 50,000 إلى 500,000 جنيه مصري وحبس يصل إلى 7 سنوات.',
        ],
      },
      {
        titleAr: 'البرمجيات الخبيثة التسعة (Malware)',
        termEn: '9 Malware Types',
        bullets: [
          'Virus: يلتصق بملف مضيف تنفيذي ويتكرر عند تشغيله.',
          'Worm: برنامج مستقل ينتشر ذاتيًا عبر الشبكة (مثل Code Red 2001 الذي أصاب >300,000 خادم في 19 ساعة).',
          'Trojan Horse: يتخفى كبرنامج مفيد ولا يكرر نفسه ذاتيًا.',
          'Rootkit: يصعّد الصلاحيات ويختفي داخل النواة عن أدوات الفحص الجنائي ← الحل المضمون: Wipe & Reinstall.',
          'Ransomware (تشفير وطلب فدية) • Spyware (تجسس/Keyloggers) • Adware (إعلانات) • Backdoor (مدخل خفي) • Scareware (تخويف المستخدم ببرامج مزيفة).',
        ],
      },
      {
        titleAr: 'الهندسة الاجتماعية السبعة (Social Engineering)',
        termEn: '7 Social Engineering Attacks',
        bullets: [
          'Phishing (بريد إلكتروني) • Vishing (مكالمة صوتية) • Smishing (رسائل SMS).',
          'Pretexting (انتحال صفة/سلطة لاختلاق سيناريو) • Baiting (طُعم مثل فلاشة USB مجانية أو ملف مغرٍ).',
          'Piggybacking: يسمح الموظف المصرح له لشخص بالدخول بعلمه وموافقته.',
          'Tailgating: يتسلل المهاجم خلف الموظف دون علمه (Unaware).',
        ],
      },
      {
        titleAr: 'هجمات الرجل في المنتصف الخمسة',
        termEn: '5 Man-in-the-Middle Attacks',
        bullets: [
          'Wi-Fi Eavesdropping (التنصت على شبكات Wi-Fi غير الآمنة) • Email Hijacking (اختطاف البريد).',
          'DNS Spoofing (تسميم DNS لتوجيه الضحية لموقع مزيف) • IP Spoofing (انتحال عنوان IP) • HTTPS Spoofing (شهادات مزيفة).',
        ],
      },
    ],
    keyTakeaways: [
      'Risk = Probability × Impact • الثغرات 50% أخطاء برمجية و50% عيوب تصميم.',
      'Egypt Cybercrime Law No. 175/2018: 50,000–500,000 EGP + حبس حتى 7 سنوات.',
      'Worm مستقل وينتشر ذاتيًا؛ Virus يحتاج مضيفًا؛ Trojan لا يكرر نفسه.',
    ],
    modes: [
      { id: 'malware', label: 'انتشار البرمجيات الخبيثة', shortDesc: 'قارن Virus و Worm و Trojan و Rootkit و Ransomware داخل شبكة 3D.' },
      { id: 'mitm', label: 'اعتراض MitM', shortDesc: 'شاهد المهاجم وهو يعترض ويعدّل الحزم بين Alice و Bob.' },
    ],
    recommendedLab: 'risk',
  },
  {
    id: 3,
    titleAr: 'التهديدات السيبرانية (الجزء الثاني)',
    titleEn: 'Cybersecurity Threats – Part 02',
    shortTitle: 'DDoS و الثغرات',
    slides: 44,
    summary:
      'هجمات DoS/DDoS وشبكات Botnet والفيضانات الأربعة، هجمات الحقن السبعة، هجمات كلمات المرور الخمسة، ثغرات العتاد والبرمجيات، وCryptojacking وفئات الحلول الأمنية الخمسة.',
    examTrap:
      'Password Spraying يختلف عن Brute-Force: يجرب عددًا قليلًا من كلمات المرور الشائعة على عدد كبير من الحسابات لتفادي قفل الحساب (Account Lockout). وتذكر فرق Meltdown (كسر حاجز User/Kernel) عن Spectre (التنفيذ التخميني).',
    sections: [
      {
        titleAr: 'هجمات DoS / DDoS وشبكة Botnet',
        termEn: 'Botnets & 4 DDoS Floods',
        bullets: [
          'مكوّنات Botnet: أجهزة مصابة (Bots/Zombies) + موجهون (Handlers) + خادم تحكم (Command-and-Control / C2).',
          '1) HTTP Flood: يستنزف موارد طبقة التطبيق (Web server).',
          '2) SYN Flood: يستغل المصافحة الثلاثية TCP (يرسل SYN ولا يرد بـ ACK) فتتراكم اتصالات Half-open.',
          '3) UDP Flood: بروتوكول عديم الاتصال يستهلك عرض النطاق والـCPU.',
          '4) ICMP Flood (Ping Flood): في الطبقة الثالثة (Layer 3) عبر طلبات Echo Request.',
        ],
      },
      {
        titleAr: 'هجمات الحقن السبعة (Injection Attacks)',
        termEn: '7 Injection Attacks',
        bullets: [
          'SQLi (حقن استعلامات SQL) • NoSQLi (استهداف قواعد بيانات مثل MongoDB).',
          'Code Injection (حقن كود يُنفذ بالتطبيق) • OS Command Injection (تنفيذ أوامر نظام التشغيل).',
          'LDAP Injection (استهداف أدلة المستخدمين) • XXE (XML External Entity: قراءة ملفات محلية أو SSRF).',
          'XSS (Cross-Site Scripting): حقن JavaScript ليُنفَّذ داخل متصفح الضحية.',
        ],
      },
      {
        titleAr: 'هجمات كلمات المرور الخمسة',
        termEn: '5 Password Attacks',
        bullets: [
          'Password Spraying: بضعة كلمات شائعة × حسابات كثيرة (لتجاوز Account Lockout).',
          'Dictionary Attack (قوائم كلمات شائعة) • Brute-Force (تجربة كل الاحتمالات الممكنة).',
          'Rainbow Table: جداول Hash محسوبة مسبقًا لتسريع الكسر (تُهزم بـ Salting).',
          'Traffic Interception: التقاط كلمات المرور المرسلة دون تشفير عبر الشبكة.',
        ],
      },
      {
        titleAr: 'ثغرات العتاد وثغرات البرمجيات',
        termEn: 'Hardware vs Software Vulnerabilities',
        bullets: [
          'Rowhammer (عتاد): الوصول المتكرر لصفوف RAM يسبب تداخلًا كهربائيًا يقلب البتات في الصف المجاور.',
          'Meltdown (عتاد): يكسر العزل بين ذاكرة المستخدم (User) والنواة (OS Kernel).',
          'Spectre (عتاد): يستغل التنفيذ التخميني (Speculative Execution) في المعالج لتسريب أسرار عبر القنوات الجانبية.',
          'ثغرات البرمجيات: Buffer Overflow، عدم التحقق من المدخلات (Non-validated Input)، Race Conditions، ممارسات الأمان الضعيفة، وتجاوز التحكم بالوصول (الوصول المادي يتجاوز صلاحيات OS).',
        ],
      },
      {
        titleAr: 'Cryptojacking وفئات الحلول الأمنية الخمسة',
        termEn: 'Cryptojacking & 5 Solution Categories',
        bullets: [
          'Blockchain/Cryptocurrency: سجل لامركزي، وألغاز تعدين كل 10 دقائق. Cryptojacking يسرق قدرة معالج الضحية للتعدين سرًا.',
          'فئات الحلول الـ5: Application • Network (Firewalls, IDS/IPS, Segmentation, VPN, NAC, NSM, Secure DNS) • Cloud • Endpoint (AV, Host FW, HIPS, Encryption, Patching) • IoT (موارد محدودة وكلمات مرور افتراضية وتحديثات نادرة).',
        ],
      },
    ],
    keyTakeaways: [
      'SYN Flood يستغل المصافحة الثلاثية ويملأ طابور Half-open connections.',
      'Password Spraying = قليل من الكلمات × كثير من الحسابات لتجنب Lockout.',
      'Rowhammer (انقلاب بتات RAM) • Meltdown (كسر User/Kernel) • Spectre (Speculative Execution).',
    ],
    modes: [
      { id: 'ddos', label: 'محاكاة DDoS و SYN Flood', shortDesc: 'شاهد C2 والـZombies يملأون طابور الاتصالات نصف المفتوحة.' },
      { id: 'hardware_sw', label: 'ثغرات العتاد والبرمجيات', shortDesc: 'Buffer Overflow و Rowhammer و Meltdown و Spectre ثلاثية الأبعاد.' },
    ],
    recommendedLab: 'firewall',
  },
  {
    id: 4,
    titleAr: 'التشفير (Cryptography)',
    titleEn: 'Cryptography',
    shortTitle: 'التشفير و DH',
    slides: 51,
    summary:
      'عناصر تأمين الاتصال الأربعة، مقارنة التشفير المتماثل وغير المتماثل، سيناريوهات Alice وBob، مسألة Diffie-Hellman الرقمية ومجموعات Cisco DH، Steganography، Hashing & Salting، HMAC والتوقيع الرقمي.',
    examTrap:
      'الـ Hash وحده لا يحمي من MitM — نحتاج HMAC (مفتاح سري + Hash) لمصادقة المصدر. وفي التشفير غير المتماثل: للسرية نستخدم مفتاح المستقبل العام (Bob Public)، وللمصادقة نستخدم مفتاح المرسل الخاص (Alice Private).',
    sections: [
      {
        titleAr: 'العناصر الأربعة لتأمين الاتصالات',
        termEn: '4 Security Communication Elements',
        bullets: [
          'Data Confidentiality (السرية): بالتشفير المتماثل أو غير المتماثل.',
          'Data Integrity (السلامة): بدوال التجزئة SHA-2 / SHA-3 (أما MD5 وSHA-1 فقديمان وغير آمنين).',
          'Origin Authentication (مصادقة المصدر): بـ HMAC (Hash + مفتاح سري مشترك).',
          'Non-Repudiation (عدم الإنكار): بالتوقيع الرقمي (Digital Signatures).',
        ],
      },
      {
        titleAr: 'التشفير المتماثل مقابل غير المتماثل',
        termEn: 'Symmetric vs Asymmetric',
        bullets: [
          'Symmetric (متماثل): نفس المفتاح السري، سريع، مفاتيح قصيرة (40–256 بت، الحد الأدنى الموصى 128). نوعان: Block (64/128 بت) وStream (1 بت/بايت).',
          'خوارزميات المتماثل: AES (128/192/256 — الموصى به) • DES (قديم غير آمن) • 3DES (قيد الإيقاف) • SEAL (160 بت Stream) • RC4 (معرّض للثغرات، تجنّبه).',
          'Asymmetric (غير متماثل): زوج مفاتيح (عام/خاص)، أبطأ، مفاتيح طويلة (512–4096 بت؛ ≥2048 موثوق، ≤1024 غير آمن). يُستخدم في IKE وTLS/SSL وSSH.',
          'خوارزميات غير المتماثل: RSA (تحليل أعداد أولية كبيرة) • ECC (≥224 بت، مفاتيح أصغر وكفاءة عالية) • DSA/DSS (512–1024) • ElGamal (يضاعف حجم النص المشفر ~2×) • DH.',
        ],
      },
      {
        titleAr: 'سيناريوهات Alice و Bob في غير المتماثل',
        termEn: 'Key Usage Scenarios',
        bullets: [
          'السرية فقط (Confidentiality): تشفير بمفتاح Bob العام ← فك التشفير بمفتاح Bob الخاص.',
          'المصادقة فقط (Authentication): تشفير بمفتاح Alice الخاص ← فك التشفير بمفتاح Alice العام.',
          'المجتمع (سرية + سلامة + مصادقة): تشفير الرسالة بمفتاح Bob العام + تشفير الـHash بمفتاح Alice الخاص.',
        ],
      },
      {
        titleAr: 'تبادل مفاتيح Diffie-Hellman والمثال الرسمي',
        termEn: 'DH Numerical Example & Cisco Groups',
        bullets: [
          'تشبيه الألوان: لون مشترك أصفر + ألوان سرية (أحمر/أزرق) ← تبادل الخليط (برتقالي/أخضر) ← نفس اللون السري النهائي دون إرساله.',
          'المثال الرقمي (ص24): p = 23, g = 5, a = 6 (Alice), b = 15 (Bob).',
          'A = 5⁶ mod 23 = 8  |  B = 5¹⁵ mod 23 = 19  ⇒  S = 19⁶ mod 23 = 2 و 8¹⁵ mod 23 = 2!',
          'مجموعات Cisco IOS DH: Group 1 (768) • Group 2 (1024) • Group 5 (1536) • Group 14 (2048 موثوق) • Group 15 (3072) • Group 16 (4096).',
        ],
        formula: 'A = gᵃ mod p  |  B = gᵇ mod p  |  S = Bᵃ mod p = Aᵇ mod p',
      },
      {
        titleAr: 'Steganography و Hashing و Salting و HMAC',
        termEn: 'Hiding, Hashing & Digital Signatures',
        bullets: [
          'Steganography: إخفاء وجود الرسالة (Cover Object + Embedded Data + Stego Key). LSB في صورة 24-bit RGB يخفي 3 بتات/بكسل.',
          'خصائص Hash h=H(x): طول دخل متغير، طول خرج ثابت، سريعة الحساب، أحادية الاتجاه (One-way)، ومقاومة للتصادم (Collision-resistant).',
          'Salting: قيمة عشوائية غير سرية (CSPRNG) تُضاف لكلمة المرور قبل التجزئة وتُخزن مع الـHash لهزيمة Rainbow Tables ومنع تطابق الهاشات.',
          'التوقيع الرقمي (DSS: DSA/RSA/ECDSA) يحقق: Authentic, Unalterable, Not Reusable, Non-Repudiated (ومنه Code Signing وDigital Certificates).',
        ],
      },
    ],
    keyTakeaways: [
      'DH Slide Example: p=23, g=5, a=6, b=15 ⇒ A=8, B=19, S=2.',
      'Symmetric (AES) للبيانات الضخمة؛ Asymmetric (RSA ≥ 2048 / ECC ≥ 224) لتبادل المفاتيح والتوقيع.',
      'Salting يهزم Rainbow Tables؛ HMAC يحقق السلامة + مصادقة المصدر.',
    ],
    modes: [
      { id: 'dh', label: 'تبادل Diffie-Hellman', shortDesc: 'محاكاة ألوان وحسابات p=23, g=5 بوجود Eve المتنصتة.' },
      { id: 'asym', label: 'المتماثل vs غير المتماثل', shortDesc: 'كيف تُؤمَّن السرية والمصادقة بمفاتيح Alice و Bob.' },
      { id: 'hash_salt', label: 'Hashing و Salting', shortDesc: 'لماذا يهزم Salt جداول Rainbow Tables مقارنة بالتجزئة العادية.' },
    ],
    recommendedLab: 'dh',
  },
  {
    id: 5,
    titleAr: 'أمن الشبكات',
    titleEn: 'Network Security',
    shortTitle: 'Onion و ZPF',
    slides: 41,
    summary:
      'الدفاع في العمق، الأصول ودورة حياتها الخمسية، Security Onion مقابل Artichoke، أنواع جدران الحماية وطوبولوجياتها الثلاث (Private/Public, DMZ, ZPF)، وسجلات الأحداث ومعادلة Syslog PRI.',
    examTrap:
      'في ZPF الحركة داخل نفس المنطقة (Intra-zone) مسموحة افتراضيًا، وبين منطقتين (Inter-zone) ممنوعة افتراضيًا. الإجراء Inspect متابع للحالة (Stateful) ويسمح برجوع الرد، أما Pass فاتجاه واحد فقط (Stateless)!',
    sections: [
      {
        titleAr: 'الأصول ودورة حياتها الخمسية',
        termEn: 'Assets & 5 Lifecycle Stages',
        bullets: [
          'الأصول: Information (البيانات أعظم أصل), Software, Physical, Services.',
          'دورة حياة الأصول (5 مراحل): 1) Procurement (الشراء) → 2) Deployment (النشر) → 3) Utilization (الاستخدام — الأطول زمنًا) → 4) Maintenance (الصيانة) → 5) Disposal (التخلص ومسح البيانات).',
        ],
      },
      {
        titleAr: 'الدفاع في العمق: Onion مقابل Artichoke',
        termEn: 'Defense-in-Depth & 5 Strategies',
        bullets: [
          'الطبقات: Edge Router (R1) → Firewall → Internal Router (R2) → IPS / Web / Email / IAM.',
          'Security Onion (البصلة): يُجبر المهاجم على اختراق كل طبقة بالترتيب.',
          'Security Artichoke (الخرشوفة): ينتزع المهاجم أوراقًا خارجية منتقاة ليصل مباشرة للقلب (البيانات).',
          'الاستراتيجيات الخمس: Layering (التدرج)، Limiting (التقييد)، Diversity (التنوع)، Obscurity (الإخفاء)، Simplicity (البساطة).',
        ],
      },
      {
        titleAr: 'أنواع جدران الحماية وطوبولوجيا DMZ',
        termEn: 'Firewall Types & 3 Topologies',
        bullets: [
          'الأنواع: Packet Filtering (Stateless L3/L4) • Stateful (الأكثر شيوعًا بجدول حالة L3/L4) • Application Gateway/Proxy (L3/4/5/7) • NGFW (IPS + وعي بالتطبيقات) • Host-based • Hybrid.',
          'الطوبولوجيا 1: Private / Public (واجهتان).',
          'الطوبولوجيا 2 (DMZ — 3 واجهات): Private→DMZ وPrivate→Public مسموح • Public→DMZ انتقائي (80/443/53/25) • Public→Private وDMZ→Private ممنوعان تمامًا!',
        ],
      },
      {
        titleAr: 'جدار الحماية القائم على المناطق (ZPF)',
        termEn: 'Zone-Based Policy Firewall',
        bullets: [
          'Intra-zone (نفس المنطقة) مسموح افتراضيًا؛ Inter-zone (بين منطقتين) ممنوع افتراضيًا ما لم تُنشأ سياسة.',
          'الإجراءات الثلاثة: Inspect (Stateful — يسمح بعودة الرد تلقائيًا) • Pass (Stateless — اتجاه واحد فقط) • Drop (إسقاط وحجب).',
        ],
      },
      {
        titleAr: 'إدارة السجلات وSyslog PRI',
        termEn: 'Logs, Windows Event Viewer & Syslog',
        bullets: [
          'خطوات إدارة السجلات (5): Generating → Transmitting → Storing → Analyzing → Disposing.',
          'Windows Event Viewer: 5 فئات (Application, System, Setup, Security, Command-Line) و5 أنواع أحداث (Error, Warning, Information, Success Audit, Failure Audit).',
          'Syslog: رسالة نصية < 1KB عبر UDP 514 (أو TCP 5000)، مكونة من 3 أجزاء: PRI و HEADER و MSG.',
          'شدة الخطورة Severity (0..7): 0 Emergency • 1 Alert • 2 Critical • 3 Error • 4 Warning • 5 Notice • 6 Informational • 7 Debug.',
        ],
        formula: 'PRI = (Facility × 8) + Severity   |   Facility=⌊PRI/8⌋, Severity=PRI mod 8',
      },
    ],
    keyTakeaways: [
      'Syslog عبر UDP 514: PRI = (Facility × 8) + Severity (0 الأخطر Emergency .. 7 Debug).',
      'DMZ يمنع Public→Private وDMZ→Private. ZPF: Inspect (Stateful) vs Pass (One-way).',
      'Asset Lifecycle: Procurement → Deployment → Utilization (الأطول) → Maintenance → Disposal.',
    ],
    modes: [
      { id: 'onion', label: 'Onion مقابل Artichoke', shortDesc: 'قارن الدفاع متعدد الطبقات وتقشير الأوراق الخارجية.' },
      { id: 'zpf', label: 'محاكاة DMZ و ZPF', shortDesc: 'أطلق حزمًا بين Private/DMZ/Public وراقب Inspect و Pass و Drop.' },
    ],
    recommendedLab: 'syslog',
  },
  {
    id: 6,
    titleAr: 'أمن الأنظمة (1): Windows',
    titleEn: 'System Security – Part 01 (Windows)',
    shortTitle: 'Windows و NTFS',
    slides: 59,
    summary:
      'معمارية Windows (User Mode vs Kernel Mode وHAL)، أنظمة الملفات وبنية NTFS وتيارات ADS، Firmware (BIOS/UEFI)، الريجستري وmsconfig، العمليات والخدمات، PowerShell وWMI، وأدوات الشبكة netstat -abno وSMB وRDP.',
    examTrap:
      'تذكر الفرق: HKLM يشغّل الخدمات مع كل Boot لكل المستخدمين، أما HKCU فللمستخدم المسجل حاليًا فقط. وتيار ADS يُكتب بنقطتين: filename.txt:ADS. وأمر ربط المنافذ بـPID هو netstat -abno (يتطلب Run as Administrator).',
    sections: [
      {
        titleAr: 'معمارية Windows: HAL و User/Kernel Mode',
        termEn: 'Windows Architecture',
        bullets: [
          'HAL (Hardware Abstraction Layer): طبقة برمجية تدير التواصل بين العتاد المتنوع والنواة (Kernel).',
          'User Mode: تنفذ فيه التطبيقات بمساحة عناوين معزولة وصلاحيات محدودة.',
          'Kernel Mode: ينفذ فيه النظام الأساسي بصلاحيات كاملة على العتاد والذاكرة وأي تعليمة CPU.',
          'الفصل يمنع التطبيقات من إفساد كود نظام التشغيل.',
        ],
      },
      {
        titleAr: 'أنظمة الملفات وبنية NTFS و ADS',
        termEn: 'FAT / HFS+ / EXT / NTFS & ADS',
        bullets: [
          'FAT/exFAT (قديم وقيود أحجام) • HFS+ (macOS) • EXT (Linux) • NTFS (القياسي في Windows: موثوق، يدعم الاستعادة والأمان).',
          'بنية قرص NTFS: 1) Partition Boot Sector (يحدد مكان MFT ونسخة احتياطية بآخر القطاع) → 2) MFT (مواقع كل الملفات وصلاحياتها وطوابعها) → 3) System Files (مخفية) → 4) File Area (ملفات المستخدم).',
          'Alternate Data Streams (ADS): المحتوى الأساسي في $DATA، ويمكن إرفاق تيار مخفي بالصيغة filename.txt:ADS.',
        ],
        formula: 'ADS Syntax: filename.txt:ADS',
      },
      {
        titleAr: 'الإقلاع والـRegistry وmsconfig والعمليات',
        termEn: 'BIOS/UEFI, Registry & Processes',
        bullets: [
          'BIOS (قديم من الثمانينات) vs UEFI (حديث، أسرع، أمان أعلى، يدعم أقراص أكبر).',
          'Registry Startup: HKEY_LOCAL_MACHINE (HKLM: كل إقلاع) vs HKEY_CURRENT_USER (HKCU: عند دخول المستخدم فقط).',
          'msconfig: 5 تبويبات (General, Boot, Services, Startup, Tools) وأنماط Normal / Diagnostic / Selective وSafe Boot.',
          'Process (برنامج قيد التشغيل) يحتوي Thread واحد أو أكثر بنفس مساحة العناوين، وServices هي عمليات خلفية طويلة الأمد.',
        ],
      },
      {
        titleAr: 'امتيازات المسؤول و PowerShell و WMI',
        termEn: 'Least Privilege, PowerShell & WMI',
        bullets: [
          'لا تستخدم حساب Administrator يوميًا لأن أي Malware تعمل بالجلسة ترث صلاحياته الكاملة تلقائيًا (وراثة الصلاحيات).',
          'PowerShell: cmdlets وملفات .ps1 وfunctions. مستويات المساعدة الـ4: get-help، -examples، -detailed، -full.',
          'WMI (Windows Management Instrumentation): أداة إدارة عن بُعد؛ يستغلها المهاجمون لأنها حركة موثوقة غالبًا ولا تترك أثرًا واضحًا على الجهاز المستهدف.',
        ],
      },
      {
        titleAr: 'أدوات الشبكة والمراقبة والأمان',
        termEn: 'netstat, nslookup, SMB, RDP & Security',
        bullets: [
          'nslookup [domain]: فحص DNS. netstat -abno (بصلاحيات Admin): عرض الاتصالات النشطة وربط المنافذ بأرقام PID.',
          'SMB لمشاركة الملفات بصيغة UNC: \\\\servername\\sharename\\file. RDP للتحكم عن بُعد (هدف شائع للمهاجمين).',
          'الأمان: Event Viewer (eventvwr.msc) • Windows Update (التصحيحات الأمنية) • Local Security Policy (كلمات المرور وقفل الحساب) • Windows Defender (مفعل افتراضيًا) • Firewall (سياسة مقيدة: افتح المطلوب فقط).',
        ],
        formula: 'UNC: \\\\servername\\sharename\\file   |   C:\\> netstat -abno',
      },
    ],
    keyTakeaways: [
      'User Mode (معزول ومقيد) vs Kernel Mode (وصول كامل للعتاد) عبر HAL.',
      'NTFS: Boot Sector → MFT → System Files → File Area. صيغة ADS: file.txt:ADS.',
      'netstat -abno يربط المنفذ بـ PID لكشف البرمجيات الخبيثة.',
    ],
    modes: [
      { id: 'arch', label: 'User vs Kernel و HAL', shortDesc: 'تفاعل مع طبقات معمارية Windows وصلاحيات Administrator.' },
      { id: 'ntfs', label: 'بنية NTFS و ADS', shortDesc: 'تفحص Boot Sector و MFT وتيار Alternate Data Stream المخفي.' },
      { id: 'netstat', label: 'مراقبة netstat و WMI', shortDesc: 'اربط الاتصالات الشبكية بأرقام PID واكشف المنفذ المشبوه.' },
    ],
  },
  {
    id: 7,
    titleAr: 'أمن الأنظمة (2): Linux والأطراف',
    titleEn: 'System Security – Part 02 (Linux & Endpoint)',
    shortTitle: 'Linux و chmod',
    slides: 44,
    summary:
      'Linux في SOC (Security Onion وSguil وKali)، الأوامر الأساسية وPiping، المنافذ القياسية، التقسية، صلاحيات chmod الثمانية، Hard Links مقابل Symbolic Links، وأمن الأطراف وBitLocker+TPM وميزات Apple والحماية المادية.',
    examTrap:
      'في Linux: r=4, w=2, x=1 والمستخدم الوحيد الذي يتجاوز صلاحيات الملفات هو root. عند حذف الملف الأصلي يبقى Hard Link سليمًا (نفس الـinode) بينما ينكسر Symlink (يشير للمسار فقط)!',
    sections: [
      {
        titleAr: 'Linux في مركز العمليات الأمنية (SOC)',
        termEn: 'Linux, Security Onion, Sguil & Kali',
        bullets: [
          'Linux (1991): مفتوح المصدر، خفيف، مبني للشبكات، كل شيء فيه ملف (Everything is a file)، تحكم كامل عبر CLI وroot.',
          'التوزيعات: Debian/Ubuntu، Red Hat، Kali Linux (توزيعة اختبار اختراق مجهزة مسبقًا).',
          'حزمة Security Onion تضم Sguil Console (واجهة محلل الأمن الأساسية) مع Wireshark وIDS وFirewalls وLog Managers وSIEM.',
        ],
      },
      {
        titleAr: 'الأوامر الأساسية و Piping والمنافذ القياسية',
        termEn: 'Commands, Pipe "|" & Well-Known Ports',
        bullets: [
          'الأوامر: ls, cd, mkdir, cp, mv, rm, cat, grep, chmod, chown, dd, pwd, ps, top, kill, su, sudo, ifconfig, iwconfig, apt-get, passwd, man, shutdown.',
          'Piping (|): يمرر مخرج stdout للأمر الأول كمدخل stdin للثاني — مثال: ls -l | grep host.',
          'المنافذ القياسية (0–1023): FTP 20/21 • SSH 22 • Telnet 23 • SMTP 25 • DNS 53 • DHCP 67/68 • TFTP 69 • HTTP 80 • POP3 110 • NTP 123 • SNMP 161/162 • HTTPS 443.',
        ],
      },
      {
        titleAr: 'التقسية (Hardening) وأنظمة الملفات',
        termEn: 'Device Hardening & Linux FS',
        bullets: [
          'تقسية النظام: الأمان المادي، تقليل الحزم، تعطيل الخدمات غير المستخدمة (systemctl disable telnet)، إغلاق المنافذ (ufw default deny incoming; ufw allow 22/tcp).',
          'استخدام SSH وتعطيل دخول root عبر SSH، تعطيل الإدراج التلقائي لـ USB، وتحديث النظام باستمرار (apt update && apt upgrade).',
          'أنظمة ملفات Linux: ext2 (قديم) • ext3 (Journaled) • ext4 (الحديث) • NFS (شبكي) • Swap (ذاكرة افتراضية عند امتلاء RAM).',
        ],
      },
      {
        titleAr: 'صلاحيات ls -l و Octal chmod والروابط',
        termEn: 'Octal Permissions & Hard vs Sym Links',
        bullets: [
          'حقول ls -l: 1) النوع والصلاحيات (-rwxrw-r--) 2) عدد الروابط الصلبة 3) المالك 4) المجموعة 5) الحجم بالبايت 6) تاريخ التعديل 7) الاسم.',
          'أوزان chmod الثمانية: 0 (---), 1 (--x), 2 (-w-), 3 (-wx), 4 (r--), 5 (r-x), 6 (rw-), 7 (rwx). مثال: 764 = -rwxrw-r--.',
          'Hard Link (ln): يشير لنفس الـinode؛ تتزامن البيانات ولا تُحذف إلا بحذف كل الروابط (ملفات فقط، نفس القسم).',
          'Symbolic Link (ln -s): يشير لمسار الملف؛ ينكسر عند حذف الأصل، لكنه يدعم المجلدات والربط عبر أقسام مختلفة.',
        ],
        formula: 'r = 4  |  w = 2  |  x = 1   (e.g. 7=4+2+1=rwx, 6=4+2=rw-, 4=r--)',
      },
      {
        titleAr: 'فحص Rootkit وأمن الأطراف وApple والمادي',
        termEn: 'Endpoint Defense, BitLocker/TPM & Physical',
        bullets: [
          'fork() تنشئ عملية ابنة (Child) بـ PID فريد. لفحص الروتكيت: sudo chkrootkit (وغالبًا الحل النهائي إعادة التثبيت).',
          'حلول الأطراف: Host Firewall • HIDS • HIPS • Endpoint EDR • DLP • NGFW.',
          'التشفير: Windows EFS (ملف/مجلد) vs BitLocker FDE (كامل القرص) الذي يتطلب شريحة TPM 2.0 على اللوحة الأم.',
          'ميزات Apple: FileVault (AES عتادي)، Secure Boot، معالجة البصمة بمعالج معزول، Find My Mac، XProtect، MRT، Gatekeeper (البرامج الموقّعة فقط).',
          'الحماية المادية: أقفال الكابلات، أقفاص Faraday (حجب الكهرومغناطيسية)، Deadbolt & Cipher Locks، وأنظمة RFID.',
        ],
      },
    ],
    keyTakeaways: [
      'chmod: r=4, w=2, x=1 (764 = -rwxrw-r--). فقط root يتجاوز الصلاحيات.',
      'Hard Link (ln) يصمد بعد حذف الأصل؛ Symlink (ln -s) ينكسر لكنه يدعم المجلدات وعبر الأقسام.',
      'BitLocker + TPM (FDE) • Gatekeeper (توقيع macOS) • Faraday (حجب كهرومغناطيسي).',
    ],
    modes: [
      { id: 'perms', label: 'صلاحيات chmod والروابط', shortDesc: 'مكعبات rwx التفاعلية + تجربة حذف Hard Link مقابل Symlink.' },
      { id: 'ports_soc', label: 'منافذ Linux وأمن الأطراف', shortDesc: 'أغلق المنافذ غير المستخدمة وفعّل TPM/BitLocker وFaraday.' },
    ],
    recommendedLab: 'chmod',
  },
  {
    id: 8,
    titleAr: 'أمن الحوسبة السحابية',
    titleEn: 'Cloud Security',
    shortTitle: 'السحابة والـVM',
    slides: 35,
    summary:
      'المحاكاة الافتراضية (Type I/II Hypervisors وContainers وVDI)، نماذج XaaS وتصنيفات السحابة، Fog مقابل Edge، التهديدات السبعة، نموذج المسؤولية المشتركة، Microsegmentation، البرمجة الآمنة، وحالات البيانات الثلاث وVM Sprawl.',
    examTrap:
      'في جدول المسؤولية المشتركة (ص15): البيانات (Data) دائمًا مسؤولية العميل Client في كل النماذج (On-Prem / IaaS / PaaS / SaaS)! البنية المادية CSP في IaaS/PaaS/SaaS، ونظام التشغيل CSP في PaaS/SaaS فقط.',
    sections: [
      {
        titleAr: 'المحاكاة الافتراضية: Hypervisors و Containers و VDI',
        termEn: 'Type I vs Type II & Docker/K8s',
        bullets: [
          'Type I Hypervisor (Bare-Metal): يعمل مباشرة على العتاد ← كفاءة وأداء أعلى للشركات.',
          'Type II Hypervisor (Hosted): يعمل كتطبيق فوق نظام تشغيل مضيف ← مناسب للاختبار والتطوير.',
          'Containers: تغلّف التطبيق واعتماداته فقط (دون نظام تشغيل كامل). Docker أشهر منصة، وKubernetes يديرها وينسقها.',
          'VDI: استضافة أسطح المكتب مركزيًا على خادم. تحذير أمني: اختراق VM أو حاوية ذات صلاحيات عالية قد يمكّن من اختراق المضيف!',
        ],
      },
      {
        titleAr: 'نماذج الخدمة (XaaS) وتصنيفات النشر و Fog/Edge',
        termEn: 'SaaS/PaaS/IaaS & Fog vs Edge',
        bullets: [
          'XaaS: SaaS (تطبيقات جاهزة) • PaaS (أدوات ومنصات تطوير) • IaaS (خوادم وتخزين وشبكات افتراضية).',
          'تصنيفات النشر: Private (تحكم أعلى وتكلفة أعلى) • Public (أقل تكلفة وأقل تحكم) • Hybrid (دمج الاثنين) • Community (مشتركة بين مؤسسات نفس القطاع).',
          'Fog Computing: معالجة عند بوابة IoT/Fog Node بين الجهاز والسحابة.',
          'Edge Computing: معالجة مباشرة على الجهاز/المستشعر لتقليل التأخير (Latency) للصفر.',
        ],
      },
      {
        titleAr: 'التهديدات السحابية السبعة وSDN وMicrosegmentation',
        termEn: '7 Cloud Threats & SDN Controls',
        bullets: [
          'التهديدات الـ7: 1) Data Breaches 2) Cloud Misconfiguration 3) Poor Architecture/Shared Resp 4) Compromised Credentials 5) Insider Threat 6) Insecure UI/API 7) Limited Visibility.',
          'SDN (Software-Defined Networking): يفصل مستوى التحكم (Control) عن التمرير (Forwarding) لتمكين عزل مرن وجدران حماية ديناميكية.',
          'Microsegmentation (Hypersegregation): تقسيم الشبكة لمناطق عزل صغيرة لمنع الحركة الجانبية (Lateral Movement).',
        ],
      },
      {
        titleAr: 'نموذج المسؤولية المشتركة والبرمجة الآمنة',
        termEn: 'Shared Responsibility & Secure Coding',
        bullets: [
          'Data: دائمًا Client. Endpoints: Client إلا في SaaS (Shared). IAM: Client ثم Shared في PaaS/SaaS.',
          'App & Network: Client في On-Prem/IaaS، Shared في PaaS، CSP في SaaS. OS: CSP في PaaS/SaaS. Physical: CSP في IaaS/PaaS/SaaS.',
          'تطوير التطبيقات: Dev → Version Control → Sandbox → QA → Staging → Production (مع Provisioning/Deprovisioning).',
          'البرمجة الآمنة: Normalization • Stored Procedures (SQL مجمّع مسبقًا ضد SQLi) • Obfuscation (تمويه الكود) vs Camouflage (بيانات وهمية) • Code Signing وSecure Cookies (HTTPS فقط).',
          'قواعد التحقق من المدخلات الأربعة (Input Validation): Size • Format • Consistency • Range.',
        ],
      },
      {
        titleAr: 'حالات البيانات الثلاث وحماية VMs و VM Sprawl',
        termEn: '3 States of Data & VM Sprawl',
        bullets: [
          'Data at Rest (مخزنة): AES-256 + صلاحيات صارمة + حماية مادية.',
          'Data in Transit (أثناء النقل): HTTPS/TLS + HMAC.',
          'Data in Process (قيد المعالجة في RAM/Cache): عزل الذاكرة + IAM + حماية الأطراف.',
          'حماية VMs: عزل الـSubnet، إغلاق المنافذ غير اللازمة، تعطيل الحسابات الافتراضية، مضاد فيروسات وجدار حماية/IPS.',
          'VM Sprawl: تكاثر غير مراقب للآلات الافتراضية يخلق أنظمة منسية غير محدّثة ← حله: السياسات والتسجيل والتدقيق المستمر (Logging & Auditing).',
        ],
      },
    ],
    keyTakeaways: [
      'Type I على العتاد مباشرة؛ Type II فوق Host OS. Docker للحاويات وKubernetes لإدارتها.',
      'Data = دائمًا Client في كل نماذج السحابة. Input Validation: Size, Format, Consistency, Range.',
      'At Rest (AES-256) • In Transit (TLS/HMAC) • In Process (Memory Isolation/IAM).',
    ],
    modes: [
      { id: 'virt', label: 'الافتراضية و Fog / Edge', shortDesc: 'قارن Type I و Type II و Containers وأبراج Edge → Fog → Cloud.' },
      { id: 'shared', label: 'المسؤولية المشتركة', shortDesc: 'بدّل بين On-Prem و IaaS و PaaS و SaaS لمشاهدة ملكية كل طبقة.' },
    ],
    recommendedLab: 'risk',
  },
  {
    id: 9,
    titleAr: 'التحكم في الوصول',
    titleEn: 'Access Controls',
    shortTitle: 'AAA و Zero Trust',
    slides: 31,
    summary:
      'الضوابط المادية والمنطقية والإدارية، إطار AAA وعوامل المصادقة الثلاثة وMFA، ركائز Zero Trust الثلاث، نماذج التحكم الستة، صلاحيات NTFS وقواعد النقل/النسخ وExplicit Deny، وسياسات Active Directory.',
    examTrap:
      'قاعدتان أساسيتان في الامتحان: (1) أي Explicit Deny يلغي جميع صلاحيات Allow حتى لو كان المستخدم Administrator! (2) في NTFS الحالة الوحيدة التي يحتفظ فيها الملف بصلاحياته هي Move داخل نفس القرص (Same Volume)، أما Copy أو Move لقرص آخر فيرث الهدف.',
    sections: [
      {
        titleAr: 'فئات الضوابط الثلاث وإطار AAA',
        termEn: 'Physical / Logical / Admin & AAA',
        bullets: [
          'Physical (حراس، أبواب مقفلة، كاميرات، بطاقات، أقفال لابتوب) • Logical (تشفير، كلمات مرور، بصمة، ACLs، جدران حماية، IDS) • Administrative (سياسات، إجراءات، تدريب، تصنيف بيانات).',
          'AAA (مثال بطاقة الائتمان): Authentication (من أنت) • Authorization (سقف الصرف والصلاحيات عبر ACLs) • Accounting (تسجيل الموارد والمدة والتعديلات للمحاسبة).',
          'عوامل المصادقة: Something You Know (كلمة مرور/PIN) • Something You Have (بطاقة ذكية/OTP Key Fob) • Something You Are (بصمات فسيولوجية أو سلوكية). 2FA/MFA تجمع عاملين أو أكثر.',
        ],
      },
      {
        titleAr: 'الأمن بالثقة الصفرية (Zero Trust Security)',
        termEn: '3 Pillars of Zero Trust',
        bullets: [
          'المبدأ: لا ثقة ضمنية (Never Trust, Always Verify) وتحويل كل نقطة وصول لحد أمني (Micro-perimeter) لمنع الحركة الجانبية.',
          '1) Workforce: التحقق من الأشخاص وأجهزتهم (الشخصية أو الخاصة بالشركة) في أي مكان.',
          '2) Workloads: تأمين تواصل التطبيقات والـAPIs والحاويات وقواعد البيانات.',
          '3) Workplace: تأمين كافة الأجهزة المتصلة بالشبكة بما فيها IoT والطابعات والكاميرات والأنظمة الصناعية.',
        ],
      },
      {
        titleAr: 'نماذج التحكم في الوصول الستة',
        termEn: 'Access Control Models',
        bullets: [
          'Least Privilege (أقل صلاحية مطلوبة) مقابل Privilege Escalation (ثغرة لرفع الصلاحية).',
          'DAC (الأقل تقييدًا: المالك يتحكم عبر ACLs) • MAC (الأكثر صرامة: تصنيفات أمنية عسكرية ومستويات Clearance).',
          'RBAC (حسب الدور الوظيفي) • ABAC (حسب سمات المستخدم والمورد والبيئة كالوقت والموقع).',
          'Rule-Based (شروط مثل عناوين IP/البروتوكولات) • TAC / Time-Based (قيود وقت ويوم الدخول).',
        ],
      },
      {
        titleAr: 'صلاحيات ملفات Windows وقواعد الوراثة والمنع',
        termEn: 'NTFS Permissions & Propagation',
        bullets: [
          'المستويات الـ5: Full Control • Modify (لا ينشئ جديدًا) • Read & Execute • Write • Read.',
          'Explicit Deny Override: أي Deny صريح يتغلب على كافة Allow حتى لعضو Administrators.',
          'Move (Same Volume) ⇒ يحتفظ بالصلاحيات الأصلية.',
          'Copy (Same Volume) • Move (Different Volume) • Copy (Different Volume) ⇒ ترث صلاحيات المجلد الهدف.',
        ],
      },
      {
        titleAr: 'سياسات الحسابات والمصادقة المؤسسية',
        termEn: 'AD Policies, Lockout, SSO & OAuth',
        bullets: [
          'Domain Security Policy (عبر Active Directory مركزية) مقابل Local Security Policy (جهاز مستقل).',
          'Password Policy: طول ≥ 8 أحرف، من 3 من 4 فئات (كبيرة/صغيرة/أرقام/رموز)، History = 24 كلمة مرور فريدة.',
          'Account Lockout Policy (المثال): 5 محاولات خاطئة ← قفل 30 دقيقة ← إعادة تصفير العداد.',
          'التقنيات: SSO (دخول موحد) • OAuth (مشاركة صلاحيات آمنة لطرف ثالث دون كلمة المرور) • Password Vault • KBA (أسئلة استرداد).',
        ],
      },
    ],
    keyTakeaways: [
      'AAA = Authentication (Know/Have/Are) • Authorization (ACLs) • Accounting (Logs).',
      'Zero Trust: Workforce • Workloads • Workplace. MAC الأكثر صرامة؛ DAC الأقل تقييدًا.',
      'Explicit Deny يلغي Allow حتى للـAdmin • Lockout: 5 محاولات/30 دقيقة • History: 24.',
    ],
    modes: [
      { id: 'aaa_zt', label: 'مسار AAA و Zero Trust', shortDesc: 'اختبر المصادقة والمحاسبة وركائز الثقة الصفرية ضد الحركة الجانبية.' },
      { id: 'models', label: 'نماذج التحكم في الوصول', shortDesc: 'استعرض DAC و MAC و RBAC و ABAC و Rule-Based و TAC.' },
    ],
    recommendedLab: 'chmod',
  },
  {
    id: 10,
    titleAr: 'مقدمة في الاختراق الأخلاقي',
    titleEn: 'Introduction to Ethical Hacking',
    shortTitle: 'منهجية CHM',
    slides: 32,
    summary:
      'الفرق الجوهري بين White Hat وCracker، الأسئلة الثلاثة الأساسية، فئات الجرائم المعلوماتية، فريق Tiger Team، الالتزامات الأخلاقية الـ3، خطوات التدقيق الـ6، ومراحل منهجية CEH Hacking Methodology (CHM) الخمس.',
    examTrap:
      'احفظ ترتيب CHM الخماسي بدقة: 1) Footprinting → 2) Scanning → 3) Enumeration → 4) Vulnerability Analysis → 5) System Hacking (Gaining Access → Privilege Escalation → Maintaining Access → Clearing Logs). والفارق الوحيد عن الـCracker هو الموافقة المكتوبة (Consent)!',
    sections: [
      {
        titleAr: 'تعريف الاختراق الأخلاقي والمصطلحات',
        termEn: 'White Hat vs Cracker & Consent',
        bullets: [
          'Ethical Hacker (White Hat): يختبر الأنظمة بنفس أدوات المهاجم ولكن بتفويض رسمي وبدون نية إلحاق الضرر ثم يبلّغ عن الثغرات لسدّها.',
          'Cracker / Attacker: يستغل مهاراته للهجوم غير المصرح به. الفرق الأساسي الوحيد هو الموافقة المسبقة (Consent) والشفافية.',
          'جرائم الحاسوب نوعان: جرائم يُستخدم فيها الحاسوب كأداة مساعدة، وجرائم يكون فيها الحاسوب هو الهدف نفسه.',
        ],
      },
      {
        titleAr: 'الأسئلة الثلاثة وفريق Tiger Team',
        termEn: '3 Key Questions & Audit Scope',
        bullets: [
          '1) ماذا يمكن للمهاجم أن يرى على النظام المستهدف؟ (Reconnaissance & Scanning).',
          '2) ماذا يمكن للمهاجم فعله بتلك المعلومات؟ (تحديد النوايا والتدابير المضادة).',
          '3) هل يتم ملاحظة محاولات المهاجم واكتشافها على النظام المستهدف؟',
          'Tiger Team: فريق خبراء متعدد التخصصات يختبر أمن الشبكة والأنظمة والحماية المادية معًا.',
        ],
      },
      {
        titleAr: 'الالتزامات القانونية الـ3 وخطوات التدقيق الـ6 وقيوده',
        termEn: 'NDA, Scope & 6-Step Audit Process',
        bullets: [
          'الالتزامات الـ3: 1) تفويض مكتوب وعقد موقّع قبل البدء 2) السرية واتفاقية NDA 3) الالتزام الصارم بحدود النطاق (Scope).',
          'خطوات التدقيق الـ6: مناقشة المتطلبات → إعداد وتوقيع NDA → تشكيل الفريق والجدولة → تنفيذ الاختبار ضمن النطاق → تحليل النتائج وكتابة التقرير → عرض النتائج للعميل.',
          'قيود الاختراق الأخلاقي: لا يستطيع المخترق الأخلاقي تأمين المؤسسة بمفرده؛ المؤسسة هي المسؤولة عن تطبيق الإصلاحات والضوابط.',
        ],
      },
      {
        titleAr: 'منهجية CEH Hacking Methodology (CHM) الخمسية',
        termEn: '5 CHM Phases',
        bullets: [
          '1) Footprinting (Reconnaissance): جمع معلومات عامة سلبية/نشطة (WHOIS، النطاقات، IP، الموظفين).',
          '2) Scanning: فحص الشبكة لاكتشاف الأجهزة النشطة والمنافذ المفتوحة والخدمات.',
          '3) Enumeration: اتصال نشط أكثر توغلاً (Intrusive) لاستخراج قوائم المستخدمين والمجلدات المشاركة وجداول التوجيه.',
          '4) Vulnerability Analysis: ربط النتائج بثغرات معروفة وترتيبها حسب الأولوية للاستغلال.',
          '5) System Hacking: (أ) Gaining Access (كسر كلمات مرور/استغلال) ← (ب) Privilege Escalation (رفع لصلاحيات Admin/root) ← (ج) Maintaining Access (Backdoors/Trojans) ← (د) Clearing Logs / Covering Tracks (مسح السجلات لتأخير الاكتشاف).',
        ],
      },
    ],
    keyTakeaways: [
      'الفرق بين White Hat وCracker = Consent + Transparency + NDA + Scope.',
      'CHM: Footprinting → Scanning → Enumeration → Vulnerability Analysis → System Hacking.',
      'Enumeration أكثر توغلاً من Scanning ويستخرج المستخدمين والمشاركات.',
    ],
    modes: [
      { id: 'chm', label: 'منهجية CHM الخماسية', shortDesc: 'تتبّع مراحل الاختراق الأخلاقي الخمس وحدود NDA والنطاق القانوني.' },
    ],
  },
];
