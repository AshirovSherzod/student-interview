import type { AppState } from "./models";
import { Icon } from "./Icon";
export function Backup({ data }: { data: AppState }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">HAMMASI O‘Z QO‘LINGIZDA</div>
          <h1>Zaxira nusxa</h1>
          <p>Guruhlar, savollar va natijalaringizni asrab qo‘ying.</p>
        </div>
      </div>
      <div className="storage-info">
        <Icon name="shield" />
        <div>
          <strong>Ma’lumotlar faqat shu brauzerda saqlanadi</strong>
          <p>
            Brauzer ma’lumotlari tozalansa, yozuvlar ham o‘chadi. Boshqa
            qurilmaga o‘tishdan oldin zaxira nusxasini yuklab oling.
          </p>
        </div>
      </div>
      <div className="backup-grid">
        <section className="panel backup-card">
          <span className="big-icon purple">
            <Icon name="download" />
          </span>
          <h2>Nusxasini saqlash</h2>
          <p>
            Barcha guruhlar, o‘quvchilar, savollar va interviewlarni bitta JSON
            faylga yuklab oling.
          </p>
          <div className="backup-stats">
            <span>{data.groups.length} guruh</span>
            <span>{data.students.length} o‘quvchi</span>
            <span>{data.interviews.length} interview</span>
          </div>
          <button type="button" className="button primary" data-action="export">
            <Icon name="download" />
            Zaxirani yuklab olish
          </button>
        </section>
        <section className="panel backup-card">
          <span className="big-icon blue">
            <Icon name="upload" />
          </span>
          <h2>Nusxadan tiklash</h2>
          <p>
            Avval yuklab olingan Suhbat zaxira faylini tanlang. Fayl
            tekshirilgach, tiklashni tasdiqlaysiz.
          </p>
          <div className="backup-caution">
            Tiklash mavjud ma’lumotlarni almashtiradi.
          </div>
          <label className="button secondary file-button">
            <Icon name="upload" /> JSON faylni tanlash
            <input
              type="file"
              id="import-file"
              accept=".json,application/json"
            />
          </label>
        </section>
      </div>
    </>
  );
}
