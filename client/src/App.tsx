import { FormEvent, useEffect, useState } from 'react';
import { api, type CheckpointInput } from './api';
import type { Checkpoint } from './types';

const exemples: CheckpointInput[] = [
  { title: 'Préparer le dépôt', description: 'Créer le dépôt Git et organiser les dossiers client et server.', status: 'Terminé', order: 1 },
  { title: 'Configurer MongoDB Atlas', description: 'Créer le cluster, l’utilisateur et autoriser les accès réseau.', status: 'En cours', order: 2 },
  { title: 'Déployer sur Azure', description: 'Créer App Service, définir les variables et publier l’application.', status: 'À faire', order: 3 },
  { title: 'Tester en production', description: 'Vérifier la santé, le CRUD et les journaux de l’application.', status: 'À faire', order: 4 }
];

const vide: CheckpointInput = { title: '', description: '', status: 'À faire', order: 1 };

export default function App() {
  const [items, setItems] = useState<Checkpoint[]>([]);
  const [form, setForm] = useState<CheckpointInput>(vide);
  const [editing, setEditing] = useState<string | null>(null);
  const [database, setDatabase] = useState('Vérification…');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  async function charger() {
    setLoading(true);
    try {
      const [data, health] = await Promise.all([api.list(), api.health()]);
      setItems(data);
      setDatabase(health.database);
    } catch (error) {
      setDatabase('non connecté');
      setMessage(error instanceof Error ? error.message : 'Chargement impossible');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void charger(); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    try {
      if (editing) await api.update(editing, form);
      else await api.create(form);
      setForm(vide);
      setEditing(null);
      await charger();
      setMessage(editing ? 'Point de contrôle modifié.' : 'Point de contrôle ajouté.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Enregistrement impossible');
    }
  }

  function modifier(item: Checkpoint) {
    setEditing(item._id);
    setForm({ title: item.title, description: item.description, status: item.status, order: item.order });
  }

  async function supprimer(id: string) {
    if (!window.confirm('Supprimer ce point de contrôle ?')) return;
    try {
      await api.remove(id);
      await charger();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Suppression impossible');
    }
  }

  const complete = items.filter((item) => item.status === 'Terminé').length;
  const progress = items.length ? Math.round(complete / items.length * 100) : 0;

  return (
    <main>
      <header className="topbar">
        <div className="hero-copy-block">
          <p className="eyebrow"><span className="brand-mark" aria-hidden="true">A</span>Espace de suivi <span className="eyebrow-divider">/</span> MERN + Azure</p>
          <h1>Votre projet MERN,<br /><span>prêt pour Azure.</span></h1>
          <p className="hero-copy">Un espace clair pour piloter chaque étape, de la première configuration au lancement.</p>
          <a className="hero-cta" href="#checkpoint-form">Commencer le suivi <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-side">
          <div className="hero-progress" role="img" aria-label={`${progress}% des points de contrôle terminés`}>
            <div className="progress-ring" style={{ background: `conic-gradient(#62e1c2 ${progress}%, #ffffff24 ${progress}% 100%)` }}>
              <div className="progress-ring-inner">
                <strong>{progress}%</strong>
                <span>terminé</span>
              </div>
            </div>
            <div className="hero-progress-copy">
              <span className="hero-progress-label">VOTRE PROGRESSION</span>
              <strong>{items.length ? `${complete} sur ${items.length} étapes` : 'Prêt à démarrer'}</strong>
              <span>{items.length ? 'Chaque étape vous rapproche du lancement.' : 'Ajoutez votre première étape.'}</span>
            </div>
          </div>
          <div className="status"><span className={database === 'connectée' ? 'dot online' : 'dot'} />MongoDB {database}</div>
        </div>
      </header>

      <section className="stats" aria-label="Résumé">
        <article>
          <div className="stat-label"><span className="stat-icon total-icon" aria-hidden="true">01</span><span>Points de contrôle</span></div>
          <strong>{items.length}</strong>
          <small>Étapes au total</small>
        </article>
        <article>
          <div className="stat-label"><span className="stat-icon done-icon" aria-hidden="true">✓</span><span>Étapes terminées</span></div>
          <strong>{complete}</strong>
          <small>Bien joué, continuez ainsi</small>
        </article>
        <article className="progress-stat">
          <div className="stat-label"><span className="stat-icon progress-icon" aria-hidden="true">↗</span><span>Progression globale</span></div>
          <strong>{progress}%</strong>
          <small>Avancement du projet</small>
          <div className="progress-track" role="progressbar" aria-label="Progression des points de contrôle" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </div>
        </article>
      </section>

      <section className="grid">
        <aside className="panel">
          <div className="form-heading">
            <span className="panel-icon" aria-hidden="true">+</span>
            <div><p className="panel-kicker">VOTRE CHECKLIST</p><h2>{editing ? 'Modifier le point' : 'Ajouter une étape'}</h2></div>
          </div>
          <form id="checkpoint-form" onSubmit={submit}>
            <label>Titre<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={120} /></label>
            <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required maxLength={1000} rows={4} /></label>
            <div className="row">
              <label>Statut<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CheckpointInput['status'] })}><option>À faire</option><option>En cours</option><option>Terminé</option></select></label>
              <label>Ordre<input type="number" min="1" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></label>
            </div>
            <button type="submit">{editing ? 'Enregistrer' : 'Ajouter'}</button>
            {editing && <button type="button" className="secondary" onClick={() => { setEditing(null); setForm(vide); }}>Annuler</button>}
          </form>
          {message && <p className="message" role="status">{message}</p>}
        </aside>

        <section className="panel list">
          <div className="section-head">
            <div><p className="panel-kicker">PLAN DE DÉPLOIEMENT</p><h2>Vos points de contrôle</h2><p className="section-description">Visualisez l’avancement et gardez le cap.</p></div>
            <button className="secondary refresh-button" onClick={() => void charger()} disabled={loading}><span aria-hidden="true">↻</span> Actualiser</button>
          </div>
          {loading ? <p>Chargement…</p> : items.length === 0 ? (
            <div className="empty">
              <p><strong>Aucune donnée enregistrée.</strong></p>
              <p>La liste ci-dessous est uniquement pédagogique ; elle n’alimente pas automatiquement MongoDB.</p>
              <div className="examples">{exemples.map((item) => <article key={item.title}><span>{item.order}</span><div><strong>{item.title}</strong><small>{item.status}</small></div></article>)}</div>
            </div>
          ) : (
            <div className="cards">{items.map((item) => (
              <article className="card" key={item._id}>
                <span className="number">{item.order}</span>
                <div><h3>{item.title}</h3><p>{item.description}</p><span className={`badge ${item.status.replace(/ /g, '-').toLowerCase()}`}>{item.status}</span></div>
                <div className="actions"><button className="secondary" onClick={() => modifier(item)}>Modifier</button><button className="danger" onClick={() => void supprimer(item._id)}>Supprimer</button></div>
              </article>
            ))}</div>
          )}
        </section>
      </section>

      <section className="panel guide" aria-labelledby="guide-title">
        <div className="guide-heading">
          <p className="eyebrow">Prise en main</p>
          <h2 id="guide-title">Du projet local à Azure</h2>
          <p>Les étapes essentielles pour connecter la base de données et publier cette application.</p>
        </div>
        <ol className="guide-steps">
          <li>
            <h3>Préparer le projet</h3>
            <p>Avec Node.js 20 ou 22, installez les dépendances, lancez les tests puis créez le build React.</p>
            <pre><code>npm install{"\n"}npm install --prefix client{"\n"}npm install --prefix server{"\n"}npm test{"\n"}npm run build</code></pre>
          </li>
          <li>
            <h3>Configurer MongoDB Atlas</h3>
            <p>Créez un cluster et un utilisateur dédié. Autorisez les adresses nécessaires dans Network Access, puis copiez l’URI de connexion.</p>
            <p className="guide-note">La base reste vide jusqu’à l’ajout de vos premiers points de contrôle.</p>
          </li>
          <li>
            <h3>Configurer Azure</h3>
            <p>Créez une Web App Linux avec Node.js 20 ou 22. Dans Configuration, ajoutez <code>MONGODB_URI</code> comme paramètre secret.</p>
            <p className="guide-note">Ne mettez jamais l’URI dans le code ou dans le frontend React.</p>
          </li>
          <li>
            <h3>Publier et vérifier</h3>
            <p>Reliez votre dépôt dans le Centre de déploiement. Après publication, vérifiez l’interface et la connexion à la base.</p>
            <pre><code>https://&lt;votre-app&gt;.azurewebsites.net/{"\n"}https://&lt;votre-app&gt;.azurewebsites.net/api/health</code></pre>
          </li>
        </ol>
      </section>
    </main>
  );
}
