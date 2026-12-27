"""The copy for en/requests.html and en/data-status.html, plus the one label left on the home page."""
import re, os
os.chdir('/tmp/cw')

COPY = {
    # en/index.html (one label)
    'من اسم المنشأة': 'from the facility name',
    # en/requests.html
    'طلبات': 'Requests',
    'مطالبة بالملف، تصحيح بيانات، تقييم، أو تسجيل عيادة': 'Claim a listing, correct data, rate a facility, or register a clinic',
    'كل الطلبات هنا بتوصلنا وبتتراجع قبل أي تغيير في الدليل.': 'Every request here reaches us and is reviewed before anything changes in the directory.',
    'المطالبة بالملف مش تأكيد إن الملف موثّق': 'Claiming a listing is not proof that the listing is verified',
    'ده طلب، مش حجز': 'This is a request, not a booking',
    '١. طالب بالملف أو اطلب تصحيح': '1. Claim a listing or ask for a correction',
    'وسيلة تواصل (واتساب أو بريد)': 'Contact (WhatsApp or email)',
    'صفتك': 'Your role',
    'المسؤول عن المنشأة': 'The person responsible for the facility',
    'موظف في المنشأة': 'Someone who works at the facility',
    'مريض أو زائر': 'A patient or visitor',
    'غير ذلك': 'Something else',
    'إيه المطلوب؟': 'What are you asking for?',
    'تصحيح بيانات': 'Correct the data',
    'إضافة ساعات العمل': 'Add opening hours',
    'إضافة تخصصات وأسعار من عندنا': 'Add specialties and prices from us',
    'إزالة الملف': 'Remove the listing',
    'التفاصيل': 'Details',
    'ابعت الطلب': 'Send the request',
    '٢. سجّل عيادة أو مركز': '2. Register a clinic or centre',
    'الدولة والمدينة': 'Country and city',
    'التخصص أو النوع': 'Specialty or type',
    'اللغات': 'Languages',
    'العنوان': 'Address',
    'الموقع الرسمي': 'Official website',
    'ساعات العمل (لو عايز تنشرها)': 'Opening hours (if you want them published)',
    'وسيلة تواصل': 'Contact',
    'ابعت التسجيل': 'Send the registration',
    '٣. ابعت تقييم': '3. Send a rating',
    'مفيش تقييمات منشورة لحد الآن': 'No ratings published yet',
    '، ومفيش نجوم مخترعة على أي كارت.': ', and no invented stars on any card.',
    'تاريخ الزيارة': 'Date of the visit',
    'تقييمك': 'Your rating',
    'وسيلة تواصل للمراجعة (مش بتُنشر)': 'Contact for review (never published)',
    'ابعت التقييم': 'Send the rating',
    # en/data-status.html
    'البيانات دي جاية منين، ومعناها إيه': 'Where this data comes from, and what it means',
    'البند': 'Item',
    'العدد': 'Count',
    'منشآت في الدليل': 'Facilities in the directory',
    'دول فيها بيانات': 'Countries with data',
    'اترجعت من صفحة المنشأة الرسمية': "Reviewed from the facility's own page",
    'من بيانات مفتوحة (Wikidata CC0)': 'From open data (Wikidata CC0)',
    'عليها عنوان': 'Have an address',
    'عليها موقع إلكتروني': 'Have a website',
    'إحداثيات على مستوى المبنى': 'Building-level coordinates',
    'ساعات عمل منشورة من المصدر': 'Opening hours published at the source',
    'تواريخ المراجعة المسجّلة': 'Review dates recorded',
    'معنى الشارات': 'What the badges mean',
    'الأرقام دي مش تغطية كاملة': 'These numbers are not full coverage',
    '10,860 منشأة في 177 دولة، بمتوسط 61.4 منشأة لكل دولة، و23 دولة فيها منشأة واحدة بس. الدليل بداية: أغلب الدول لسه محتاجة منشآت أكتر، والأولوية لمصر والسعودية والإمارات. مفيش رقم هنا بيقول إننا بنغطي كل المنشآت في أي دولة.':
        '10,860 facilities in 177 countries, 61.4 per country on average, and 23 countries with only one facility. The directory is a start: most countries still need more facilities, and Egypt, Saudi Arabia and the UAE come first. No number here says we cover every facility in any country.',
    'الدولة': 'Country',
    'عليها هاتف': 'Have a phone',
    'أكبر ٢٥ دولة من 177 فيها بيانات. أغلب الدليل مستشفيات (10,859 من 10,860)، والحد الأقصى ٣٠٠ منشأة لكل دولة في نسخة العالم.':
        'The 25 largest of the 177 countries with data. Most of the directory is hospitals (10,859 of 10,860), and the cap is 300 facilities per country in the world edition.',
    'خطة التوسّع': 'Growth plan',
    'صفحة مصر': 'Egypt page',
    'صفحة السعودية': 'Saudi page',
    'الإمارات': 'UAE',
    'صفحة الإمارات': 'UAE page',
    'إيه اللي مش موجود في الدليل': 'What is not in the directory',
    'حجز مؤكد': 'A confirmed booking',
    'تقييمات المرضى': 'Patient ratings',
    'أسعار وتخصصات': 'Prices and specialties',
    'استشارة طبية': 'Medical advice',
    'تصحيح أو إزالة': 'Correction or removal',
    'أي منشأة تقدر تطلب تصحيح بياناتها أو إزالتها في أي وقت من':
        'Any facility can ask for its data to be corrected or removed at any time from the',
    'صفحة الطلبات': 'requests page',
}

TAG = re.compile(r'(<[^>]+>)')
report = {}
for p in ['en/index.html', 'en/requests.html', 'en/data-status.html']:
    t = open(p, encoding='utf-8').read()
    parts = TAG.split(t)
    n = 0
    for i, part in enumerate(parts):
        if part.startswith('<') or not re.search(r'[\u0600-\u06FF]', part):
            continue
        core = ' '.join(part.split())
        if core in COPY:
            lead = part[:len(part) - len(part.lstrip())]
            trail = part[len(part.rstrip()):]
            parts[i] = lead + COPY[core] + trail
            n += 1
    open(p, 'w', encoding='utf-8').write(''.join(parts))
    report[p] = n
print(report)
