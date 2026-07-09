# PatiPets Frontend

![Vue](https://img.shields.io/badge/Vue-3.5-42b883)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8)
![Node](https://img.shields.io/badge/node-%5E20.19%20%7C%7C%20%3E%3D22.12-339933)
![License](https://img.shields.io/badge/license-Noncommercial-lightgrey)

SPA de PatiPets, una plataforma web comunitaria que conecta ciudadanos con refugios de animales para adoptar, ser voluntario o apadrinar. Construida con **Vue 3 + Pinia + Tailwind CSS**, siguiendo una **arquitectura hexagonal** también en el frontend (`domain` → `application/use-cases` → `infrastructure`).

Repo hermano: [`patipets-backend`](https://github.com/Luis-Perez24/patipets-backend) (Java 21 + Spring Boot, arquitectura hexagonal).

---

## Funcionalidades principales

- Autenticación (login/registro/recuperar y restablecer contraseña) con activación de roles (Ciudadano, Refugio, Voluntario, Padrino, Admin)
- Catálogo de animales con filtros y vista de detalle
- Listado y detalle de refugios, con mapa (Leaflet + clustering)
- Flujo de adopción multi-paso, con seguimiento de postulaciones
- Apadrinamiento simbólico de animales
- Voluntariado: postulación e inscripción a convocatorias
- Panel de refugio: animales, postulaciones, convocatorias, apadrinamientos, historial
- Panel de administración: usuarios, refugios, solicitudes, dashboard
- Perfil de usuario con timeline de actividad, notificaciones in-app

---

## Estructura del proyecto

```
src/
├── domain/              # Entidades y contratos (interfaces) de dominio
│   ├── entities/
│   └── repositories/
├── application/
│   └── use-cases/       # Casos de uso por dominio
├── infrastructure/
│   ├── api/              # httpClient, mappers
│   └── repositories/     # Implementaciones concretas de los repositorios
├── stores/              # Pinia (auth, notificaciones)
├── router/              # Rutas + guards (requireAuth, requireAdmin, requireRole, ...)
├── views/               # Vistas (public, auth, paneles)
├── components/          # Componentes por dominio (catalog, adoption, shelter, ...)
├── composables/         # Lógica reutilizable
└── utils/               # Helpers (comunas de Chile, validaciones, animaciones)
```

---

## Requisitos

- Node.js `^20.19.0` o `>=22.12.0`
- El [`patipets-backend`](https://github.com/Luis-Perez24/patipets-backend) corriendo (ver su README)

---

## Primeros pasos

### 1. Clonar el repositorio

```bash
git clone git@github.com:Luis-Perez24/patipets-frontend.git
cd patipets-frontend
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

### 3. Instalar dependencias y ejecutar en desarrollo

```bash
npm install
npm run dev
```

La aplicación arrancará en `http://localhost:5173`.

### 4. Build de producción

```bash
npm run build
```

### 5. Lint

```bash
npm run lint
```

---

## Despliegue con Docker

```bash
docker build --build-arg VITE_API_BASE_URL=/api/v1 -t patipets-frontend .
docker run -p 80:80 patipets-frontend
```

La imagen final sirve los estáticos con Nginx (`nginx.conf`), incluyendo reverse proxy de `/api/v1/` y `/actuator/health` hacia el backend.

---

## Stack tecnológico

| Tecnología | Versión |
|---|---|
| Vue | 3.5 |
| Vite | 8 |
| Pinia | 3 |
| Vue Router | 5 |
| Tailwind CSS | 4 |
| Leaflet + markercluster | 1.9 |
| ESLint + oxlint + Prettier | — |
| Docker + Nginx | — |

## Licencia

Distribuido bajo [PolyForm Noncommercial License 1.0.0](LICENSE) — de uso libre para fines personales, educativos o de evaluación; **no autorizado para uso comercial** sin permiso del autor.
