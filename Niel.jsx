import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
  createContext,
  useContext,
} from "react";
const C = createContext(),
  useApp = () => useContext(C);
const assets = {};
const photoURLs = [
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1593702288056-7927b442d0fa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80",
];
const localPhoto = (url) => {
  const i = photoURLs.indexOf(url);
  return i < 0 ? url : i + 1 + ".jpg";
};
const asset = (n) => assets[n] || n;
const key = "niel.demo.v1",
  weekdays = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ],
  cats = ["Cortes", "Barba", "Combos", "Acabamentos", "Produtos"],
  methods = ["Pix", "Cartão", "Dinheiro", "Transferência"];
const statuses = [
  "Aguardando confirmação",
  "Confirmado pelo Niel",
  "Nova proposta de horário",
  "Concluído",
  "Cancelado",
  "Falta",
];
const pad = (n) => String(n).padStart(2, "0"),
  money = (n) =>
    Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  clock = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60),
  mins = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(-2)),
  range = (n) => Array.from({ length: n }, (_, i) => i);
function now() {
  const t = new Date(Date.now() - 10800000);
  return {
    day: t.toISOString().slice(0, 10),
    min: t.getUTCHours() * 60 + t.getUTCMinutes(),
  };
}
const dt = (d) => new Date(d + "T12:00Z"),
  dayOf = (d) => dt(d).getUTCDay(),
  shift = (d, n) => new Date(+dt(d) + n * 86400000).toISOString().slice(0, 10),
  startM = (d) => d.slice(0, 7) + "-01",
  month = (d, n) => {
    let a = dt(startM(d));
    a.setUTCMonth(a.getUTCMonth() + n);
    return a.toISOString().slice(0, 10);
  },
  mDays = (d) => dt(shift(month(d, 1), -1)).getUTCDate(),
  fmt = (d, opts = { day: "2-digit", month: "short" }) =>
    dt(d)
      .toLocaleDateString("pt-BR", { ...opts, timeZone: "UTC" })
      .replaceAll(".", ""),
  long = (d) =>
    fmt(d, {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  monthName = (d) => fmt(d, { month: "long", year: "numeric" }),
  stamp = (t) =>
    new Date(t).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Fortaleza",
    });
function when(d, t) {
  let a = now().day;
  return (
    (d === a ? "Hoje" : d === shift(a, 1) ? "Amanhã" : fmt(d)) +
    " às " +
    clock(t).replace(":", "h")
  );
}
const active = (b) => b.s < 3,
  sum = (a, k) =>
    Math.round(a.reduce((s, x) => s + Number(x[k]), 0) * 100) / 100,
  ordered = (a) =>
    a.slice().sort((a, b) => a.day.localeCompare(b.day) || a.t - b.t),
  simplify = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
function details(items) {
  return {
    primary: items[0]?.name,
    name: items.map((i) => i.name).join(" + "),
    price: sum(items, "price"),
    dur: sum(items, "dur"),
    gap: sum(items, "gap"),
    items: items.map((i) => i.id),
    img: items[0]?.img,
  };
}
// Reserva a duração, o intervalo e qualquer proposta ainda em aberto.
function slots(db, day, svc, skip = "", past = false) {
  const w = db.week[dayOf(day)],
    n = now(),
    span = svc.dur + svc.gap;
  if (!w.on || !span) return [];
  let occupied = db.jobs
    .filter((b) => b.id !== skip && b.s <= 3)
    .flatMap((b) =>
      [b, b.offer]
        .filter((x) => x?.day === day)
        .map((x) => [x.t, x.t + b.dur + b.gap]),
    );
  const blocks = db.blocks.filter((b) => b.day === day);
  return range(Math.ceil((w.end - w.start) / 30)).map((i) => {
    let t = w.start + i * 30,
      end = t + span;
    return {
      day,
      t,
      reason:
        !past && (day < n.day || (day === n.day && t <= n.min))
          ? "Passou"
          : occupied.some(([a, z]) => t < z && end > a)
            ? "Ocupado"
            : end > w.end ||
                blocks.some((b) => b.all || (t < b.end && end > b.start))
              ? "Bloqueado"
              : "",
    };
  });
}
const free = (...args) => slots(...args).filter((x) => !x.reason);
function next(db, svc, from = now().day) {
  if (
    !svc?.dur ||
    !db.week.some((w) => w.on && w.end - w.start >= svc.dur + svc.gap)
  )
    return null;
  for (let i = 0; i < db.blocks.length * 7 + db.jobs.length * 14 + 15; i++) {
    let s = free(db, shift(from, i), svc)[0];
    if (s) return s;
  }
  return null;
}
// Todos os exemplos são locais e usam o horário de Fortaleza.
function seed() {
  const services = [
    [
      "Corte Degradê Navalhado",
      0,
      45,
      10,
      45,
      "Transição suave da navalha ao topo, com contorno preciso.",
    ],
    [
      "Corte Social Clássico",
      0,
      40,
      10,
      40,
      "Tesoura e pente para um caimento natural e fácil de manter.",
    ],
    [
      "Barba Terapia com Toalha Quente",
      1,
      35,
      10,
      35,
      "Toalha quente, desenho na navalha e hidratação dos fios.",
    ],
    [
      "Combo Corte + Barba",
      2,
      70,
      10,
      75,
      "Corte personalizado e barba alinhada em uma única sessão.",
    ],
    [
      "Sobrancelha na Navalha",
      3,
      15,
      5,
      15,
      "Limpeza leve, preservando o desenho natural.",
    ],
    [
      "Pezinho / Acabamento",
      3,
      20,
      5,
      20,
      "Renovação dos contornos da nuca e das costeletas.",
    ],
    [
      "Pomada Efeito Matte 120g",
      4,
      0,
      0,
      42,
      "Textura e fixação com acabamento seco.",
    ],
    [
      "Óleo Hidratante para Barba",
      4,
      0,
      0,
      38,
      "Maciez e brilho suave para os fios da barba.",
    ],
    [
      "Balm Modelador Premium",
      4,
      0,
      0,
      45,
      "Controle de volume para modelar e alinhar os fios.",
    ],
  ].map(([name, c, dur, gap, price, desc], i) => ({
    id: i + 1,
    name,
    cat: cats[c],
    dur,
    gap,
    price,
    desc,
    img: i + 2 + ".jpg",
    on: true,
    star: [0, 2, 3].includes(i),
  }));
  const db = {
    address: "Rua Exemplo, 145 · Centro, Fortaleza – CE",
    services,
    week: range(7).map((i) => ({
      on: i !== 0,
      start: 540,
      end: [0, 1, 6].includes(i) ? 1080 : 1200,
    })),
    blocks: [],
    jobs: [],
    clientNotifications: [],
    barberNotifications: [],
  };
  let n = now(),
    today = n.day;
  function add(client, index, s, offset, t, note = "") {
    let svc = details([services[index]]),
      day = shift(today, offset);
    if (s === 3) {
      if (!dayOf(day)) day = shift(day, -1);
      if (!offset && !dayOf(today)) t = 540;
    } else {
      let v = next(db, svc, day);
      if (!v) return;
      day = v.day;
      t = v.t;
    }
    let id = "#NB-" + (4214 + db.jobs.length * 13),
      at =
        s === 3
          ? +new Date(day + "T" + clock(t) + ":00-03:00")
          : Date.now() - 2700000;
    let b = {
      ...svc,
      day,
      t,
      id,
      client,
      contact: "Cliente de demonstração",
      note,
      s,
      mine: false,
      created: at,
      log: [
        { at: at - 1800000, text: "Pedido recebido" },
        { at, text: statuses[s] },
      ],
      payments:
        s === 3
          ? [{ day, amount: svc.price, method: methods[offset ? 0 : 1] }]
          : [],
    };
    db.jobs.push(b);
    if (!s)
      db.barberNotifications.unshift({
        id,
        at,
        title: "Novo pedido",
        msg: client + " · " + when(day, t),
        read: false,
      });
  }
  add("André Lima", 3, 3, -1, 840);
  add("Bruno Alves", 0, 3, 0, 540);
  add("Rafael Costa", 1, 1, 0);
  add("Lucas Freitas", 0, 0, 0, 0, "Degradê médio com topete, sem barba.");
  add("Daniel Rocha", 3, 0, 1);
  add("Pedro Nunes", 2, 1, 2);
  add("Victor Moura", 0, 1, 3);
  return db;
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || seed();
  } catch {
    return seed();
  }
}
const paths = {
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21q2 2 4 0",
  cal: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l13-8Z",
  calendar:
    "M8 2v4m8-4v4M3 10h18M5 4h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Z",
  up: "M5 19 19 5M5 5h14v14",
  down: "M12 3v18m-7-7 7 7 7-7",
  right: "M3 12h18m-7-7 7 7-7 7",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  menu: "M3 7h18M3 17h18",
  close: "M5 5l14 14M5 19 19 5",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6",
  check: "M4 12l5 5L20 6",
  pin: "M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  scissors:
    "M9 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M8 8l13 13M8 16 21 3",
  panel: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  chart: "M4 20V10m8 10V4m8 16v-7",
  exit: "M9 3H3v18h6M8 12h13m-6-6 6 6-6 6",
};
function I({ n, size = 19 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[n]} />
    </svg>
  );
}
function Pic({ src, alt = "", className = "" }) {
  return (
    <div className={"pic " + className}>
      <img
        key={src}
        loading="lazy"
        src={asset(localPhoto(src))}
        alt={alt}
        onError={(e) => (e.target.style.display = "none")}
      />
    </div>
  );
}
function Badge({ b }) {
  return <span className={"badge s" + b.s}>{statuses[b.s]}</span>;
}
function Pills({ list, val, set, count }) {
  return (
    <div className="pills">
      {list.map((v, i) => (
        <button
          type="button"
          className={val === v ? "on" : ""}
          key={v}
          onClick={() => set(v)}
        >
          {v}
          {count && <small>{count(v, i)}</small>}
        </button>
      ))}
    </div>
  );
}
function Empty({ children }) {
  return <p className="py-5 muted">{children}</p>;
}
function Modal({ close, children, wide = false }) {
  const el = ref();
  effect(() => {
    const d = el.current;
    d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      ref={el}
      className={wide ? "wide" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div className="relative">
        <button aria-label="Fechar" className="round x" onClick={close}>
          <I n="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Logo() {
  const { go } = useApp();
  return (
    <button className="logo" onClick={() => go("home")}>
      <img className="coin" src={asset("seal.webp")} alt="" />
      <span>
        NIEL<small>BARBERSHOP</small>
      </span>
    </button>
  );
}
const menu = {
  cortes: "Cortes",
  servicos: "Serviços",
  niel: "O Niel",
  local: "Localização",
};
function Header() {
  const { go, db, view } = useApp(),
    [pop, set] = state(""),
    [over, scrolled] = state(false);
  effect(() => {
    const scroll = () => scrolled(window.scrollY > 50),
      click = (e) => {
        if (!e.target.closest("header") || e.key === "Escape") set("");
      };
    scroll();
    window.addEventListener("scroll", scroll);
    document.addEventListener("click", click);
    document.addEventListener("keydown", click);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", click);
    };
  }, []);
  const links = Object.entries(menu).map(([k, v]) => (
      <button
        key={k}
        onClick={() => {
          go("home", k);
          set("");
        }}
      >
        {v}
      </button>
    )),
    unread = db.clientNotifications.filter((x) => !x.read).length,
    num = db.jobs.filter((x) => x.mine && active(x)).length;
  let mine = (
    <button
      className="mine"
      onClick={() => {
        go("mine");
        set("");
      }}
    >
      Meus horários{num > 0 && <b>{num}</b>}
    </button>
  );
  return (
    <header className={over || view !== "home" ? "solid" : ""}>
      <div className="head flex justify-between items-center">
        <div onClick={() => set("")}>
          <Logo />
        </div>
        <nav aria-label="Navegação principal">{links}</nav>
        <div className="actions">
          <button
            className="round relative"
            aria-label="Notificações"
            aria-expanded={pop === "alerts"}
            onClick={() => set(pop === "alerts" ? "" : "alerts")}
          >
            <I n="bell" size={20} />
            {unread > 0 && <b>{unread}</b>}
          </button>
          {mine}
          <button
            aria-label="Menu"
            aria-expanded={pop === "menu"}
            className="round mobile"
            onClick={() => set(pop === "menu" ? "" : "menu")}
          >
            <I n={pop === "menu" ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {pop && (
        <div className="dropdown box">
          {pop === "menu" ? (
            <div className="stack">
              {links}
              <button onClick={() => go("admin")}>Painel do Niel</button>
            </div>
          ) : (
            <Alerts close={() => set("")} />
          )}
        </div>
      )}
    </header>
  );
}
function SlotCard({ svc, choose }) {
  let { db } = useApp(),
    v = next(db, svc);
  return (
    <div className="shortcut flex justify-between flex-wrap items-center gap-4">
      <div>
        <div className="eyebrow flex items-center gap-2">
          <span className="dot" />
          Próxima vaga livre
        </div>
        <h3>{v ? when(v.day, v.t) : "Sem vagas disponíveis"}</h3>
      </div>
      {v && (
        <button onClick={() => choose(v)} className="btn">
          Usar esta vaga <I n="right" size={18} />
        </button>
      )}
    </div>
  );
}
const portfolio = [
  {
    id: 1,
    key: "fade",
    title: "Degradê navalhado",
    original: "Corte Degradê Navalhado",
  },
  {
    id: 4,
    key: "combo",
    title: "Corte e barba",
    original: "Combo Corte + Barba",
  },
  {
    id: 2,
    key: "classic",
    title: "Social clássico",
    original: "Corte Social Clássico",
  },
];

function MotionCover() {
  const { book, go } = useApp();
  const [paused, pause] = state(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const scene = ref(null);
  effect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      if (media.matches) pause(true);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  effect(() => {
    const el = scene.current;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle("offscreen", !entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={scene} className="cover dark" data-paused={paused}>
      <div className="backdrop">
        <img
          src={asset("cover.webp")}
          alt="Corte degradê visto de perfil, com topo ondulado e barba desenhada"
          fetchpriority="high"
        />
      </div>
      <div className="headline">
        <div className="kicker">
          Barbearia <span>/</span> Fortaleza, CE
        </div>
        <h1>
          Corte com <em>identidade.</em>
        </h1>
        <p>Atendimento individual com o Niel, do corte ao acabamento.</p>
        <div className="cover-actions">
          <button className="champagne" onClick={() => book()}>
            <I n="calendar" size={22} />
            Agendar horário
          </button>
          <button className="see" onClick={() => go("home", "cortes")}>
            Ver cortes
          </button>
        </div>
      </div>
      <button
        className="playback"
        onClick={() => pause(!paused)}
        aria-label={
          paused ? "Reproduzir movimento da foto" : "Pausar movimento da foto"
        }
      >
        <span className="control">
          <I n={paused ? "play" : "pause"} size={14} />
        </span>
        <span className="track">
          <span />
        </span>
        <span>Degradê navalhado</span>
      </button>
    </section>
  );
}

function Lookbook({ list, current, choose }) {
  const { go, book } = useApp();
  const [modal, show] = state(false);
  const pointer = ref(null),
    cancelClick = ref(false);
  const index = list.indexOf(current),
    count = list.length,
    move = (delta) => choose(list[(index + delta + count) % count].id);
  const { svc, title } = current;
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    cancelClick.current = false;
    pointer.current = [e.clientX, e.clientY];
    e.target.setPointerCapture(e.pointerId);
  }
  function end(e) {
    if (!e.isPrimary || !pointer.current) return;
    const [x, y] = pointer.current,
      dx = e.clientX - x;
    pointer.current = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(e.clientY - y)) {
      cancelClick.current = true;
      move(dx < 0 ? 1 : -1);
    }
  }
  return (
    <section
      className="lookbook"
      id="cortes"
      aria-roledescription="carrossel"
      aria-label="Portfólio de cortes"
      onKeyDown={(e) => {
        if (modal || e.altKey || e.ctrlKey || e.metaKey) return;
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="kicker">Portfólio</div>
      <h2>Na cadeira do Niel</h2>
      <div className="runway" data-count={count}>
        <div
          className="photos"
          onPointerDown={start}
          onPointerUp={end}
          onPointerCancel={() => {
            pointer.current = null;
          }}
        >
          {list.map((look, i) => {
            const pos =
              i === index
                ? "center"
                : (i - index + count) % count === 1
                  ? "right"
                  : "left";
            return (
              <button
                key={look.id}
                className={"portrait " + pos}
                aria-current={pos === "center" ? "true" : undefined}
                aria-label={
                  (pos === "center" ? "Ver detalhes de " : "Selecionar ") +
                  look.title
                }
                onClick={(e) => {
                  if (e.detail && cancelClick.current) return;
                  if (pos === "center") show(true);
                  else choose(look.id);
                }}
              >
                <img
                  src={asset(look.key + ".webp")}
                  alt={look.title}
                  draggable="false"
                  loading="lazy"
                />
                <span aria-hidden>{look.title}</span>
              </button>
            );
          })}
        </div>
        {count > 1 &&
          [-1, 1].map((n) => (
            <button
              className={n === 1 ? "arrow forward" : "arrow backward"}
              key={n}
              aria-label={n === 1 ? "Próximo corte" : "Corte anterior"}
              onClick={() => move(n)}
            >
              <I n={n === 1 ? "next" : "prev"} size={20} />
            </button>
          ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div key={current.id} className="legend-cut">
          <h3>{title}</h3>
          <div>
            {svc.dur} min <span>·</span> {money(svc.price)}
          </div>
        </div>
      </div>
      <button className="champagne pill" onClick={() => book(svc)}>
        Agendar este corte
      </button>
      {modal && (
        <Modal wide close={() => show(false)}>
          <div className="split">
            <Pic
              className="detailPic"
              src={current.key + ".webp"}
              alt={title}
            />
            <div className="stack p-8 justify-center">
              <div className="eyebrow">{svc.cat}</div>
              <h2>{title}</h2>
              <p>{svc.desc}</p>
              <strong>
                {svc.dur} min · {money(svc.price)}
              </strong>
              <button className="btn gold" onClick={() => book(svc)}>
                Agendar este corte <I n="up" />
              </button>
              <button
                className="btn outline"
                onClick={() => {
                  show(false);
                  go("home", "resultado");
                }}
              >
                Ver antes e depois <I n="down" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}

function Comparison({ list, current, choose }) {
  const { db, book } = useApp();
  const [position, setPosition] = state(51);
  const { svc, title } = current,
    slot = next(db, svc);
  effect(() => {
    setPosition(51);
  }, [current.id]);
  return (
    <section
      className="comparison dark"
      id="resultado"
      aria-labelledby="result-title"
    >
      <div className="result-inner">
        <div className="compare-picture" style={{ "--cut": position + "%" }}>
          {list.map((look) => (
            <div
              key={look.key}
              className={"pair " + (look === current ? "visible-pair" : "")}
              aria-hidden={look !== current}
            >
              <img
                src={asset(look.key + "-1.webp")}
                alt={look.title + " depois do corte"}
                loading="lazy"
                draggable="false"
              />
              <img
                className="before"
                src={asset(look.key + "-0.webp")}
                alt={look.title + " antes do corte"}
                loading="lazy"
                draggable="false"
              />
            </div>
          ))}
          <div className="labels" aria-hidden="true">
            <span style={{ opacity: position > 19 ? 1 : 0 }}>Antes</span>
            <span style={{ opacity: position < 80 ? 1 : 0 }}>Depois</span>
          </div>
          <div className="divider">
            <span>
              <I n="prev" size={19} />
              <I n="next" size={19} />
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label={"Comparar antes e depois de " + title}
            aria-valuetext={
              position + "% antes, " + (100 - position) + "% depois"
            }
          />
        </div>
        <div className="result-text">
          <div className="result-heading">
            <div className="kicker">O resultado</div>
            <h2 id="result-title">
              Antes e <em>depois.</em>
            </h2>
          </div>
          <div className="options">
            <div role="group" aria-label="Escolher o corte para comparar">
              {list
                .slice()
                .sort((a, b) => a.id - b.id)
                .map((look) => (
                  <button
                    key={look.id}
                    aria-pressed={look === current}
                    className="cut-option"
                    onClick={() => choose(look.id)}
                  >
                    <span className="ring-cut"></span>
                    <span>{look.title}</span>
                    <span>{look.svc.dur} min</span>
                    <strong>{money(look.svc.price)}</strong>
                  </button>
                ))}
            </div>
            <p className="soon" aria-live="polite">
              <I n="calendar" size={23} />
              {slot
                ? "Próxima vaga · " + when(slot.day, slot.t)
                : "Sem vagas disponíveis"}
            </p>
            <button
              className="champagne"
              onClick={() => book(svc, slot ? { day: slot.day } : undefined)}
            >
              Ver horários
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { db, book, go, svcs } = useApp();
  const [chosen, choose] = state(1);
  const list = portfolio.flatMap((entry) => {
    const svc = svcs.find((x) => x.id === entry.id && x.dur);
    return svc
      ? [
          {
            ...entry,
            svc,
            title: entry.original === svc.name ? entry.title : svc.name,
          },
        ]
      : [];
  });
  const current = list.find((x) => x.id === chosen) || list[0];
  let n = now(),
    w = db.week[dayOf(n.day)],
    isOpen =
      w.on &&
      n.min >= w.start &&
      n.min < w.end &&
      !db.blocks.some(
        (b) =>
          b.day === n.day && (b.all || (b.start <= n.min && b.end > n.min)),
      );
  return (
    <>
      <MotionCover />
      {current ? (
        <>
          <Lookbook list={list} current={current} choose={choose} />
          <Comparison list={list} current={current} choose={choose} />
        </>
      ) : (
        <div id="cortes" className="wrap section text-center">
          <h2>Veja os serviços disponíveis</h2>
          <button className="btn mt-5" onClick={() => go("home", "servicos")}>
            Ver catálogo
          </button>
        </div>
      )}
      <section className="wrap section split gap-10" id="niel">
        <div className="manifest dark">
          <h2>NB</h2>
          <blockquote>
            “Cada corte começa entendendo o formato do rosto e a rotina de quem
            senta na cadeira.”
          </blockquote>
          {[
            "Visagismo antes da máquina",
            "Atendimento 1-a-1, sem pressa",
            "Confirmação e avisos em Meus horários",
          ].map((x) => (
            <div className="flex gap-3 py-2 items-center" key={x}>
              <I n="check" />
              {x}
            </div>
          ))}
        </div>
        <div className="stack justify-center">
          <div className="eyebrow">O barbeiro</div>
          <h2>Eu sou o Niel.</h2>
          <p>
            Antes de cortar, quero saber como você usa o cabelo no dia a dia.
            Juntos, escolhemos o comprimento, o desenho da barba e o acabamento
            que você consegue manter em casa.
          </p>
          <button className="btn self-start" onClick={() => book()}>
            Agendar com o Niel <I n="up" />
          </button>
        </div>
      </section>
      <section className="wrap section border-t" id="servicos">
        <div className="eyebrow">Catálogo</div>
        <h2>Serviços e produtos</h2>
        <Catalog />
      </section>
      <section className="dark" id="local">
        <div className="wrap section split gap-12">
          <div className="stack items-start">
            <div className="eyebrow flex items-center gap-2">
              {isOpen && <span className="dot" />}
              {isOpen ? "Aberto agora" : "Fechado agora"}
            </div>
            <h2>Onde estamos</h2>
            <p>{db.address}</p>
            <a
              className="btn ghost"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(db.address)
              }
              target="_blank"
              rel="noreferrer"
            >
              <I n="pin" /> Ver no mapa
            </a>
          </div>
          <div>
            {[1, 2, 3, 4, 5, 6, 0].map((i) => (
              <div className="line" key={i}>
                {weekdays[i]}
                <span>
                  {db.week[i].on
                    ? clock(db.week[i].start) + " – " + clock(db.week[i].end)
                    : "Fechado"}
                </span>
              </div>
            ))}
            {db.blocks
              .filter((b) => b.day >= n.day)
              .map((b) => (
                <p key={b.id}>
                  {fmt(b.day)} ·{" "}
                  {b.all
                    ? "Folga"
                    : "Pausa " + clock(b.start) + " – " + clock(b.end)}
                </p>
              ))}
          </div>
        </div>
        <footer className="wrap flex justify-between items-center flex-wrap gap-6">
          <Logo />
          <button onClick={() => go("mine")}>Meus horários</button>
          <button onClick={() => go("admin")}>Painel do Niel</button>
        </footer>
        <p className="demo-credit wrap">
          Demonstração · Imagens ilustrativas
          {db.address.startsWith("Rua Exemplo") ? " e endereço de exemplo" : ""}
          .
        </p>
      </section>
    </>
  );
}
function Catalog({ mode = "home", ids = [], pick }) {
  const { svcs, db, book } = useApp(),
    admin = mode === "admin",
    booking = mode === "book";
  const [cat, filter] = state("Todos"),
    [q, search] = state(""),
    [status, setStatus] = state("Todos"),
    [edit, setEdit] = state(null);
  const all = (admin ? db.services : svcs).filter(
      (x) =>
        simplify([x.name, x.desc, x.cat].join(" ")).includes(simplify(q)) &&
        (!admin ||
          status === "Todos" ||
          (status === "Ativos"
            ? x.on
            : status === "Pausados"
              ? !x.on
              : x.star)),
    ),
    match = (x, c) =>
      c === "Todos" || (c === "Mais procurados" ? x.star : x.cat === c),
    list = all.filter((x) => match(x, cat)),
    hasMain = ids.some((id) => svcs.find((x) => x.id === id)?.dur);
  return (
    <div className="stack mt-5">
      {admin && (
        <div className="line">
          <strong>{db.services.length} itens</strong>
          <button className="btn" onClick={() => setEdit("new")}>
            + Novo corte / serviço
          </button>
        </div>
      )}
      {edit === "new" && <Editor close={() => setEdit(null)} />}
      <div className="flex gap-3 flex-wrap items-center">
        <label className="search">
          <I n="search" />
          <input
            placeholder="Buscar por corte, barba, pomada..."
            aria-label="Buscar no catálogo"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {admin && (
          <Pills
            list={["Todos", "Ativos", "Destaques", "Pausados"]}
            val={status}
            set={setStatus}
          />
        )}
      </div>
      <Pills
        list={
          admin ? ["Todos", ...cats] : ["Mais procurados", ...cats, "Todos"]
        }
        val={cat}
        set={filter}
        count={(v) => all.filter((x) => match(x, v)).length}
      />
      {!list.length && (
        <Empty>
          Nenhum item corresponde aos filtros.{" "}
          <button
            className="underline"
            onClick={() => {
              search("");
              filter("Todos");
              setStatus("Todos");
            }}
          >
            Limpar filtros
          </button>
        </Empty>
      )}
      <div
        className={mode === "home" ? "grid3" : booking ? "choices" : "stack"}
      >
        {list.map((x) => {
          const quantity = db.jobs.filter((b) => b.items.includes(x.id)).length;
          let info = (
            <>
              <strong>{x.name}</strong>
              <span className="meta">
                {x.cat} · {x.dur ? x.dur + " min" : "Produto extra"}
                {admin &&
                  " · intervalo " +
                    x.gap +
                    " min · " +
                    quantity +
                    (quantity === 1 ? " pedido" : " pedidos")}
              </span>
            </>
          );
          return admin ? (
            <div className="box" key={x.id}>
              <div className="flex gap-4 flex-wrap items-center">
                <Pic src={x.img} className="thumb" />
                <div className="flex-1 min-w-40">
                  {info}
                  {x.star && <span className="badge s0">Destaque</span>}
                  {!x.on && <span className="badge s4">Pausado</span>}
                </div>
                <strong>{money(x.price)}</strong>
                <button
                  className="btn outline"
                  onClick={() => setEdit(edit === x.id ? null : x.id)}
                >
                  {edit === x.id ? "Fechar" : "Editar"}
                </button>
              </div>
              {edit === x.id && <Editor item={x} close={() => setEdit(null)} />}
            </div>
          ) : booking ? (
            <button
              key={x.id}
              className={"choice " + (ids.includes(x.id) ? "on" : "")}
              onClick={() => pick(x)}
            >
              <Pic src={x.img} className="thumb" />
              <span className="flex-1">
                {info}
                <b>{money(x.price)}</b>
              </span>
              {ids.includes(x.id) && <I n="check" />}
            </button>
          ) : (
            <button className="service" key={x.id} onClick={() => book(x)}>
              <Pic src={x.img} />
              <span className="tag">{x.cat}</span>
              <div className="stack p-6 flex-1">
                <h3>{x.name}</h3>
                <p className="muted flex-1">{x.desc}</p>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    {x.dur ? (
                      <>
                        <I n="time" />
                        {x.dur} min
                      </>
                    ) : (
                      "Retirada na visita"
                    )}
                  </span>
                  <b>{money(x.price)}</b>
                </div>
                <div className="line">
                  {x.dur ? "Escolher horário" : "Adicionar à reserva"}
                  <I n="up" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {booking && !hasMain && (
        <p className="muted">
          Escolha um serviço com duração para reservar. Produtos podem ser
          adicionados à visita.
        </p>
      )}
    </div>
  );
}
function Calendar({ day, select, svc, admin = false, period, setPeriod }) {
  const { db } = useApp(),
    today = now().day,
    [base, setBase] = state(startM(day || today)),
    m = admin ? startM(period) : base,
    move = (i) =>
      admin ? setPeriod(month(m, i)) : (setBase(month(m, i)), select(null));
  effect(() => {
    if (day && !admin) setBase(startM(day));
  }, [day, admin]);
  return (
    <div>
      {!admin && (
        <div className="line">
          <button
            className="round"
            disabled={m <= startM(today)}
            onClick={() => move(-1)}
            aria-label="Mês anterior"
          >
            <I n="prev" />
          </button>
          <strong className="capitalize">{monthName(m)}</strong>
          <button
            className="round"
            aria-label="Próximo mês"
            onClick={() => move(1)}
          >
            <I n="next" />
          </button>
        </div>
      )}
      <div className={"calendar " + (admin ? "monthly" : "")}>
        {weekdays.map((v) => (
          <span key={v}>{v.slice(0, 3)}</span>
        ))}
        {range(dayOf(m)).map((i) => (
          <div key={i} />
        ))}
        {range(mDays(m)).map((i) => {
          let d = shift(m, i),
            a = admin
              ? ordered(db.jobs.filter((b) => b.day === d && b.s < 4))
              : free(db, d, svc),
            num = a.length;
          return (
            <button
              key={d}
              aria-label={
                long(d) + " · " + num + (admin ? " atendimentos" : " vagas")
              }
              aria-pressed={day === d}
              disabled={!admin && !num}
              className={
                (day === d ? "chosen " : "") +
                (today === d ? "today " : "") +
                (!admin && num < 4 && num ? "few" : "")
              }
              onClick={() => select(d)}
            >
              <span className="shortWeek">
                {weekdays[dayOf(d)].slice(0, 3)}
              </span>
              <strong>{i + 1}</strong>
              {admin ? (
                <>
                  {num > 0 && (
                    <span
                      className="monthCount"
                      aria-label={num + " atendimentos"}
                    >
                      {num}
                    </span>
                  )}
                  {a.slice(0, 2).map((b) => (
                    <span key={b.id} className={"chip s" + b.s}>
                      {clock(b.t)} {b.client.split(" ")[0]}
                    </span>
                  ))}
                  {num > 2 && <small>+{num - 2}</small>}
                </>
              ) : (
                <small>
                  {num ? (
                    <>
                      {num}
                      <span> {num === 1 ? "vaga" : "vagas"}</span>
                    </>
                  ) : d < today ? (
                    "–"
                  ) : !db.week[dayOf(d)].on ? (
                    "Fechado"
                  ) : db.blocks.some((b) => b.day === d && b.all) ? (
                    "Folga"
                  ) : (
                    "Lotado"
                  )}
                </small>
              )}
            </button>
          );
        })}
      </div>
      {!admin && (
        <div className="legend">
          <span>Disponível</span>
          <span>Poucas vagas</span>
          <span>Lotado / Folga / Fechado</span>
          <span>Selecionado</span>
        </div>
      )}
    </div>
  );
}
function Times({ day, svc, t, pick, skip }) {
  const { db } = useApp();
  let options = slots(db, day, svc, skip);
  return (
    <div id="horarios" className="stack">
      <h3>{long(day)}</h3>
      <div className="times">
        {options
          .filter((x) => !x.reason)
          .map((x) => (
            <button
              key={x.t}
              disabled={
                !!x.reason ||
                (skip &&
                  db.jobs.some(
                    (b) => b.id === skip && b.day === day && b.t === x.t,
                  ))
              }
              className={t === x.t ? "on" : ""}
              onClick={() => pick(x)}
            >
              {clock(x.t)}
              <small>
                {x.reason ||
                  (skip &&
                  db.jobs.some(
                    (b) => b.id === skip && b.day === day && b.t === x.t,
                  )
                    ? "Atual"
                    : "Livre")}
              </small>
            </button>
          ))}
      </div>
      {!options.some((x) => !x.reason) && (
        <Empty>Não há horários livres neste dia.</Empty>
      )}
    </div>
  );
}

function contactOK(value) {
  const v = value.trim();
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ||
    (/^[+()\s\d.-]+$/.test(v) &&
      /^(55)?[1-9]\d\d{8,9}$/.test(v.replace(/\D/g, "")))
  );
}
function Booking({ start }) {
  const [checked, check] = state(false);

  const { db, svcs, notify, go, toast } = useApp(),
    [ids, setIds] = state(start.ids),
    [slot, setSlot] = state(start.v || {}),
    [step, set] = state(
      start.v || svcs.some((x) => x.id === start.ids[0] && x.dur) ? 2 : 1,
    ),
    [data, update] = state({ client: "", contact: "", note: start.note || "" });
  let items = ids.map((id) => svcs.find((x) => x.id === id)).filter(Boolean),
    svc = details(items),
    valid = svc.dur > 0 && items.length === ids.length,
    ok =
      valid && slot.day && free(db, slot.day, svc).some((x) => x.t === slot.t);
  const errors = {
    client: !data.client.trim() && "Informe seu nome.",
    contact:
      !contactOK(data.contact) && "Digite um e-mail ou telefone com DDD.",
  };
  const alternative =
    valid && !ok && slot.day && slot.t != null
      ? next(db, svc, slot.day < now().day ? now().day : slot.day)
      : null;
  function pick(x) {
    let others = items.filter((i) => i.id !== x.id),
      main = (i) => !["Produtos", "Acabamentos"].includes(i.cat);
    if (!ids.includes(x.id))
      others = main(x)
        ? [x, ...others.filter((i) => !main(i))]
        : [...others, x];
    setIds(others.sort((a, b) => !a.dur - !b.dur).map((i) => i.id));
    setSlot({});
  }
  function advance(i) {
    set(i);
    window.scrollTo(0, 0);
  }
  function chooseDay(value) {
    setSlot(value);
    requestAnimationFrame(() =>
      document.getElementById("horarios")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "nearest",
      }),
    );
  }
  function submit(e) {
    e.preventDefault();
    check(true);
    const invalid = Object.keys(errors).find((k) => errors[k]);
    if (invalid) {
      e.currentTarget.elements.namedItem(invalid).focus();
      return;
    }
    if (!ok) return toast("Selecione uma vaga disponível.");
    let id;
    do id = "#NB-" + Math.floor(1000 + Math.random() * 9000);
    while (db.jobs.some((b) => b.id === id));
    let b = {
      ...svc,
      ...data,
      client: data.client.trim(),
      contact: data.contact.trim(),
      id,
      day: slot.day,
      t: slot.t,
      mine: true,
      s: 0,
      created: Date.now(),
      log: [],
      payments: [],
    };
    notify(b, "Pedido recebido", true) && go("track", id);
  }
  return (
    <main className="wrap page">
      <div className="notice">
        Demonstração · Os agendamentos e avisos ficam salvos apenas neste
        navegador.
      </div>
      <h2>Agendar horário</h2>
      <div className="bookGrid booking">
        <div className="box self-start">
          <div className="steps">
            {["Serviço", "Calendário e horário", "Seus dados"].map((v, i) => (
              <button
                disabled={(i === 1 && !valid) || (i === 2 && !ok)}
                className={step === i + 1 ? "current" : ""}
                key={v}
                onClick={() => advance(i + 1)}
              >
                <b>{i + 1}</b>
                {v}
              </button>
            ))}
          </div>
          {step === 1 ? (
            <>
              <p>
                Escolha o serviço principal e adicione acabamentos ou produtos
                se quiser.
              </p>
              <Catalog mode="book" ids={ids} pick={pick} />
            </>
          ) : step === 2 ? (
            <div className="stack">
              <SlotCard svc={svc} choose={chooseDay} />
              <Calendar
                day={slot.day}
                select={(day) => (day ? chooseDay({ day }) : setSlot({}))}
                svc={svc}
              />
              {slot.day && (
                <Times day={slot.day} svc={svc} t={slot.t} pick={setSlot} />
              )}
            </div>
          ) : (
            <form id="request" noValidate className="stack" onSubmit={submit}>
              {[
                ["client", "Seu nome"],
                ["contact", "Telefone ou e-mail"],
                ["note", "Observação / referência do corte (opcional)"],
              ].map(([k, label]) => {
                let T = k === "note" ? "textarea" : "input";
                return (
                  <label key={k}>
                    {label}
                    <T
                      name={k}
                      aria-invalid={!!(checked && errors[k])}
                      aria-describedby={
                        checked && errors[k] ? k + "-error" : undefined
                      }
                      required={k !== "note"}
                      value={data[k]}
                      onChange={(e) => update({ ...data, [k]: e.target.value })}
                    />
                    {checked && errors[k] && (
                      <span
                        className="fieldError"
                        id={k + "-error"}
                        role="alert"
                      >
                        {errors[k]}
                      </span>
                    )}
                  </label>
                );
              })}
              <p className="muted">
                Use dados fictícios nesta demonstração. O contato serve apenas
                para identificação.
              </p>
            </form>
          )}
          <div className="dock">
            {step > 1 && !ok && slot.t != null && (
              <div role="alert">
                Essa vaga ficou indisponível.{" "}
                {alternative ? (
                  <button
                    className="underline"
                    onClick={() => setSlot(alternative)}
                  >
                    Usar{" "}
                    {when(alternative.day, alternative.t).replace(
                      /^Hoje/,
                      "hoje",
                    )}
                  </button>
                ) : (
                  <button
                    className="underline"
                    onClick={() => advance(valid ? 2 : 1)}
                  >
                    Rever seleção
                  </button>
                )}
              </div>
            )}
            {items.length > 0 && (
              <div className="brief" aria-live="polite">
                <div>
                  <strong>{svc.name}</strong>
                  <span>
                    {svc.dur} min
                    {step > 1 && ok && " · " + when(slot.day, slot.t)}
                  </span>
                </div>
                <b key={svc.price}>{money(svc.price)}</b>
              </div>
            )}
            <div className="dockActions">
              {step > 1 && (
                <button type="button" onClick={() => advance(step - 1)}>
                  Voltar
                </button>
              )}
              {step === 3 ? (
                <button
                  key="send"
                  form="request"
                  type="submit"
                  disabled={!ok}
                  className="btn gold"
                >
                  Solicitar horário
                </button>
              ) : (
                <button
                  key="continue"
                  type="button"
                  className="btn gold"
                  disabled={step === 1 ? !valid : !ok}
                  onClick={() => advance(step + 1)}
                >
                  {step === 1 ? "Escolher horário" : "Continuar"}{" "}
                  <I n="right" />
                </button>
              )}
            </div>
          </div>
        </div>
        <aside className="box stack summary">
          <h3>Resumo do pedido</h3>
          {svc.img && <Pic className="aspect-video rounded-xl" src={svc.img} />}
          {items.length ? (
            items.map((x) => (
              <div className="line" key={x.id}>
                <strong>{x.name}</strong>
                <span>{money(x.price)}</span>
              </div>
            ))
          ) : (
            <p>Selecione um serviço.</p>
          )}
          <div className="line">
            <span>{svc.dur} min</span>
            <strong>{money(svc.price)}</strong>
          </div>
          {slot.day && (
            <p>
              {long(slot.day)} {slot.t != null && clock(slot.t)}
            </p>
          )}
          {data.note && <p className="notice">{data.note}</p>}
          <p className="muted">
            Agendamento direto na plataforma — você recebe a confirmação e os
            lembretes aqui mesmo.
          </p>
        </aside>
      </div>
    </main>
  );
}
function Jobs({ list, admin = false, queue = false }) {
  const { go, detail } = useApp();
  return list.length ? (
    ordered(list).map((b) => {
      return (
        <button
          key={b.id}
          className="line job"
          onClick={() => (admin ? detail(b.id) : go("track", b.id))}
        >
          <div>
            <strong>{admin ? b.client : b.name}</strong>
            <span className="meta">
              {fmt(b.day)} · {clock(b.t)} · {admin ? b.name : b.id}
            </span>
          </div>
          <Badge b={b} />
        </button>
      );
    })
  ) : (
    <Empty>Nenhum agendamento nesta lista.</Empty>
  );
}
function Mine() {
  const { db, book } = useApp();
  return (
    <main className="wrap page">
      <div className="eyebrow">Área do cliente</div>
      <h2>Meus horários</h2>
      <div className="box my-6">
        <Jobs list={db.jobs.filter((b) => b.mine)} />
      </div>
      <button className="btn" onClick={() => book()}>
        Agendar horário
      </button>
    </main>
  );
}
function Detail({ id, admin = false }) {
  const { db, notify, toast, go } = useApp(),
    b = db.jobs.find((x) => x.id === id),
    [mode, set] = state(""),
    [v, select] = state({});
  if (!b) return <div className="wrap page">Pedido indisponível.</div>;
  const act = (patch, msg) => {
      if (
        patch.s === 1 &&
        patch.day &&
        !free(db, patch.day, b, id).some((x) => x.t === patch.t)
      )
        return toast("A proposta expirou. Solicite outro horário.");
      if (notify({ ...b, ...patch }, msg)) set("");
    },
    status = (s) => act({ s, offer: null }, statuses[s]),
    offer = b.offer,
    valid =
      v.day &&
      free(db, v.day, b, id).some((x) => x.t === v.t) &&
      (v.day !== b.day || v.t !== b.t);
  function propose() {
    if (!valid) return toast("Escolha outro horário livre.");
    let { day, t } = v;
    if (admin)
      act(
        { s: 2, offer: { day, t }, prior: b.prior ?? b.s },
        "Niel sugeriu " + long(day) + " às " + clock(t),
      );
    else
      act(
        { s: 0, offer: null, prior: null, day, t, created: Date.now() },
        "Remarcação solicitada para " + long(day) + " às " + clock(t),
      );
  }
  return (
    <div className={admin ? "p-7" : "wrap page"}>
      {!admin && (
        <button className="mb-5 underline" onClick={() => go("mine")}>
          Meus horários
        </button>
      )}
      <div className="eyebrow">Pedido {b.id}</div>
      <h2>{admin ? b.client : "Acompanhar pedido"}</h2>
      <div className="split gap-5 mt-6">
        <div className="box stack items-start">
          <Badge b={b} />
          {!admin && b.s === 0 && (
            <p className="notice">
              Pedido recebido. Acompanhe a resposta do Niel em{" "}
              <button className="underline" onClick={() => go("mine")}>
                Meus horários
              </button>
              .
            </p>
          )}
          <h3>{b.name}</h3>
          <strong>
            {long(b.day)} · {clock(b.t)}
          </strong>
          <p>
            {b.dur} min · {money(b.price)}
          </p>
          <p>
            {b.client} · {b.contact}
          </p>
          {b.note && <p className="notice">{b.note}</p>}
          {offer && (
            <div className="shortcut stack">
              <strong>
                Nova proposta · {long(offer.day)} às {clock(offer.t)}
              </strong>
              {!admin && (
                <>
                  <button
                    className="btn"
                    onClick={() =>
                      act(
                        { ...offer, s: 1, offer: null, prior: null },
                        "Novo horário aceito",
                      )
                    }
                  >
                    Aceitar novo horário
                  </button>
                  <button
                    onClick={() =>
                      act(
                        { offer: null, s: b.prior ?? 0, prior: null },
                        "Proposta recusada. Horário original mantido.",
                      )
                    }
                  >
                    Recusar
                  </button>
                </>
              )}
            </div>
          )}
          {active(b) && (
            <div className="stack w-full">
              {admin && b.s === 0 && (
                <button className="btn" onClick={() => status(1)}>
                  Confirmar atendimento
                </button>
              )}
              {admin && b.s === 1 && (
                <>
                  <button className="btn" onClick={() => status(3)}>
                    Concluir atendimento
                  </button>
                  <button
                    className="btn outline"
                    onClick={() =>
                      act({}, "Lembrete do Niel · " + when(b.day, b.t))
                    }
                  >
                    Enviar lembrete ao cliente
                  </button>
                  <button onClick={() => set("falta")}>Registrar falta</button>
                </>
              )}
              <button
                className="btn outline"
                onClick={() => {
                  set(mode === "pick" ? "" : "pick");
                  select({ day: b.day < now().day ? now().day : b.day });
                }}
              >
                {admin ? "Sugerir outro horário" : "Solicitar remarcação"}
              </button>
              {mode === "pick" && (
                <div className="stack">
                  <label>
                    Nova data
                    <input
                      type="date"
                      min={now().day}
                      value={v.day}
                      onChange={(e) => select({ day: e.target.value })}
                    />
                  </label>
                  {v.day && (
                    <Times
                      day={v.day}
                      t={v.t}
                      svc={b}
                      skip={id}
                      pick={select}
                    />
                  )}
                  <button
                    className="btn gold"
                    disabled={!valid}
                    onClick={propose}
                  >
                    {admin ? "Enviar proposta" : "Enviar remarcação"}
                  </button>
                </div>
              )}
              <button className="danger" onClick={() => set("cancel")}>
                {admin
                  ? b.s === 0
                    ? "Recusar pedido"
                    : "Cancelar atendimento"
                  : "Cancelar pedido"}
              </button>
              {["cancel", "falta"].includes(mode) && (
                <div className="notice stack">
                  Confirmar {mode === "cancel" ? "cancelamento" : "falta"}?
                  <button
                    className="btn"
                    onClick={() => status(mode === "cancel" ? 4 : 5)}
                  >
                    Sim, confirmar
                  </button>
                  <button onClick={() => set("")}>Voltar</button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="stack">
          {admin &&
            (b.s === 0 || b.s === 2 ? (
              <details className="box">
                <summary>Pagamento</summary>
                <Pay b={b} />
              </details>
            ) : (
              <Pay b={b} />
            ))}
          <div className="box">
            <h3>Histórico do pedido</h3>
            {b.log.map((l, i) => (
              <div className="event" key={i}>
                <span className="meta">{stamp(l.at)}</span>
                {l.text}
              </div>
            ))}
          </div>
          {!admin && (
            <button className="btn outline" onClick={() => go("admin")}>
              Explorar painel do Niel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
function Pay({ b }) {
  const { save, db } = useApp(),
    received = sum(b.payments, "amount"),
    balance = +(b.price - received).toFixed(2);
  function pay(e) {
    e.preventDefault();
    let form = new FormData(e.target),
      p = {
        amount: +form.get("amount"),
        method: form.get("method"),
        day: form.get("day"),
      };
    if (p.amount <= 0 || p.amount > balance) return;
    let updated = {
      ...b,
      payments: [...b.payments, p],
      log: [
        ...b.log,
        {
          at: Date.now(),
          text: "Pagamento de " + money(p.amount) + " via " + p.method,
        },
      ],
    };
    save(
      { ...db, jobs: db.jobs.map((x) => (x.id === b.id ? updated : x)) },
      "Pagamento registrado",
    );
  }
  return (
    <div className="box stack">
      <h3>Pagamentos</h3>
      <p>
        Recebido {money(received)} · Saldo {money(balance)}
      </p>
      {b.payments.map((p, i) => (
        <small key={i}>
          {fmt(p.day)} · {p.method} · {money(p.amount)}
        </small>
      ))}
      {balance > 0 && b.s < 4 && (
        <form className="stack" onSubmit={pay} key={balance}>
          <label>
            Valor R$
            <input
              required
              type="number"
              min=".01"
              max={balance}
              step=".01"
              defaultValue={balance}
              name="amount"
            />
          </label>
          <label>
            Forma de pagamento
            <select name="method">
              {methods.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Data
            <input
              type="date"
              required
              name="day"
              defaultValue={now().day}
              max={now().day}
            />
          </label>
          <button className="btn">Registrar pagamento</button>
        </form>
      )}
    </div>
  );
}
function Alerts({ admin = false, close }) {
  const { db, save, notify, go, detail, toast } = useApp(),
    k = admin ? "barberNotifications" : "clientNotifications",
    list = db[k];
  function mark(i) {
    save({
      ...db,
      [k]: list.map((x, j) =>
        i === undefined || j === i ? { ...x, read: true } : x,
      ),
    });
  }
  function remind() {
    let b = ordered(db.jobs).find(
      (b) =>
        b.s === 1 &&
        (b.day > now().day || (b.day === now().day && b.t > now().min)),
    );
    if (!b) return toast("Não há confirmações futuras para lembrar.");
    notify(b, "Lembrete simulado · 1h antes do atendimento");
  }
  return (
    <div className="stack">
      <div className={admin ? "box stack items-start" : "stack items-start"}>
        <h3>Notificações e lembretes</h3>
        {admin && (
          <button className="btn" onClick={remind}>
            Simular lembrete (1h antes)
          </button>
        )}
        <button className="underline" onClick={() => mark()}>
          Marcar todas como lidas
        </button>
      </div>
      <div className={admin ? "box" : ""}>
        {admin && <h3>Histórico de avisos</h3>}
        {!list.length && <Empty>Sem avisos por enquanto.</Empty>}
        {list.map((x, i) => (
          <button
            key={i}
            className={"line job " + (!x.read ? "unread" : "")}
            onClick={() => {
              mark(i);
              if (admin) detail(x.id);
              else {
                close();
                go("track", x.id);
              }
            }}
          >
            <span>
              <strong>{x.title}</strong>
              <span className="meta">
                {x.msg} · {stamp(x.at)}
              </span>
            </span>
            <small>Abrir</small>
          </button>
        ))}
      </div>
    </div>
  );
}
function Kpis({ data }) {
  return (
    <div className="kpis">
      {data.map(([k, v, c]) => (
        <div key={k} className="box" style={{ borderTop: "2px solid " + c }}>
          <span className="meta">{k}</span>
          <h3>
            {k === "Pedidos pendentes" ? (
              <a
                href="#decisions"
                aria-label={"Ver " + v + " pedidos pendentes"}
              >
                {v} ↑
              </a>
            ) : (
              v
            )}
          </h3>
        </div>
      ))}
    </div>
  );
}
function Today({ openAgenda }) {
  const { db, detail } = useApp(),
    n = now(),
    list = db.jobs.filter((b) => b.day === n.day),
    queue = db.jobs.filter((b) => !b.s),
    future = ordered(
      db.jobs.filter(
        (b) =>
          b.s === 1 && (b.day > n.day || (b.day === n.day && b.t >= n.min)),
      ),
    ),
    b = future[0];
  return (
    <div className="stack">
      <div className="box decisions" id="decisions">
        <h3>
          Pedidos para hoje · {queue.filter((x) => x.day === n.day).length}
        </h3>
        {queue.some((x) => x.day === n.day) ? (
          <Jobs list={queue.filter((x) => x.day === n.day)} admin />
        ) : (
          <p>
            Todos os pedidos de hoje foram revisados.{" "}
            <button className="underline" onClick={openAgenda}>
              Ver agenda
            </button>
          </p>
        )}
        {queue.some((x) => x.day !== n.day) && (
          <details>
            <summary>
              Outras datas · {queue.filter((x) => x.day !== n.day).length}
            </summary>
            <Jobs list={queue.filter((x) => x.day !== n.day)} admin />
          </details>
        )}
      </div>
      <div className="split gap-5">
        <div className="stack">
          <div className="box dark stack items-start">
            <span className="eyebrow">Próximo atendimento confirmado</span>
            {b ? (
              <>
                <h2>{b.client}</h2>
                <p>
                  {b.name} · {when(b.day, b.t)} · {b.dur} min
                </p>
                <button className="btn gold" onClick={() => detail(b.id)}>
                  Abrir atendimento <I n="right" />
                </button>
              </>
            ) : (
              <Empty>Sem próximos atendimentos.</Empty>
            )}
          </div>
        </div>
        <div className="box self-start">
          <h3>Agenda de hoje</h3>
          {list.some((b) => b.s < 4) ? (
            <Jobs list={list.filter((b) => b.s < 4)} admin />
          ) : (
            <button className="underline" onClick={openAgenda}>
              Sem reservas. Ver horários livres
            </button>
          )}
        </div>
      </div>{" "}
      <Kpis
        data={[
          ["Reservas de hoje", list.filter((b) => b.s < 4).length, "#786d64"],
          ["Pedidos pendentes", queue.length, "#ddbd80"],
          ["Próximos confirmados", future.length, "#318464"],
          [
            "Previsto hoje",
            money(
              sum(
                list.filter((b) => b.s < 4),
                "price",
              ),
            ),
            "#6b4c23",
          ],
        ]}
      />
    </div>
  );
}
const startW = (d) => shift(d, -((dayOf(d) + 6) % 7)),
  periods = ["Dia", "Semana", "Mês"];
function WalkIn({ slot, svc, close }) {
  const { db, notify, svcs } = useApp(),
    [name, setName] = state(""),
    [error, setError] = state("");
  const available =
    svcs.includes(svc) && free(db, slot.day, svc).some((x) => x.t === slot.t);
  function save(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe o nome do cliente.");
      e.currentTarget.elements.client.focus();
      return;
    }
    if (!available || !free(db, slot.day, svc).some((x) => x.t === slot.t)) {
      setError("Vaga indisponível. Escolha outro horário.");
      return;
    }
    let id;
    do id = "#NB-" + Math.floor(1000 + Math.random() * 9000);
    while (db.jobs.some((x) => x.id === id));
    if (
      notify(
        {
          ...details([svc]),
          day: slot.day,
          t: slot.t,
          id,
          client: name.trim(),
          contact: "",
          note: "Encaixe",
          mine: false,
          s: 1,
          created: Date.now(),
          log: [],
          payments: [],
        },
        "Encaixe confirmado",
        true,
      )
    )
      close();
  }
  return (
    <Modal close={close}>
      <form className="stack p-7" onSubmit={save}>
        <h3>Novo encaixe</h3>
        <div className="notice">
          <strong>{when(slot.day, slot.t)}</strong>
          <p>{svc.name}</p>
          {svc.dur} min · {money(svc.price)}
        </div>
        <label>
          Nome do cliente
          <input
            name="client"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
          />
        </label>
        {error && (
          <p role="alert" className="fieldError">
            {error}
          </p>
        )}
        {available ? (
          <button className="btn gold">Confirmar encaixe</button>
        ) : (
          <button type="button" onClick={close}>
            Vaga indisponível. Escolher outra
          </button>
        )}
      </form>
    </Modal>
  );
}
function Agenda() {
  const [entry, create] = state(null);
  const { db, detail, svcs } = useApp(),
    [day, set] = state(now().day),
    [period, toggle] = state(() =>
      matchMedia("(max-width: 850px)").matches ? "Dia" : "Mês",
    ),
    [service, change] = state(""),
    list = svcs.filter((x) => x.dur),
    svc = list.find((x) => x.id === +service) || list[0],
    m = period === "Mês",
    w = period === "Semana",
    days = range(w ? 7 : 1).map((i) => shift(w ? startW(day) : day, i)),
    move = (n) => set(m ? month(day, n) : shift(day, n * days.length)),
    begin = Math.min(8, ...db.week.map((x) => Math.floor(x.start / 60))),
    end = Math.max(20, ...db.week.map((x) => Math.ceil(x.end / 60)));
  return (
    <div className="agenda">
      {entry && <WalkIn {...entry} close={() => create(null)} />}
      <div className="box self-start">
        <div className="flex gap-2 items-center flex-wrap mb-5">
          <button
            className="round"
            aria-label="Período anterior"
            onClick={() => move(-1)}
          >
            <I n="prev" />
          </button>
          <strong className="capitalize">
            {m
              ? monthName(day)
              : w
                ? fmt(days[0]) + " – " + fmt(days[6])
                : long(day)}
          </strong>
          <button
            className="round"
            aria-label="Próximo período"
            onClick={() => move(1)}
          >
            <I n="next" />
          </button>
          <button onClick={() => set(now().day)}>Hoje</button>
          <Pills list={["Mês", "Semana", "Dia"]} val={period} set={toggle} />
        </div>
        {m ? (
          <Calendar admin day={day} select={set} period={day} setPeriod={set} />
        ) : (
          <div className="overflow-auto">
            <div className="hours" style={{ minWidth: w ? 695 : 230 }}>
              <div style={{ width: 52 }}>
                {range(end - begin + 1).map((i) => (
                  <div style={{ height: 72 }} key={i}>
                    {pad(i + begin)}:00
                  </div>
                ))}
              </div>
              {days.map((d) => (
                <div key={d} className="lane" onClick={() => set(d)}>
                  <button className={day === d ? "font-bold" : ""}>
                    {weekdays[dayOf(d)].slice(0, 3)} {d.slice(-2)}
                  </button>
                  {db.jobs
                    .filter((b) => b.day === d && b.s < 4)
                    .map((b) => (
                      <button
                        key={b.id}
                        className={"chip s" + b.s}
                        style={{
                          top: (b.t - begin * 60) * 1.2,
                          height: b.dur * 1.2,
                        }}
                        onClick={() => detail(b.id)}
                      >
                        {clock(b.t)}{" "}
                        {w ? b.client.split(" ")[0] : b.client + " · " + b.name}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="stack">
        <div className="box stack">
          <h3>Dia selecionado</h3>
          <input
            aria-label="Dia selecionado"
            type="date"
            value={day}
            onChange={(e) => e.target.value && set(e.target.value)}
          />
          <Jobs admin list={db.jobs.filter((b) => b.day === day)} />
        </div>
        <div className="box stack">
          <h3>Horários livres</h3>
          {svc && (
            <>
              <select
                aria-label="Serviço para encaixe"
                value={svc.id}
                onChange={(e) => change(e.target.value)}
              >
                {list.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
              <div className="pills">
                {free(db, day, svc).map((s) => (
                  <button key={s.t} onClick={() => create({ svc, slot: s })}>
                    {clock(s.t)}
                  </button>
                ))}
              </div>
            </>
          )}
          {(!svc || !free(db, day, svc).length) && (
            <Empty>
              Sem vagas.{" "}
              {svc && next(db, svc, day < now().day ? now().day : day) && (
                <button
                  className="underline"
                  onClick={() =>
                    set(next(db, svc, day < now().day ? now().day : day).day)
                  }
                >
                  Ver próximo dia livre
                </button>
              )}
            </Empty>
          )}
        </div>
      </div>
    </div>
  );
}
function Distribution({ data, title }) {
  let total = data.reduce((a, x) => a + x[1], 0);
  return (
    <div className="stack">
      <strong>{title}</strong>
      {!total && <Empty>Sem registros.</Empty>}
      {data.map(([k, v]) => (
        <div key={k}>
          <div className="flex justify-between gap-2">
            <span>{k}</span>
            <b>
              {v} · {Math.round((v / total) * 100)}%
            </b>
          </div>
          <svg width="100%" height="7" className="mt-2">
            <rect width="100%" height="7" fill="#ede5d8" rx="3" />
            <rect
              width={(v / total) * 100 + "%"}
              height="7"
              fill="#836034"
              rx="3"
            >
              <title>
                {k} · {v}
              </title>
            </rect>
          </svg>
        </div>
      ))}
    </div>
  );
}
function Finance() {
  const { db, detail } = useApp(),
    [p, set] = state("Mês"),
    [d, change] = state(now().day),
    m = p === "Mês",
    w = p === "Semana",
    start = m ? startM(d) : w ? startW(d) : d,
    len = m ? mDays(d) : w ? 7 : 1,
    end = shift(start, len);
  const payments = db.jobs.flatMap((b) =>
      b.payments.map((x) => ({ ...x, client: b.client, id: b.id })),
    ),
    between = (a, s = start, e = end) =>
      a.filter((x) => x.day >= s && x.day < e),
    jobs = between(db.jobs),
    paid = between(payments),
    valid = jobs.filter((x) => x.s < 4),
    done = jobs.filter((b) => b.s === 3),
    dist = (a) =>
      Object.entries(
        a.reduce((r, k) => {
          r[k] = (r[k] || 0) + 1;
          return r;
        }, Object.create(null)),
      ).sort((a, b) => b[1] - a[1]);
  let points = range(m ? Math.ceil(len / 7) : 7).map((i) => {
      let a = shift(start, m ? 7 * i : w ? i : i - 6),
        z = shift(a, m ? Math.min(7, len - 7 * i) : 1);
      return [
        m
          ? a.slice(-2) + "–" + shift(z, -1).slice(-2)
          : a.slice(-2) + "/" + a.slice(5, 7),
        sum(
          between(db.jobs, a, z).filter((x) => x.s < 4),
          "price",
        ),
        sum(between(payments, a, z), "amount"),
      ];
    }),
    max = Math.max(1, ...points.flatMap((x) => x.slice(1)));
  return (
    <div className="stack">
      <div className="flex flex-wrap gap-4 items-center">
        <Pills list={periods} set={set} val={p} />
        <label>
          Data de referência
          <input
            type="date"
            value={d}
            onChange={(e) => e.target.value && change(e.target.value)}
          />
        </label>
      </div>
      <Kpis
        data={[
          ["Previsto", money(sum(valid, "price")), "#ddbd80"],
          ["Recebido", money(sum(paid, "amount")), "#348866"],
          [
            "A receber",
            money(
              valid.reduce(
                (a, b) => a + b.price - sum(b.payments, "amount"),
                0,
              ),
            ),
            "#765129",
          ],
        ]}
      />
      <div className="flex gap-3 flex-wrap">
        {[3, 4, 5].map((s, i) => (
          <span key={s} className={"badge s" + s}>
            {["Concluídos", "Cancelados", "Faltas"][i]}{" "}
            {jobs.filter((x) => x.s === s).length}
          </span>
        ))}
      </div>
      <div className="split gap-5">
        <div className="box stack">
          <h3>Faturamento</h3>
          <p>
            {m ? "Semanas do mês" : w ? "Dias da semana" : "Últimos 7 dias"} ·
            R$
          </p>
          <div className="flex gap-4">
            <b style={{ color: "#906321" }}>Previsto</b>
            <b style={{ color: "#267158" }}>Recebido</b>
          </div>
          <svg viewBox="0 0 490 275">
            {range(5).map((i) => (
              <path
                key={i}
                stroke="#e6dfd4"
                d={"M0 " + (235 - 50 * i) + "h490"}
              />
            ))}
            {points.map(([k, a, b], i) => (
              <g
                transform={
                  "translate(" + ((i + 0.5) * 490) / points.length + ",0)"
                }
                key={k}
              >
                {[a, b].map((v, j) => (
                  <g key={j}>
                    <rect
                      x={j ? 2 : -22}
                      y={235 - (200 * v) / max}
                      height={(200 * v) / max}
                      width="20"
                      rx="4"
                      fill={j ? "#267158" : "#ddbd80"}
                    >
                      <title>
                        {k} · {j ? "Recebido" : "Previsto"} {money(v)}
                      </title>
                    </rect>
                    <text
                      x={j ? 13 : -13}
                      y={228 - (200 * v) / max - (j && a === b ? 16 : 0)}
                      textAnchor="middle"
                      fontSize="14"
                    >
                      {v || ""}
                    </text>
                  </g>
                ))}
                <text y="261" textAnchor="middle" fontSize="16">
                  {k}
                </text>
              </g>
            ))}
          </svg>
          <p className="muted">
            Previsto pela data da visita e recebido pela data do pagamento. O
            saldo considera os pagamentos de cada visita.
          </p>
        </div>
        <div className="box stack">
          <Distribution
            data={dist(done.map((b) => b.primary || b.name))}
            title="Cortes mais realizados"
          />
          <Distribution
            data={dist(paid.map((x) => x.method))}
            title="Formas de pagamento"
          />
        </div>
      </div>
      <div className="box">
        <h3>Pagamentos registrados</h3>
        {!paid.length && <Empty>Nenhum pagamento no período.</Empty>}
        {paid
          .sort((a, b) => b.day.localeCompare(a.day))
          .map((x, i) => (
            <button className="line job" key={i} onClick={() => detail(x.id)}>
              {x.client} · {fmt(x.day)} · {x.method}
              <b>{money(x.amount)}</b>
            </button>
          ))}
      </div>
    </div>
  );
}
function Editor({ item, close }) {
  const { save, db, toast } = useApp(),
    [x, set] = state(
      item || {
        id: Date.now(),
        name: "",
        cat: cats[0],
        price: 45,
        dur: 45,
        gap: 10,
        desc: "",
        img: "2.jpg",
        on: true,
        star: false,
      },
    );
  function commit(remove) {
    if (
      remove &&
      !confirm("Excluir este item? As reservas anteriores serão preservadas.")
    )
      return;
    if (!remove && (!x.name.trim() || (x.cat !== "Produtos" && !x.dur)))
      return toast("Preencha nome e duração.");
    if (!remove && !/^(https?:\/\/|[\w-]+\.jpg$)/i.test(x.img))
      return toast("Informe uma URL de foto válida.");
    let services = remove
      ? db.services.filter((v) => v.id !== x.id)
      : item
        ? db.services.map((v) => (v.id === x.id ? x : v))
        : [x, ...db.services];
    if (
      save(
        { ...db, services },
        remove ? "Item excluído" : "Catálogo atualizado",
      )
    )
      close();
  }
  return (
    <form
      className="box stack mt-4"
      onSubmit={(e) => {
        e.preventDefault();
        commit(false);
      }}
    >
      <h3>{item ? "Editar item" : "Novo corte / serviço"}</h3>
      <div className="split gap-4">
        <label>
          Nome
          <input
            required
            value={x.name}
            onChange={(e) => set({ ...x, name: e.target.value })}
          />
        </label>
        <label>
          Categoria
          <select
            value={x.cat}
            onChange={(e) =>
              set({
                ...x,
                cat: e.target.value,
                ...(e.target.value === "Produtos"
                  ? { dur: 0, gap: 0 }
                  : { dur: x.dur || 30 }),
              })
            }
          >
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        {[
          ["price", "Preço (R$)"],
          ["dur", "Duração (min)"],
          ["gap", "Intervalo (min)"],
        ].map(([k, l]) => (
          <label key={k}>
            {l}
            <input
              required
              type="number"
              disabled={k !== "price" && x.cat === "Produtos"}
              min={0}
              step={k === "price" ? ".01" : "1"}
              value={x[k]}
              onChange={(e) =>
                set({ ...x, [k]: e.target.value === "" ? "" : +e.target.value })
              }
            />
          </label>
        ))}
        <label>
          URL da foto
          <input
            required
            value={photoURLs[parseInt(x.img) - 1] || x.img}
            onChange={(e) => set({ ...x, img: e.target.value })}
          />
        </label>
      </div>
      <label>
        Descrição
        <textarea
          value={x.desc}
          onChange={(e) => set({ ...x, desc: e.target.value })}
        />
      </label>
      {[
        ["star", "Em destaque"],
        ["on", "Disponível para agendar"],
      ].map(([k, l]) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={x[k]}
            onChange={() => set({ ...x, [k]: !x[k] })}
          />{" "}
          {l}
        </label>
      ))}
      <div className="flex flex-wrap gap-5">
        <button className="btn">Salvar alterações</button>
        <button type="button" onClick={close}>
          Cancelar
        </button>
        {item && (
          <button type="button" className="danger" onClick={() => commit(true)}>
            Excluir
          </button>
        )}
      </div>
    </form>
  );
}
function TimeInput({ val, set, label }) {
  return (
    <select
      aria-label={label}
      value={val}
      onChange={(e) => set(+e.target.value)}
    >
      {range(48).map((i) => (
        <option key={i} value={i * 30}>
          {clock(i * 30)}
        </option>
      ))}
    </select>
  );
}
function Hours() {
  const { db, save, toast } = useApp(),
    [week, set] = state(db.week),
    [address, change] = state(db.address),
    [b, block] = state(null);
  function update(i, k, v) {
    set(week.map((w, j) => (j === i ? { ...w, [k]: v } : w)));
  }
  function commit(patch) {
    let config = { ...db, ...patch };
    if (
      config.week.some((w) => w.on && w.end <= w.start) ||
      !config.address.trim()
    )
      return toast("Confira o endereço e os horários de início e fim.");
    let n = now(),
      conflict = db.jobs
        .filter(active)
        .find((x) =>
          [x, x.offer].some(
            (v) =>
              v &&
              (v.day > n.day || (v.day === n.day && v.t >= n.min)) &&
              !free(config, v.day, x, x.id, true).some((y) => y.t === v.t),
          ),
        );
    if (conflict)
      return toast(
        "Conflito com " +
          conflict.id +
          " · " +
          conflict.client +
          ". Remarque antes de bloquear.",
      );
    return save(config, "Expediente atualizado");
  }
  return (
    <>
      <div className="split gap-5">
        <div className="box stack">
          <h3>Horários de atendimento</h3>
          {[1, 2, 3, 4, 5, 6, 0].map((i) => {
            let w = week[i];
            return (
              <div key={i} className="line flex-wrap">
                <label>
                  <input
                    type="checkbox"
                    checked={w.on}
                    onChange={() => update(i, "on", !w.on)}
                  />{" "}
                  {weekdays[i]}
                </label>
                {w.on ? (
                  <div className="flex items-center gap-2">
                    <TimeInput
                      label="Início"
                      val={w.start}
                      set={(v) => update(i, "start", v)}
                    />{" "}
                    até{" "}
                    <TimeInput
                      label="Fim"
                      val={w.end}
                      set={(v) => update(i, "end", v)}
                    />
                  </div>
                ) : (
                  "Fechado"
                )}
              </div>
            );
          })}
          <label>
            Endereço
            <input value={address} onChange={(e) => change(e.target.value)} />
          </label>
        </div>
        <div className="box stack self-start">
          <h3>Pausas e folgas</h3>
          {!b ? (
            <button
              className="btn outline"
              onClick={() =>
                block({
                  id: Date.now(),
                  day: now().day,
                  all: false,
                  start: 720,
                  end: 780,
                  reason: "",
                })
              }
            >
              + Novo bloqueio
            </button>
          ) : (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                if (!b.all && b.start >= b.end)
                  return toast("O fim deve ser depois do início.");
                if (commit({ blocks: [...db.blocks, b] })) block(null);
              }}
            >
              <label>
                Data
                <input
                  type="date"
                  required
                  min={now().day}
                  value={b.day}
                  onChange={(e) => block({ ...b, day: e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={b.all}
                  onChange={() => block({ ...b, all: !b.all })}
                />{" "}
                Dia inteiro / Folga
              </label>
              {!b.all && (
                <div className="flex gap-4">
                  <TimeInput
                    label="Início"
                    val={b.start}
                    set={(v) => block({ ...b, start: v })}
                  />
                  <TimeInput
                    label="Fim"
                    val={b.end}
                    set={(v) => block({ ...b, end: v })}
                  />
                </div>
              )}
              <input
                placeholder="Motivo"
                value={b.reason}
                onChange={(e) => block({ ...b, reason: e.target.value })}
              />
              <button className="btn">Adicionar</button>
              <button type="button" onClick={() => block(null)}>
                Cancelar
              </button>
            </form>
          )}
          {db.blocks
            .filter((x) => x.day >= now().day)
            .map((x) => (
              <div key={x.id} className="line">
                {fmt(x.day)} ·{" "}
                {x.all ? "Folga" : clock(x.start) + " – " + clock(x.end)}{" "}
                {x.reason}
                <button
                  className="danger"
                  onClick={() =>
                    commit({ blocks: db.blocks.filter((y) => y.id !== x.id) })
                  }
                >
                  Remover
                </button>
              </div>
            ))}
        </div>
      </div>
      <div className="box savebar line">
        <span>Expediente sincronizado com a agenda</span>
        <button className="btn" onClick={() => commit({ week, address })}>
          Salvar expediente
        </button>
      </div>
    </>
  );
}
const tabs = [
  "Hoje",
  "Agenda",
  "Avisos",
  "Financeiro",
  "Catálogo",
  "Expediente",
];
function Admin() {
  const { db, save, go, selected, detail } = useApp(),
    [tab, set] = state(0),
    [drawer, show] = state(false),
    [version, reset] = state(0);
  return (
    <div className="admin">
      <button
        aria-label="Abrir painel"
        className="round mobile"
        onClick={() => show(!drawer)}
      >
        <I n="menu" />
      </button>
      {drawer && (
        <button
          className="shade"
          aria-label="Fechar painel"
          onClick={() => show(false)}
        />
      )}
      <aside className={"sidebar dark " + (drawer ? "visible" : "")}>
        <div>
          <h3>NB</h3>
          <b>NIEL BARBERSHOP</b>
          <div className="meta">Painel do barbeiro</div>
        </div>
        {tabs.map((v, i) => {
          let count =
            i === 0
              ? db.jobs.filter((b) => !b.s).length
              : i === 2
                ? db.barberNotifications.filter((x) => !x.read).length
                : 0;
          return (
            <React.Fragment key={v}>
              {i % 3 === 0 && (
                <div className="eyebrow mt-7">{i ? "Gestão" : "Operação"}</div>
              )}
              <button
                className={tab === i ? "chosen" : ""}
                onClick={() => {
                  set(i);
                  show(false);
                  window.scrollTo(0, 0);
                }}
              >
                <I
                  n={["panel", "cal", "bell", "chart", "scissors", "time"][i]}
                />
                {v}
                {count > 0 && <b>{count}</b>}
              </button>
            </React.Fragment>
          );
        })}
        <div className="mt-auto pt-7">
          <button onClick={() => go("home")}>Ver vitrine</button>
          <button
            onClick={() => {
              if (confirm("Restaurar exemplos e apagar alterações locais?")) {
                save(seed(), "Demonstração restaurada");
                reset(version + 1);
                set(0);
                show(false);
              }
            }}
          >
            Resetar demo
          </button>
          <button onClick={() => go("home")}>
            <I n="exit" /> Sair
          </button>
        </div>
      </aside>
      <main key={version}>
        <div className="flex flex-wrap gap-3 justify-between items-center mb-8">
          <div>
            <h2>{tabs[tab]}</h2>
            <p>
              {
                [
                  "Sua agenda e pedidos para decidir.",
                  "Reservas e vagas para encaixe.",
                  "Histórico e lembretes dos atendimentos.",
                  "Receita e desempenho por período.",
                  "Serviços e produtos da vitrine.",
                  "Horários, pausas e endereço.",
                ][tab]
              }
            </p>
          </div>
          <span className="badge">{long(now().day)}</span>
        </div>
        {
          [
            <Today
              openAgenda={() => {
                set(1);
                window.scrollTo(0, 0);
              }}
            />,
            <Agenda />,
            <Alerts admin />,
            <Finance />,
            <Catalog mode="admin" />,
            <Hours />,
          ][tab]
        }
      </main>
      {selected && (
        <Modal wide close={() => detail(null)}>
          <Detail key={selected} admin id={selected} />
        </Modal>
      )}
    </div>
  );
}
export default function App() {
  const [db, setDB] = state(read),
    [route, setRoute] = state({ view: "home" }),
    [selected, detail] = state(null),
    [msg, setMsg] = state(""),
    [, tick] = state(0),
    timer = ref();
  const view = route.view,
    svcs = db.services.filter((x) => x.on);
  function toast(s) {
    clearTimeout(timer.current);
    setMsg(s);
    timer.current = setTimeout(() => setMsg(""), 3900);
  }
  effect(() => {
    try {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(db));
    } catch {
      toast("Armazenamento indisponível. Dados temporários.");
    }
    const sync = (e) => {
      if (e.key === key) {
        let x = read();
        setDB(x);
        toast("Agenda atualizada em outra aba.");
      }
    };
    window.addEventListener("storage", sync);
    let id = setInterval(() => tick((t) => t + 1), 15000);
    return () => {
      window.removeEventListener("storage", sync);
      clearInterval(id);
    };
  }, []);
  function save(x, message) {
    try {
      let current = JSON.parse(localStorage.getItem(key));
      if (current && current.rev !== db.rev) {
        setDB(current);
        toast("A agenda mudou. Confira os dados e tente novamente.");
        return false;
      }
      x.rev = Date.now() + "-" + Math.random();
      localStorage.setItem(key, JSON.stringify(x));
    } catch {
      setDB(x);
      toast("Alteração temporária. Armazenamento local indisponível.");
      return true;
    }
    setDB(x);
    if (message) toast(message);
    return true;
  }
  // Atualiza o atendimento e as duas centrais de avisos em uma única gravação.
  function notify(b, title, create = false) {
    let at = Date.now(),
      event = {
        at,
        title,
        id: b.id,
        read: false,
        msg: b.client + " · " + b.id + " · " + fmt(b.day) + " às " + clock(b.t),
      },
      updated = { ...b, log: [...b.log, { at, text: title }] };
    let result = save(
      {
        ...db,
        jobs: create
          ? [updated, ...db.jobs]
          : db.jobs.map((x) => (x.id === b.id ? updated : x)),
        clientNotifications: b.mine
          ? [event, ...db.clientNotifications]
          : db.clientNotifications,
        barberNotifications: [event, ...db.barberNotifications],
      },
      title + " · " + b.id,
    );
    if (
      result &&
      title.startsWith("Lembrete") &&
      window.Notification?.permission === "granted"
    )
      try {
        new Notification(title, { body: event.msg });
      } catch {}
    return result;
  }
  function go(view, arg) {
    detail(null);
    setRoute({ view, arg, key: Date.now() });
    requestAnimationFrame(() => {
      if (view === "home" && arg)
        document.getElementById(arg)?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      else window.scrollTo(0, 0);
    });
  }
  function book(x, v, note) {
    go("book", { ids: x ? [x.id] : [], v, note });
  }
  return (
    <C.Provider
      value={{
        db,
        save,
        notify,
        toast,
        svcs,
        view,
        go,
        book,
        selected,
        detail,
      }}
    >
      <style>{css}</style>
      {view !== "admin" && <Header />}
      {view === "home" ? (
        <Home />
      ) : view === "admin" ? (
        <Admin />
      ) : view === "book" ? (
        <Booking key={route.key} start={route.arg} />
      ) : view === "track" ? (
        <Detail key={route.arg} id={route.arg} />
      ) : (
        <Mine />
      )}
      <Toast msg={msg} />
    </C.Provider>
  );
}
function Toast({ msg }) {
  const el = ref();
  effect(() => {
    if (msg) {
      el.current.showPopover?.();
      return () => el.current?.hidePopover?.();
    }
  }, [msg]);
  return msg ? (
    <div ref={el} popover="manual" className="toast" role="status">
      {msg}
    </div>
  ) : null;
}

/* Estilos da vitrine, reserva e painel */
const css = `
@font-face {
  font-family: "Bodoni Moda";
  font-style: italic;
  font-weight: 400;
  font-display: swap;
  src: url(font1.ttf) format("truetype");
}
@font-face {
  font-family: "Bodoni Moda";
  font-style: italic;
  font-weight: 500;
  font-display: swap;
  src: url(font2.ttf) format("truetype");
}
@font-face {
  font-family: "Bodoni Moda";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(font3.ttf) format("truetype");
}
@font-face {
  font-family: "Bodoni Moda";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(font4.ttf) format("truetype");
}
@font-face {
  font-family: "DM Sans";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(font5.ttf) format("truetype");
}
@font-face {
  font-family: "DM Sans";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(font6.ttf) format("truetype");
}
@font-face {
  font-family: "DM Sans";
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(font7.ttf) format("truetype");
}
@font-face {
  font-family: "DM Sans";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(font8.ttf) format("truetype");
}
:root {
  --ink: #211a16;
  --gold: #ddbd80;
  --paper: #f6f1e8;
  --border: #ddd3c4;
  --soft: #ede5d8;
  --serif: "Bodoni Moda", Georgia, serif;
}
body {
  background: var(--paper);
  color: var(--ink);
  font:
    400 1rem/1.55 "DM Sans",
    Arial,
    sans-serif;
  margin: 0;
}
button,
a,
input,
select,
textarea {
  font-family: inherit;
}
button,
a {
  transition:
    background-color 0.22s,
    border-color 0.22s,
    color 0.22s,
    transform 0.22s;
  cursor: pointer;
}
button {
  font-weight: 500;
}
button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
button:focus-visible,
a:focus-visible {
  outline: 3px solid #ae7834;
  outline-offset: 3px;
}
button:hover:not(:disabled),
a:hover {
  color: #956e37;
}
svg {
  flex-shrink: 0;
}
h1,
h2,
h3,
blockquote,
.logo {
  font-family: var(--serif);
  font-weight: 400;
  line-height: 1.12;
  letter-spacing: -0.048em;
}
h2 {
  font-size: clamp(2.3rem, 3.6vw, 4.1rem);
}
h3 {
  font-size: clamp(1.6rem, 2vw, 2.2rem);
  letter-spacing: -0.035em;
}
.dark,
.box.dark {
  background: #11100e;
  color: #faf5ec;
}
.dark button:hover:not(:disabled),
header button:hover:not(:disabled) {
  color: #efd49f;
}
.wrap {
  width: min(86%, 1510px);
  margin: auto;
}
#resultado,
#cortes,
#local {
  scroll-margin-top: 70px;
}
.section {
  padding: clamp(66px, 6vw, 108px) 0;
  scroll-margin-top: 70px;
}
.eyebrow {
  font:
    700 0.78rem/1.6 "DM Sans",
    sans-serif;
  color: #75542e;
  text-transform: uppercase;
  letter-spacing: 0.18em;
}
.eyebrow + h2,
.sectionTitle {
  margin-top: 12px;
}
.dark .eyebrow,
.dark .meta,
.dark blockquote,
.manifest svg {
  color: var(--gold);
}
.btn,
.round,
.logo,
.actions,
nav,
.mine {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
}
.btn {
  background: #211a16;
  color: #fffaf1;
  border-radius: 99px;
  padding: 13px 22px;
  line-height: 1.35;
  font-weight: 650;
  font-size: 0.94rem;
  border: 1px solid transparent;
}
.btn:hover:not(:disabled) {
  color: white;
  background: #493828;
  transform: translateY(-1px);
}
.btn.gold,
header .gold,
.dark .gold {
  background: var(--gold);
  color: #20180e;
}
.btn.gold:hover:not(:disabled),
header .btn.gold:hover:not(:disabled),
.dark .btn.gold:hover:not(:disabled) {
  background: #efd39d;
  color: #100e0b;
}
.ghost {
  background: #211e1a59;
  border-color: #ffffff54;
  color: white;
  backdrop-filter: blur(12px);
}
.ghost:hover:not(:disabled) {
  background: #ffffff12;
  border-color: var(--gold);
}
.outline {
  background: transparent;
  color: var(--ink);
  border-color: #baab96;
}
.round {
  width: 40px;
  height: 40px;
  border: 1px solid #92857666;
  border-radius: 50%;
  flex-shrink: 0;
}
header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 20;
  padding: 24px 0;
  color: #fffaf3;
  transition: 0.2s;
}
header.solid {
  background: #100f0ef5;
  padding: 12px 0;
  backdrop-filter: blur(16px);
}
.head {
  width: min(90%, 1630px);
  margin: auto;
}
.logo {
  text-align: center;
  line-height: 0.97;
  font-size: 2rem;
  letter-spacing: 0.025em;
  gap: 12px;
  color: #f4f4f6;
}
.logo small {
  font:
    600 0.564rem/1 "DM Sans",
    sans-serif;
  letter-spacing: 0.22em;
  display: block;
  margin-top: 6px;
}
.coin {
  border-radius: 50%;
  width: 46px;
  height: 46px;
}
nav,
.actions {
  font-size: 0.91rem;
  line-height: 1.3;
}
.actions {
  gap: 0;
  padding: 5px 5px 5px 10px;
}
.actions .round {
  border: 0;
}
.mine b,
.sidebar button b,
.actions .round b {
  font: 700 0.75rem/1.7 "DM Sans";
  background: var(--gold);
  color: var(--ink);
  border-radius: 30px;
  min-width: 21px;
}
.actions .round b {
  position: absolute;
  right: -3px;
  top: -2px;
}
.mobile {
  display: none;
}
.dropdown {
  position: absolute;
  right: 5%;
  top: 90%;
  width: min(400px, 92%);
  max-height: 75vh;
  overflow: auto;
  color: var(--ink);
}
header .dropdown button:hover:not(:disabled) {
  color: #75542e;
}
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #82cf9d;
  box-shadow: 0 0 0 4px #74c99b19;
  margin: 0 4px;
}
.sectionTitle {
  display: flex;
  justify-content: space-between;
  gap: 22px;
  align-items: center;
  margin-bottom: 36px;
  flex-wrap: wrap;
}
.grid3,
.split,
.bookGrid,
.agenda,
.choices,
.kpis {
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.split,
.choices {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.split {
  gap: inherit;
}
.split.gap-4 {
  gap: 16px;
}
.split.gap-5 {
  gap: 20px;
}
.split.gap-10 {
  gap: 40px;
}
.split.gap-12 {
  gap: 48px;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}
.pills,
.legend,
.times {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pills button,
.times button {
  font-size: 0.91rem;
  padding: 10px 17px;
  border: 1px solid #cebfac;
  border-radius: 99px;
  line-height: 1.4;
}
.pills small {
  margin-left: 8px;
  opacity: 0.75;
  font-size: 0.8rem;
}
.pills button:hover:not(:disabled),
.times button:hover:not(:disabled) {
  border-color: #ac8756;
}
.on,
.chosen,
.calendar .chosen {
  background: var(--ink);
  color: white;
  border-color: var(--ink) !important;
}
.on small,
.on svg,
.on .meta,
.calendar .chosen small {
  color: #edd29c;
}
.pills .on:hover:not(:disabled),
.on:hover:not(:disabled) {
  color: var(--gold);
}
.dark .pills button {
  border-color: #fff4;
}
.dark .pills .on,
.dark .pills .on:hover:not(:disabled) {
  color: var(--ink);
  background: var(--gold);
}
.pic {
  background: linear-gradient(145deg, #3f3026, #14110e);
  overflow: hidden;
}
.pic img {
  height: 100%;
  width: 100%;
  object-fit: cover;
  transition: transform 0.6s;
}
.service {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  text-align: left;
}
.service:hover img {
  transform: scale(1.055);
}
.tag {
  position: absolute;
  z-index: 1;
}
.tag {
  top: 22px;
  right: 22px;
  color: white;
  border: 1px solid #fff6;
  background: #1e15126b;
  backdrop-filter: blur(10px);
  padding: 5px 14px;
  border-radius: 40px;
  font-size: 0.86rem;
}
.dark p {
  color: #ded6c9;
}
.manifest {
  padding: 9%;
  border-radius: 24px;
  background: radial-gradient(ellipse at right bottom, #352516, #11100e 70%);
}
.manifest h2,
.sidebar h3 {
  color: var(--gold);
}
.manifest blockquote {
  font-size: clamp(1.55rem, 2.35vw, 2.85rem);
  font-style: italic;
  line-height: 1.35;
  margin: 28px 0 40px;
  color: white;
}
.service,
.box,
.choice,
dialog {
  background: #fffdf9;
  border: 1px solid var(--border);
  box-shadow: 0 5px 20px #59472206;
}
.service .pic {
  aspect-ratio: 1.6;
  width: 100%;
}
.service > div:last-child {
  width: 100%;
}
.service .tag {
  right: auto;
  left: 18px;
  top: 18px;
}
footer {
  padding: 35px 0;
  border-top: 1px solid #fff3;
}
.line {
  border-top: 1px solid #98836a40;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 15px 0;
}
.dark .line {
  border-color: #fff2;
}
dialog {
  padding: 0;
  border-radius: 22px;
  color: var(--ink);
  width: min(94%, 540px);
  max-height: 91dvh;
  overscroll-behavior: contain;
  margin: auto;
}
dialog.wide {
  width: min(94%, 980px);
}
dialog::backdrop,
.shade {
  background: #0c0907a8;
  backdrop-filter: blur(6px);
}
.x {
  position: absolute;
  right: 14px;
  top: 14px;
  background: var(--paper);
  z-index: 2;
}
.page {
  padding: 128px 0 80px;
  max-width: 1320px;
}
.notice,
.shortcut,
.unread {
  padding: 16px;
  background: #ede5d8;
  color: #644722;
  border-radius: 12px;
  font-size: 0.93rem;
}
.notice {
  margin-bottom: 20px;
}
.bookGrid,
.agenda {
  grid-template-columns: minmax(0, 1.9fr) minmax(300px, 1fr);
  margin-top: 28px;
  align-items: start;
}
.box {
  border-radius: 18px;
  padding: clamp(18px, 1.8vw, 32px);
  min-width: 0;
  overflow-wrap: anywhere;
}
.summary {
  position: sticky;
  top: 100px;
}
.steps {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 22px;
  margin-bottom: 24px;
}
.steps button {
  display: flex;
  align-items: center;
  gap: 9px;
  text-align: left;
  font-size: 0.95rem;
}
.steps b {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--soft);
  flex-shrink: 0;
}
.current b,
.sidebar button.chosen,
.admin .round.mobile {
  background: var(--gold);
  color: var(--ink);
}
.current {
  font-weight: bold;
}
label {
  font-size: 0.92rem;
  font-weight: 600;
}
input:not([type="checkbox"]),
select,
textarea,
.search {
  width: 100%;
  border: 1px solid var(--border);
  background: #fffefb;
  color: var(--ink);
  font-weight: 400;
  display: block;
  border-radius: 12px;
  padding: 12px 14px;
  min-width: 0;
  max-width: 100%;
  font-size: 1rem;
}
select {
  appearance: none;
  background: #fffefb
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23211a16' stroke-width='1.6' d='M3 6l5 5 5-5'/%3E%3C/svg%3E")
    no-repeat right 12px center;
  padding-right: 34px;
}
input[type="checkbox"] {
  accent-color: #654727;
  margin-right: 5px;
}
label > input:not([type="checkbox"]),
label > select,
textarea {
  margin-top: 6px;
}
textarea {
  min-height: 120px;
}
.search {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 500px;
  border-radius: 99px;
  padding: 14px 20px;
}
.search input:not([type="checkbox"]) {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
}
.search:focus-within {
  outline: 2px solid #ae7834;
}
.search input:focus {
  outline: none;
}
.meta,
.muted {
  color: #70675e;
  font-size: 0.92rem;
}
.meta {
  display: block;
  margin: 3px 0;
}
.choices {
  gap: 12px;
}
.choice {
  display: flex;
  align-items: center;
  gap: 13px;
  text-align: left;
  font-size: 0.94rem;
  border-radius: 14px;
  padding: 13px;
}
.choice.on {
  background: #211a16;
}
.thumb {
  width: 72px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 10px;
}
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  text-align: center;
}
.calendar > span {
  padding: 12px 0;
  font-size: 0.89rem;
}
.calendar button {
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 72px;
  border-radius: 10px;
}
.calendar button:not(.chosen) {
  background: var(--soft);
}
.calendar button.today {
  border-color: #ac813e;
}
.calendar button:disabled {
  background: #e6e6e6;
  color: #595652;
  opacity: 0.72;
}
.calendar small {
  font-size: 0.78rem;
}
.few strong:after,
.legend span:before {
  content: "";
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin: 0 4px;
  background: var(--soft);
}
.few strong:after,
.legend span:nth-child(2):before {
  background: #cf831e;
}
.legend {
  font-size: 0.82rem;
  margin-top: 15px;
}
.legend span:nth-child(3):before {
  background: #ccc;
}
.legend span:last-child:before {
  background: var(--ink);
}
.times {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
}
.times button {
  border-radius: 12px;
  padding: 10px 2px;
}
.times small {
  display: block;
}
.times button:disabled {
  background: #eee;
  border-color: #ccc;
}
.job {
  width: 100%;
  flex-wrap: wrap;
  text-align: left;
  font-size: 0.94rem;
}
h3 + .job {
  margin-top: 18px;
}
.badge,
.chip {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 24px;
  font-weight: 600;
  background: #ede5d8;
  font-size: 0.83rem;
}
.s0,
.s2 {
  background: #fbebc7;
  color: #845215;
}
.s1,
.s3 {
  background: #d4ecde;
  color: #145c43;
}
.s4,
.s5,
.danger {
  color: #a33732;
}
.s4,
.s5 {
  background: #f8dedb;
}
.event {
  padding: 4px 0 5px 19px;
  border-left: 1px solid var(--gold);
  margin: 16px 0 0;
  position: relative;
}
.event:before {
  position: absolute;
  content: "";
  width: 10px;
  height: 10px;
  left: -5px;
  top: 10px;
  border-radius: 50%;
  background: #ac7c39;
}
.toast {
  position: fixed;
  inset: 22px 22px auto auto;
  margin: 0;
  max-width: 85vw;
  color: white;
  z-index: 100;
  background: #2c2319;
  border: 1px solid #ddbd80;
  padding: 17px 24px;
  border-radius: 14px;
  box-shadow: 0 8px 30px #0003;
  pointer-events: none;
  animation: appear 0.2s;
}
@keyframes appear {
  from {
    transform: translateY(-8px);
    opacity: 0;
  }
}
.sidebar {
  position: fixed;
  top: 0;
  bottom: 0;
  width: 240px;
  display: flex;
  flex-direction: column;
  padding: 32px 20px;
  gap: 7px;
  background: #14110f;
  overflow: auto;
  z-index: 15;
}
.sidebar button {
  display: flex;
  gap: 13px;
  width: 100%;
  align-items: center;
  padding: 11px 14px;
  border-radius: 10px;
}
.sidebar .eyebrow {
  font-size: 0.73rem;
  padding-left: 14px;
}
.sidebar button b {
  margin-left: auto;
}
.sidebar button.chosen:hover:not(:disabled) {
  color: var(--ink);
}
.admin main {
  padding: 42px clamp(20px, 3vw, 60px);
  margin-left: 240px;
}
.kpis {
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 14px;
}
.kpis h3 {
  margin-top: 10px;
  font-size: clamp(1.5rem, 2.25vw, 3rem);
}
.monthly button {
  justify-content: start;
  align-items: start;
  padding: 6px;
  min-height: 102px;
  overflow: hidden;
}
.monthly .chip {
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  white-space: nowrap;
  padding: 2px;
  border-radius: 4px;
  font-size: 0.77rem;
  margin: 1px 0;
}
.hours {
  display: flex;
  margin-top: 45px;
  font-size: 0.86rem;
}
.lane {
  flex: 1;
  position: relative;
  background: repeating-linear-gradient(
    0deg,
    transparent 0 71px,
    var(--border) 71px 72px
  );
  border-left: 1px solid var(--border);
}
.lane button {
  position: absolute;
  left: 0;
  top: -32px;
  width: 100%;
  padding: 2px;
  overflow: hidden;
  border-radius: 4px;
}
.savebar {
  position: sticky;
  bottom: 10px;
  margin-top: 16px;
  padding: 12px 20px;
}
@media (max-width: 1280px) {
  .wrap {
    width: 89%;
  }
  .sectionTitle h2 {
    font-size: 2.7rem;
  }
  .agenda {
    grid-template-columns: minmax(0, 1fr);
  }
  .choices {
    grid-template-columns: 1fr;
  }
  .grid3 {
    gap: 16px;
  }
  .pills button {
    padding: 9px 13px;
  }
}
@media (max-width: 1100px) {
  .round.mobile {
    display: inline-flex;
  }
  .admin .mobile {
    position: fixed;
    top: 15px;
    left: 15px;
    z-index: 11;
  }
  .sidebar {
    transform: translateX(-100%);
    transition: 0.2s;
  }
  .sidebar.visible {
    transform: none;
  }
  .shade {
    position: fixed;
    inset: 0;
    z-index: 14;
  }
  .admin main {
    margin: 0;
    padding-top: 72px;
  }
  .bookGrid {
    grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr);
  }
  .calendar small span {
    display: none;
  }
}
@media (max-width: 850px) {
  .split,
  .bookGrid {
    grid-template-columns: minmax(0, 1fr);
  }
  .grid3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .summary {
    position: static;
  }
  .detailPic {
    height: min(42svh, 75vw);
    max-height: 450px;
  }
  .choices {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .wrap {
    width: 90%;
  }
  .grid3,
  .choices {
    grid-template-columns: 1fr;
  }
  .sectionTitle h2,
  h2 {
    font-size: 2.3rem;
  }
  .section {
    padding: 54px 0;
  }
  .sectionTitle {
    margin-bottom: 22px;
  }
  .page {
    padding-top: 96px;
  }
  .calendar {
    gap: 3px;
  }
  .calendar button {
    min-height: 57px;
  }
  .calendar button small {
    font-size: 0.73rem;
    overflow: hidden;
    max-width: 100%;
    text-overflow: ellipsis;
  }
  .calendar button:disabled small {
    font-size: 0;
  }
  .calendar button:disabled small:after {
    content: "–";
    font-size: 0.8rem;
  }
  .monthly button {
    min-height: 74px;
    padding: 3px;
  }
  .steps button {
    font-size: clamp(0.76rem, 3.5vw, 0.83rem);
    flex-direction: column;
    gap: 5px;
    text-align: center;
  }
  .steps {
    overflow-wrap: normal;
    align-items: start;
  }
  .box {
    padding: 16px;
  }
  .badge {
    font-size: 0.8rem;
  }
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .kpis h3 {
    font-size: 1.4rem;
  }
  .kpis .box {
    padding: 12px;
  }
  .admin main {
    padding-inline: 14px;
  }
  .admin .p-7 {
    padding: 17px;
  }
  .pills {
    gap: 6px;
  }
  .pills button {
    padding: 9px 12px;
    font-size: 0.88rem;
  }
  .admin .line {
    flex-wrap: wrap;
  }
  .savebar span {
    font-size: 0.85rem;
  }
  .admin .savebar {
    position: static;
  }
  .dropdown {
    right: 4%;
  }
  .detailPic img {
    object-position: 50% 7%;
  }
  .p-8 {
    padding: 24px;
  }
}
/* Abertura */
:root {
  --honey: #efc273;
  --ivory: #fbf5ed;
  --ease: cubic-bezier(0.22, 0.75, 0.22, 1);
}
header,
header.solid {
  padding: 0;
}
.head {
  height: clamp(76px, 6.8vw, 100px);
  width: min(91.8%, 1640px);
  border-bottom: 1px solid #fff5;
  transition: height 0.2s;
}
header.solid .head {
  height: 70px;
  border-color: transparent;
}
.head > div:first-child {
  display: flex;
}
.logo {
  font-size: clamp(1.85rem, 2.3vw, 2.25rem);
  gap: 11px;
  letter-spacing: 0.075em;
}
.logo small {
  font-size: 0.28em;
  color: var(--honey);
  letter-spacing: 0.34em;
  font-weight: 700;
  margin-top: 4px;
}
.logo .coin {
  width: 1.4em;
  height: 1.4em;
}
nav,
.actions {
  font-size: clamp(0.87rem, 1.12vw, 1.1rem);
  padding: 0;
}
nav {
  display: inline-flex;
  gap: clamp(20px, 4.65vw, 65px);
}
nav button,
.actions .mine {
  min-height: 44px;
}
.actions .mine {
  padding: 0;
  margin: 0 0 0 5px;
  border: 0;
}
.actions .round.mobile {
  display: none;
}
.actions .round svg {
  width: 23px;
  height: 23px;
  stroke-width: 1.4;
}
.cover {
  position: relative;
  isolation: isolate;
  background: #0d0a08;
  min-height: clamp(612px, 69vw, 945px);
  display: flex;
  align-items: center;
  overflow: hidden;
  color: #fff9f1;
}
.backdrop,
.backdrop:after {
  position: absolute;
  inset: 0;
}
.backdrop {
  z-index: -1;
  top: 8.7%;
  mask-image: linear-gradient(to bottom, transparent, #000 9%);
}
.backdrop img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 43% 22%;
  transform-origin: 69% 46%;
}
.backdrop:after {
  content: "";
  background:
    linear-gradient(90deg, #0e0a0859, transparent 66%),
    linear-gradient(0deg, #08060561, transparent 25%);
}
.headline {
  width: min(90.5%, 1600px);
  margin: auto;
  padding: 105px 0 62px;
  animation: arrive 0.85s var(--ease);
}
.kicker {
  font-size: clamp(0.87rem, 1.24vw, 1.15rem);
  letter-spacing: 0.23em;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--honey);
  line-height: 1.45;
}
.cover .kicker {
  display: flex;
  align-items: center;
  gap: 1.32em;
  font-size: clamp(0.77rem, 1vw, 1rem);
  letter-spacing: 0.195em;
}
.headline h1,
.result-text h2,
.lookbook > h2 {
  font-weight: 400;
  letter-spacing: -0.053em;
  line-height: 1.045;
}
.headline h1 {
  font-size: clamp(3.8rem, 9.1vw, 10rem);
  margin: clamp(32px, 4.3vw, 72px) 0 clamp(22px, 2.6vw, 54px);
}
.headline em,
.result-text em {
  display: block;
  color: var(--honey);
  font-size: 1.08em;
  font-weight: 400;
  letter-spacing: -0.063em;
  line-height: 1.04;
}
.dark .headline p {
  font-size: clamp(0.855rem, 1.36vw, 1.42rem);
  font-weight: 500;
  color: white;
  letter-spacing: -0.017em;
  max-width: 55%;
}
.cover-actions {
  display: flex;
  align-items: center;
  gap: clamp(25px, 3.6vw, 55px);
  margin-top: clamp(32px, 4.6vw, 65px);
}
.champagne {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.62em;
  background: linear-gradient(100deg, #efbf71, #f8ce81 65%, #ebbd75);
  color: #170e04;
  border: 1px solid #ffdb9e;
  border-radius: 0.54em;
  font-size: clamp(1.05rem, 1.34vw, 1.35rem);
  font-weight: 700;
  padding: 0.63em 1.06em;
  line-height: 1.35;
  letter-spacing: -0.025em;
  transition:
    filter 0.2s,
    transform 0.3s;
}
.champagne:hover:not(:disabled),
.dark .champagne:hover:not(:disabled) {
  color: #100c06;
  filter: brightness(1.07);
  transform: translateY(-2px);
}
.see {
  font-size: clamp(1rem, 1.25vw, 1.28rem);
  padding: 10px 0;
  text-decoration: underline;
  text-underline-offset: 0.32em;
  text-decoration-thickness: 1px;
}
.playback {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 0.82em;
  right: max(3.7%, (100% - 1640px)/2);
  bottom: 5%;
  font-size: clamp(0.8rem, 1.07vw, 1rem);
  min-height: 44px;
  color: white;
}
.playback .control {
  display: grid;
  place-items: center;
  width: 2em;
  height: 2em;
  border: 1px solid;
  border-radius: 50%;
  background: #0003;
}
.playback .control svg {
  stroke-width: 2.7;
}
.playback .track {
  height: 2px;
  width: clamp(92px, 11vw, 170px);
  background: #fff5;
  margin-right: 0.3em;
}
.playback .track span {
  display: block;
  position: relative;
  height: 100%;
  background: currentColor;
  width: 35%;
}
.playback .track span:after {
  content: "";
  position: absolute;
  right: -3px;
  top: -2px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
@keyframes drift {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.065);
  }
}
@keyframes timeline {
  0% {
    width: 0;
  }
  100% {
    width: 100%;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.cover .backdrop img {
  animation: drift 17s ease-in-out -2s infinite;
}
.cover .track span {
  animation: timeline 17s linear -2s infinite;
}
.cover[data-paused="true"] .backdrop img,
.cover[data-paused="true"] .track span,
.cover.offscreen .backdrop img,
.cover.offscreen .track span {
  animation-play-state: paused;
}
/* Carrossel */
.lookbook {
  overflow: hidden;
  text-align: center;
  background: var(--ivory);
  color: #130e0a;
  padding: clamp(45px, 5.5vw, 92px) 0 clamp(42px, 5vw, 90px);
}
.lookbook .kicker {
  color: #74431a;
  font-size: clamp(0.95rem, 1.35vw, 1.22rem);
}
.lookbook > h2 {
  font-size: clamp(3.45rem, 8.22vw, 6.2rem);
  margin: 0.15em 0 0.75em;
}
.runway {
  position: relative;
  width: min(93.6%, 1260px);
  margin: 0 auto;
  aspect-ratio: 2.26;
}
.photos {
  position: absolute;
  inset: 0;
  touch-action: pan-y pinch-zoom;
  user-select: none;
}
.portrait {
  display: block;
  position: absolute;
  left: 50%;
  top: 0;
  width: 37.4%;
  height: 100%;
  transition:
    width 0.64s var(--ease),
    height 0.64s var(--ease),
    left 0.64s var(--ease),
    top 0.64s var(--ease);
  transform: translateX(-50%);
  isolation: isolate;
}
.portrait img {
  object-fit: cover;
  width: 100%;
  height: 100%;
  object-position: 50% 28%;
  transition:
    filter 0.55s,
    opacity 0.4s;
  background: #2c211a;
}
.portrait span {
  position: absolute;
  display: block;
  top: 100%;
  width: 100%;
  padding-top: 0.66em;
  font: 500 clamp(1.22rem, 2.44vw, 2rem) / 1.2 var(--serif);
  letter-spacing: -0.035em;
  transition: opacity 0.3s;
  overflow-wrap: anywhere;
}
.portrait.center {
  z-index: 2;
  cursor: zoom-in;
}
.portrait.center span {
  opacity: 0;
  pointer-events: none;
}
.portrait.left,
.portrait.right {
  width: 25.8%;
  height: 77%;
  top: 12.5%;
}
.portrait.left {
  left: 12.9%;
}
.portrait.right {
  left: 87.1%;
}
.portrait:not(.center) img {
  filter: grayscale(1) sepia(0.16);
}
.portrait:not(.center):hover img {
  filter: grayscale(0.24);
}
.portrait.center:hover img {
  filter: brightness(1.055);
}
.arrow {
  position: absolute;
  top: 51.5%;
  z-index: 3;
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 4%;
  aspect-ratio: 1;
  border: 1px solid currentColor;
  transform: translate(-50%, -50%);
  background: var(--ivory);
}
.arrow:before {
  position: absolute;
  content: "";
  min-width: 44px;
  min-height: 44px;
  inset: 50% auto auto 50%;
  transform: translate(-50%, -50%);
}
.arrow:hover:not(:disabled) {
  background: var(--ink);
  color: white;
}
.backward {
  left: 28.55%;
}
.forward {
  left: 71.45%;
}
.legend-cut {
  animation: arrive 0.42s var(--ease);
  margin: clamp(9px, 1.38vw, 20px) auto 0;
  width: 90%;
  overflow-wrap: anywhere;
}
.legend-cut h3 {
  font-size: clamp(1.82rem, 3.6vw, 3rem);
  font-weight: 500;
  line-height: 1.24;
}
.legend-cut div {
  font-size: clamp(1.06rem, 1.7vw, 1.35rem);
  font-weight: 500;
  margin-top: 0.22em;
}
.legend-cut span {
  padding: 0 0.8em;
}
.champagne.pill {
  background: linear-gradient(110deg, #e7b567, #f2c97e, #e6b56b);
  margin-top: 0.72em;
  min-width: 14em;
  border: none;
  border-radius: 99px;
  font-size: clamp(1.16rem, 1.58vw, 1.4rem);
  font-weight: 600;
  padding: 0.67em 1.5em;
}
.runway[data-count="2"] .portrait.right {
  left: 12.9%;
}
.runway[data-count="2"] .portrait.center {
  left: 55%;
}
.runway[data-count="2"] .forward {
  left: 80%;
}
.runway[data-count="2"] .backward {
  left: 31%;
}
/* Comparação */
.comparison {
  background: #0e0b09;
  color: #fff9f2;
}
.result-inner {
  display: grid;
  grid-template-columns: 49% 1fr;
  max-width: 1720px;
  margin: auto;
}
.compare-picture {
  position: relative;
  overflow: hidden;
  user-select: none;
  touch-action: pan-y;
  isolation: isolate;
}
.pair,
.pair img,
.labels,
.compare-picture:after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.pair {
  opacity: 0;
  transition: opacity 0.46s ease;
}
.visible-pair {
  opacity: 1;
}
.pair img {
  object-fit: cover;
  object-position: 50% 32%;
}
.pair .before {
  clip-path: inset(0 calc(100% - var(--cut)) 0 0);
}
.compare-picture:after {
  content: "";
  background: linear-gradient(0deg, #0f090876, transparent 30%);
  pointer-events: none;
}
.labels {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 5.8% 11%;
  font-size: clamp(0.86rem, 1.2vw, 1.1rem);
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-weight: 700;
  z-index: 1;
  text-shadow: 0 1px 4px #0008;
}
.labels span {
  transition: opacity 0.2s;
}
.divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--cut);
  transform: translateX(-50%);
  width: 2px;
  background: #ffe0a4;
  z-index: 2;
  box-shadow: 0 0 6px #10070066;
}
.divider span {
  position: absolute;
  top: 46%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1b1008;
  background: #ffd281;
  border-radius: 50%;
  width: clamp(38px, 4vw, 56px);
  aspect-ratio: 1;
  box-shadow: 0 2px 9px #10060044;
  transition: scale 0.2s;
}
.divider svg {
  margin: 0 -3px;
}
.compare-picture input[type="range"] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  cursor: ew-resize;
  touch-action: pan-y;
  z-index: 3;
}
.compare-picture:focus-within .divider span {
  outline: 2px solid white;
  outline-offset: 3px;
}
.result-text {
  position: relative;
  padding: clamp(55px, 7.3vw, 122px) clamp(24px, 5.6vw, 110px)
    clamp(72px, 9.9vw, 158px);
  align-self: center;
}
.result-heading {
  margin-bottom: clamp(38px, 6vw, 85px);
}
.result-text h2 {
  font-size: clamp(3.9rem, 8.05vw, 8.45rem);
  margin-top: 0.2em;
}
.result-text h2 em {
  font-size: 1.16em;
  line-height: 0.99;
}
.cut-option {
  width: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto 21%;
  align-items: center;
  text-align: left;
  gap: 3.3%;
  border-bottom: 1px solid #ffffff50;
  font-size: clamp(0.9rem, 1.42vw, 1.4rem);
  padding: 0.64em 0;
  line-height: 1.44;
  overflow-wrap: anywhere;
}
.cut-option span:nth-child(3) {
  font-size: 0.94em;
  text-align: right;
}
.cut-option strong {
  text-align: right;
  font-weight: 500;
  white-space: nowrap;
}
.ring-cut {
  width: 1.2em;
  height: 1.2em;
  border-radius: 50%;
  border: 1.65px solid;
  display: grid;
  place-items: center;
}
.cut-option[aria-pressed="true"] .ring-cut:after {
  content: "";
  width: 60%;
  height: 60%;
  border-radius: 50%;
  background: currentColor;
}
.cut-option[aria-pressed="true"] {
  color: #f7c568;
  font-weight: 700;
}
.cut-option[aria-pressed="true"] span:nth-child(3) {
  color: white;
  font-weight: 500;
}
.cut-option[aria-pressed="true"] strong {
  font-weight: 700;
}
.dark .soon {
  display: flex;
  align-items: center;
  gap: 0.85em;
  color: white;
  margin: 2.15em 0 1.6em;
  font-size: clamp(0.92rem, 1.32vw, 1.27rem);
}
.soon svg {
  color: var(--honey);
}
.options .champagne {
  min-width: 11.6em;
  font-size: clamp(1.12rem, 1.45vw, 1.38rem);
}
.dark .demo-credit {
  color: #c5baac;
  padding-bottom: 24px;
  font-size: 0.85rem;
}
@media (min-width: 1100px) {
  .cover {
    min-height: clamp(720px, 59vw, 1080px);
  }
  .result-inner {
    min-height: min(59vw, 995px);
  }
}
@media (min-width: 701px) and (max-width: 960px) {
  .cover {
    min-height: 78.6vw;
  }
  .headline h1 {
    font-size: 9.12vw;
  }
  .dark .headline p {
    font-size: 1.73vw;
    max-width: 59%;
  }
  .lookbook > h2 {
    font-size: 8.68vw;
  }
  .result-text {
    padding: 7vw 3% 13vw 7.4%;
  }
  .result-inner {
    min-height: 85vw;
  }
  .result-heading {
    margin-left: 2%;
    margin-bottom: 5.8vw;
  }
  .cut-option {
    font-size: clamp(0.84rem, 1.85vw, 1rem);
  }
  .compare-picture {
    background: #110e0c;
  }
  .pair {
    max-height: 74vw;
    mask-image: linear-gradient(#000 81%, transparent);
  }
  .labels {
    padding-bottom: 18%;
  }
}
@media (max-width: 760px) {
  nav {
    display: none;
  }
  .actions .round.mobile {
    display: flex;
  }
  .head .logo > span {
    display: block;
  }
  .head .actions .mine {
    display: flex;
  }
  .actions {
    gap: 5px;
  }
  .head .logo {
    font-size: 1.52rem;
    gap: 8px;
  }
  .head,
  header.solid .head {
    height: 66px;
  }
  .actions .round {
    width: 34px;
  }
}
@media (max-width: 700px) {
  .cover {
    align-items: flex-end;
    min-height: 0;
    background: #0d0a09;
  }
  .backdrop {
    height: clamp(352px, 96vw, 502px);
    top: 46px;
    mask-image: linear-gradient(
      transparent,
      #000 10%,
      #000 59%,
      transparent 99%
    );
  }
  .backdrop img {
    object-position: 68% 25%;
  }
  .backdrop:after {
    background:
      linear-gradient(0deg, #0d0a09 0%, #0d0a09c4 17%, transparent 53%),
      linear-gradient(90deg, #0b060451, transparent 72%);
  }
  .headline {
    width: 89%;
    padding: clamp(305px, 84vw, 425px) 0 89px;
  }
  .headline h1 {
    font-size: clamp(3.6rem, 15.6vw, 5.6rem);
    margin: 22px 0;
    text-shadow: 0 1px 18px #19090455;
  }
  .cover .kicker {
    font-size: 0.665rem;
    gap: 1em;
    color: #ffcf7b;
    text-shadow: 0 1px 8px #000;
  }
  .dark .headline p {
    max-width: 24em;
    text-wrap: balance;
    font-size: 0.975rem;
  }
  .cover-actions {
    gap: 7vw;
    margin-top: 26px;
  }
  .champagne {
    font-size: 1rem;
    padding: 0.8em 1.14em;
  }
  .see {
    font-size: 0.96rem;
  }
  .playback {
    bottom: 19px;
    right: 5.5%;
    font-size: 0.78rem;
  }
  .lookbook {
    padding: 46px 0;
  }
  .lookbook .kicker,
  .result-text .kicker {
    font-size: 0.78rem;
  }
  .lookbook > h2 {
    font-size: 10.15vw;
    margin: 13px 0 31px;
  }
  .runway {
    width: 155%;
    margin-left: -27.5%;
  }
  .runway[data-count="2"] .portrait.center {
    left: 50%;
  }
  .runway[data-count="2"] .forward {
    left: 70%;
  }
  .runway[data-count="2"] .backward {
    left: 30%;
  }
  .portrait span {
    display: none;
  }
  .arrow {
    width: clamp(35px, 6.4vw, 43px);
    top: 50%;
    box-shadow: 0 1px 5px #0002;
    border-color: #382a1a90;
  }
  .backward {
    left: 30%;
  }
  .forward {
    left: 70%;
  }
  .legend-cut {
    margin-top: 16px;
  }
  .legend-cut h3 {
    font-size: clamp(1.7rem, 6.9vw, 2.35rem);
  }
  .legend-cut div {
    font-size: 1rem;
    margin-top: 0.39em;
  }
  .champagne.pill {
    font-size: 1.03rem;
    margin-top: 1em;
    padding: 0.78em 1.5em;
  }
  .result-inner {
    grid-template-columns: 100%;
  }
  .result-text {
    display: contents;
  }
  .result-heading {
    grid-row: 1;
    margin: 0;
    padding: 42px 0 28px;
    text-align: center;
  }
  .result-text h2 {
    font-size: 11.5vw;
    margin-top: 12px;
  }
  .result-text h2 em {
    display: inline;
    font-size: 1.07em;
  }
  .compare-picture {
    width: 100%;
    aspect-ratio: 4/4.65;
  }
  .divider span {
    width: 42px;
  }
  .labels {
    padding-bottom: 7%;
    font-size: 0.77rem;
  }
  .options {
    padding: 23px 5.5% 44px;
  }
  .cut-option {
    font-size: clamp(0.88rem, 3.95vw, 1.06rem);
    padding: 0.85em 0;
  }
  .dark .soon {
    margin: 1.9em 0 1.25em;
    font-size: 0.94rem;
  }
  .options .champagne {
    width: 100%;
    font-size: 1.04rem;
  }
  #cortes,
  #resultado,
  #niel,
  #servicos,
  #local {
    scroll-margin-top: 65px;
  }
}
@media (max-width: 375px) {
  .head .logo {
    font-size: 1.26rem;
    gap: 6px;
  }
  .actions {
    gap: 0;
    font-size: 0.78rem;
  }
  .actions .mine {
    margin: 0;
  }
  .champagne {
    font-size: 0.92rem;
  }
  .cut-option {
    font-size: 0.8rem;
  }
  .headline h1 {
    font-size: 15.5vw;
  }
  .cover-actions {
    gap: 16px;
  }
}

@media (min-width: 960px) {
  .lookbook {
    padding: clamp(32px, 4.75svh, 76px) 0 clamp(36px, 5.5svh, 78px);
  }
  .lookbook > h2 {
    font-size: clamp(3.75rem, min(7vw, 8.6svh), 6.2rem);
    margin-bottom: 0.56em;
  }
  .runway {
    width: min(93.6%, max(820px, 105svh), 1260px);
  }
  .legend-cut h3 {
    font-size: clamp(1.9rem, min(3.35vw, 4svh), 2.85rem);
  }
  .portrait span {
    font-size: clamp(1.25rem, min(2.4vw, 2.95svh), 2rem);
  }
  .legend-cut {
    margin-top: 1.1svh;
  }
  .result-text {
    padding-block: clamp(60px, 6vw, 94px) clamp(68px, 7.2vw, 125px);
  }
  .result-heading {
    margin-bottom: clamp(45px, 5vw, 84px);
  }
  .result-text h2 {
    font-size: min(7.55vw, 7.9rem);
  }
}
@media (min-width: 701px) and (max-width: 850px) {
  .lookbook dialog.wide {
    width: min(80%, 500px);
  }
  .detailPic img {
    object-position: 50% 10%;
  }
}
@media (max-width: 700px) {
  .lookbook dialog.wide {
    max-width: 420px;
  }
  .lookbook dialog .stack {
    gap: 12px;
    padding: 18px;
  }
  .lookbook dialog h2 {
    margin: 0;
    font-size: 2rem;
  }
  .lookbook dialog .btn {
    font-size: 0.9rem;
  }
}
@media (max-width: 370px) {
  .actions .mine b {
    display: none;
  }
  .headline .champagne {
    padding-inline: 0.9em;
  }
}
@supports (animation-timeline: view()) {
  .lookbook > .kicker,
  .lookbook > h2,
  .runway,
  .result-heading,
  .options,
  #niel > .stack {
    animation: arrive linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 70px;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
  .cover[data-paused="false"] .backdrop img {
    animation: drift 17s ease-in-out -2s infinite !important;
  }
  .cover[data-paused="false"] .track span {
    animation: timeline 17s linear -2s infinite !important;
  }
}
.decisions{border-top:3px solid #c79b57;scroll-margin-top:90px}
.decisions details{border-top:1px solid var(--border);margin-top:12px}
summary{cursor:pointer;padding:12px 0;font-weight:600}
.fieldError{display:block;color:#923925;font-size:.88rem;margin-top:5px}
[aria-invalid=true]{border-color:#923925}
.booking .line>:last-child,.brief b{white-space:nowrap}
.dock{background:#fffaf2;border-top:1px solid var(--border);padding:14px 0 0;margin-top:20px;position:sticky;bottom:0;z-index:4}
.brief,.dockActions{display:flex;align-items:center;justify-content:space-between;gap:12px}
.brief{margin-bottom:10px;font-size:.94rem}
.brief b{font-size:1.16rem;animation:appear .18s ease-out}
.brief div{min-width:0}
.brief strong,.brief span{display:block}
.brief span{font-size:.85rem;color:#655342}
.dockActions button:first-child:last-child{width:100%}
.dock [role=alert]{padding-bottom:10px;color:#88391e}
.booking .shortcut button{background:transparent;border-color:#936e40;color:#503615}
.shortWeek,.monthCount{display:none}
.admin button,.booking button,dialog button{transition:background-color .18s,color .18s,scale .15s}
:is(.admin,.booking,dialog) button:not(:disabled):active{scale:.975}
:is(.admin,.booking,dialog) :focus-visible{outline:3px solid #ab7438;outline-offset:2px}
dialog[open]{animation:appear .18s ease-out}
#horarios,.booking :is(input,textarea,button){scroll-margin-block:100px 180px}
@media(max-width:850px){
.booking{padding-bottom:155px}
.dock{position:fixed;bottom:0;left:0;right:0;z-index:19;padding:10px 5% calc(10px + env(safe-area-inset-bottom));box-shadow:0 -5px 22px #35251310}
.brief strong{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.2}
.dockActions .btn{flex:1}
.dockActions button:not(.btn){padding-inline:10px}
.booking .btn{padding-inline:12px}
.booking .summary{margin-top:0}
:is(.booking,.admin,dialog) :is(button:not(.chip),summary){min-height:44px;min-width:44px}
.monthly :is(.chip,small){display:none}
.monthly button{align-items:center;justify-content:center;min-height:64px}
.monthCount{display:block;background:#e5c38b;color:#332615;font-size:.8rem;border-radius:1em;min-width:21px}
.calendar{gap:2px}
.agenda .lane>button:first-child{top:-44px}
.admin .job{gap:6px}
}
@media(max-width:418px){
.booking .calendar,.agenda .monthly{width:calc(100% + 38px);max-width:340px;position:relative;left:50%;transform:translateX(-50%);gap:0}
.calendar button{border-radius:7px;box-shadow:inset 0 0 0 1px #fff9}
.agenda .box:first-child{padding-inline:10px}
.booking .steps button{flex:1}
}
@media(max-width:360px){
.booking .calendar,.agenda .monthly{width:100%;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.calendar>span,.calendar>div{display:none}
.calendar button .shortWeek{display:block;font-size:.7rem;line-height:1.2}
.calendar button{padding:4px 0}
}
@media(prefers-reduced-motion:reduce){.booking *, .admin *,dialog[open],.brief b,.toast{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
