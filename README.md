# Suhbat

O‘zbek tilidagi, o‘qituvchi boshqaradigan oylik dasturlash interviewlari platformasi. Guruhlar va o‘quvchilar, qayta ishlatiladigan savollar banki, og‘zaki javoblarni baholash, oylik tarix va doska uchun reyting oynasini o‘z ichiga oladi.

## Ishga tushirish

Node.js 22 yoki yangiroq versiyada:

```sh
npm start
```

Brauzerda `http://127.0.0.1:4173` manzilini oching. Ilovani ishlatish uchun paket o‘rnatish yoki build kerak emas; statik fayllar `dist/` ichida. `PORT` orqali boshqa port tanlash mumkin. Saqlangan ma’lumotni qayta ochish uchun bir xil brauzer va manzildan foydalaning.

## Ma’lumotlar

Yozuvlar `localStorage` ichidagi `suhbat.data.v1` kalitida saqlanadi. Boshqa qurilmalar, brauzerlar va sayt manzillari bilan sinxronlash yo‘q. Brauzer ma’lumotlarini tozalashdan oldin **Zaxira nusxa → Zaxirani yuklab olish** orqali JSON faylni saqlang. **JSON faylni tanlash** orqali fayl tekshirilgach, mavjud ma’lumotlarni almashtirishni tasdiqlab tiklash mumkin.

Interview boshlanganda guruh nomi, o‘quvchi ismlari va savollar nusxalanadi. Keyingi tahrirlar tarixga ta’sir qilmaydi. To‘g‘ri javob 1, noto‘g‘ri javob 0 ball. Javobsiz savollar yakunlashga to‘sqinlik qiladi; qatnashmagan o‘quvchilar reytingga kiritilmaydi. Ball teng bo‘lsa, ismlar alifbo tartibida saralanadi va ketma-ket alohida o‘rin beriladi (1, 2, 3, 4). Yakunlangan interviewlar faqat o‘qiladi.

Savollar bankida savollar sahifaning o‘zidagi kartochkalarda yoziladi. **Yana savol qo‘shish** yoki **Ctrl + Enter** yangi kartochka yaratadi; kartochkani nusxalash va olib tashlash mumkin. **Barchasini saqlash** savollarni interviewlarda ishlatish uchun bankka yozadi. Bo‘sh yangi kartochkalar saqlanmaydi. Qoralama `sessionStorage`da shu brauzer oynasi uchun saqlanadi va sahifa yangilanganda tiklanadi; uni boshqa qurilmaga olib o‘tish yoki oynani yopishdan oldin bankka saqlang. Yakuniy zaxira fayliga faqat bankka saqlangan savollar kiradi.

## Tekshirish

```sh
npm test
npm ci
npm run test:browser
```

Hisoblash va saqlash testlari Node’ning standart test runnerida bajariladi. Brauzer testlari Windows’da o‘rnatilgan Microsoft Edge’dan foydalanadi. Boshqa tizimda avval `npx playwright install chromium` kerak. Test serveri avtomatik ishga tushadi. Skrinshot va xato izlari `.artifacts/` ichiga yoziladi.

Google Fonts ishlamasa, tizim shriftlari qo‘llanadi. Ilova funksiyalari tashqi API yoki backendga bog‘liq emas.

Dark mode sahifa tepasidagi tugma orqali yoqiladi; tanlov shu brauzerda saqlanadi. Dastlab tizim mavzusi ishlatiladi. Doska rejimi noutbuk va monitor ekraniga moslashadi; uzun natijalar jadvali ichida aylantiriladi. Mobil ekranda sahifani odatdagidek aylantirish mumkin.
