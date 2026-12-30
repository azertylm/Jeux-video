import { ChevronDown, Copy, Download, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { createContext, type ReactNode, useContext, useId } from 'react';
import { copyText, download } from './files';
import { f, useT } from './i18n';
import type { S } from './state';

export interface App {
  x: S;
  /** Même état, avec les textes des modèles dans la langue de sortie des prompts et documents. */
  y: S; set: (p: Partial<S> | ((s: S) => Partial<S>)) => void; say: (m: string) => void;
  read: { on: string | null; toggle: (id: string, t: string) => void; stop: () => void };
  mic: { on: string | null; toggle: (id: string, add: (t: string) => void) => void };
  go: (tab: number, tool?: number) => void;
}
export const AppCtx = createContext<App>(null as never);
export const useApp = () => useContext(AppCtx);

export const Card = ({ children, tone }: { children: ReactNode; tone?: 'accent' | 'warn' | 'ok' }) => <section className={`card ${tone ?? ''}`}>{children}</section>;

export function CopyBtn({ text, name, label, big }: { text: string; name: string; label?: string; big?: boolean }) {
  const { L } = useT(), { say } = useApp();
  return (
    <button type="button" className={`btn main ${big ? 'big' : ''}`} onClick={async () => say((await copyText(text)) ? f(L.ui.copied, { x: name }) : L.ui.copyFail)}>
      <Copy aria-hidden="true" /><span>{label ?? L.ui.copy}</span>
    </button>
  );
}
export function DlBtn({ file, data, label, main }: { file: string; data: () => string | Uint8Array<ArrayBuffer>; label?: string; main?: boolean }) {
  const { L } = useT(), { say } = useApp();
  return (
    <button type="button" className={`btn ${main ? 'main' : ''}`} onClick={() => { download(file, data(), file.endsWith('.zip') ? 'application/zip' : undefined); say(f(L.ui.dled, { x: file })); }}>
      <Download aria-hidden="true" /><span>{label ?? L.ui.dl}</span>
    </button>
  );
}
export function ReadBtn({ id, text, name }: { id: string; text: string; name: string }) {
  const { L } = useT(), { read } = useApp(), on = read.on === id;
  return (
    <button type="button" className={`btn ${on ? 'on' : ''}`} aria-pressed={on} aria-label={f(on ? L.ui.stopX : L.ui.listenX, { x: name })} onClick={() => read.toggle(id, text)}>
      {on ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}<span>{on ? L.ui.stop : L.ui.listen}</span>
    </button>
  );
}

/** Champ de texte avec dictée ; il grandit avec le texte, rien n'est coupé sur petit écran. */
export function Field({ label, value, on, ph, rows = 2, hide }: { label: string; value: string; on: (v: string) => void; ph?: string; rows?: number; hide?: boolean }) {
  const id = useId(), { L } = useT(), { mic } = useApp(), live = mic.on === id;
  const add = (t: string) => on(value.trim() ? `${value.trim()} ${t}` : t);
  const p = { id, value, placeholder: ph, onChange: (e: { target: { value: string } }) => on(rows > 1 ? e.target.value : e.target.value.replace(/\n/g, ' ')) };
  return (
    <div className="field">
      <label htmlFor={id} className={hide ? 'sr' : ''}>{label}</label>
      <div className="row nowrap">
        <textarea rows={rows} {...p} />
        <button type="button" className={`btn sq ${live ? 'rec' : ''}`} aria-pressed={live} aria-label={f(live ? L.ui.dictStop : L.ui.dictate, { x: label })} onClick={() => mic.toggle(id, add)}>
          {live ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
export function Num({ label, value, on, min = 0, max = 1e9 }: { label: string; value: number; on: (v: number) => void; min?: number; max?: number }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="numeric" min={min} max={max} value={value || ''} onChange={(e) => on(Math.min(max, Math.max(0, Number(e.target.value) || 0)))} />
    </div>
  );
}
export function Check({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) {
  return <label className={`check ${on ? 'on' : ''}`}><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><span>{children}</span></label>;
}
/** Choix unique : de vrais boutons radio, utilisables au clavier. */
export function Choice({ label, opts, value, on, hide }: { label: string; opts: string[]; value: number; on: (i: number) => void; hide?: boolean }) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend className={hide ? 'sr' : ''}>{label}</legend>
      {opts.map((o, i) => (
        <label key={i} className={value === i ? 'on' : ''}><input type="radio" name={name} checked={value === i} onChange={() => on(i)} /><span>{o}</span></label>
      ))}
    </fieldset>
  );
}
export function Drawer({ id, title, sub, open, toggle, children, left }: { id: string; title: string; sub?: string; open: boolean; toggle: () => void; children: ReactNode; left?: ReactNode }) {
  return (
    <section className="drawer" id={id}>
      <div className="row nowrap">
        {left}
        <h3><button type="button" aria-expanded={open} aria-controls={`${id}-b`} onClick={toggle}>
          <span><b>{title}</b>{sub && <small>{sub}</small>}</span><ChevronDown aria-hidden="true" />
        </button></h3>
      </div>
      {open && <div className="body" id={`${id}-b`}>{children}</div>}
    </section>
  );
}
export function PromptBox({ code, title, when, text }: { code?: string; title: string; when?: string; text: string }) {
  const { L, out } = useT(), name = code ? `${code} · ${title}` : title;
  return (
    <div className="prompt">
      <p><b>{name}</b></p>
      {when && <p className="mut">{when}</p>}
      <pre lang={out} tabIndex={0} aria-label={name}>{text}</pre>
      <div className="row"><CopyBtn text={text} name={code ?? L.ui.prompt} /><ReadBtn id={`p-${name}`} text={text} name={name} /></div>
    </div>
  );
}
export const flip = (a: boolean[], i: number, v = !a[i]) => a.map((b, k) => (k === i ? v : b));
export const put = <T,>(a: T[], i: number, v: T) => a.map((b, k) => (k === i ? v : b));
