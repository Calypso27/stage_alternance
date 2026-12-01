# Copilote Stage Data PACA (Data Général & e-Santé / Dispositifs Médicaux)

Application web Next.js gratuite à héberger sur **Vercel**, conçue sur-mesure pour décrocher un **stage de 4 mois (juin à septembre) avec possibilité d'alternance** dans le domaine **Data** (Data général + Centres de Santé / Hôpitaux / Dispositifs Médicaux) autour de **Toulon, Aix-Marseille et Nice / Sophia Antipolis**.

## Ce que fait l'outil

1. **Radar PACA (`83` / `13` / `06`)** : Interroge en direct l'API publique `recherche-entreprises.api.gouv.fr` (gratuite, sans clé) avec filtres dédiés **Centres de Santé & Hôpitaux**, **Dispositifs Médicaux / Biotech** et **Data / Tech / Défense**, plus une liste curatée de cibles majeures (CHITS Toulon, HIA Sainte-Anne, AP-HM, IPC, CHU Nice, Naval Group, CMA CGM, Airbus Helicopters, Amadeus, STMicroelectronics).
2. **Analyseur IA (Google AI Studio / Gemini gratuit)** : Note chaque offre sur 100, adapte votre CV sur 3 niveaux (*Fidèle*, *Optimisé*, *Maximal*) sans inventer d'expériences, rédige l'email d'approche court, le pitch LinkedIn (< 300 car.) et les relances J+5 / J+12. Fonctionne aussi en mode déterministe hors-ligne avant même d'ajouter une clé Gemini.
3. **Export CV PDF Vectoriel ATS-Safe (`pdf-lib`)** : Génère un CV mono-colonne propre et sélectionnable en `< 300 ms`, compatible avec les limites serverless de Vercel Hobby (aucun Chromium/Puppeteer).
4. **Kaspr Bridge & Économiseur de crédits** : Import CSV Kaspr, Smart Paste depuis l'extension Chrome, requêtes X-Ray LinkedIn ciblant les managers Data / DIM / DSI Santé, génération de patterns emails + vérification DNS MX en direct.
5. **Copilote Gmail 1 Clic & Kanban CRM** : Pré-remplit votre brouillon Gmail en 1 clic (zéro risque spam/ban) et suit les relances J+5 / J+12.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Obtenir une clé API gratuite Google Gemini

1. Aller sur [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) avec votre compte Google.
2. Cliquer sur **Create API key**.
3. Coller la clé dans l'onglet **Réglages** de l'application (ou dans la variable d'environnement `GEMINI_API_KEY` sur Vercel).

## Déployer gratuitement sur Vercel

1. Pousser le dossier `dev_copilot_stage_data` sur un repo GitHub privé.
2. Importer le repo sur [https://vercel.com/new](https://vercel.com/new) (plan Hobby gratuit).
3. Ajouter optionnellement `GEMINI_API_KEY` dans *Environment Variables*, puis cliquer sur **Deploy**.
