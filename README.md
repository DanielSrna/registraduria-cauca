# KUNU

Sistema de Gestion del Conocimiento para la Registraduria Nacional del Estado Civil
Delegacion Departamental del Cauca.

## El problema

En la entidad existe una alta rotacion de personal, lo que provoca fuga de memoria
institucional: el conocimiento operativo se pierde cuando los funcionarios se retiran.
La capacitacion actual depende de archivos PDF estaticos, cuadernos personales y
llamadas telefonicas informales, lo que causa errores, retrasos en la atencion al
ciudadano y dificulta la induccion de nuevos empleados.

## La solucion

KUNU es un entorno digital centralizado de aprendizaje y consulta de procesos
disenado para reducir la brecha digital interna y eliminar la dependencia de terceros
para resolver dudas operativas. Centraliza manuales, normativas, videos explicativos
y ejercicios interactivos que simulan los aplicativos reales de la Registraduria.

## Tecnologias

| Capa         | Tecnologia                        |
|-------------|-----------------------------------|
| Backend     | Node.js + Express                 |
| Base de datos | MongoDB + Mongoose              |
| Autenticacion | JWT + bcrypt                    |
| Logging     | Winston                           |
| Frontend    | EJS (Server-Side Rendering)       |
| Estilos     | CSS vanilla con variables         |
| Infraestructura | Docker, MongoDB Atlas, Render  |

## Estructura del proyecto

```
.
├── docker-compose.yml
├── Dockerfile
├── render.yaml
├── package.json
├── .env
├── seed/
│   └── seed.js              # Datos de prueba idempotente
└── src/
    ├── server.js             # Punto de entrada
    ├── app.js                # Configuracion de Express
    ├── config/
    │   ├── db.js             # Conexion a MongoDB
    │   ├── logger.js         # Configuracion de Winston
    │   └── auth.js           # Generacion y verificacion JWT
    ├── models/
    │   ├── User.js           # Usuarios con RBAC (admin, funcionario)
    │   ├── Category.js       # Categorias de documentos
    │   ├── Document.js       # Manuales y procedimientos
    │   ├── Video.js          # Videos explicativos
    │   ├── Simulation.js     # Ejercicios interactivos
    │   └── UserProgress.js   # Bitacora de aprendizaje
    ├── controllers/
    │   ├── authController.js
    │   ├── documentController.js
    │   ├── videoController.js
    │   ├── simulationController.js
    │   └── progressController.js
    ├── routes/
    │   ├── index.js
    │   ├── auth.js
    │   ├── dashboard.js
    │   ├── documents.js
    │   ├── videos.js
    │   └── simulations.js
    ├── middleware/
    │   ├── auth.js           # Verificacion de JWT
    │   └── rbac.js           # Control de acceso por rol
    ├── views/
    │   ├── layouts/          # Layout principal
    │   ├── partials/         # Header, sidebar
    │   ├── auth/             # Login, recuperacion
    │   ├── documents/        # Listado, detalle, CRUD admin
    │   ├── videos/           # Listado, reproductor simulado
    │   ├── simulations/      # Listado, practica paso a paso
    │   └── errors/           # 403, 404, 500
    └── public/
        ├── css/style.css
        └── js/main.js
```

## Instalacion y uso local

### Requisitos

- Node.js 18 o superior
- MongoDB (local o Atlas)
- Docker (opcional)

### Sin Docker

1. Clonar el repositorio e instalar dependencias:

```bash
npm install
```

2. Configurar el archivo `.env` con la URI de MongoDB:

```
PORT=3000
MONGO_URI=mongodb+srv://usuario:clave@cluster.mongodb.net/registraduriaProyecto
JWT_SECRET=clave_secreta_personalizada
JWT_EXPIRES_IN=8h
BCRYPT_ROUNDS=10
NODE_ENV=development
```

3. Poblar la base de datos con datos de prueba:

```bash
npm run seed
```

4. Iniciar el servidor:

```bash
npm run dev
```

La aplicacion estara disponible en `http://localhost:3000`.

### Con Docker

```bash
docker-compose up
```

Esto construye la imagen, ejecuta el seed y levanta el servidor. No requiere
MongoDB local, usa la URI configurada en el archivo `.env` o `docker-compose.yml`.

## Credenciales de prueba

| Rol          | Email                               | Contrasena          |
|-------------|-------------------------------------|---------------------|
| Administrador | admin@registraduria.gov.co          | registraduria2024   |
| Funcionario   | funcionario001@registraduria.gov.co | registraduria2024   |

Hay 119 funcionarios adicionales (funcionario002 al funcionario119), todos con la
misma contrasena.

## Funcionalidades principales

### Autenticacion y roles

- Inicio de sesion con email y contrasena.
- Recuperacion de contrasena simulada (mensaje informativo).
- JWT almacenado en cookie httpOnly con expiracion de 8 horas.
- Dos roles: `admin` y `funcionario`.
- Las rutas protegidas redirigen al login si no hay sesion activa.

### Panel de control

- Resumen visual del progreso personal: documentos consultados, videos vistos,
  simulaciones completadas.
- Accesos rapidos a las secciones principales.
- Historial de busquedas recientes.

### Documentos y procedimientos

- Listado con filtro por categoria.
- Buscador full-text que indexa titulo, contenido y etiquetas.
- Vista de detalle con contenido completo del procedimiento.
- CRUD completo para el rol administrador (crear, editar, eliminar).
- Etiquetas para clasificacion adicional.

### Videos explicativos

- Listado de videos con filtro por categoria.
- Reproductor simulado con navegacion secuencial (anterior/siguiente).
- Registro automatico de videos vistos en la bitacora del usuario.

### Modulo de simulacion

- Ejercicios interactivos que simulan los aplicativos reales de la Registraduria.
- Cada simulacion tiene entre 5 y 7 pasos guiados.
- Tipos de campo: texto libre, seleccion multiple, fecha, solo lectura.
- Validacion de respuestas con retroalimentacion inmediata.
- Registro de simulaciones completadas en el progreso del usuario.
- Dificultad: basico, intermedio, avanzado.

### Progreso y bitacora

- Listado de todos los documentos consultados, videos vistos y simulaciones
  completadas.
- Historial completo de busquedas con fechas.
- Fecha del ultimo acceso.

### Buscador

- Busqueda full-text sobre todos los documentos.
- Resultados ordenados por relevancia.
- Cada busqueda queda registrada en el historial del usuario.

## Seed de datos

El comando `npm run seed` genera datos de prueba realistas con contenido basado
en procedimientos autenticos de la Registraduria:

- **120 usuarios**: 1 administrador y 119 funcionarios con nombres colombianos
  generados aleatoriamente.
- **12 categorias**: Registro Civil, Identificacion, Electoral, Normativas,
  Atencion al Ciudadano, Seguridad Digital, Procesos Internos, Tramites Notariales,
  Archivo, Sistemas de Informacion, Induccion, Derechos Humanos.
- **22 documentos**: Manuales de procedimiento, resoluciones, circulares, guias
  de atencion, protocolos de seguridad.
- **10 videos**: Tutoriales sobre tramites frecuentes con duraciones entre 6 y 18
  minutos.
- **5 simulaciones**: Registro civil de nacimiento, expedicion de cedula, inscripcion
  electoral, deteccion de fraude documental, atencion a victimas del conflicto.
- **Progreso de ejemplo**: 15 funcionarios con historial simulado de consultas.

El seed es idempotente: si ya existen usuarios en la base de datos, se omite la
siembra para no sobrescribir datos reales. Para forzar una re-siembra use:

```bash
npm run seed -- --force
```

## Despliegue en Render

El proyecto incluye un archivo `render.yaml` listo para despliegue. Pasos:

1. Crear un nuevo Web Service en Render conectado al repositorio.
2. Configurar las variables de entorno requeridas en el panel de Render:
   - `MONGO_URI` (obligatorio)
   - `JWT_SECRET` (obligatorio, generar uno seguro)
3. El build command ejecuta `npm install` y `node seed/seed.js` automaticamente.
4. El start command es `node src/server.js`.

## API y rutas

| Metodo | Ruta                          | Auth | Admin | Descripcion                   |
|--------|-------------------------------|------|-------|-------------------------------|
| GET    | `/`                           | No   | -     | Redirige a login o dashboard  |
| GET    | `/auth/login`                 | No   | -     | Pagina de inicio de sesion    |
| POST   | `/auth/login`                 | No   | -     | Procesar inicio de sesion     |
| GET    | `/auth/recover`               | No   | -     | Pagina de recuperacion        |
| POST   | `/auth/recover`               | No   | -     | Procesar solicitud            |
| GET    | `/auth/logout`                | Si   | -     | Cerrar sesion                 |
| GET    | `/dashboard`                  | Si   | -     | Panel de control              |
| GET    | `/dashboard/progress`         | Si   | -     | Bitacora de progreso          |
| GET    | `/dashboard/search`           | Si   | -     | Buscador de documentos        |
| GET    | `/documents`                  | Si   | -     | Listado de documentos         |
| GET    | `/documents/create`           | Si   | Si    | Formulario de nuevo documento |
| POST   | `/documents`                  | Si   | Si    | Crear documento               |
| GET    | `/documents/:id`              | Si   | -     | Ver documento                 |
| GET    | `/documents/:id/edit`         | Si   | Si    | Formulario de edicion         |
| POST   | `/documents/:id`              | Si   | Si    | Actualizar documento          |
| POST   | `/documents/:id/delete`       | Si   | Si    | Eliminar documento            |
| GET    | `/videos`                     | Si   | -     | Listado de videos             |
| GET    | `/videos/:id`                 | Si   | -     | Ver video                     |
| GET    | `/simulations`                | Si   | -     | Listado de simulaciones       |
| GET    | `/simulations/:id`            | Si   | -     | Iniciar simulacion            |
| POST   | `/simulations/:id/step`       | Si   | -     | Enviar respuesta de un paso   |

## Diseno

La interfaz esta disenada bajo los principios de la Registraduria:
accesibilidad, baja friccion cognitiva y navegacion lineal sin complejidades.

- Tipografia base de 17px con variables CSS para escalado consistente.
- Menu lateral de un solo nivel, sin submenus anidados.
- Header y sidebar fijos. Solo el contenido principal tiene scroll.
- Sin ventanas emergentes ni modales.
- Diseno responsive con punto de quiebre en 768px.
- Paleta de colores institucional (azul oscuro #003366).
