"""The page copy, written in English. Same meaning as the Arabic pages, no added claims.

Applied as exact text-node replacements so nothing else on the page moves.
"""
import re, glob, os
os.chdir('/tmp/cw')

COPY = {
    # en/index.html
    '10,860 منشأة في 177 دولة (متوسط 61.4 لكل دولة)، و23 دولة فيها منشأة واحدة بس. ده بداية مش حصر، والأولوية في التوسّع لمصر والسعودية والإمارات قبل التوزيع على باقي الدول. والحد الأقصى ٣٠٠ منشأة لكل دولة. ساعات العمل منشورة لـ5 منشأة، والباقي (10,855) مكتوب عليه «غير منشورة» بدل التخمين. التخصص في الفلتر مستخرج من اسم المنشأة نفسها، مش من تصنيف رسمي.':
        '10,860 facilities in 177 countries (61.4 per country on average), and 23 countries have only one facility. This is a start, not a census, and the next places we grow are Egypt, Saudi Arabia and the UAE before the rest. The cap is 300 facilities per country. Opening hours are published for 5 facilities; for the other 10,855 we write "not published" instead of guessing. The specialty in the filter comes from the facility\'s own name, not from an official category.',
    'كل التخصصات': 'All specialties',
    'صف': 'rows',
    'الفلتر شغّال في المتصفح على كل الصفوف. أول ١٢٠ منشأة محمّلة مع الصفحة، والباقي بيتحمّل لما تطلبه أو لما تفلتر. التخصص مستخرج من اسم المنشأة نفسها، مش تصنيف رسمي.':
        'The filter runs in the browser over every row. The first 120 facilities load with the page; the rest load when you ask for them or when you filter. The specialty comes from the facility\'s own name, not from an official category.',
    'عرض ٥٠٠ منشأة كمان': 'Show 500 more facilities',
    'تخصصات نادرة، وعرب في أوروبا وكندا، ومغتربون': 'Rare specialties, Arabs in Europe and Canada, and expats',
    'افتح الصفحة': 'Open the page',
    'أضف منشأة أو طالب بالملف': 'Add a facility or claim a listing',
    '٢٤ ساعة، ٧ أيام في الأسبوع': '24 hours, 7 days a week',
    '٢٤/٧ لخدمات الطوارئ': '24/7 emergency services',
    # en/niches.html
    'تخصصات نادرة، وأطباء عرب في أوروبا وكندا، ومغتربون': 'Rare specialties, Arab doctors in Europe and Canada, and expats',
    '١. التخصصات النادرة': '1. Rare specialties',
    'ابدأ من مرجع الأمراض النادرة': 'Start from a rare-disease reference',
    'اتأكد من الترخيص والتخصص': 'Check the licence and the specialty',
    'سجلات الترخيص': 'Licence registers',
    'اطلب تحويل مكتوب': 'Ask for a written referral',
    'سجّل مركز متخصص': 'Register a specialist centre',
    '٢. أطباء وعيادات عرب في أوروبا وكندا': '2. Arab doctors and clinics in Europe and Canada',
    'لو انت طبيب أو عيادة عربية في أوروبا أو كندا': 'If you are an Arab doctor or clinic in Europe or Canada',
    'نموذج التسجيل': 'Registration form',
    '٣. مغترب أو مسافر للعلاج': '3. An expat, or travelling for treatment',
    'اتأكد من ترخيص الطبيب في البلد اللي هتتعالج فيه': 'Check the doctor\'s licence in the country where you will be treated',
    'اسأل عن السعر قبل السفر، واكتب إيه اللي شامل': 'Ask the price before you travel, and what it includes',
    'التأمين والتأشيرة': 'Insurance and visa',
    'الملفات الطبية': 'Medical records',
    'سجلات الترخيص الرسمية': 'Official licence registers',
    'البلد أو المرجع': 'Country or reference',
    'السجل': 'Register',
    'GMC — الهيئة الطبية العامة': 'GMC — General Medical Council',
    'IMC — مجلس الطب الأيرلندي': 'IMC — Irish Medical Council',
    'كندا — أونتاريو': 'Canada — Ontario',
    'CPSO — كلية الأطباء والجراحين': 'CPSO — College of Physicians and Surgeons',
    'كندا — كولومبيا البريطانية': 'Canada — British Columbia',
    'كندا — كيبيك': 'Canada — Quebec',
    'CMQ — كلية الأطباء': 'CMQ — College of Physicians',
    'Bundesärztekammer — الاتحاد الطبي الألماني': 'Bundesärztekammer — German Medical Association',
    'الأمراض النادرة': 'Rare diseases',
    'Orphanet — مرجع الأمراض النادرة والأدوية اليتيمة': 'Orphanet — the rare-disease and orphan-drug reference',
}

TAG = re.compile(r'(<[^>]+>)')
changed = {}
for p in ['en/index.html', 'en/niches.html']:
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
    new = ''.join(parts)
    open(p, 'w', encoding='utf-8').write(new)
    changed[p] = n
print(changed)
