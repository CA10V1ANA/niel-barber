export interface Service {
  id: number;
  name: string;
  cat: string;
  dur: number;
  gap: number;
  price: number;
  desc: string;
  img: string;
  on: boolean;
  star: boolean;
}
export interface Slot {
  day: string;
  t: number;
}
export interface Start {
  ids: number[];
  v?: Partial<Slot>;
  note?: string;
}
export interface Payment {
  day: string;
  amount: number;
  method: string;
}
export interface Job extends Slot {
  id: string;
  name: string;
  client: string;
  contact: string;
  note: string;
  s: number;
  mine: boolean;
  created: number;
  price: number;
  gap: number;
  dur: number;
  items: number[];
  img: string;
  primary: string;
  log: { at: number; text: string }[];
  payments: Payment[];
  offer?: Slot;
  prior?: number;
}
export interface Notice {
  id: string;
  at: number;
  title: string;
  msg: string;
  read: boolean;
}
export interface Demo {
  rev?: string;
  address: string;
  services: Service[];
  week: { on: boolean; start: number; end: number }[];
  blocks: {
    id: number;
    day: string;
    all: boolean;
    start: number;
    end: number;
    reason: string;
  }[];
  jobs: Job[];
  clientNotifications: Notice[];
  barberNotifications: Notice[];
}
export const routes = {
  home: "/",
  admin: "/painel",
  book: "/agendar",
  mine: "/meus-horarios",
  track: "/pedido",
};
export type View = keyof typeof routes;
export interface Context {
  db: Demo;
  svcs: Service[];
  save: (db: Demo, message?: string) => boolean;
  notify: (job: Job, title: string, create?: boolean) => boolean;
  toast: (message: string) => void;
  view: View;
  go: (view: View, arg?: string | Start) => void;
  book: (svc?: Service, slot?: Partial<Slot>, note?: string) => void;
  selected: string;
  detail: (id: string) => void;
}
