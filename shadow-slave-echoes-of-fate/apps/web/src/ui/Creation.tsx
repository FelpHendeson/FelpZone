import { useMemo, useState } from 'react';
import { vigilia } from '@eof/content';
import { seedFromString, validateCreation, type Appearance, type Aptitude, type CharacterCreation, type Origin } from '@eof/engine';
import { portraitDataUrl } from '@eof/visual';

const BODY = ['Esguio', 'Médio', 'Robusto'];
const HAIR = ['Curto', 'Longo', 'Preso'];
const SKIN = ['Clara', 'Morena', 'Escura'];
const HAIRC = ['Preto', 'Castanho', 'Grisalho', 'Ruivo'];

/** Criação (GDD-01): nome, aparência modular, origem, aptidão, três experiências, modo e seed. */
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
  const portrait = useMemo(() => portraitDataUrl(appearance, 120), [appearance]);
  const cycle = (k: keyof Appearance, n: number) => setAppearance({ ...appearance, [k]: (appearance[k] + 1) % n });
  const toggleExp = (id: string) => setExperiences((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 3 ? cur : [...cur, id]));
  return (
    <main className="creation">
      <form className="panel creation-panel" onSubmit={(e) => {
        e.preventDefault();
        if (error) return;
        const seed = seedText.trim() ? seedFromString(seedText.trim()) : (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
        onCreate(creation, seed);
      }}>
        <h1>Nova trajetória</h1>
        <p className="fine">Um humano infectado pelo Feitiço. Ninguém garante que você é o protagonista.</p>
        <div className="creation-grid">
          <section className="look">
            <img className="portrait big" src={portrait} alt="Prévia do retrato" width={120} height={120} />
            <label>Nome <input data-nav value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Como te chamavam" autoFocus /></label>
            <div className="cycle">
              <button type="button" data-nav onClick={() => cycle('body', 3)}>Corpo: {BODY[appearance.body]}</button>
              <button type="button" data-nav onClick={() => cycle('hair', 3)}>Cabelo: {HAIR[appearance.hair]}</button>
              <button type="button" data-nav onClick={() => cycle('skin', 3)}>Pele: {SKIN[appearance.skin]}</button>
              <button type="button" data-nav onClick={() => cycle('hairColor', 4)}>Cor: {HAIRC[appearance.hairColor]}</button>
            </div>
          </section>
          <section>
            <h3>Origem</h3>
            {vigilia.creation.origins.map((o) => (
              <label key={o.id} className={`choice ${origin === o.id ? 'on' : ''}`}>
                <input data-nav type="radio" name="origin" checked={origin === o.id} onChange={() => setOrigin(o.id as Origin)} />
                <b>{o.name}</b><span>{o.text}</span>
              </label>
            ))}
            <h3>Aptidão</h3>
            {vigilia.creation.aptitudes.map((a) => (
              <label key={a.id} className={`choice ${aptitude === a.id ? 'on' : ''}`}>
                <input data-nav type="radio" name="apt" checked={aptitude === a.id} onChange={() => setAptitude(a.id as Aptitude)} />
                <b>{a.name}</b><span>{a.text}</span>
              </label>
            ))}
          </section>
          <section>
            <h3>Três experiências <small>({experiences.length}/3)</small></h3>
            {vigilia.creation.experiences.map((x) => (
              <label key={x.id} className={`choice ${experiences.includes(x.id) ? 'on' : ''}`}>
                <input data-nav type="checkbox" checked={experiences.includes(x.id)} onChange={() => toggleExp(x.id)} disabled={!experiences.includes(x.id) && experiences.length >= 3} />
                <span>{x.text}</span>
              </label>
            ))}
            <h3>Modo</h3>
            <label className={`choice ${mode === 'padrao' ? 'on' : ''}`}><input data-nav type="radio" name="mode" checked={mode === 'padrao'} onChange={() => setMode('padrao')} /><b>Padrão</b><span>A morte encerra a trajetória.</span></label>
            <label className={`choice ${mode === 'cronica' ? 'on' : ''}`}><input data-nav type="radio" name="mode" checked={mode === 'cronica'} onChange={() => setMode('cronica')} /><b>Crônica</b><span>Checkpoints a cada transição de área.</span></label>
            <label>Seed (opcional) <input data-nav value={seedText} onChange={(e) => setSeedText(e.target.value)} placeholder="aleatória" maxLength={32} /></label>
          </section>
        </div>
        {error && name.length > 0 && <p className="fine err" role="alert">{error}</p>}
        <div className="row">
          <button type="button" data-nav onClick={onBack}>Voltar</button>
          <button type="submit" data-nav className="primary" disabled={!!error}>Começar</button>
        </div>
      </form>
    </main>
  );
}
