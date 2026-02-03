# Sistema de Gestió de Tasques amb RBAC Avançat

Aquest projecte implementa una API RESTful robusta utilitzant Node.js, Express i MongoDB, centrada en un sistema de **Control d'Accés Basat en Rols (RBAC)** completament auditable.

---

## 🛡️ Explicació del Sistema de Permisos

El nucli de seguretat es basa en tres conceptes fonamentals:

1.  **Permís (`Permission`)**: La unitat atòmica de seguretat. Representa una acció concreta sobre un recurs (ex: `tasks:create`, `users:manage`). Els permisos són immutables i únics.
2.  **Rol (`Role`)**: Una col·lecció agrupada de permisos. Els rols no tenen lògica pròpia, actuen com a contenidors (ex: `admin`, `editor`, `user`).
3.  **Usuari (`User`)**: El subjecte que rep la seguretat. Un usuari té un o més rols, i hereta tots els permisos associats a aquests rols.

**Flux de Verificació:**
Quan un usuari intenta accedir a una ruta protegida:

1.  El middleware `authMiddleware` verifica el token JWT i identifica l'usuari.
2.  El middleware `checkPermission('context:acció')` pregunta al model d'Usuari: _"Tens aquest permís?"_.
3.  L'Usuari recopila tots els seus rols -> extreu tots els permisos -> aplana la llista.
4.  Si el permís existeix a la llista, es concedeix l'accés. Si no, es denega (403).

**Auditoria:**
Totes les accions d'escriptura (POST, PUT, DELETE) i accessos sensibles queden registrats automàticament a la col·lecció `AuditLog` gràcies al `auditMiddleware`, incloent-hi intents fallits.

---

## 📊 Diagrama de Relacions (Models)

```mermaid
erDiagram
    User ||--|{ Role : "has (N)"
    Role ||--|{ Permission : "contains (N)"
    User ||--o{ Task : "assigned to"
    User ||--o{ AuditLog : "performs"

    User {
        ObjectId _id
        String username
        String email
        String password
        ObjectId[] roles
    }

    Role {
        ObjectId _id
        String name
        String description
        Boolean isSystem
        ObjectId[] permissions
    }

    Permission {
        ObjectId _id
        String name "context:action"
        String description
        String category
        Boolean isSystem
    }

    Task {
        ObjectId _id
        String title
        String description
        Boolean completed
        ObjectId assignedTo
    }

    AuditLog {
        ObjectId _id
        ObjectId userId
        String action
        String resource
        String status
        Date timestamp
    }
```

---

## 🚀 Exemples d'Ús

### 1. Autenticació

**Login d'Admin:**
`POST /api/auth/login`

```json
{
  "username": "admin",
  "password": "admin123"
}
```

_Retorna:_ Token JWT necessari per a la resta de peticions.

### 2. Verificació de Permís

**Comprovar si puc esborrar tasques:**
`POST /api/auth/check-permission`
_Headers:_ `Authorization: Bearer <TOKEN>`

```json
{
  "permission": "tasks:delete"
}
```

### 3. Gestió de Rols (Admin)

**Crear un nou rol "Reviewer":**
`POST /api/admin/roles`

```json
{
  "name": "reviewer",
  "description": "Can only read tasks and audit logs",
  "permissions": ["<ID_PERM_TASKS_READ>", "<ID_PERM_AUDIT_READ>"]
}
```

### 4. Gestió de Tasques

**Crear una tasca:**
`POST /api/tasks`

```json
{
  "title": "Revisar logs de seguretat",
  "description": "Comprovar accessos no autoritzats d'ahir"
}
```

---

## ⚠️ Casos d'Error Documentats

| Codi HTTP                     | Error                                     | Causa Possible                                                                 | Solució                                                    |
| :---------------------------- | :---------------------------------------- | :----------------------------------------------------------------------------- | :--------------------------------------------------------- |
| **400 Bad Request**           | `Validation Error`                        | Dades enviades incorrectes (camps faltants, tipus de dades erronis).           | Revisar el cos de la petició i el format JSON.             |
| **401 Unauthorized**          | `User not authenticated`                  | Manca el token JWT o és invàlid/caducat.                                       | Fer login de nou i afegir `Authorization: Bearer <token>`. |
| **403 Forbidden**             | `You do not have the required permission` | L'usuari autenticat no té el permís necessari (via rols) per a aquesta acció.  | Contactar amb l'admin per sol·licitar el rol adequat.      |
| **403 Forbidden**             | `Cannot delete system roles`              | Intent d'esborrar/modificar una entitat protegida del sistema (ex: rol admin). | Aquestes entitats són estructurals i no es poden esborrar. |
| **404 Not Found**             | `Resource not found`                      | L'ID (d'usuari, rol, tasca) no existeix a la base de dades.                    | Verificar els IDs utilitzats a l'URL.                      |
| **500 Internal Server Error** | `Internal Server Error`                   | Fallada general (connexió DB, error de codi).                                  | Revisar els logs del servidor per més detalls.             |

---

## 🛠️ Instruccions de Setup

### 1. Requisits

- Node.js (v18+)
- MongoDB (corrent localment al port 27017)

### 2. Instal·lació

Clona el repositori i instal·la les dependències:

```bash
npm install
```

### 3. Configuració d'Entorn

El fitxer `.env` ja ve preconfigurat, però assegura't que conté:

```
PORT=3000
MONGO_URI=mongodb://localhost:27017/ex8
JWT_SECRET=supersecretkey
```

### 4. Inicialització de la Base de Dades (Seeds)

El sistema executarà automàticament els seeds (creació de permisos i rols base) quan arrenqui per primera vegada.

**Crear l'Usuari Admin inicial:**
Per seguretat, l'usuari admin no es crea automàticament. Executa aquest script:

```bash
node create_admin.js
```

_Credencials generades:_ `admin` / `admin123`

### 5. Arrencar el Servidor

```bash
npm start
```

El servidor estarà disponible a: `http://localhost:3000`

### 6. Executar Tests (Opcional)

Per fer una verificació ràpida del sistema:

```bash
node tests/test_auto_fetch.js
```
