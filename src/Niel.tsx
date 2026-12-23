import type { Context, Demo, Service, Slot, Start, View, Job } from "./model";
import { routes } from "./model";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useIsPresent } from "motion/react";
import {
  Amount,
  Reduced,
  useMotionPreference,
  useTransitions,
} from "./transitions";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
const RevenueChart = React.lazy(() => import("./RevenueChart"));
import {
  Bell,
  CalendarDays,
  Pause,
  Play,
  Calendar as CalendarIcon,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  Clock,
  Menu,
  Ellipsis,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  MapPin,
  Scissors,
  LayoutDashboard,
  ChartColumn,
  LogOut,
} from "lucide-react";
import React, {
  useState as state,
  useEffect as effect,
  useLayoutEffect,
  useRef as ref,
  createContext,
  useContext,
} from "react";
const C = createContext<Context>(null),
  useApp = () => useContext(C);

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
const localPhoto = (url: string) => {
  const i = photoURLs.indexOf(url);
  // Existing demo data can still contain the original JPEG filenames.
  const file = i < 0 ? url : i + 1 + ".jpg";
  return file?.replace(/^([2-9]|10)\.jpg$/, "$1.webp");
};
const asset = (n: string) =>
  /^(https?:|data:|blob:|\/)/.test(n) ? n : "/" + n;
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
  fmt = (
    d: string,
    opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" },
  ) =>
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
function details(items: Service[]) {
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
function slots(
  db: Demo,
  day: string,
  svc: Pick<Service, "dur" | "gap">,
  skip = "",
  past = false,
) {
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
const free = (...args: Parameters<typeof slots>) =>
  slots(...args).filter((x) => !x.reason);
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
  const services = (
    [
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
    ] as [string, number, number, number, number, string][]
  ).map(([name, c, dur, gap, price, desc], i) => ({
    id: i + 1,
    name,
    cat: cats[c],
    dur,
    gap,
    price,
    desc,
    img: i + 2 + ".webp",
    on: true,
    star: [0, 2, 3].includes(i),
  }));
  const db: Demo = {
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
  function add(client, index, s, offset, t = 0, note = "") {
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
function read(): Demo {
  try {
    return JSON.parse(localStorage.getItem(key)) || seed();
  } catch {
    return seed();
  }
}
const icons = {
  bell: Bell,
  cal: CalendarDays,
  pause: Pause,
  play: Play,
  calendar: CalendarIcon,
  up: ArrowUpRight,
  down: ArrowDown,
  right: ArrowRight,
  time: Clock,
  menu: Menu,
  more: Ellipsis,
  close: X,
  prev: ChevronLeft,
  next: ChevronRight,
  search: Search,
  check: Check,
  pin: MapPin,
  scissors: Scissors,
  panel: LayoutDashboard,
  chart: ChartColumn,
  exit: LogOut,
};
function I({ n, size = 19 }) {
  const Icon = icons[n];
  return <Icon size={size} strokeWidth={1.65} aria-hidden />;
}
function Pic({ src, alt = "", className = "" }) {
  return (
    <div className={"pic " + className}>
      <img
        key={src}
        loading="lazy"
        src={asset(localPhoto(src))}
        alt={alt}
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
    </div>
  );
}
function Badge({ b }) {
  return <span className={"badge s" + b.s}>{statuses[b.s]}</span>;
}
function Pills({ list, val, set, count = null }) {
  return (
    <div className="pills">
      {list.map((v, i) => (
        <button
          type="button"
          aria-pressed={val === v}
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
function Modal({ close, children, wide = false, label, sheet = false }) {
  const { enter, exit } = useTransitions();
  const present = useIsPresent();
  const el = ref<HTMLDialogElement>(null);
  useLayoutEffect(() => {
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
    <motion.dialog
      {...enter(0.18, sheet ? 16 : 8)}
      exit={exit}
      aria-label={label}
      data-closing={!present}
      ref={el}
      className={sheet ? "sheet" : wide ? "wide" : ""}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClickCapture={(e) => {
        if (!present) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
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
    </motion.dialog>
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
  const { enter, exit } = useTransitions();
  const header = ref<HTMLElement>(null);
  const { go, db, view } = useApp(),
    [pop, set] = state(""),
    [over, scrolled] = state(false);
  effect(() => {
    const scroll = () => scrolled(window.scrollY > 50),
      outside = (e: Event) => {
        if (!e.composedPath().includes(header.current)) set("");
      },
      escape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          header.current
            .querySelector<HTMLButtonElement>('[aria-expanded="true"]')
            ?.focus();
          set("");
        }
      };
    scroll();
    window.addEventListener("scroll", scroll);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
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
    <header
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          set("");
      }}
      className={over || view !== "home" ? "solid" : ""}
    >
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
      <AnimatePresence>
        {pop && (
          <motion.div {...enter(0.16, -5)} exit={exit} className="dropdown box">
            {pop === "menu" ? (
              <div className="stack menuLinks">
                {links}
                <button onClick={() => go("admin")}>Painel do Niel</button>
              </div>
            ) : (
              <Alerts close={() => set("")} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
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
  const { enter, reduced } = useTransitions();
  const { book, go } = useApp();
  const [paused, pause] = state(
    () =>
      reduced ||
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2),
  );
  const scene = ref<HTMLElement>(null);
  effect(() => {
    if (reduced) pause(true);
  }, [reduced]);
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
          fetchPriority="high"
        />
      </div>
      <motion.div {...enter(0.24, 10)} className="headline">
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
      </motion.div>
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
  const { enter, reduced } = useTransitions();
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
              <motion.button
                layout={!reduced}
                layoutDependency={current.id}
                transition={{
                  layout: {
                    duration: reduced ? 0 : 0.25,
                    ease: [0.22, 0.75, 0.22, 1],
                  },
                }}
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
              </motion.button>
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
        <motion.div {...enter(0.18)} key={current.id} className="legend-cut">
          <h3>{title}</h3>
          <div>
            {svc.dur} min <span>·</span> {money(svc.price)}
          </div>
        </motion.div>
      </div>
      <button className="champagne pill" onClick={() => book(svc)}>
        Agendar este corte
      </button>
      <AnimatePresence>
        {modal && (
          <Modal label={title} wide close={() => show(false)}>
            <div className="split">
              <Pic
                className="detailPic"
                src={asset(current.key + ".webp")}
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
      </AnimatePresence>
    </section>
  );
}

function Comparison({ list, current, choose }) {
  const { reduced } = useTransitions();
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
        <div
          className="compare-picture"
          style={{ "--cut": position + "%" } as React.CSSProperties}
        >
          {list.map((look) => (
            <motion.div
              initial={false}
              animate={{ opacity: look === current ? 1 : 0 }}
              transition={{
                duration: reduced ? 0 : 0.22,
                ease: look === current ? "easeOut" : "easeIn",
              }}
              key={look.key}
              className="pair"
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
            </motion.div>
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
function Catalog({ mode = "home", ids = [], pick = null }) {
  const { row } = useTransitions();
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
    <div className="catalog stack mt-5">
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
            placeholder="Buscar corte ou produto"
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
          admin ? ["Todos", ...cats] : ["Todos", "Mais procurados", ...cats]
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
        {list.map((x, i) => {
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
            <motion.div {...row(i)} className="box" key={x.id}>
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
            </motion.div>
          ) : booking ? (
            <motion.button
              {...row(i)}
              aria-pressed={ids.includes(x.id)}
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
            </motion.button>
          ) : (
            <motion.button
              {...row(i)}
              className="service"
              key={x.id}
              onClick={() => book(x)}
            >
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
            </motion.button>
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
function Calendar({
  day,
  select,
  svc = null,
  admin = false,
  period = null,
  setPeriod = null,
}) {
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
function Times({ day, svc, t, pick, skip = "" }) {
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
        <Empty>
          Não há horários livres neste dia.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => pick({ day: shift(day, 1) })}
          >
            Ver dia seguinte
          </button>
        </Empty>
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
const formSchema = z.object({
  client: z.string().trim().min(1, "Informe seu nome."),
  contact: z
    .string()
    .trim()
    .refine(contactOK, "Digite um e-mail ou telefone com DDD."),
  note: z.string(),
});
type Customer = z.infer<typeof formSchema>;
function Booking({ start }: { start: Start }) {
  const { enter } = useTransitions();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Customer>({
    resolver: zodResolver(formSchema),
    defaultValues: { client: "", contact: "", note: start.note || "" },
  });
  const data = watch();

  const { db, svcs, notify, go, toast } = useApp(),
    [ids, setIds] = state(start.ids),
    [slot, setSlot] = state<Partial<Slot>>(start.v || {}),
    [step, set] = state(
      start.v || svcs.some((x) => x.id === start.ids[0] && x.dur) ? 2 : 1,
    );
  let items = ids.map((id) => svcs.find((x) => x.id === id)).filter(Boolean),
    svc = details(items),
    valid = svc.dur > 0 && items.length === ids.length,
    ok =
      valid && slot.day && free(db, slot.day, svc).some((x) => x.t === slot.t);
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
    setIds(
      others.sort((a, b) => Number(!a.dur) - Number(!b.dur)).map((i) => i.id),
    );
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
  function submit(data: Customer) {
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
    <main className="wrap page bookingPage">
      <div className="notice">
        Demonstração · Dados salvos só neste navegador.
      </div>
      <h2>Agendar horário</h2>
      <div className="bookGrid booking">
        <div className="box self-start">
          <div className="steps">
            {["Serviço", "Horário", "Seus dados"].map((v, i) => (
              <button
                disabled={(i === 1 && !valid) || (i === 2 && !ok)}
                aria-current={step === i + 1 ? "step" : undefined}
                className={step === i + 1 ? "current" : ""}
                key={v}
                onClick={() => advance(i + 1)}
              >
                <b>{i + 1}</b>
                {v}
              </button>
            ))}
          </div>
          <motion.div key={step} {...enter()}>
            {step === 1 ? (
              <>
                <p>Escolha o serviço. Extras são opcionais.</p>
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
              <form
                id="request"
                noValidate
                className="stack"
                onSubmit={handleSubmit(submit)}
              >
                {(
                  [
                    ["client", "Seu nome"],
                    ["contact", "Telefone ou e-mail"],
                    ["note", "Observação / referência do corte (opcional)"],
                  ] as const
                ).map(([k, label]) => {
                  return (
                    <label key={k}>
                      {label}
                      {k === "note" ? (
                        <textarea {...register(k)} />
                      ) : (
                        <input
                          {...register(k)}
                          aria-invalid={!!errors[k]}
                          aria-describedby={
                            errors[k] ? k + "-error" : undefined
                          }
                          required
                        />
                      )}
                      {errors[k] && (
                        <span
                          className="fieldError"
                          id={k + "-error"}
                          role="alert"
                        >
                          {errors[k]?.message}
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
          </motion.div>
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
                <b>
                  <Amount value={money(svc.price)} />
                </b>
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
            <strong>
              <Amount value={money(svc.price)} />
            </strong>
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
function Jobs({ list, admin = false }) {
  const { row } = useTransitions();
  const { go, detail } = useApp();
  return list.length ? (
    ordered(list).map((b, i) => {
      return (
        <motion.button
          {...row(i)}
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
        </motion.button>
      );
    })
  ) : (
    <Empty>
      {admin ? (
        <>
          Sem reservas nesta data.{" "}
          <button
            className="underline"
            onClick={() =>
              document
                .getElementById("openSlots")
                ?.scrollIntoView({ block: "start" })
            }
          >
            Ver horários livres
          </button>
        </>
      ) : (
        "Você ainda não agendou um horário neste navegador."
      )}
    </Empty>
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
  const { enter } = useTransitions();
  const { db, notify, toast, go } = useApp(),
    b = db.jobs.find((x) => x.id === id),
    [mode, set] = state(""),
    [v, select] = state<Partial<Slot>>({});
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
            <motion.div {...enter(0.22, 6)} className="notice" role="status">
              <strong className="flex items-center gap-2">
                <I n="check" />
                Pedido recebido
              </strong>
              Acompanhe a resposta do Niel em{" "}
              <button className="underline" onClick={() => go("mine")}>
                Meus horários
              </button>
              .
            </motion.div>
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
function Alerts({ admin = false, close = null }) {
  const { row } = useTransitions();
  const { db, save, notify, go, detail, toast } = useApp(),
    k = admin ? "barberNotifications" : "clientNotifications",
    list = db[k];
  function mark(i?: number) {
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
        {!list.length && (
          <Empty>
            Sem avisos por enquanto.{" "}
            {admin ? (
              "Os próximos pedidos aparecerão aqui."
            ) : (
              <button
                className="underline"
                onClick={() => {
                  close();
                  go("mine");
                }}
              >
                Ver meus horários
              </button>
            )}
          </Empty>
        )}
        {list.map((x, i) => (
          <motion.button
            {...row(i)}
            key={x.at + "-" + x.id}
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
          </motion.button>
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
                <Amount value={v} /> ↑
              </a>
            ) : (
              <Amount value={v} />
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
              <Empty>
                Sem próximos atendimentos.{" "}
                <button className="underline" onClick={openAgenda}>
                  Ver agenda
                </button>
              </Empty>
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
    <Modal label="Novo encaixe" close={close}>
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
  const { enter } = useTransitions();
  const weekGrid = ref<HTMLDivElement>(null);
  // Slots start on the half-hour. Leave a 2px gap even for a 15-minute service.
  const hourHeight = 92;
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
  useLayoutEffect(() => {
    const grid = weekGrid.current;
    if (!grid || !w) return;
    const selected = grid.querySelector<HTMLElement>(".lane.activeDay");
    const rail = grid.querySelector<HTMLElement>(".timeRail");
    if (selected && rail) {
      const center = () => {
        // Align the first visible day to the time rail, including after rotation.
        const available = grid.clientWidth - rail.offsetWidth;
        const count = Math.floor(available / selected.offsetWidth);
        const before = Math.max(0, Math.floor((count - 1) / 2));
        grid.scrollLeft =
          selected.offsetLeft -
          rail.offsetWidth -
          before * selected.offsetWidth;
      };
      center();
      const observer = new ResizeObserver(center);
      observer.observe(grid);
      return () => observer.disconnect();
    }
  }, [w, day]);
  return (
    <div className="agenda">
      <AnimatePresence>
        {entry && <WalkIn {...entry} close={() => create(null)} />}
      </AnimatePresence>
      <div className="box self-start">
        <div className="periodBar flex gap-2 items-center flex-wrap mb-5">
          <button
            className="round"
            aria-label="Período anterior"
            onClick={() => move(-1)}
          >
            <I n="prev" />
          </button>
          <strong aria-live="polite">
            {m ? (
              monthName(day)
            ) : w ? (
              fmt(days[0]) + " – " + fmt(days[6])
            ) : (
              <>
                <span className="fullDate">{long(day)}</span>
                <span className="quickDate">
                  {weekdays[dayOf(day)].slice(0, 3)} ·{" "}
                  {fmt(day, {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </span>
              </>
            )}
          </strong>
          <button
            className="round"
            aria-label="Próximo período"
            onClick={() => move(1)}
          >
            <I n="next" />
          </button>
          <button className="todayLink" onClick={() => set(now().day)}>
            Hoje
          </button>
          <Pills list={["Mês", "Semana", "Dia"]} val={period} set={toggle} />
        </div>
        <motion.div key={period} {...enter()}>
          {m ? (
            <Calendar
              admin
              day={day}
              select={set}
              period={day}
              setPeriod={set}
            />
          ) : (
            <>
              {w && (
                <p className="weekHint muted">
                  Deslize para ver os outros dias da semana.
                </p>
              )}
              <div
                className="timeGrid"
                ref={weekGrid}
                tabIndex={w ? 0 : undefined}
                role="region"
                aria-label={w ? "Grade semanal" : "Grade diária"}
              >
                <div
                  className="hours"
                  style={
                    {
                      minWidth: w ? 695 : 230,
                      "--hour": hourHeight + "px",
                    } as React.CSSProperties
                  }
                >
                  <div className="timeRail">
                    {range(end - begin + 1).map((i) => (
                      <div style={{ height: hourHeight }} key={i}>
                        {pad(i + begin)}:00
                      </div>
                    ))}
                  </div>
                  {days.map((d) => (
                    <div
                      key={d}
                      className={"lane" + (day === d ? " activeDay" : "")}
                    >
                      <button onClick={() => set(d)} aria-pressed={day === d}>
                        {weekdays[dayOf(d)].slice(0, 3)} {d.slice(-2)}
                      </button>
                      {db.jobs
                        .filter((b) => b.day === d && b.s < 4)
                        .map((b) => (
                          <button
                            key={b.id}
                            className={"chip s" + b.s}
                            style={{
                              top: ((b.t - begin * 60) * hourHeight) / 60,
                              height: Math.max(
                                44,
                                (b.dur * hourHeight) / 60 - 2,
                              ),
                            }}
                            aria-label={
                              long(d) +
                              " às " +
                              clock(b.t) +
                              " · " +
                              b.client +
                              " · " +
                              b.name +
                              " · " +
                              b.dur +
                              " min"
                            }
                            onClick={() => {
                              set(d);
                              detail(b.id);
                            }}
                          >
                            {clock(b.t)}{" "}
                            {w
                              ? b.client.split(" ")[0]
                              : b.client + " · " + b.name}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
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
          <h3 id="openSlots">Horários livres</h3>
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
      {!total && (
        <Empty>Sem registros neste período. Selecione outra data acima.</Empty>
      )}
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
      ).sort((a, b) => Number(b[1]) - Number(a[1]));
  let points: [string, number, number][] = range(
    m ? Math.ceil(len / 7) : 7,
  ).map((i) => {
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
  });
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
          <React.Suspense
            fallback={
              <div
                className="chartSkeleton"
                role="status"
                aria-label="Carregando gráfico"
              />
            }
          >
            <RevenueChart points={points} />
          </React.Suspense>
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
        {!paid.length && (
          <Empty>
            Nenhum pagamento no período.{" "}
            <button
              className="underline"
              onClick={() => {
                set("Mês");
                change(now().day);
              }}
            >
              Ver mês atual
            </button>
          </Empty>
        )}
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
function Editor({ item = null, close }) {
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
        img: "2.webp",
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
    if (!remove && !/^(https?:\/\/|[\w-]+\.(?:jpg|webp)$)/i.test(x.img))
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
              <div key={i} className="line workDay">
                <label>
                  <input
                    type="checkbox"
                    checked={w.on}
                    onChange={() => update(i, "on", !w.on)}
                  />{" "}
                  {weekdays[i]}
                </label>
                {w.on ? (
                  <div className="workRange">
                    <TimeInput
                      label={"Início de " + weekdays[i]}
                      val={w.start}
                      set={(v) => update(i, "start", v)}
                    />
                    <span>até</span>
                    <TimeInput
                      label={"Fim de " + weekdays[i]}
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
  const { enter } = useTransitions();
  const icons = ["panel", "cal", "bell", "chart", "scissors", "time"];
  const counts = [
    db.jobs.filter((b) => !b.s).length,
    0,
    db.barberNotifications.filter((x) => !x.read).length,
  ];
  function selectTab(i: number) {
    set(i);
    show(false);
    window.scrollTo(0, 0);
  }
  effect(() => {
    const desktop = window.matchMedia("(min-width: 1101px)");
    const close = () => {
      if (desktop.matches) show(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  function tabButton(v: string, i: number) {
    return (
      <button
        key={v}
        className={tab === i ? "chosen" : ""}
        aria-label={
          counts[i]
            ? v +
              (i === 0 ? ", pedidos pendentes " : ", avisos não lidos ") +
              counts[i]
            : v
        }
        aria-current={tab === i ? "page" : undefined}
        onClick={() => selectTab(i)}
      >
        <I n={icons[i]} />
        {v}
        {counts[i] > 0 && <b>{counts[i]}</b>}
      </button>
    );
  }
  const management = tabs.slice(3).map((v, i) => tabButton(v, i + 3));
  const account = (
    <div className="account">
      <button onClick={() => go("home")}>Ver vitrine</button>
      <button
        onClick={() => {
          if (
            confirm("Restaurar exemplos e apagar alterações locais?") &&
            save(seed(), "Demonstração restaurada")
          ) {
            reset(version + 1);
            selectTab(0);
          }
        }}
      >
        Resetar demo
      </button>
      <button onClick={() => go("home")}>
        <I n="exit" /> Sair
      </button>
    </div>
  );
  return (
    <div className="admin">
      <aside className="sidebar dark">
        <div>
          <h3>NB</h3>
          <b>NIEL BARBERSHOP</b>
          <div className="meta">Painel do barbeiro</div>
        </div>
        <div className="eyebrow mt-7">Operação</div>
        {tabs.slice(0, 3).map(tabButton)}
        <div className="eyebrow mt-7">Gestão</div>
        {management}
        {account}
      </aside>
      <nav className="bottomNav" aria-label="Painel do Niel">
        {tabs.slice(0, 3).map(tabButton)}
        <button
          className={tab >= 3 ? "chosen" : ""}
          aria-haspopup="dialog"
          aria-expanded={drawer}
          onClick={() => show(true)}
        >
          <I n="more" />
          Mais
        </button>
      </nav>
      <AnimatePresence>
        {drawer && (
          <Modal label="Mais opções" sheet close={() => show(false)}>
            <div className="management">
              <h3>Gestão</h3>
              {management}
              {account}
            </div>
          </Modal>
        )}
      </AnimatePresence>
      <motion.main key={version + "-" + tab} {...enter(0.18, 0)}>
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
            <Today openAgenda={() => selectTab(1)} />,
            <Agenda />,
            <Alerts admin />,
            <Finance />,
            <Catalog mode="admin" />,
            <Hours />,
          ][tab]
        }
      </motion.main>
      <AnimatePresence>
        {selected && (
          <Modal
            label="Detalhes do atendimento"
            wide
            close={() => detail(null)}
          >
            <Detail key={selected} admin id={selected} />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
export default function App() {
  const reduced = useMotionPreference();
  return (
    <Reduced.Provider value={reduced}>
      <Application />
    </Reduced.Provider>
  );
}
function Application() {
  const { enter } = useTransitions();
  const navigate = useNavigate(),
    location = useLocation();
  const view =
    (Object.keys(routes) as View[]).find(
      (k) => routes[k] === location.pathname,
    ) ?? "home";
  const route = { arg: location.state?.arg, key: location.key };
  const cache = useQueryClient();
  const { data: db } = useQuery({
    queryKey: [key],
    queryFn: read,
    initialData: read,
    staleTime: Infinity,
  });
  const setDB = (value: Demo) => cache.setQueryData([key], value);
  const [selected, detail] = state(null),
    [msg, setMsg] = state(""),
    [, tick] = state(0),
    timer = ref<number>();
  const svcs = db.services.filter((x) => x.on);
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
  function save(x: Demo, message?: string) {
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
  function notify(b: Job, title: string, create = false) {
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
  function go(view: View, arg?: string | Start) {
    clearTimeout(timer.current);
    setMsg("");
    detail(null);
    navigate(routes[view], { state: { arg } });
    requestAnimationFrame(() => {
      if (view === "home" && typeof arg === "string" && arg)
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
      {view !== "admin" && <Header />}
      <motion.div key={view} {...enter(0.18, 0)}>
        {view === "home" ? (
          <Home />
        ) : view === "admin" ? (
          <Admin />
        ) : view === "book" ? (
          <Booking key={route.key} start={route.arg ?? { ids: [] }} />
        ) : view === "track" &&
          db.jobs.some((b) => b.mine && b.id === route.arg) ? (
          <Detail key={route.arg} id={route.arg} />
        ) : (
          <Mine />
        )}
      </motion.div>
      <Toast msg={msg} />
    </C.Provider>
  );
}
function Toast({ msg }) {
  const el = ref<HTMLDivElement>(null);
  effect(() => {
    if (msg) {
      el.current.showPopover?.();
      return () => el.current?.hidePopover?.();
    }
  }, [msg]);
  return msg ? (
    <div ref={el} {...{ popover: "manual" }} className="toast" role="status">
      {msg}
    </div>
  ) : null;
}
