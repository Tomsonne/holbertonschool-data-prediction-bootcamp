import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const DELAI_MAX_MS = 10000;

const ATTRACTIONS = [
  {
    id: "t_rex_escape",
    nom: "T-Rex Escape",
    description: "Des montagnes russes à sensations fortes au milieu des enclos de tyrannosaures.",
    emoji: "🦖",
  },
  {
    id: "raptor_river",
    nom: "Raptor River",
    description: "Une descente aquatique à travers une jungle peuplée de vélociraptors.",
    emoji: "🛶",
  },
  {
    id: "jurassic_safari",
    nom: "Jurassic Safari",
    description: "Une expédition familiale en véhicule à la rencontre des grands herbivores.",
    emoji: "🚙",
  },
];

const JOURS = [
  ["Monday", "Lundi"],
  ["Tuesday", "Mardi"],
  ["Wednesday", "Mercredi"],
  ["Thursday", "Jeudi"],
  ["Friday", "Vendredi"],
  ["Saturday", "Samedi"],
  ["Sunday", "Dimanche"],
];

const METEOS = [
  ["Sunny", "Ensoleillé"],
  ["Cloudy", "Nuageux"],
  ["Rainy", "Pluvieux"],
  ["Storm", "Orageux"],
];

const HEURES = Array.from({ length: 12 }, (_, i) => 9 + i);

const ERREUR_SAISIE =
  "Les informations saisies ne sont pas valides. Vérifiez le formulaire.";
const ERREUR_SERVICE =
  "Le service est momentanément indisponible. Réessayez dans quelques instants.";

export default function App() {
  const [conditions, setConditions] = useState({
    day_of_week: "Saturday",
    hour: 14,
    weather: "Sunny",
    is_school_holiday: 0,
  });
  const [etat, setEtat] = useState("initial");
  const [estimations, setEstimations] = useState({});
  const [erreur, setErreur] = useState("");

  function modifier(champ, valeur) {
    setConditions({ ...conditions, [champ]: valeur });
  }

  async function estimer(event) {
    event.preventDefault();
    setEtat("chargement");
    setEstimations({});

    try {
      const reponse = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(conditions),
        signal: AbortSignal.timeout(DELAI_MAX_MS),
      });
      if (!reponse.ok) {
        setErreur(reponse.status === 422 ? ERREUR_SAISIE : ERREUR_SERVICE);
        setEtat("erreur");
        return;
      }

      const { predictions } = await reponse.json();
      setEstimations(
        Object.fromEntries(predictions.map((p) => [p.attraction_id, p.predicted_wait_time])),
      );
      setEtat("succes");
    } catch {
      setErreur(ERREUR_SERVICE);
      setEtat("erreur");
    }
  }

  const champ =
    "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30";

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="bg-emerald-900 text-white">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <p className="text-sm font-semibold tracking-widest text-emerald-300 uppercase">
            Jurassic Wait
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Préparez votre aventure</h1>
          <p className="mt-3 max-w-2xl text-emerald-100">
            Indiquez le jour, l'heure et la météo de votre visite : nous estimons le temps
            d'attente de nos trois attractions pour vous aider à choisir par où commencer.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <form
          onSubmit={estimer}
          className="rounded-2xl bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 className="text-xl font-semibold">Vos conditions de visite</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-sm font-medium">
              Jour
              <select
                className={champ}
                value={conditions.day_of_week}
                onChange={(e) => modifier("day_of_week", e.target.value)}
              >
                {JOURS.map(([valeur, libelle]) => (
                  <option key={valeur} value={valeur}>
                    {libelle}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Heure
              <select
                className={champ}
                value={conditions.hour}
                onChange={(e) => modifier("hour", Number(e.target.value))}
              >
                {HEURES.map((heure) => (
                  <option key={heure} value={heure}>
                    {heure} h
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Météo
              <select
                className={champ}
                value={conditions.weather}
                onChange={(e) => modifier("weather", e.target.value)}
              >
                {METEOS.map(([valeur, libelle]) => (
                  <option key={valeur} value={valeur}>
                    {libelle}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Vacances scolaires
              <select
                className={champ}
                value={conditions.is_school_holiday}
                onChange={(e) => modifier("is_school_holiday", Number(e.target.value))}
              >
                <option value={0}>Non</option>
                <option value={1}>Oui</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={etat === "chargement"}
            className="mt-6 w-full rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {etat === "chargement" ? "Calcul des estimations…" : "Estimer les temps d'attente"}
          </button>
        </form>

        {etat === "erreur" && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Estimation impossible</p>
            <p className="mt-1">{erreur}</p>
          </div>
        )}

        <section>
          <h2 className="text-xl font-semibold">Nos attractions</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {ATTRACTIONS.map((attraction) => {
              const minutes = estimations[attraction.id];
              return (
                <li key={attraction.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-3xl" aria-hidden="true">
                    {attraction.emoji}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{attraction.nom}</h3>
                  <p className="mt-1 text-sm text-stone-600">{attraction.description}</p>
                  <p className="mt-4 border-t border-stone-200 pt-4">
                    {etat === "succes" ? (
                      <>
                        <span className="text-sm text-stone-600">Attente estimée : </span>
                        <span className="text-2xl font-bold text-emerald-800">
                          environ {Math.round(minutes)} min
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-stone-500">Aucune estimation pour le moment</span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-stone-600">
            Estimations calculées à partir de données fictives. Les durées réelles peuvent
            varier.
          </p>
        </section>
      </main>
    </div>
  );
}
