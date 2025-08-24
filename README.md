lanciare il server
npm run server

lanciare il client
npm run dev

# OGame Clone

Un clone moderno di OGame costruito con React, Node.js, MongoDB e grafica generata da IA.

## Caratteristiche

- 🚀 Interfaccia utente moderna e reattiva
- 💾 Persistenza dei dati con MongoDB
- 🎮 Aggiornamenti in tempo reale con WebSocket
- 🎨 Assets grafici generati da IA

## Requisiti

- Node.js (versione 14 o superiore)
- mysql (versione 4 o superiore)

## Installazione

1. Clona il repository:
```bash
git clone https://github.com/tuousername/ogame.git
cd ogame
```

2. Installa le dipendenze:
```bash
npm install
```

3. Avvia MongoDB localmente

4. Avvia il server di sviluppo:
```bash
npm run server
```

5. In un nuovo terminale, avvia il client:
```bash
npm run dev
```

## Struttura del Progetto

```
ogame/
├── src/
│   ├── client/          # Codice frontend React
│   │   ├── styles/      # File CSS
│   │   └── components/  # Componenti React
│   └── server/          # Backend Node.js
│       └── models/      # Modelli MongoDB
├── assets/             # Risorse grafiche generate da IA
└── package.json        # Dipendenze e script
```

## Licenza

MIT