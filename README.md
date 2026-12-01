# RentCar · Frontend

Aplicación web para alquilar coches, motos y furgonetas de particulares por días de la semana. Los propietarios publican sus vehículos y marcan qué días están libres; los clientes eligen un día, envían la reserva y el propietario la aprueba o la rechaza.

**Stack:** React 19 · TypeScript · Vite · React Router · Motion (animaciones) · CSS propio (sin librerías de UI)

Backend: [RentCar-Backend](https://github.com/AgustinEscalanteRojo/RentCar-Backend) (Node.js · Express · MongoDB · JWT)

**Demo:** [rent-car-frontend-green.vercel.app](https://rent-car-frontend-green.vercel.app). En la página de inicio de sesión puedes entrar con un clic como cliente o como propietaria, sin registrarte.

## Funcionalidades

**Visitantes**
- Portada con buscador por tipo de vehículo y día, y vehículos destacados.
- Catálogo público: se puede explorar sin cuenta; para reservar hay que iniciar sesión.

**Clientes**
- Catálogo con búsqueda por nombre y filtros por tipo, combustible, cambio, estilo y día libre.
- Ficha del vehículo con galería de fotos, disponibilidad semanal, valoración media y comentarios.
- Reservar un día, ver el estado de sus reservas y cancelarlas.
- Valorar (1-5), comentar y guardar favoritos.

**Propietarios**
- Publicar, editar, ocultar y borrar vehículos, con hasta 6 fotos por URL (se reordenan arrastrando).
- Aprobar o rechazar las reservas recibidas. Al aprobar una, las demás del mismo día se rechazan solas.

**General**
- Registro e inicio de sesión con JWT y rutas protegidas por rol.
- Animaciones con Motion: transiciones entre páginas, tarjetas que se recolocan al filtrar y avisos flotantes.
- Siluetas de carga, diseño responsive, modo claro/oscuro con botón y navegación accesible con teclado.
- Respeta la preferencia del sistema de reducir animaciones.

## Puesta en marcha

Requisitos: Node 20 o superior y el backend funcionando.

```bash
yarn install
cp .env.example .env    # URL del backend
yarn dev
```

La app queda en `http://localhost:5173`.

| Variable       | Descripción                                    |
| -------------- | ---------------------------------------------- |
| `VITE_API_URL` | URL del backend, sin barra final               |

## Scripts

| Comando          | Qué hace                                   |
| ---------------- | ------------------------------------------ |
| `yarn dev`       | Servidor de desarrollo                     |
| `yarn build`     | Comprueba tipos y genera `dist/`           |
| `yarn preview`   | Sirve el build para revisarlo              |
| `yarn typecheck` | Solo comprobación de tipos                 |

## Estructura

```
src/
  api/          cliente HTTP, endpoints y tipos de la API
  auth/         contexto de sesión (usuario y token)
  components/   matrícula, tira semanal, tarjeta de vehículo, layout…
  lib/          textos en español y utilidades
  pages/        una pantalla por ruta
```

## Despliegue

Pensado para **Vercel** (o Netlify): framework Vite, build `yarn build`, carpeta `dist`, y la variable `VITE_API_URL` con la URL del backend. `vercel.json` redirige todas las rutas a `index.html` para que funcione React Router.
