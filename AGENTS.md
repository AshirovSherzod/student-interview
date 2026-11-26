# Loyiha bilan ishlash

## Kontekst

Suhbat — o‘zbek tilidagi, o‘qituvchi boshqaradigan oylik dasturlash interviewlari va guruh reytingi platformasi. Foydalanuvchiga ko‘rinadigan matnlarni o‘zbek tilida saqlang.

## Tuzilish

- `src/` — React interfeysi, TypeScript modellari va ilova mantiqi.
- `src/models.ts`, `src/domain.ts`, `src/store.ts` — domen turlari, baholash va brauzer xotirasi.
- `src/question-editor.ts` — savol qoralamalari. `src/controller.ts` eski shablonlar va hodisalarni boshqaradi.
- `dist/` — Vite yig‘adigan statik fayllar. Manbani `src/` ichida tahrirlang.
- `tests/` — domen, saqlash va Playwright testlari.

## Ishga tushirish va tekshirish

Node.js 22.16 yoki yangiroq versiyada quyidagi buyruqlarni loyiha papkasida bajaring.

- `npm ci` — bog‘liqliklarni o‘rnatadi.
- `npm run dev` — lokal Vite serverini ishga tushiradi.
- `npm run build` — TypeScript turlarini tekshiradi va deploy uchun `dist/` papkasini yig‘adi.
- `npm test` — domen va saqlash testlarini bajaradi.
- `npm run test:browser` — production build bilan brauzer testlarini bajaradi.

Mantiq yoki saqlash o‘zgarsa tegishli Node testlarini, interfeys yoki foydalanuvchi oqimi o‘zgarsa brauzer testlarini bajaring. Faqat hujjat o‘zgarganda test shart emas. Yakuniy javobda bajarilgan tekshiruvlarni va tekshirilmagan qismlarni aniq ayting.

## Ma’lumotlar va xatti-harakatlar

- Ma’lumotlar brauzerning `localStorage` xotirasidagi `suhbat.data.v1` kalitida saqlanadi; qurilmalar, brauzerlar va sayt manzillari orasida sinxronlash yo‘q.
- Mavjud ma’lumot formatiga moslikni saqlang. Format o‘zgarsa, avvalgi yozuvlarni yo‘qotmaydigan migratsiya va mos tekshiruv qo‘shing.
- JSON zaxira eksporti va importini saqlang; import mavjud ma’lumotni almashtirishidan oldin tasdiq talab qiladi.
- Savol qoralamalari `sessionStorage`da saqlanadi; zaxira fayliga faqat bankka saqlangan savollar kiradi.
- Interview boshlanganda guruh, o‘quvchilar va savollar nusxalanadi. Keyingi tahrirlar tarixni o‘zgartirmasligi kerak; yakunlangan interviewlar faqat o‘qiladi.
- To‘g‘ri javob 1, noto‘g‘ri javob 0 ball. Javobsiz savollar yakunlashga to‘sqinlik qiladi; qatnashmagan o‘quvchilar reytingga kiritilmaydi. Ball teng bo‘lsa, ismlar alifbo tartibida saralanib, ketma-ket alohida o‘rin beriladi.
- Mobil ko‘rinish, doska rejimi va qorong‘i mavzuni o‘zgarishlarda hisobga oling.

## Deploy

Loyiha ChatGPT Sites’da joylashgan:

- Manzil: https://suhbat-interview-studio.corkymusic128.chatgpt.site
- Project ID: `appgprj_6b052bc0a0d081919d8f35583d85e630`
- Statik papka: `dist/`

Deploy ishlarida `.openai/hosting.json`dagi mavjud loyihadan foydalaning; takroriy sayt yaratmang. Saytning joriy holati va kirish ruxsatlarini Sites orqali tekshiring. Foydalanuvchi so‘ramasa auditoriyani o‘zgartirmang. Tokenlar yoki boshqa maxfiy qiymatlarni kodga, hujjatlarga va Git tarixiga yozmang.

## O‘zgartirish uslubi

Yangi interfeys uchun React komponentlari va TypeScript turlaridan foydalaning. Vazifa talab qilmasa yangi framework, backend yoki build tizimi kiritmang. Foydalanuvchining boshqa o‘zgarishlarini saqlang; faqat vazifaga tegishli fayllarni tahrirlang. Ishga tushirish yoki foydalanish tartibi o‘zgarsa `README.md`ni yangilang.
