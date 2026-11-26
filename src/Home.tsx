import type { AppState, Interview } from "./models";
import { Icon } from "./Icon";
import { progress } from "./domain";
import { monthLabel, monthNow } from "./dates";

export function InterviewRow({ interview }: { interview: Interview }) {
  const done = interview.participants.filter((p) =>
    ["done", "absent"].includes(progress(p)),
  ).length;
  const complete = interview.status === "completed";
  return (
    <a
      className="interview-row"
      href={"#" + (complete ? "results" : "interview") + "/" + interview.id}
    >
      <span className={"row-symbol " + (complete ? "green" : "purple")}>
        <Icon name={complete ? "trophy" : "chat"} />
      </span>
      <div className="row-main">
        <strong>{interview.title}</strong>
        <span>
          {interview.groupName} · {monthLabel(interview.month)}
        </span>
      </div>
      <div className="row-progress">
        <span>
          {done}/{interview.participants.length} o‘quvchi
        </span>
        <div className="progress-track">
          <span
            style={{
              width: (done / interview.participants.length) * 100 + "%",
            }}
          />
        </div>
      </div>
      <span className={"pill " + (complete ? "green" : "purple")}>
        <span />
        {complete ? "Yakunlangan" : "Davom etmoqda"}
      </span>
      <Icon name="arrow" />
    </a>
  );
}

function Stats({ data: d }: { data: AppState }) {
  const cards = [
    [
      "users",
      "Faol guruhlar",
      d.groups.filter((g) => !g.archived).length,
      "Birgalikda o‘rganamiz",
      "purple",
    ],
    [
      "code",
      "O‘quvchilar",
      d.students.filter(
        (s) =>
          !s.archived &&
          d.groups.some((g) => g.id === s.groupId && !g.archived),
      ).length,
      "Har bir o‘quvchi muhim",
      "blue",
    ],
    [
      "book",
      "Savollar banki",
      d.questions.length,
      "Bilimni sinashga tayyor",
      "orange",
    ],
    [
      "trophy",
      "Yakunlangan",
      d.interviews.filter((i) => i.status === "completed").length,
      "Natijalar tarixda saqlanadi",
      "green",
    ],
  ] as const;

  return (
    <div className="stats-grid">
      {cards.map(([symbol, title, count, note, tone]) => (
        <div className="stat-card" key={symbol}>
          <div className="stat-top">
            <span>{title}</span>
            <span className={"stat-icon " + tone}>
              <Icon name={symbol} />
            </span>
          </div>
          <strong>{String(count).padStart(2, "0")}</strong>
          <p>{note}</p>
        </div>
      ))}
    </div>
  );
}
export function Home({ data }: { data: AppState }) {
  const groups = data.groups.filter((g) => !g.archived);
  const steps = [
    {
      title: "Guruh yarating",
      text: "O‘quvchilaringiz uchun joy ajrating",
      route: "groups",
      done: groups.length > 0,
    },
    {
      title: "O‘quvchilarni qo‘shing",
      text: "Ro‘yxatni birdaniga kiriting",
      route: "groups",
      done: data.students.some(
        (s) => !s.archived && groups.some((g) => g.id === s.groupId),
      ),
    },
    {
      title: "Savollarni tayyorlang",
      text: "Bilimni ochadigan savollar bering",
      route: "questions",
      done: data.questions.length > 0,
    },
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">XUSH KELIBSIZ, USTOZ!</div>
          <h1>
            Bugun yangi marralar sari <span className="heading-spark">✦</span>
          </h1>
          <p>Savollar bering, bilimni baholang va o‘sishni kuzating.</p>
        </div>
        <div className="date-chip">
          <Icon name="calendar" />
          {monthLabel(monthNow())}
        </div>
      </div>
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-tag">
            <span></span> HAR BIR O‘QUVCHIDA IMKONIYAT BOR
          </span>
          <h2>
            Bilim suhbatdan
            <br />
            boshlanadi.
          </h2>
          <p>
            Oylik interviewlarni bir joyda boshqaring.
            <br />
            Ko‘proq muloqot, kamroq hisob-kitob.
          </p>
          <button className="button white" data-action="new-interview">
            <Icon name="plus" />
            Yangi interview
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="orbit orbit-one"></span>
          <span className="orbit orbit-two"></span>
          <span className="art-spark one">✦</span>
          <span className="art-spark two">✧</span>
          <div className="floating-code">
            <Icon name="code" />
            <span>hello, future!</span>
          </div>
          <div className="art-card">
            <div className="art-card-top">
              <span className="art-check">
                <Icon name="check" />
              </span>
              <span>Ajoyib natija!</span>
              <span>✦</span>
            </div>
            <div className="art-bars">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
            <div className="art-card-line"></div>
            <div className="art-card-bottom">
              <span>Har oy bir qadam oldinga</span>
              <Icon name="arrow" />
            </div>
          </div>
          <div className="floating-trophy">
            <Icon name="trophy" />
          </div>
        </div>
      </section>
      <Stats data={data} />
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>So‘nggi interviewlar</h2>
              <p>Davom ettiring yoki natijalarni ko‘ring</p>
            </div>
            <a className="text-link" href="#interviews">
              Barchasi <Icon name="arrow" />
            </a>
          </div>
          {data.interviews.length ? (
            <div className="interview-list">
              {data.interviews.slice(0, 4).map((i) => (
                <InterviewRow interview={i} key={i.id} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-art">
                <Icon name="chat" />
                <span className="empty-spark">✦</span>
              </div>
              <h3>Birinchi suhbatni boshlaymizmi?</h3>
              <p>
                Guruh va savollarni tayyorlang, qolgan hisob-kitobni bizga
                qoldiring.
              </p>
              <button className="button secondary" data-action="new-interview">
                <Icon name="plus" />
                Interview yaratish
              </button>
            </div>
          )}
        </section>
        <section className="panel getting-started">
          <div className="panel-heading">
            <div>
              <h2>Hammasi 3 qadamda</h2>
              <p>Suhbatga tayyorlanamiz</p>
            </div>
            <span className="step-count">
              {steps.filter((s) => s.done).length}/3
            </span>
          </div>
          {steps.map((step, n) => (
            <a href={"#" + step.route} key={step.title} className="setup-step">
              <span className={"step-number " + (step.done ? "complete" : "")}>
                {step.done ? <Icon name="check" /> : "0" + (n + 1)}
              </span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
              <Icon name="arrow" />
            </a>
          ))}
          <div className="little-note">
            <Icon name="info" /> Tayyor bo‘lgach, interviewni boshlang.
          </div>
        </section>
      </div>
    </>
  );
}
