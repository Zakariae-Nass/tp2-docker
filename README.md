# Captures Map — Stations de Trafic sur Carte Interactive

Application Docker qui charge des données de stations de trafic depuis un fichier CSV, les stocke dans MongoDB, puis les affiche sur une carte interactive OpenStreetMap.

---

## Structure du projet

```
captures-map/
├── docker-compose.yml
├── importer/
│   ├── Dockerfile
│   ├── package.json
│   ├── import.js
│   └── data/
│       └── PeMSD7_M_Station_Info.csv
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── index.js
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── index.css
```

---

## Architecture Docker

Le projet utilise **4 conteneurs** orchestrés par Docker Compose :

| Conteneur  | Role                                          | Port  |
|------------|-----------------------------------------------|-------|
| `mongo`    | Base de données MongoDB                       | 27017 |
| `importer` | Lit le CSV et insère les données dans MongoDB | —     |
| `backend`  | API REST Express                              | 4000  |
| `frontend` | Interface React + carte Leaflet (Vite)        | 3000  |

### Flux de données

```
CSV → import.js → MongoDB → index.js (Express) → /api/stations → App.jsx → Carte OSM
```

---

## Dataset

**Fichier :** `PeMSD7_M_Station_Info.csv`
**Source :** PeMS (Performance Measurement System) — Californie
**Contenu :** ~160 stations de trafic autour de Los Angeles

| Colonne   | Type   | Description                          |
|-----------|--------|--------------------------------------|
| ID        | Number | Identifiant unique de la station     |
| Fwy       | Number | Numéro de l'autoroute                |
| Dir       | String | Direction (N, S, E, W)               |
| District  | Number | District de Californie               |
| Latitude  | Float  | Coordonnée latitude                  |
| Longitude | Float  | Coordonnée longitude                 |

---

## Lancement du projet

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et démarré

### Démarrer l'application

```bash
# Premier lancement (construit les images Docker)
docker compose up --build

# Lancements suivants (images déjà en cache)
docker compose up
```

### Accéder à la carte

Ouvrir dans le navigateur : **http://localhost:3000**

### Arrêter l'application

```bash
# Arrêt propre
Ctrl + C

# Ou depuis un autre terminal
docker compose down
```

---

## Description des fichiers

### `docker-compose.yml`
Chef d'orchestre du projet. Définit les 4 services, leur ordre de démarrage via `depends_on`, les ports exposés et le volume persistant pour MongoDB.

### `importer/import.js`
Script Node.js qui s'exécute **une seule fois** au démarrage :
1. Se connecte à la base `capturesdb`
2. Vide la collection `stations` pour éviter les doublons
3. Lit et parse le CSV
4. Insère toutes les stations en GeoJSON dans MongoDB
5. Se déconnecte et s'arrête (`exited with code 0`)

### `backend/index.js`
Serveur Express qui tourne **en permanence** :
- Expose `GET /api/stations` qui retourne toutes les stations en JSON depuis MongoDB

### `frontend/src/App.jsx`
Interface React avec :
- **Leaflet.js** pour la carte interactive centrée sur Los Angeles
- **Tuiles OpenStreetMap** (gratuites, sans clé API)
- **Cercles colorés** par direction : Nord (bleu), Sud (rouge), Est (vert), Ouest (orange)
- **Clustering automatique** pour éviter les chevauchements au dézoom
- **Popups** au clic avec les détails de chaque station
- **Légende** affichée en bas à droite de la carte

---

## Fonctionnalites de la carte

### Clustering

Les stations proches sont regroupées automatiquement selon le niveau de zoom.

```
Zoom faible  →  grand cluster (toutes les stations regroupées)
Zoom moyen   →  sous-groupes par zone géographique
Zoom fort    →  marqueurs individuels colorés par direction
```

### Popup au clic

Cliquer sur un marqueur affiche :
- ID de la station
- Numéro d'autoroute
- Direction
- Numéro de district

---

## Dependances

### Importer
| Package     | Utilité                            |
|-------------|------------------------------------|
| `csv-parse` | Lecture et parsing du fichier CSV  |
| `mongodb`   | Connexion et opérations MongoDB    |

### Backend
| Package    | Utilité                            |
|------------|------------------------------------|
| `express`  | Serveur web et routes HTTP         |
| `cors`     | Autorisation des requêtes frontend |
| `mongodb`  | Connexion et requêtes MongoDB      |

### Frontend
| Package           | Utilité                           |
|-------------------|-----------------------------------|
| `react`           | Framework UI                      |
| `leaflet`         | Carte interactive                 |
| `react-leaflet`   | Composants React pour Leaflet     |
| `leaflet.markercluster` | Regroupement des marqueurs  |

---

## Commandes utiles

```bash
# Voir les logs en temps réel
docker compose logs -f

# Voir les logs d'un seul service
docker compose logs -f backend
docker compose logs -f importer

# Reconstruire et redémarrer un seul service
docker compose up --build frontend

# Supprimer les conteneurs ET les volumes (repart de zéro)
docker compose down -v

# Lister les conteneurs actifs
docker ps
```

---

## Notes importantes

- L'importer s'arrête automatiquement apres l'insertion (`exited with code 0`) — c'est **normal**.
- MongoDB conserve les données entre les redémarrages grâce au volume `mongo_data`.
- Les conteneurs communiquent via le nom du service (`mongo`) et non `localhost`.
- Si la carte affiche l'ancienne version, faire **Ctrl+Shift+R** pour vider le cache navigateur.

---

## Auteur

TP Docker — Application de visualisation géographique
Données : PeMS District 7 — Los Angeles, Californie
