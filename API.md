# API Documentation - OGame Clone

Questa documentazione descrive tutte le API REST disponibili nel backend del clone di OGame.

## 📋 Indice

- [Autenticazione](#autenticazione)
- [Risorse](#risorse)
- [Truppe](#truppe)
- [Immagini AI](#immagini-ai)
- [Modelli Database](#modelli-database)
- [Codici di Stato](#codici-di-stato)

## 🔐 Autenticazione

Tutte le API protette richiedono un token JWT nell'header `Authorization`:
```
Authorization: Bearer <your_jwt_token>
```

### POST /api/auth/login

Effettua il login di un utente.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com",
    "race_id": 1
  }
}
```

**Response (401):**
```json
{
  "message": "Username o password non validi"
}
```

## 🔮 Risorse

### GET /api/resources/metadata

**Autenticazione:** Richiesta

Ottiene i metadati di tutte le risorse disponibili nel gioco.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "MANA",
      "name": "Mana",
      "description": "Energia magica fondamentale",
      "imageUrl": "/images/resources/mana.png",
      "production": {
        "base": 10,
        "multiplier": 1.5
      },
      "storage": {
        "capacity": 1000,
        "multiplier": 2.0
      },
      "requirements": {
        "level": 1,
        "prerequisites": null
      },
      "metadata": {}
    }
  ]
}
```

### GET /api/resources/player

**Autenticazione:** Richiesta

Ottiene le risorse del giocatore autenticato.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "player_id": 1,
      "resource_id": 1,
      "quantita": 500,
      "produzione_oraria": 15,
      "capacita_massima": 1000,
      "bonus_produzione": 0.1,
      "ultimo_aggiornamento": "2024-01-15T10:30:00Z",
      "resource": {
        "name": "Mana",
        "type": "MANA",
        "imageUrl": "/images/resources/mana.png"
      }
    }
  ]
}
```

## ⚔️ Truppe

### GET /api/troops

**Autenticazione:** Richiesta

Ottiene informazioni sulle truppe disponibili.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Guerriero Magico",
      "type": "INFANTRY",
      "race_id": 1,
      "attack": 25,
      "defense": 20,
      "health": 100,
      "speed": 5,
      "cost": {
        "mana": 50,
        "cristalli": 25
      },
      "training_time": 300,
      "requirements": {
        "building_level": 1,
        "research_id": null
      }
    }
  ]
}
```

## 🎨 Immagini AI

### POST /api/ai-images/generate

**Autenticazione:** Richiesta

Genera un'immagine tramite AI per una creatura specifica.

**Request Body:**
```json
{
  "creatureId": 1,
  "prompt": "A magical dragon with crystal scales",
  "style": "fantasy"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "imageUrl": "/images/creatures/dragon_123.png",
    "creatureId": 1,
    "prompt": "A magical dragon with crystal scales",
    "generatedAt": "2024-01-15T10:30:00Z"
  }
}
```

## 🗄️ Modelli Database

### Player (Giocatore)
```json
{
  "id": "integer (PK)",
  "username": "string (unique)",
  "email": "string (unique)",
  "password_hash": "string",
  "race_id": "integer (FK)",
  "level": "integer (default: 1)",
  "experience": "integer (default: 0)",
  "last_login": "datetime",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Resource (Risorsa)
```json
{
  "id": "integer (PK)",
  "type": "enum (MANA, CRISTALLI_ENERGIA, ESSENZA_TEMPORALE, etc.)",
  "name": "string",
  "description": "text",
  "imageUrl": "string",
  "baseProduction": "integer",
  "productionMultiplier": "decimal",
  "capacity": "integer",
  "storageMultiplier": "decimal",
  "unlockLevel": "integer",
  "unlockRequirements": "json",
  "metadata": "json"
}
```

### Building (Edificio)
```json
{
  "id": "integer (PK)",
  "name": "string",
  "type": "string",
  "race_id": "integer (FK)",
  "level": "integer (default: 0)",
  "max_level": "integer (default: 10)",
  "description": "text",
  "resource_production": "json",
  "resource_storage": "json",
  "combat_bonus": "json",
  "research_bonus": "json",
  "build_cost": "json",
  "build_time": "integer",
  "requirements": "json"
}
```

### Race (Razza)
```json
{
  "id": "integer (PK)",
  "name": "string",
  "code": "string (unique)",
  "description": "text",
  "playable": "boolean (default: true)",
  "traits": "json"
}
```

### Troop (Truppa)
```json
{
  "id": "integer (PK)",
  "name": "string",
  "type": "string",
  "race_id": "integer (FK)",
  "attack": "integer",
  "defense": "integer",
  "health": "integer",
  "speed": "integer",
  "cost": "json",
  "training_time": "integer",
  "requirements": "json"
}
```

### MagicalBeast (Creatura Magica)
```json
{
  "id": "integer (PK)",
  "name": "string",
  "type": "string",
  "rarity": "enum (COMMON, RARE, EPIC, LEGENDARY)",
  "attack": "integer",
  "defense": "integer",
  "health": "integer",
  "mana_cost": "integer",
  "special_abilities": "json",
  "description": "text",
  "image_url": "string"
}
```

## 📡 WebSocket Events

Il server utilizza Socket.IO per aggiornamenti in tempo reale.

### Client → Server

#### `connect`
Connessione del client al server.

#### `disconnect`
Disconnessione del client.

### Server → Client

#### `gameUpdate`
Aggiornamento periodico dello stato del gioco (ogni 5 secondi).

**Payload:**
```json
{
  "resources": [
    {
      "id": 1,
      "resource": {
        "name": "Mana",
        "type": "MANA",
        "imageUrl": "/images/resources/mana.png"
      },
      "quantity": 500
    }
  ],
  "buildings": [],
  "troops": [],
  "research": []
}
```

## 📊 Codici di Stato HTTP

| Codice | Descrizione |
|--------|-------------|
| 200 | OK - Richiesta completata con successo |
| 201 | Created - Risorsa creata con successo |
| 400 | Bad Request - Richiesta malformata |
| 401 | Unauthorized - Token mancante o non valido |
| 403 | Forbidden - Accesso negato |
| 404 | Not Found - Risorsa non trovata |
| 500 | Internal Server Error - Errore del server |

## 🔧 Configurazione CORS

Il server accetta richieste da:
- `http://localhost:5173` (client Vite)
- `http://localhost:3001` (client alternativo)

## 🚀 Rate Limiting

Attualmente non implementato, ma raccomandato per la produzione.

## 📝 Note per gli Sviluppatori

1. **Autenticazione**: Tutte le API protette verificano il token JWT
2. **Validazione**: I dati in input vengono validati lato server
3. **Errori**: Gli errori vengono loggati e restituiti in formato JSON
4. **Database**: Utilizza Sequelize ORM con MySQL
5. **Real-time**: WebSocket per aggiornamenti live del gioco

---

*Documentazione aggiornata al: Gennaio 2024*