# Residencias Profesionales: App del alumno

Aplicación móvil en React Native para el perfil del **alumno** de una plataforma de
residencias profesionales. Consume una API REST propia (Spring Boot) con base de datos
PostgreSQL en Neon y un microservicio de recomendaciones (FastAPI), ambos desplegados en Render.

## Pantallas

| Login | Inicio | Vacantes |
|---|---|---|
| ![Login](capturas/login.png) | ![Inicio](capturas/dashboard.png) | ![Vacantes](capturas/vacantes.png) |

| Detalle | Postulaciones |
|---|---|
| ![Detalle](capturas/detalle.png) | ![Postulaciones](capturas/postulaciones.png) |

## Funcionalidades

- Inicio de sesión con token JWT y cierre de sesión.
- **Inicio:** perfil del alumno, estado de residencia, contadores y notificaciones
  tomadas de sus postulaciones.
- **Vacantes:** proyectos disponibles desde la API, con búsqueda y filtro por cupo.
- **Detalle:** descripción, objetivo, tecnologías, lugares disponibles y botón Postularse.
- **Postulaciones:** lista de solicitudes con su estado (en revisión, aceptada, rechazada).
- Indicadores de carga, mensajes de error y recarga deslizando hacia abajo.

## Arquitectura

    App móvil (React Native) ──► API Spring Boot (Render) ──► PostgreSQL (Neon)
                                        │
                                        └──► Microservicio FastAPI (Render)

## Estructura del proyecto

    App.tsx
    src/
      api/          cliente HTTP y funciones de la API
      components/   TabBar, VacanteCard
      screens/      Login, Dashboard, Vacantes, Detalle, Postulaciones
      config.ts     URL de la API
      theme.ts      paleta de colores

## Cómo ejecutarlo

    npm install
    npx react-native start
    npx react-native run-android

Requiere el entorno de Android configurado (JDK 17, Android Studio y un emulador).

Nota: la API está en el plan gratuito de Render. Tras un periodo sin uso, la primera
petición puede tardar cerca de un minuto en responder.

## Autor

Michel Betancourt