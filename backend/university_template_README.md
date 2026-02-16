قالب استيراد الجامعات

- مكان الملف: `backend/university_template.csv`
- يمكنك فتح هذا الملف في Microsoft Excel أو LibreOffice Calc ثم حفظه كـ `.xlsx` إذا رغبت.

الأعمدة المدعومة (يمكن أن تكون بالعربية أو الإنجليزية):
- `name` أو `اسم` — مطلوب.
- `website` أو `موقع` — اختياري (اكتب رابط كامل مثل https://...).
- `country` أو `دولة` — اختياري؛ استخدم `Turkey` أو `Cyprus` لعرض صحيح في الواجهة.
- `description` أو `وصف` — اختياري.

قواعد:
- أي صف بدون قيمة في عمود `name` سيتم تجاهله.
- الأسماء المكررة تُتجاوز لتفادي إدخال نفس الجامعة مرتين.

مثال (الصف الأول رؤوس الأعمدة):
`name,website,country,description`
`Istanbul University,https://www.istanbul.edu.tr,Turkey,Large public university in Istanbul`

هل تريد أن أحول هذا الملف إلى `.xlsx` وأضعه هنا جاهزاً للتحميل؟