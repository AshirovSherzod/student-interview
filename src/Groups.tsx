import { useState } from "react";
import type { AppState } from "./models";
import { Icon } from "./Icon";

export function Groups({ data }: { data: AppState }) {
  const [query, setQuery] = useState("");
  const [archived, setArchived] = useState(false);
  const groups = data.groups.filter(
    (group) =>
      group.archived === archived &&
      group.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const createButton = (label: string) => (
    <button className="button primary" data-action="new-group">
      <Icon name="plus" />
      {label}
    </button>
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">BIRGA O‘RGANAMIZ</div>
          <h1>Guruhlar</h1>
          <p>Har bir guruh — kelajak dasturchilarining kichik jamoasi.</p>
        </div>
        {createButton("Guruh yaratish")}
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Icon name="search" />
          <input
            type="search"
            id="group-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Guruhni qidirish…"
            aria-label="Guruhni qidirish…"
          />
        </div>
        <label className="toggle-label">
          <input
            id="show-archived"
            type="checkbox"
            checked={archived}
            onChange={(e) => setArchived(e.target.checked)}
          />{" "}
          Arxivdagi guruhlar
        </label>
      </div>
      {groups.length ? (
        <div className="group-grid">
          {groups.map((group, index) => {
            const students = data.students.filter(
              (s) => s.groupId === group.id && !s.archived,
            );
            const interviews = data.interviews.filter(
              (i) => i.groupId === group.id,
            );
            const href = "#group/" + group.id;
            return (
              <article className="group-card" key={group.id}>
                <div className="group-card-top">
                  <span className={"group-icon tone-" + (index % 5)}>
                    <Icon name="code" />
                  </span>
                  <span className={"pill " + (archived ? "" : "green")}>
                    {archived ? "Arxivda" : "Faol guruh"}
                  </span>
                </div>
                <h2>
                  <a href={href}>{group.name}</a>
                </h2>
                <p>
                  {students.length} o‘quvchi{" "}
                  <span className="dot-separator">·</span> {interviews.length}{" "}
                  interview
                </p>
                <div className="group-card-bottom">
                  <div className="avatar-stack">
                    {students.slice(0, 4).map((s, n) => (
                      <span
                        key={s.id}
                        className={"avatar tone-" + n}
                        aria-hidden="true"
                      >
                        {s.name
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((word) => [...word][0])
                          .join("")
                          .toUpperCase()}
                      </span>
                    ))}
                    {students.length > 4 && (
                      <span className="avatar remainder">
                        +{students.length - 4}
                      </span>
                    )}
                    {!students.length && (
                      <span className="muted">Jamoa sizni kutmoqda</span>
                    )}
                  </div>
                  <a
                    href={href}
                    className="circle-link"
                    aria-label={group.name + " guruhini ochish"}
                  >
                    <Icon name="arrow" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="panel">
          <div className="empty-state">
            <div className="empty-art">
              <Icon name="users" />
              <span className="empty-spark">✦</span>
            </div>
            <h3>
              {query
                ? "Guruh topilmadi"
                : archived
                  ? "Arxiv hozircha bo‘sh"
                  : "Katta natijalar kichik guruhdan boshlanadi"}
            </h3>
            <p>
              {query
                ? "Boshqa nom bilan qidirib ko‘ring."
                : archived
                  ? "Arxivlangan guruhlaringiz shu yerda ko‘rinadi."
                  : "Birinchi guruhingizni yarating va o‘quvchilarni qo‘shing."}
            </p>
            {!query && !archived && createButton("Birinchi guruhni yaratish")}
          </div>
        </section>
      )}
    </>
  );
}
