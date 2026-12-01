import { useMemo, useState } from 'react';
import { vigilia } from '@eof/content';
import { bondForExperiences, seedFromString, validateCreation, type Appearance, type Aptitude, type CharacterCreation, type Origin } from '@eof/engine';
import { portraitDataUrl } from '@eof/visual';

const BODY = ['Esguio', 'Médio', 'Robusto'];
const HAIR = ['Curto', 'Longo', 'Preso'];
const SKIN = ['Clara', 'Morena', 'Escura'];
const HAIRC = ['Preto', 'Castanho', 'Grisalho', 'Ruivo'];
/** mesmas cores dos rigs (packages/visual/src/palette.ts) */
const SKIN_SW = ['#E2C3A4', '#B68763', '#6A4734'];
const HAIR_SW = ['#231C1B', '#5B3A27', '#8E877B', '#7A3A2C'];

/** Linha compacta: rótulo, ‹ valor ›. Setas com alvo ≥ 44 px. */
function Stepper({ label, value, onPrev, onNext }: { label: string; value: string; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span className="stepper-k">{label}</span>
      <button type="button" data-nav className="arrow" onClick={onPrev} aria-label={`${label}: anterior`}>‹</button>
      <span className="stepper-v" aria-live="polite">{value}</span>
      <button type="button" data-nav className="arrow" onClick={onNext} aria-label={`${label}: próximo`}>›</button>
    </div>
  );
}

function Swatches({ label, colors, names, value, onPick }: { label: string; colors: string[]; names: string[]; value: number; onPick: (i: number) => void }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      <span className="stepper-k">{label}</span>
      <div>
        {colors.map((c, i) => (
          <button key={c} type="button" data-nav role="radio" aria-checked={value === i} aria-label={`${label}: ${names[i]}`} title={names[i]}
            className={`sw ${value === i ? 'on' : ''}`} style={{ background: c }} onClick={() => onPick(i)} />
        ))}
      </div>
    </div>
  );
}

/**
 * Criação (GDD-01), F5.2: ficha de triagem do Cinturão de Sal em vez de formulário. Nome, aparência modular, ofício,
 * aptidão, três lembranças (que definem quem fica do lado de fora — story.ts), modo e seed (opções avançadas).
 */
export function Creation({ onCreate, onBack }: { onCreate: (c: CharacterCreation, seed: number) => void; onBack: () => void }) {
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState<Appearance>({ body: 1, hair: 0, skin: 1, hairColor: 1 });
  const [origin, setOrigin] = useState<Origin>('manutencao');
  const [aptitude, setAptitude] = useState<Aptitude>('vigor');
  const [experiences, setExperiences] = useState<string[]>([]);
  const [mode, setMode] = useState<'padrao' | 'cronica'>('padrao');
  const [seedText, setSeedText] = useState('');
  const creation: CharacterCreation = { name, appearance, origin, aptitude, experiences, mode };
  const error = validateCreation(creation);
  const portrait = useMemo(() => portraitDataUrl(appearance, 160), [appearance]);
  const step = (k: keyof Appearance, n: number, d: number) => setAppearance({ ...appearance, [k]: (appearance[k] + d + n) % n });
  const toggleExp = (id: string) => setExperiences((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 3 ? cur : [...cur, id]));
  const bond = experiences.length > 0 ? bondForExperiences(experiences) : null;
  const missing = !name.trim() ? 'Escreva um nome' : experiences.length < 3 ? `Escolha mais ${3 - experiences.length} lembrança${3 - experiences.length > 1 ? 's' : ''}` : error;
  return (
    <main className="creation">
      <form className="creation-sheet" onSubmit={(e) => {
        e.preventDefault();
        if (error) return;
        const seed = seedText.trim() ? seedFromString(seedText.trim()) : (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
        onCreate(creation, seed);
      }}>
        <header className="creation-head">
          <p className="kicker">Registro de triagem · Cinturão de Sal</p>
          <h1>Nova trajetória</h1>
          <p className="creation-lede">Quem você era antes do Feitiço. Ninguém garante que você é o protagonista.</p>
        </header>

        <section className="creation-id">
          <img className="creation-portrait" src={portrait} alt="Prévia do retrato" width={160} height={160} />
          <div className="creation-look">
            <label className="name-field">Nome <input data-nav value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Como te chamavam" autoFocus /></label>
            <Stepper label="Corpo" value={BODY[appearance.body]!} onPrev={() => step('body', 3, -1)} onNext={() => step('body', 3, 1)} />
            <Stepper label="Cabelo" value={HAIR[appearance.hair]!} onPrev={() => step('hair', 3, -1)} onNext={() => step('hair', 3, 1)} />
            <Swatches label="Pele" colors={SKIN_SW} names={SKIN} value={appearance.skin} onPick={(i) => setAppearance({ ...appearance, skin: i })} />
            <Swatches label="Cor do cabelo" colors={HAIR_SW} names={HAIRC} value={appearance.hairColor} onPick={(i) => setAppearance({ ...appearance, hairColor: i })} />
          </div>
        </section>

        <section className="creation-step">
          <h3><i>1</i> Ofício</h3>
          <div className="cards">
            {vigilia.creation.origins.map((o) => (
              <label key={o.id} className={`card ${origin === o.id ? 'on' : ''}`}>
                <input data-nav type="radio" name="origin" checked={origin === o.id} onChange={() => setOrigin(o.id as Origin)} />
                <b>{o.name}</b><span>{o.text}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="creation-step">
          <h3><i>2</i> O que o corpo aguenta</h3>
          <div className="cards">
            {vigilia.creation.aptitudes.map((a) => (
              <label key={a.id} className={`card ${aptitude === a.id ? 'on' : ''}`}>
                <input data-nav type="radio" name="apt" checked={aptitude === a.id} onChange={() => setAptitude(a.id as Aptitude)} />
                <b>{a.name}</b><span>{a.text}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="creation-step">
          <h3><i>3</i> Três lembranças <small>{experiences.length}/3</small></h3>
          <div className="cards memories">
            {vigilia.creation.experiences.map((x) => (
              <label key={x.id} className={`card ${experiences.includes(x.id) ? 'on' : ''} ${!experiences.includes(x.id) && experiences.length >= 3 ? 'off' : ''}`}>
                <input data-nav type="checkbox" checked={experiences.includes(x.id)} onChange={() => toggleExp(x.id)} disabled={!experiences.includes(x.id) && experiences.length >= 3} />
                <span>{x.text}</span>
              </label>
            ))}
          </div>
          {bond && <p className="bond-note">Quem fica do lado de fora: <b>{bond.name}</b>, {bond.who}.</p>}
        </section>

        <section className="creation-step">
          <h3><i>4</i> Como a morte funciona</h3>
          <div className="cards two">
            <label className={`card ${mode === 'padrao' ? 'on' : ''}`}><input data-nav type="radio" name="mode" checked={mode === 'padrao'} onChange={() => setMode('padrao')} /><b>Padrão</b><span>A morte encerra a trajetória.</span></label>
            <label className={`card ${mode === 'cronica' ? 'on' : ''}`}><input data-nav type="radio" name="mode" checked={mode === 'cronica'} onChange={() => setMode('cronica')} /><b>Crônica</b><span>Checkpoints a cada transição de área.</span></label>
          </div>
          <details className="advanced">
            <summary data-nav>Opções avançadas</summary>
            <label>Seed (opcional) <input data-nav value={seedText} onChange={(e) => setSeedText(e.target.value)} placeholder="aleatória" maxLength={32} /></label>
          </details>
        </section>

        <footer className="creation-bar">
          <button type="button" data-nav onClick={onBack}>Voltar</button>
          <span className="creation-missing" role="status">{missing ?? 'Pronto para dormir.'}</span>
          <button type="submit" data-nav className="primary" disabled={!!error}>Começar</button>
        </footer>
      </form>
    </main>
  );
}
