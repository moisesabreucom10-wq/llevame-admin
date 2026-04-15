# 🛡️ LLEVAME — Panel Administrativo

> Panel web para gestión de conductores, verificaciones KYC, y administración de la plataforma LLEVAME.

**🌐 En vivo:** https://llevame-app-24edf.web.app

---

## 📋 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Frontend** | React 18 + Vite |
| **Estilos** | Tailwind CSS + Inline styles (para componentes críticos) |
| **Backend** | Firebase (Auth, Firestore, Storage) |
| **Hosting** | Firebase Hosting |
| **Iconos** | Lucide React |

---

## 🏗️ Estructura del Proyecto

```
llevame-admin/
├── src/
│   ├── components/
│   │   └── VerificationsPanel.jsx   # Módulo de verificación KYC
│   ├── App.jsx                      # Dashboard principal + routing
│   └── firebase.js                  # Configuración Firebase
├── firebase.json                    # Config Firebase Hosting (SPA)
├── .firebaserc                      # Link al proyecto Firebase
├── firestore.rules                  # Reglas de seguridad Firestore
├── package.json
├── vite.config.js
└── tailwind.config.cjs
```

---

## 🔐 Acceso Administrativo

El login está restringido a usuarios maestros configurados en `App.jsx`:
- `admin@llevame.com`
- `moises.abreu.com.10@gmail.com`

Solo email/password. El botón de Google no está habilitado en el admin.

---

## ✅ Módulo de Verificaciones (`VerificationsPanel.jsx`)

### Funcionalidades
- **Cola en tiempo real:** listener `onSnapshot` en `conductores_verificaciones` con `status == 'pending'`
- **Lista de conductores:** Avatar con selfie, nombre completo, datos de vehículo, fecha
- **Panel de detalle:**
  - **Sección Identidad:** Nombre, Alias (@), Cédula (chip resaltado en indigo)
  - **Sección Vehículo:** Marca, Modelo, Año, Placa, Tipo (grid de 5 chips)
  - **Documentos KYC:** Selfie, Cédula frente, Cédula reverso (grid 3 columnas)
  - **Documentos Vehículo:** Carnet de circulación, Póliza de seguro (grid 2 columnas)
- **Visor de documentos:** Fondo oscuro `#111827`, `object-fit: contain`, altura fija
- **Lightbox:** Pantalla completa con blur, botón "abrir en pestaña nueva"
- **Acciones:** Aprobar (actualiza rol a `driver`) / Rechazar (con motivo obligatorio)

### Decisiones de Diseño

| Decisión | Razón |
|---|---|
| Inline styles para imágenes | Tailwind `aspect-ratio` falla en build de producción |
| `height: 200px` para KYC, `140px` para vehículo | Garantiza renderizado sin aspect-ratio |
| Fondo `#111827` en document cards | Alto contraste para fotos de documentos |
| `object-fit: contain` + `inset: 4px` | Muestra el documento completo sin recortar |
| Chips con `highlight` prop | Cédula se resalta en azul indigo para visibilidad |

### Flujo de Aprobación
```
Admin revisa documentos
    ↓
[Aprobar]                          [Rechazar]
    ↓                                  ↓
conductores_verificaciones:        conductores_verificaciones:
  status → 'approved'               status → 'rejected'
  approvedAt → now                   rejectReason → "..."
    ↓                                  ↓
llevame_users:                     llevame_users:
  role → 'driver'                    verificationStatus → 'rejected'
  userType → 'driver'                verificationRejectReason → "..."
  isVerified → true                  isVerified → false
```

---

## 🔒 Firestore Security Rules

El archivo `firestore.rules` contiene las reglas necesarias. **Deben copiarse manualmente** a Firebase Console → Firestore → Rules.

### Colecciones Protegidas

| Colección | Lectura | Escritura |
|---|---|---|
| `llevame_users/{uid}` | Autenticado | Solo el owner (`uid == auth.uid`) |
| `conductores_verificaciones/{uid}` | Autenticado | Owner o Admin |
| `cedulas_index/{cedula}` | Autenticado | Solo si doc es nuevo o el owner |
| `aliases_index/{alias}` | Autenticado | Solo si doc es nuevo o el owner |

---

## 🚀 Comandos

```bash
# Desarrollo local
npm run dev

# Build producción
npm run build

# Deploy a Firebase Hosting (build + deploy)
npm run deploy

# Solo deploy (sin rebuild)
npx firebase deploy --only hosting
```

### Prerequisitos
```bash
# Firebase CLI global
npm install -g firebase-tools

# Login (una sola vez)
firebase login
```

---

## 🔧 Configuración Firebase Hosting

**`firebase.json`:**
```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```

**`.firebaserc`:**
```json
{
  "projects": {
    "default": "llevame-app-24edf"
  }
}
```

---

## 📊 Firebase Project

- **Project ID:** `llevame-app-24edf`
- **Hosting URL:** https://llevame-app-24edf.web.app
- **Console:** https://console.firebase.google.com/project/llevame-app-24edf

---

## 📝 Historial de Cambios

### 14 Abr 2026
- ✅ `VerificationsPanel.jsx`: rediseño completo con UI premium
  - Counter card con gradiente indigo-purple
  - Selfie del conductor como avatar en la lista
  - Document cards con fondo oscuro y `object-contain`
  - Hover overlay con ícono "Ampliar"
  - Lightbox con botón de abrir en pestaña nueva
  - Modal de confirmación con textarea para rechazo
  - Botones con gradientes (verde aprobar, rojo rechazar)
- ✅ Sección de Identidad: nombre completo, alias, cédula con chip highlight
- ✅ Firebase Hosting: configuración completa + script `npm run deploy`
- ✅ `firestore.rules`: reglas para `cedulas_index` y `aliases_index`

### Sesiones anteriores
- ✅ Dashboard administrativo base con sidebar
- ✅ Login con email/password para admins
- ✅ Módulo de verificaciones (versión inicial)
- ✅ Integración con Firestore para gestión de usuarios

---

## ⚠️ Notas Importantes

1. **No usar `aspect-ratio` de Tailwind** para contenedores de imágenes — usar `height` inline
2. **Las reglas de Firestore** deben actualizarse manualmente en la consola si se modifican
3. **El dominio** `llevame-app-24edf.web.app` es el default de Firebase. Se puede configurar un dominio custom desde Firebase Console → Hosting → Custom domain
4. **API Key restrictions**: La Android API key debe incluir `identitytoolkit.googleapis.com` para que Google Sign-In funcione en la app móvil
