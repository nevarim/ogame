lanciare il server
npm run server

lanciare il client
npm run dev

# OGame Clone

Un clone moderno di OGame costruito con React, Node.js, MySQL/Sequelize e grafica generata da IA. Il progetto implementa un sistema di gioco strategico spaziale con gestione di risorse, edifici, truppe e ricerche.

## 🚀 Caratteristiche

- **Frontend Moderno**: Interfaccia utente reattiva costruita con React 18 e Vite
- **Backend Robusto**: Server Node.js con Express e architettura modulare
- **Database Relazionale**: MySQL con Sequelize ORM per la gestione dei dati
- **Real-time**: Aggiornamenti in tempo reale tramite WebSocket (Socket.IO)
- **Autenticazione**: Sistema di login sicuro con JWT e bcrypt
- **Architettura Modulare**: Separazione chiara tra modelli, controller, routes e servizi
- **Assets IA**: Grafica e immagini generate tramite intelligenza artificiale

## 🛠️ Stack Tecnologico

### Frontend
- **React** 18.2.0 - Libreria UI
- **React Router DOM** 7.5.3 - Routing
- **Vite** 5.0.10 - Build tool e dev server
- **Axios** 1.9.0 - HTTP client
- **Socket.IO Client** 4.7.2 - WebSocket client

### Backend
- **Node.js** con **Express** 4.21.2
- **Sequelize** 6.35.2 - ORM per MySQL
- **MySQL2** 3.6.5 - Driver database
- **Socket.IO** 4.8.1 - WebSocket server
- **JWT** 9.0.2 - Autenticazione
- **bcryptjs** 3.0.2 - Hashing password
- **CORS** 2.8.5 - Cross-origin requests

## 📋 Requisiti

- **Node.js** (versione 16 o superiore)
- **MySQL** (versione 8.0 o superiore)
- **npm** o **yarn**

## 🚀 Installazione e Avvio

### 1. Clona il repository
```bash
git clone https://github.com/tuousername/ogame.git
cd ogame
```

### 2. Installa le dipendenze
```bash
npm install
```

### 3. Configura il database
- Crea un database MySQL
- Configura le variabili d'ambiente nel file `.env`:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=ogame_db
JWT_SECRET=your_jwt_secret
```

### 4. Avvia il server backend
```bash
npm run server
```
Il server sarà disponibile su `http://localhost:3000`

### 5. Avvia il client frontend
```bash
npm run dev
```
Il client sarà disponibile su `http://localhost:5173`

## 📁 Struttura del Progetto

```
ogame/
├── src/
│   ├── client/                 # Frontend React
│   │   ├── components/         # Componenti React
│   │   │   ├── auth/          # Componenti autenticazione
│   │   │   └── dashboard/     # Componenti dashboard
│   │   ├── services/          # Servizi API
│   │   ├── styles/            # File CSS
│   │   ├── data/              # Dati statici
│   │   └── assets/            # Risorse frontend
│   └── server/                # Backend Node.js
│       ├── config/            # Configurazioni
│       │   ├── database.js    # Setup Sequelize
│       │   ├── auth.js        # Configurazione JWT
│       │   └── initDb.js      # Inizializzazione DB
│       ├── models/            # Modelli Sequelize
│       │   ├── Player.js      # Modello giocatore
│       │   ├── Building.js    # Modello edifici
│       │   ├── Resource.js    # Modello risorse
│       │   ├── Race.js        # Modello razze
│       │   ├── Troop.js       # Modello truppe
│       │   └── ...           # Altri modelli
│       ├── controllers/       # Controller API
│       ├── routes/           # Route Express
│       ├── services/         # Logica business
│       └── data/            # Dati di inizializzazione
├── database/                 # Script e dati SQL
├── public/                  # File statici
└── dist/                   # Build di produzione
```

## 🎮 Funzionalità del Gioco

### Sistema di Gioco
- **Gestione Risorse**: Sistema completo di produzione e stoccaggio risorse magiche
- **Edifici**: Costruzione e upgrade di strutture con bonus specifici
- **Truppe**: Addestramento e gestione di unità militari
- **Ricerche**: Albero tecnologico per sbloccare nuove funzionalità
- **Razze**: Diverse razze giocabili con caratteristiche uniche
- **Creature Magiche**: Sistema di creature con abilità speciali

### Modelli Database
- **Player**: Gestione giocatori e profili
- **Resource**: Risorse del gioco (mana, cristalli, etc.)
- **Building**: Edifici costruibili
- **Troop**: Unità militari
- **Race**: Razze giocabili
- **Research**: Tecnologie ricercabili
- **MagicalBeast**: Creature magiche

## 🔧 Script Disponibili

- `npm run dev` - Avvia il client in modalità sviluppo
- `npm run build` - Build di produzione del client
- `npm run preview` - Preview del build di produzione
- `npm run server` - Avvia il server backend con nodemon

## 🌐 API Endpoints

Vedi il file [API.md](./API.md) per la documentazione completa delle API.

## 🗺️ Roadmap

Vedi il file [ROADMAP.md](./ROADMAP.md) per i piani di sviluppo futuri.

## 📄 Licenza

MIT License - vedi il file LICENSE per i dettagli.