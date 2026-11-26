import { type ReactElement, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Icon } from "./Icon";

const navigation = [
  ["home", "grid", "Bosh sahifa"],
  ["groups", "users", "Guruhlar"],
  ["questions", "book", "Savollar banki"],
  ["interviews", "chat", "Interviewlar"],
  ["backup", "download", "Zaxira nusxa"],
] as const;
type Section = (typeof navigation)[number][0];
interface LayoutState {
  section: Section;
  menu: boolean;
  activeCount: number;
}

function NavigationLink({
  item,
  state,
}: {
  item: (typeof navigation)[number];
  state: LayoutState;
}) {
  const [id, symbol, label] = item;
  const active = id === state.section;
  return (
    <a
      className={"nav-link" + (active ? " active" : "")}
      aria-current={active ? "page" : undefined}
      href={"#" + id}
    >
      <Icon name={symbol} />
      <span>{label}</span>
      {id === "interviews" && state.activeCount > 0 && (
        <span className="nav-count">{state.activeCount}</span>
      )}
    </a>
  );
}

function subscribeTheme(listener: () => void) {
  window.addEventListener("suhbat-theme-change", listener);
  return () => window.removeEventListener("suhbat-theme-change", listener);
}

function ThemeButton() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme === "dark",
  );
  return (
    <button
      type="button"
      className="button secondary theme-toggle"
      data-action="toggle-theme"
      aria-label={dark ? "Yorug‘ rejimga o‘tish" : "Qorong‘i rejimga o‘tish"}
      title={dark ? "Yorug‘ rejim" : "Dark mode"}
    >
      <Icon name={dark ? "sun" : "moon"} />
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}

function Sidebar({ state }: { state: LayoutState }) {
  return (
    <aside className="sidebar">
      <a href="#home" className="brand">
        <span className="brand-mark">
          <Icon name="logo" />
        </span>
        suhbat<span className="brand-dot">.</span>
      </a>
      <div className="workspace-label">O‘QITUVCHI ISH MAYDONI</div>
      <nav aria-label="Asosiy menyu">
        {navigation.slice(0, 4).map((item) => (
          <NavigationLink key={item[0]} item={item} state={state} />
        ))}
      </nav>
      <div className="sidebar-note">
        <div className="note-icon">
          <Icon name="spark" />
        </div>
        <strong>
          Kichik qadamlar.
          <br />
          Katta natijalar.
        </strong>
        <p>Har bir suhbat — yangi imkoniyat.</p>
        <span className="note-decoration">{"{ }"}</span>
      </div>
      <div className="sidebar-bottom">
        <NavigationLink item={navigation[4]} state={state} />
        <div className="profile">
          <span className="avatar tone-0" aria-hidden="true">
            U
          </span>
          <div>
            <strong>O‘qituvchi</strong>
            <span>Shaxsiy ish maydoni</span>
          </div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  );
}

function Layout({
  html,
  state,
  revision,
}: {
  html: string | ReactElement;
  state: LayoutState;
  revision: number;
}) {
  return (
    <div className={"app-shell" + (state.menu ? " menu-open" : "")}>
      <button
        className="sidebar-scrim"
        data-action="toggle-menu"
        aria-label="Menyuni yopish"
      />
      <Sidebar state={state} />
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              data-action="toggle-menu"
              aria-label="Menyuni ochish"
            >
              <Icon name="menu" />
            </button>
            <span className="breadcrumb">
              Ish maydoni <span>/</span>{" "}
              <strong>
                {navigation.find(([id]) => id === state.section)?.[2]}
              </strong>
            </span>
          </div>
          <div className="topbar-right">
            <ThemeButton />
            <span className="local-status">
              <span className="online-dot" />
              Shu brauzerda saqlanadi
            </span>
            <span className="topbar-divider" />
            <span className="avatar tone-0 small" aria-hidden="true">
              U
            </span>
          </div>
        </header>
        {typeof html === "string" ? (
          <main
            key={revision}
            id="main-content"
            className="main-content"
            tabIndex={-1}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <main id="main-content" className="main-content" tabIndex={-1}>
            {html}
          </main>
        )}
        <footer className="footer">
          <span>
            Suhbat <span>·</span> O‘sishni birga kuzatamiz.
          </span>
          <span>
            <Icon name="shield" /> Ma’lumotlar shu brauzerda
          </span>
        </footer>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById("app")!);
let revision = 0;
export function showPage(
  html: string | ReactElement,
  state: LayoutState | null,
) {
  revision++;
  flushSync(() =>
    root.render(
      state ? (
        <Layout state={state} html={html} revision={revision} />
      ) : typeof html === "string" ? (
        <div key={revision} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        html
      ),
    ),
  );
}
