require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../src/models/User");
const Category = require("../src/models/Category");
const Document = require("../src/models/Document");
const Video = require("../src/models/Video");
const Simulation = require("../src/models/Simulation");
const UserProgress = require("../src/models/UserProgress");

const NOMBRES = [
  "María", "José", "Luis", "Carmen", "Jorge", "Ana", "Pedro", "Rosa", "Carlos", "Marta",
  "Juan", "Lucía", "Diego", "Elena", "Miguel", "Patricia", "Andrés", "Sofía", "Óscar", "Diana",
  "Francisco", "Adriana", "Ricardo", "Gloria", "Álvaro", "Sandra", "Raúl", "Claudia", "Alberto", "Beatriz",
  "Fernando", "Cecilia", "Javier", "Teresa", "Manuel", "Victoria", "Roberto", "Isabel", "Héctor", "Mónica",
  "Jaime", "Liliana", "Felipe", "Verónica", "Gustavo", "Andrea", "Rafael", "Paula", "Nelson", "Laura",
  "Camilo", "Juliana", "Edgar", "Natalia", "Mauricio", "Daniela", "Humberto", "Carolina", "Omar", "Marcela",
  "Arturo", "Alejandra", "Alfonso", "Lina", "Leonardo", "Rocío", "Germán", "Yolanda", "Iván", "Cristina",
  "Guillermo", "Nancy", "Hernán", "Martha", "Orlando", "Consuelo", "Rubén", "Luz", "Alexander", "Milena",
  "Fabio", "Margarita", "Saúl", "Esther", "Darío", "Pilar", "Wilmer", "Astrid", "Yesid", "Esperanza",
  "Hermes", "Stella", "Enrique", "Miriam", "Augusto", "Amparo", "Tulio", "Olga", "Hugo", "Fabiola",
  "Bernardo", "Miryam", "Wilson", "Blanca", "Freddy", "Elvira", "Néstor", "Mercedes", "Alirio", "Flor",
  "Reinaldo", "Doris", "Rodrigo", "Sara", "Víctor", "Silvia", "Martín", "Ángela", "Gerardo", "Esteban"
];

const APELLIDOS = [
  "Gómez", "Rodríguez", "Martínez", "López", "García", "Hernández", "Díaz", "Torres", "Ramírez", "Flórez",
  "Rojas", "Moreno", "Jiménez", "Ortiz", "Muñoz", "Castro", "Pérez", "Álvarez", "Ruiz", "Vargas",
  "Morales", "Cruz", "Gutiérrez", "Mejía", "Medina", "Herrera", "Suárez", "Romero", "Reyes", "Mendoza",
  "Navarro", "Rincón", "Duarte", "Cárdenas", "Pinto", "Ángel", "Pacheco", "Acosta", "Zapata", "Garzón",
  "Sánchez", "Valencia", "Quintero", "Bermúdez", "Cardona", "Ochoa", "Salazar", "León", "Marín", "Paredes"
];

async function seed() {
  console.log("Conectando a MongoDB...");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Conectado.");

  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log(`Ya existen ${userCount} usuarios. Seed omitido (use --force para forzar).`);
    await mongoose.disconnect();
    process.exit(0);
  }

  if (process.argv.includes("--force")) {
    console.log("Forzando re-siembra...");
  }

  console.log("Limpiando colecciones...");

  const collections = ["users", "categories", "documents", "videos", "simulations", "userprogresses"];
  for (const col of collections) {
    try { await mongoose.connection.db.dropCollection(col); } catch {}
  }

  console.log("Creando usuarios...");
  const hashedPassword = await bcrypt.hash("registraduria2024", 10);

  const adminUser = await User.create({
    name: "Carlos Andrés Muñoz Gómez",
    email: "admin@registraduria.gov.co",
    password: "registraduria2024",
    role: "admin",
  });

  const funcionarios = [];
  for (let i = 0; i < 119; i++) {
    const nombre = NOMBRES[i % NOMBRES.length];
    const apellido1 = APELLIDOS[Math.floor(Math.random() * APELLIDOS.length)];
    const apellido2 = APELLIDOS[Math.floor(Math.random() * APELLIDOS.length)];
    const name = `${nombre} ${apellido1} ${apellido2}`;
    const email = `funcionario${String(i + 1).padStart(3, "0")}@registraduria.gov.co`;
    const user = await User.create({ name, email, password: "registraduria2024", role: "funcionario" });
    funcionarios.push(user);
    if (i > 0 && user._id.equals(funcionarios[i - 1]._id)) {
      user.email = `funcionario${String(i + 1).padStart(3, "0")}b@registraduria.gov.co`;
      await user.save();
    }
  }
  console.log(`  120 usuarios creados (1 admin + 119 funcionarios)`);

  console.log("Creando categorías...");
  const categoriasData = [
    { name: "Registro Civil", description: "Nacimiento, matrimonio, defunción", icon: "book" },
    { name: "Identificación", description: "Cédulas, tarjetas de identidad, contraseñas", icon: "id-card" },
    { name: "Electoral", description: "Inscripción, jurados, resultados", icon: "vote" },
    { name: "Normativas", description: "Leyes, decretos, resoluciones aplicables", icon: "law" },
    { name: "Atención al Ciudadano", description: "Protocolos y guías de servicio", icon: "users" },
    { name: "Seguridad Digital", description: "Manejo seguro de información y sistemas", icon: "shield" },
    { name: "Procesos Internos", description: "Flujos de trabajo administrativos", icon: "cog" },
    { name: "Trámites Notariales", description: "Autenticaciones, reconocimientos", icon: "stamp" },
    { name: "Archivo y Gestión Documental", description: "Manejo de documentos físicos y digitales", icon: "folder" },
    { name: "Sistemas de Información", description: "Uso de SIR, sistema de registro", icon: "monitor" },
    { name: "Inducción", description: "Guías para nuevos funcionarios", icon: "star" },
    { name: "Derechos Humanos", description: "Protocolos de atención diferencial", icon: "heart" },
  ];
  const categories = await Category.insertMany(categoriasData);
  console.log(`  ${categories.length} categorías creadas`);

  console.log("Creando documentos...");
  const adminId = adminUser._id;
  const documentosData = [
    {
      title: "Procedimiento para Registro Civil de Nacimiento",
      summary: "Guía paso a paso para registrar un nacimiento en el sistema de la Registraduría, incluyendo documentos requeridos y validaciones.",
      content: "PROCEDIMIENTO: REGISTRO CIVIL DE NACIMIENTO\n\n1. REQUISITOS PREVIOS\n- Certificado de nacido vivo expedido por el médico o institución de salud.\n- Documentos de identidad de los padres (cédula de ciudadanía o cédula de extranjería).\n- Si los padres son menores de edad, se requiere presencia de acudiente.\n\n2. PROCESO DE REGISTRO\n2.1 Recepción de documentos: Verificar que el certificado de nacido vivo esté completo y legible. Confirmar identidad de los declarantes.\n2.2 Inscripción en SIR (Sistema de Información de Registro): Ingresar al módulo de Registro Civil. Seleccionar tipo de registro: NACIMIENTO. Diligenciar los campos obligatorios: nombres, apellidos, fecha de nacimiento, lugar, datos de padres.\n2.3 Validación de datos: El sistema verificará automáticamente que no exista un registro previo con los mismos datos. Corregir cualquier inconsistencia antes de continuar.\n2.4 Impresión del folio: Una vez validado, imprimir el certificado. Entregar copia a los declarantes.\n3. TIEMPOS DE ATENCIÓN\n- Tiempo estimado: 15-20 minutos por registro.\n- Plazo máximo legal: 30 días después del nacimiento.\n\n4. OBSERVACIONES\n- Para nacimientos ocurridos en zonas rurales, aplicar protocolo de registro extemporáneo si han pasado más de 30 días.\n- Los registros de comunidades indígenas requieren el formato diferencial aprobado por la circular 034 de 2022.",
      category: categories[0]._id,
      tags: ["registro civil", "nacimiento", "sir", "inscripción", "certificado"],
      createdBy: adminId,
    },
    {
      title: "Manual de Expedición de Cédula de Ciudadanía por Primera Vez",
      summary: "Proceso completo para tramitar la cédula de ciudadanía para jóvenes que cumplen 18 años o solicitantes por primera vez.",
      content: "MANUAL: CÉDULA DE CIUDADANÍA POR PRIMERA VEZ\n\n1. DOCUMENTOS EXIGIDOS\n- Registro civil de nacimiento (original).\n- Una foto reciente tamaño 3x4 (fondo blanco).\n- En caso de ser mujer casada, registro civil de matrimonio.\n\n2. PROCEDIMIENTO EN VENTANILLA\n2.1 Verificación de identidad: Confirmar que la persona corresponde al registro civil presentado.\n2.2 Toma de datos biométricos: Capturar huellas dactilares mediante el sistema AFIS. Tomar fotografía digital en la estación de enrolamiento.\n2.3 Validación de firma: Solicitar al ciudadano que estampe su firma en el pad de captura. Verificar que sea legible.\n2.4 Generación de comprobante: El sistema genera un comprobante con número de trámite. Entregar al ciudadano e informar fecha estimada de entrega (15 días hábiles).\n\n3. ENTREGA DE CÉDULA\n3.1 El ciudadano debe presentar el comprobante de trámite.\n3.2 Verificar huella dactilar contra la registrada en el sistema para confirmar identidad.\n3.3 Entregar documento físico y solicitar firma de recibido.\n\n4. CASOS ESPECIALES\n- Personas en condición de discapacidad: Protocolo de atención preferencial.\n- Comunidades indígenas: Aplicar protocolo diferencial (Circular 045 de 2021).\n- Personas privadas de la libertad: Coordinación con el INPEC.",
      category: categories[1]._id,
      tags: ["cédula", "identificación", "primera vez", "biometría", "afis"],
      createdBy: adminId,
    },
    {
      title: "Guía de Inscripción de Cédulas para Elecciones",
      summary: "Protocolo para la inscripción de ciudadanos en los puestos de votación durante el periodo electoral.",
      content: "GUÍA: INSCRIPCIÓN DE CÉDULAS\n\n1. PERIODO DE INSCRIPCIÓN\n- Inicia 6 meses antes de las elecciones.\n- Cierra 2 meses antes de la fecha electoral.\n- Horario: Lunes a viernes 8:00 AM a 6:00 PM. Sábados 8:00 AM a 1:00 PM.\n\n2. PROCESO DE INSCRIPCIÓN\n2.1 Verificar que el ciudadano presente su cédula de ciudadanía (amarilla con hologramas o digital).\n2.2 Consultar en el sistema si ya está inscrito en otro puesto de votación.\n2.3 Registrar el puesto de votación más cercano a su lugar de residencia o trabajo.\n2.4 Entregar comprobante de inscripción impreso.\n\n3. SISTEMA UTILIZADO\n- Módulo electoral del SIR.\n- En caso de falla del sistema, utilizar el formato manual de inscripción (Anexo E-01) y luego digitar en el sistema.\n\n4. RESTRICCIONES\n- No se puede inscribir cédulas el mismo día de las elecciones.\n- Cada ciudadano solo puede estar inscrito en un puesto de votación.\n- Extranjeros residentes solo pueden votar en elecciones municipales (deben presentar cédula de extranjería vigente).",
      category: categories[2]._id,
      tags: ["elecciones", "inscripción", "cédula", "votación", "puesto de votación"],
      createdBy: adminId,
    },
    {
      title: "Resolución 4567 de 2023 — Actualización Normativa de Registro Civil",
      summary: "Texto completo de la resolución que modifica los procedimientos de registro civil, incluyendo cambios en plazos y formatos.",
      content: "RESOLUCIÓN No. 4567 DE 2023\n(15 de marzo de 2023)\n\nPor la cual se actualizan los procedimientos de inscripción en el Registro Civil de la Registraduría Nacional del Estado Civil.\n\nEL REGISTRADOR NACIONAL DEL ESTADO CIVIL\n\nEn ejercicio de sus facultades constitucionales y legales,\n\nCONSIDERANDO:\n\nQue el artículo 266 de la Constitución Política establece que la Registraduría Nacional es responsable de la identificación de las personas y la organización electoral.\n\nQue la Ley 1579 de 2012 establece el estatuto de registro del estado civil.\n\nQue es necesario modernizar los procedimientos para garantizar la eficiencia en la prestación del servicio.\n\nRESUELVE:\n\nArtículo 1: ÁMBITO DE APLICACIÓN. La presente resolución aplica a todos los funcionarios de la Registraduría Nacional del Estado Civil en sus diferentes niveles.\n\nArtículo 2: DIGITALIZACIÓN DE FOLIOS. A partir del 1 de julio de 2023, todos los folios de registro civil deberán ser digitalizados en un plazo máximo de 24 horas después de su inscripción.\n\nArtículo 3: FORMATO DIFERENCIAL. Se adopta el nuevo formato diferencial para comunidades étnicas (Anexo 01).\n\nArtículo 4: VIGENCIA. La presente resolución rige a partir de su publicación.",
      category: categories[3]._id,
      tags: ["resolución", "normativa", "registro civil", "actualización"],
      createdBy: adminId,
    },
    {
      title: "Protocolo de Atención al Ciudadano con Enfoque Diferencial",
      summary: "Lineamientos para la atención de ciudadanos pertenecientes a grupos étnicos, personas con discapacidad y población vulnerable.",
      content: "PROTOCOLO DE ATENCIÓN DIFERENCIAL\n\n1. PRINCIPIOS RECTORES\n- Dignidad humana.\n- No discriminación.\n- Accesibilidad universal.\n- Trato preferencial a población vulnerable.\n\n2. ATENCIÓN A COMUNIDADES INDÍGENAS\n- Respetar jurisdicción especial indígena cuando el ciudadano lo solicite.\n- Permitir el uso de traductor cuando el ciudadano no hable español.\n- Usar el formato diferencial aprobado (Res. 4567/2023, Anexo 01).\n\n3. ATENCIÓN A COMUNIDADES AFROCOLOMBIANAS\n- Reconocer los consejos comunitarios como autoridades válidas para ciertos trámites.\n- Aplicar protocolo de consulta previa cuando corresponda.\n\n4. ATENCIÓN A PERSONAS CON DISCAPACIDAD\n- Priorizar atención en fila (no deben esperar más de 10 minutos).\n- Disponer de formatos en braille para personas con discapacidad visual.\n- Contar con intérprete de lengua de señas (agendamiento previo).\n\n5. ATENCIÓN A ADULTOS MAYORES\n- Ventanilla preferencial exclusiva.\n- Asistencia en el diligenciamiento de formularios si se requiere.\n- Permitir acompañante durante el trámite.",
      category: categories[4]._id,
      tags: ["atención", "diferencial", "inclusión", "discapacidad", "indígenas"],
      createdBy: adminId,
    },
    {
      title: "Política de Seguridad de la Información — Delegación Cauca",
      summary: "Políticas y procedimientos de seguridad digital para la protección de datos personales y confidencialidad de la información institucional.",
      content: "POLÍTICA DE SEGURIDAD DE LA INFORMACIÓN\nDELEGACIÓN DEPARTAMENTAL DEL CAUCA\n\n1. ALCANCE\nEsta política aplica a todos los funcionarios, contratistas y terceros que accedan a los sistemas de información de la Delegación Cauca.\n\n2. CLASIFICACIÓN DE LA INFORMACIÓN\n- CONFIDENCIAL: Datos biométricos, información electoral reservada, datos personales de ciudadanos.\n- INTERNA: Manuales de procedimiento, circulares internas.\n- PÚBLICA: Información publicada en el portal web institucional.\n\n3. CONTROL DE ACCESO\n- Cada funcionario tendrá credenciales únicas e intransferibles.\n- Las contraseñas deben cambiarse cada 90 días.\n- No se permite compartir credenciales entre funcionarios.\n- Las sesiones inactivas se cerrarán automáticamente después de 15 minutos.\n\n4. USO DE DISPOSITIVOS\n- Solo se permite el uso de dispositivos autorizados por el área de sistemas.\n- Está prohibido el uso de memorias USB personales en equipos institucionales.\n- El acceso a redes sociales y sitios no institucionales está restringido.\n\n5. REPORTE DE INCIDENTES\n- Todo incidente de seguridad debe ser reportado inmediatamente al Delegado Departamental.\n- Los incidentes incluyen: pérdida de credenciales, acceso no autorizado, fuga de información.",
      category: categories[5]._id,
      tags: ["seguridad", "datos", "confidencialidad", "credenciales", "política"],
      createdBy: adminId,
    },
    {
      title: "Flujo de Trabajo: Legalización de Documentos para Apostilla",
      summary: "Procedimiento interno para la validación y legalización de documentos que requieren apostilla o cadena de autenticación.",
      content: "FLUJO DE TRABAJO: APOSTILLA Y AUTENTICACIONES\n\n1. RECEPCIÓN DEL DOCUMENTO\n- Recibir el documento original del ciudadano.\n- Verificar que el documento esté en buen estado y sea legible.\n- Confirmar que la firma del funcionario que expidió el documento sea reconocible.\n\n2. VERIFICACIÓN DE FIRMAS\n- Consultar en la base de datos de firmas registradas.\n- Si la firma no está registrada, solicitar al funcionario emisor el registro de su firma.\n- Validar que el funcionario estuviera activo en la fecha de expedición del documento.\n\n3. CADENA DE AUTENTICACIÓN\n- Para documentos de notarías: verificar que el notario esté en el registro de la Superintendencia de Notariado y Registro.\n- Para documentos de la Registraduría: el Delegado Departamental es el primer eslabón de la cadena.\n\n4. APOSTILLA ELECTRÓNICA\n- Ingresar al sistema de apostilla electrónica del Ministerio de Relaciones Exteriores.\n- Cargar copia digital del documento.\n- Generar código de verificación.\n\n5. TIEMPOS\n- Tiempo máximo de respuesta: 3 días hábiles.\n- Costo: según tarifas vigentes del Ministerio de Relaciones Exteriores.",
      category: categories[7]._id,
      tags: ["apostilla", "autenticación", "legalización", "notarías"],
      createdBy: adminId,
    },
    {
      title: "Manual de Uso del Sistema SIR — Módulo de Registro",
      summary: "Instrucciones detalladas para la operación del Sistema de Información de Registro (SIR), módulo de registro civil e identificación.",
      content: "MANUAL DE USO DEL SIR\nSISTEMA DE INFORMACIÓN DE REGISTRO\n\n1. INICIO DE SESIÓN\n- Ingresar al enlace: https://sir.registraduria.gov.co\n- Usar las credenciales asignadas por el área de sistemas.\n- El sistema solicitará un segundo factor de autenticación (token).\n\n2. NAVEGACIÓN PRINCIPAL\n2.1 Barra lateral:\n  - Registro Civil\n  - Identificación\n  - Electoral\n  - Consultas\n  - Reportes\n\n2.2 Panel central: muestra los trámites recientes y alertas del sistema.\n\n3. CREACIÓN DE UN REGISTRO\n- Seleccionar el tipo de registro (nacimiento, matrimonio, defunción).\n- Diligenciar los campos marcados con asterisco (*).\n- Los campos de identificación se autocompletan con la consulta a la base de datos.\n\n4. CONSULTA DE UN REGISTRO EXISTENTE\n- Ingresar el número de folio o NUIP (Número Único de Identificación Personal).\n- El sistema mostrará el registro completo si existe.\n- Opción de imprimir copia del folio.\n\n5. ERRORES COMUNES Y SOLUCIONES\n- Error \"Conexión rechazada\": verificar conexión VPN.\n- Error \"Folio duplicado\": verificar si ya existe un registro con los mismos datos.\n- Error \"Token inválido\": el token expira cada 60 segundos, generar uno nuevo.",
      category: categories[9]._id,
      tags: ["sir", "sistema", "registro", "información", "software"],
      createdBy: adminId,
    },
    {
      title: "Procedimiento de Registro Civil de Defunción",
      summary: "Pasos a seguir para el registro de una defunción en el sistema, incluyendo documentación requerida y protocolos especiales.",
      content: "PROCEDIMIENTO: REGISTRO CIVIL DE DEFUNCIÓN\n\n1. DOCUMENTOS REQUERIDOS\n- Certificado de defunción expedido por el médico o autoridad competente (original).\n- Cédula de ciudadanía del fallecido (si está disponible).\n- Documento de identidad del declarante.\n\n2. INSCRIPCIÓN EN SIR\n2.1 Ingresar al módulo de Registro Civil > Defunción.\n2.2 Registrar: nombres y apellidos del fallecido, fecha y hora de defunción, lugar, causa (según certificado).\n2.3 Registrar datos del declarante.\n2.4 Si el fallecido tenía cédula, el sistema cancela automáticamente el documento de identidad.\n\n3. CASOS ESPECIALES\n- Muerte violenta: se requiere adicionalmente el certificado de Fiscalía o Medicina Legal.\n- Fallecidos no identificados (NN): utilizar el formato especial de registro con datos de necrodactilia.\n- Fallecidos en el exterior: el registro se hace en el consulado colombiano correspondiente, las delegaciones solo reciben copia.\n\n4. PLAZOS\n- El registro debe realizarse dentro de los 5 días hábiles siguientes a la defunción.\n- Pasado este plazo, se considera registro extemporáneo y requiere autorización del Delegado.",
      category: categories[0]._id,
      tags: ["defunción", "registro civil", "certificado", "nn"],
      createdBy: adminId,
    },
    {
      title: "Guía de Atención para Víctimas del Conflicto Armado",
      summary: "Lineamientos específicos para la atención de víctimas en el marco del conflicto armado, incluyendo gratuidad de trámites.",
      content: "GUÍA DE ATENCIÓN A VÍCTIMAS DEL CONFLICTO ARMADO\n\n1. MARCO LEGAL\n- Ley 1448 de 2011 (Ley de Víctimas y Restitución de Tierras).\n- Decreto 4800 de 2011.\n- Circular 067 de la Registraduría Nacional.\n\n2. IDENTIFICACIÓN DE BENEFICIARIOS\n- La persona debe estar incluida en el Registro Único de Víctimas (RUV).\n- Verificar el estado de inclusión en el RUV a través de la plataforma de la Unidad de Víctimas.\n\n3. TRÁMITES GRATUITOS PARA VÍCTIMAS\n- Registro civil de nacimiento (sin costo).\n- Cédula de ciudadanía por primera vez, duplicado o renovación (sin costo).\n- Copia de registro civil (sin costo).\n- Tarjeta de identidad (sin costo).\n\n4. ATENCIÓN PSICOSOCIAL\n- El funcionario debe recibir a la víctima con respeto y sensibilidad.\n- Evitar preguntas innecesarias sobre los hechos victimizantes.\n- Si la persona requiere apoyo psicosocial, remitir a la Unidad de Víctimas o a la Personería Municipal.\n\n5. PROTOCOLO DE SEGURIDAD\n- Si la persona manifiesta estar en riesgo, activar el protocolo de protección con la Unidad Nacional de Protección (UNP).",
      category: categories[11]._id,
      tags: ["víctimas", "conflicto", "gratuidad", "atención", "ruv"],
      createdBy: adminId,
    },
    {
      title: "Procedimiento de Registro de Matrimonio Civil",
      summary: "Manual para la celebración e inscripción de matrimonios civiles en la Delegación Cauca.",
      content: "PROCEDIMIENTO: REGISTRO DE MATRIMONIO CIVIL\n\n1. REQUISITOS\n- Solicitud de matrimonio diligenciada por ambos contrayentes.\n- Registros civiles de nacimiento de ambos (originales).\n- Cédulas de ciudadanía de ambos.\n- Si alguno es menor de edad: permiso notarial de los padres.\n- Si alguno es viudo: registro de defunción del cónyuge anterior.\n- Si alguno es divorciado: registro de matrimonio con nota de divorcio.\n\n2. CURSO PREMATRIMONIAL\n- Los contrayentes deben acreditar la realización del curso prematrimonial (Ley 1361 de 2009).\n- El curso es dictado por funcionarios autorizados o entidades avaladas.\n\n3. CELEBRACIÓN\n- El matrimonio puede ser celebrado por el Delegado del Registrador o por un Notario.\n- Deben estar presentes dos testigos hábiles con sus cédulas.\n- Lectura de los artículos 42 y 43 de la Constitución.\n- Firma del acta por los contrayentes, testigos y el funcionario.\n\n4. INSCRIPCIÓN\n- Inscribir el matrimonio en el SIR (módulo de Registro Civil > Matrimonio).\n- Imprimir folio de matrimonio y entregar copia a los contrayentes.\n- Archivar original en el libro de matrimonios de la Delegación.",
      category: categories[0]._id,
      tags: ["matrimonio", "registro civil", "contrayentes", "testigos"],
      createdBy: adminId,
    },
    {
      title: "Instructivo de Renovación y Duplicado de Cédula",
      summary: "Procedimiento para la solicitud de duplicado o renovación de la cédula de ciudadanía por deterioro, pérdida o cambio de datos.",
      content: "INSTRUCTIVO: DUPLICADO Y RENOVACIÓN DE CÉDULA\n\n1. TIPOS DE SOLICITUD\n- DUPLICADO POR PÉRDIDA O HURTO: cuando el ciudadano ya no tiene el documento.\n- RENOVACIÓN POR DETERIORO: cuando el documento está dañado pero el ciudadano lo porta.\n- RECTIFICACIÓN DE DATOS: cuando hay errores en nombres, apellidos, fecha o lugar de nacimiento.\n\n2. DOCUMENTOS REQUERIDOS\n- Denuncia por pérdida (solo para duplicado por pérdida o hurto).\n- Cédula deteriorada (para renovación por deterioro).\n- Registro civil de nacimiento (para rectificación de datos).\n- Foto reciente tamaño 3x4, fondo blanco.\n\n3. PROCESO EN VENTANILLA\n3.1 Verificar identidad mediante huella dactilar en AFIS.\n3.2 Validar que no existan alertas o restricciones en el sistema (multas electorales, órdenes judiciales).\n3.3 Tomar nueva fotografía si han pasado más de 5 años desde la última.\n3.4 Generar comprobante de trámite con fecha estimada de entrega.\n\n4. COSTOS\n- Duplicado por pérdida o hurto: consultar tarifas vigentes.\n- Renovación por deterioro: tarifa reducida.\n- Rectificación por error de la Registraduría: sin costo.\n- Víctimas del conflicto: sin costo (Ley 1448 de 2011).",
      category: categories[1]._id,
      tags: ["cédula", "duplicado", "renovación", "pérdida", "rectificación"],
      createdBy: adminId,
    },
    {
      title: "Protocolo para la Designación de Jurados de Votación",
      summary: "Procedimiento interno para la selección, notificación y capacitación de jurados de votación en el departamento del Cauca.",
      content: "PROTOCOLO: DESIGNACIÓN DE JURADOS DE VOTACIÓN\n\n1. MARCO LEGAL\n- Código Electoral (Decreto 2241 de 1986).\n- Resoluciones del Consejo Nacional Electoral vigentes.\n\n2. PROCESO DE SELECCIÓN\n2.1 El sistema genera aleatoriamente la lista de jurados a partir de las bases de datos de:\n- Funcionarios públicos.\n- Empleados de empresas privadas (más de 50 trabajadores).\n- Estudiantes de educación superior.\n- Ciudadanos voluntarios.\n\n2.2 La Delegación Departamental recibe el listado preliminar 60 días antes de las elecciones.\n\n3. NOTIFICACIÓN\n- Los jurados son notificados mediante publicación en el portal web de la Registraduría y en lugares públicos.\n- Además, se notifica a las entidades empleadoras.\n- Los jurados deben confirmar su designación en la Delegación.\n\n4. CAPACITACIÓN\n- Los jurados reciben una capacitación obligatoria (presencial o virtual).\n- Duración: 4 horas.\n- Contenido: funciones del jurado, manejo de urnas, conteo de votos, formularios E-14.\n\n5. EXONERACIONES\n- Mayores de 60 años.\n- Mujeres en estado de embarazo o lactancia.\n- Personas con discapacidad que les impida ejercer la función.\n- Miembros de la fuerza pública.",
      category: categories[2]._id,
      tags: ["jurados", "votación", "elecciones", "capacitación", "designación"],
      createdBy: adminId,
    },
    {
      title: "Guía de Inducción para Nuevos Funcionarios",
      summary: "Documento de bienvenida que explica la estructura organizacional de la Delegación Cauca, los sistemas utilizados y los deberes del funcionario.",
      content: "GUÍA DE INDUCCIÓN\nDELEGACIÓN DEPARTAMENTAL DEL CAUCA\n\n¡BIENVENIDO A LA REGISTRADURÍA!\n\n1. ESTRUCTURA ORGANIZACIONAL\n- REGISTRADOR NACIONAL DEL ESTADO CIVIL (Bogotá): máxima autoridad.\n- DELEGADO DEPARTAMENTAL DEL CAUCA: autoridad en el departamento; supervisa 42 municipios.\n- REGISTRADORES MUNICIPALES: responsables de cada municipio.\n- AUXILIARES OPERATIVOS: atención directa al ciudadano.\n\n2. SISTEMAS INFORMÁTICOS\n- SIR (Sistema de Información de Registro): registro civil.\n- AFIS (Automated Fingerprint Identification System): identificación biométrica.\n- SIE (Sistema de Información Electoral): gestión electoral.\n- Plataforma de Gestión del Conocimiento: manuales y capacitación.\n\n3. HORARIOS Y ASISTENCIA\n- Atención al público: Lunes a viernes 8:00 AM - 4:00 PM (jornada continua).\n- Trabajo interno: 7:00 AM - 5:00 PM.\n- Registro de asistencia: biométrico.\n\n4. CÓDIGO DE VESTIMENTA\n- Formal: traje oscuro para hombres, vestido formal para mujeres.\n- Portar el carné institucional en todo momento.\n\n5. DEBERES DEL FUNCIONARIO\n- Guardar confidencialidad absoluta de la información de los ciudadanos.\n- No recibir dádivas ni pagos por trámites (todos los pagos son mediante consignación bancaria).\n- Reportar cualquier irregularidad al Delegado Departamental.\n- Mantener actualizados sus conocimientos mediante la plataforma de capacitación.",
      category: categories[10]._id,
      tags: ["inducción", "nuevo", "funcionario", "bienvenida", "estructura"],
      createdBy: adminId,
    },
    {
      title: "Instructivo de Archivo Físico de Documentos de Identidad",
      summary: "Normas para el correcto archivo de documentos físicos de acuerdo con las tablas de retención documental de la Registraduría.",
      content: "INSTRUCTIVO DE ARCHIVO FÍSICO\n\n1. CLASIFICACIÓN DOCUMENTAL\n- SERIE 01: Registros Civiles de Nacimiento.\n- SERIE 02: Registros Civiles de Matrimonio.\n- SERIE 03: Registros Civiles de Defunción.\n- SERIE 04: Tarjetas decadactilares.\n- SERIE 05: Comprobantes de trámite de cédula.\n\n2. ORDENACIÓN\n- Dentro de cada serie, ordenar cronológicamente (año, mes, día).\n- Dentro de cada fecha, ordenar alfabéticamente por apellido.\n\n3. CARPETAS Y RÓTULOS\n- Usar carpetas de cartón desacidificado (pH neutro).\n- Rótulo: número de serie, rango de fechas, rango alfabético.\n- No usar ganchos metálicos ni cintas adhesivas.\n\n4. ALMACENAMIENTO\n- Estantería metálica, lejos de ventanas y fuentes de humedad.\n- Temperatura: 18-22°C. Humedad relativa: 45-55%.\n- Prohibido almacenar alimentos o bebidas en el archivo.\n\n5. PRÉSTAMO DE DOCUMENTOS\n- Todo préstamo de un documento del archivo debe registrarse en el formato F-AR-01.\n- Plazo máximo de préstamo: 2 días hábiles.\n- El funcionario que retira el documento es responsable de su custodia y devolución.",
      category: categories[8]._id,
      tags: ["archivo", "documentos", "físico", "ordenación", "conservación"],
      createdBy: adminId,
    },
    {
      title: "Circular Informativa: Cambios en Formato de Cédula Digital",
      summary: "Circular que informa sobre la implementación de la nueva cédula digital y los cambios en el proceso de enrolamiento.",
      content: "CIRCULAR INFORMATIVA No. 089-2024\n\nPARA: Todos los funcionarios de la Delegación Cauca\nDE: Delegado Departamental del Cauca\nASUNTO: Implementación de la Cédula Digital Colombiana\nFECHA: 1 de febrero de 2024\n\nLa Registraduría Nacional del Estado Civil informa que a partir del 15 de febrero de 2024, la Cédula Digital Colombiana será el documento de identificación oficial en todo el territorio nacional.\n\nCAMBIOS PRINCIPALES:\n\n1. FORMATO: La cédula digital es un documento virtual almacenado en una aplicación móvil y además cuenta con una versión física en policarbonato.\n\n2. ENROLAMIENTO: El proceso de enrolamiento incluye captura de fotografía digital de alta resolución, diez huellas dactilares (rolladas y planas), firma digital y datos biométricos faciales.\n\n3. VALIDEZ: La cédula amarilla con hologramas sigue siendo válida hasta su fecha de vencimiento. Sin embargo, se recomienda a los ciudadanos actualizar al nuevo formato.\n\n4. MÓDULO DE CAPACITACIÓN: Todos los funcionarios deben completar el módulo \"Cédula Digital\" en la plataforma de Gestión del Conocimiento antes del 1 de marzo de 2024.\n\n5. PREGUNTAS FRECUENTES: Se ha publicado un documento de preguntas frecuentes en la plataforma. Por favor revisarlo antes de atender ciudadanos.",
      category: categories[3]._id,
      tags: ["circular", "cédula digital", "biometría", "enrolamiento"],
      createdBy: adminId,
    },
    {
      title: "Procedimiento de Tarjeta de Identidad para Menores",
      summary: "Pasos para la expedición de la tarjeta de identidad (documento de identificación para menores de 7 a 17 años).",
      content: "PROCEDIMIENTO: TARJETA DE IDENTIDAD\n\n1. EDADES Y DOCUMENTOS\n- PRIMERA VEZ (7 años cumplidos): se requiere registro civil de nacimiento y presencia de uno de los padres con cédula.\n- RENOVACIÓN (14 años): se requiere la tarjeta anterior, registro civil actualizado y presencia de un padre.\n\n2. PROCESO DE EXPEDICIÓN\n2.1 Verificar que el menor tenga 7 años cumplidos.\n2.2 Confirmar identidad del menor y del padre/madre.\n2.3 Tomar fotografía digital del menor (estación de enrolamiento).\n2.4 Capturar huella dactilar (índice derecho) del menor.\n2.5 Registrar firma del padre/madre como responsable.\n\n3. VIGENCIA\n- La tarjeta de identidad expedida a los 7 años tiene vigencia hasta los 14 años.\n- A los 14 años se expide una nueva tarjeta que será reemplazada por la cédula de ciudadanía a los 18 años.\n\n4. COSTOS\n- Primera vez: sin costo.\n- Renovación: sin costo.\n- Duplicado por pérdida: consultar tarifas vigentes.\n\n5. OBSERVACIONES\n- La tarjeta de identidad NO es un documento de viaje internacional.\n- Para salida del país, los menores requieren pasaporte.",
      category: categories[1]._id,
      tags: ["tarjeta de identidad", "menores", "contraseña", "renovación"],
      createdBy: adminId,
    },
    {
      title: "Manual de Gestión de Quejas y Reclamos",
      summary: "Procedimiento para la recepción, clasificación, respuesta y seguimiento de quejas, reclamos y sugerencias de los ciudadanos.",
      content: "MANUAL DE GESTIÓN DE PQR (PETICIONES, QUEJAS Y RECLAMOS)\n\n1. CANALES DE RECEPCIÓN\n- Presencial: en la ventanilla de atención de cada Registraduría Municipal.\n- Escrito: cartas o formularios físicos.\n- Virtual: a través del portal web de la Registraduría (sección PQRS).\n- Telefónico: línea de atención al ciudadano.\n\n2. CLASIFICACIÓN\n- PETICIÓN: solicitud de información o servicio.\n- QUEJA: manifestación de inconformidad con la atención recibida.\n- RECLAMO: exigencia de corrección de un error en un trámite.\n- SUGERENCIA: propuesta de mejora.\n- FELICITACIÓN: reconocimiento por buen servicio.\n\n3. TIEMPOS DE RESPUESTA (Ley 1755 de 2015)\n- Peticiones generales: 15 días hábiles.\n- Peticiones de documentos: 10 días hábiles.\n- Quejas y reclamos: 15 días hábiles.\n\n4. PROCEDIMIENTO INTERNO\n4.1 Radicar la PQR en el sistema SISDOC.\n4.2 Asignar al área responsable según el tipo de solicitud.\n4.3 El responsable tiene 8 días hábiles para preparar la respuesta.\n4.4 El Delegado revisa y firma la respuesta.\n4.5 Notificar al ciudadano por el mismo canal que utilizó.\n\n5. SEGUIMIENTO\n- Toda PQR debe quedar cerrada en el sistema.\n- Las PQR con más de 10 días sin respuesta se escalan automáticamente al Delegado.",
      category: categories[4]._id,
      tags: ["peticiones", "quejas", "reclamos", "pqr", "respuesta"],
      createdBy: adminId,
    },
    {
      title: "Procedimiento de Inscripción de Testigos Electorales",
      summary: "Guía para la inscripción y acreditación de testigos electorales de los diferentes partidos y movimientos políticos.",
      content: "PROCEDIMIENTO: INSCRIPCIÓN DE TESTIGOS ELECTORALES\n\n1. ¿QUIÉNES PUEDEN SER TESTIGOS?\n- Ciudadanos colombianos mayores de 18 años.\n- Designados por un partido o movimiento político con personería jurídica.\n- No pueden ser candidatos ni jurados de votación.\n\n2. PROCESO DE INSCRIPCIÓN\n2.1 El partido político presenta a la Delegación Departamental el listado de testigos, al menos 15 días antes de las elecciones.\n2.2 El listado debe incluir: nombres, cédula, puesto de votación y mesa asignada.\n2.3 La Delegación verifica que los testigos no tengan inhabilidades.\n2.4 Se expide la credencial de testigo electoral con fotografía.\n\n3. FUNCIONES DEL TESTIGO\n- Presenciar el proceso de votación y escrutinio.\n- Verificar que el conteo de votos sea correcto.\n- Presentar reclamaciones por escrito ante los jurados.\n- No pueden interferir en el proceso ni manipular documentos electorales.\n\n4. RESTRICCIONES\n- Solo un testigo por partido por mesa de votación.\n- El testigo debe portar en todo momento la credencial visible.\n- No puede usar prendas alusivas a campañas políticas dentro del puesto de votación.",
      category: categories[2]._id,
      tags: ["testigos", "electoral", "partidos", "credencial", "inscripción"],
      createdBy: adminId,
    },
    {
      title: "Guía de Prevención de Fraude Documental",
      summary: "Herramientas para la detección de documentos de identidad fraudulentos o alterados.",
      content: "GUÍA DE PREVENCIÓN DE FRAUDE DOCUMENTAL\n\n1. ELEMENTOS DE SEGURIDAD DE LA CÉDULA FÍSICA\n- Microtexto: franjas con texto diminuto visible con lupa.\n- Imagen fantasma: fotografía del titular en baja opacidad.\n- Tinta reactiva a luz ultravioleta.\n- Holograma de seguridad con el escudo nacional.\n- Código QR que redirige a la validación en línea.\n\n2. SEÑALES DE ALTERACIÓN\n- Raspaduras o abrasiones en la superficie.\n- Diferencias en la tipografía del nombre o número.\n- Foto desalineada o con bordes irregulares.\n- Laminado burbujeante o mal adherido.\n- Colores diferentes al estándar oficial.\n\n3. VALIDACIÓN ELECTRÓNICA\n- Escanear el código QR con el lector autorizado.\n- En caso de duda, consultar en el SIR ingresando el NUIP.\n- La huella dactilar del portador debe coincidir con la del sistema AFIS.\n\n4. PROTOCOLO ANTE DOCUMENTO FRAUDULENTE\n- No devolver el documento al portador.\n- Informar discretamente al Delegado o al Registrador Municipal.\n- Si el portador intenta huir, no forcejear: activar botón de pánico o llamar a la Policía.\n- Registrar el incidente en el formato F-SEG-03.",
      category: categories[5]._id,
      tags: ["fraude", "documento falso", "seguridad", "validación", "afis"],
      createdBy: adminId,
    },
    {
      title: "Flujo de Trabajo: Notificación de Actos Administrativos",
      summary: "Procedimiento para la notificación formal de los actos administrativos emitidos por la Delegación Departamental del Cauca.",
      content: "FLUJO DE TRABAJO: NOTIFICACIÓN DE ACTOS ADMINISTRATIVOS\n\n1. TIPOS DE NOTIFICACIÓN\n- NOTIFICACIÓN PERSONAL: entrega directa al interesado en las instalaciones de la Delegación.\n- NOTIFICACIÓN POR AVISO: cuando no es posible la notificación personal; se publica en cartelera y se envía por correo certificado.\n- NOTIFICACIÓN POR EDICTO: para actos de contenido general; se publica en la página web.\n\n2. PROCEDIMIENTO DE NOTIFICACIÓN PERSONAL\n2.1 Citar al interesado mediante oficio escrito (plazo: 5 días hábiles para presentarse).\n2.2 Recibir al ciudadano, presentar el acto administrativo.\n2.3 Leer los recursos que proceden (reposición, apelación) y los plazos.\n2.4 El ciudadano firma la constancia de notificación.\n2.5 Si no se presenta, proceder a notificación por aviso.\n\n3. CÓMPUTO DE TÉRMINOS\n- Los términos empiezan a correr al día siguiente de la notificación.\n- Días hábiles (excluye sábados, domingos y festivos).\n\n4. ARCHIVO\n- Toda notificación debe archivarse con copia del acto administrativo y la constancia de notificación firmada.\n- Conservar por el tiempo establecido en las tablas de retención documental.",
      category: categories[6]._id,
      tags: ["notificación", "actos administrativos", "personal", "aviso", "edicto"],
      createdBy: adminId,
    },
    {
      title: "Manual de Uso de la Plataforma de Capacitación Virtual",
      summary: "Guía para que los funcionarios aprendan a navegar y usar la plataforma de Gestión del Conocimiento de la Delegación Cauca.",
      content: "MANUAL DE USO: PLATAFORMA DE GESTIÓN DEL CONOCIMIENTO\n\n1. ACCESO A LA PLATAFORMA\n- URL: accesible desde la intranet de la Delegación.\n- Credenciales: las mismas del correo institucional.\n- En caso de olvido de contraseña, usar la opción \"Recuperar credenciales\".\n\n2. SECCIONES PRINCIPALES\n- PANEL DE CONTROL: resumen de progreso personal.\n- DOCUMENTOS: acceso a manuales, normativas y procedimientos con buscador integrado.\n- VIDEOS: tutoriales en video sobre trámites frecuentes.\n- SIMULADOR: ejercicios interactivos para practicar sin riesgo.\n- MI PROGRESO: bitácora de aprendizaje.\n\n3. BUSCADOR\n- Ingresar palabras clave en la barra superior.\n- Los resultados se ordenan por relevancia.\n- Se pueden filtrar por categoría.\n\n4. SIMULADOR\n- Seleccionar una simulación de la lista.\n- Seguir los pasos indicados en cada pantalla.\n- El sistema retroalimenta si la respuesta es correcta.\n- Las simulaciones completadas quedan registradas en el progreso.\n\n5. SOPORTE TÉCNICO\n- Si encuentra errores en la plataforma, reportarlos al área de sistemas mediante el correo soporte.cauca@registraduria.gov.co.",
      category: categories[10]._id,
      tags: ["plataforma", "capacitación", "manual", "uso", "conocimiento"],
      createdBy: adminId,
    },
  ];
  const documents = await Document.insertMany(documentosData);
  console.log(`  ${documents.length} documentos creados`);

  console.log("Creando videos...");
  const videosData = [
    {
      title: "Cómo Registrar un Nacimiento en el SIR",
      description: "Tutorial paso a paso del proceso de inscripción de un registro civil de nacimiento en el Sistema de Información de Registro.",
      url: "https://videos.registraduria.gov.co/registro-nacimiento-sir",
      duration: "8:30",
      category: categories[0]._id,
    },
    {
      title: "Expedición de Cédula de Ciudadanía por Primera Vez",
      description: "Video explicativo del proceso completo de enrolamiento para jóvenes que solicitan su primera cédula.",
      url: "https://videos.registraduria.gov.co/cedula-primera-vez",
      duration: "12:15",
      category: categories[1]._id,
    },
    {
      title: "Inscripción de Cédulas para Votación",
      description: "Explicación del proceso de inscripción de ciudadanos en los puestos de votación durante el calendario electoral.",
      url: "https://videos.registraduria.gov.co/inscripcion-cedulas",
      duration: "6:45",
      category: categories[2]._id,
    },
    {
      title: "Atención Diferencial a Comunidades Indígenas",
      description: "Protocolo de atención a ciudadanos de comunidades indígenas del Cauca, incluyendo uso del formato diferencial.",
      url: "https://videos.registraduria.gov.co/atencion-indigena",
      duration: "15:00",
      category: categories[4]._id,
    },
    {
      title: "Seguridad de la Información para Funcionarios",
      description: "Capacitación sobre el manejo seguro de datos personales, contraseñas y políticas de confidencialidad.",
      url: "https://videos.registraduria.gov.co/seguridad-informacion",
      duration: "10:20",
      category: categories[5]._id,
    },
    {
      title: "Cómo Detectar una Cédula Falsa",
      description: "Aprenda a identificar los elementos de seguridad de la cédula colombiana y detectar documentos fraudulentos.",
      url: "https://videos.registraduria.gov.co/deteccion-fraude",
      duration: "9:10",
      category: categories[5]._id,
    },
    {
      title: "Uso del Sistema AFIS para Verificación de Identidad",
      description: "Demostración del sistema Automatizado de Identificación dactilar para verificar la identidad de los ciudadanos.",
      url: "https://videos.registraduria.gov.co/uso-afis",
      duration: "11:40",
      category: categories[9]._id,
    },
    {
      title: "Trámite de Registro Civil de Defunción",
      description: "Guía visual para el correcto registro de defunciones y casos especiales como fallecidos no identificados.",
      url: "https://videos.registraduria.gov.co/registro-defuncion",
      duration: "7:55",
      category: categories[0]._id,
    },
    {
      title: "Designación y Capacitación de Jurados de Votación",
      description: "Proceso de selección, notificación y capacitación de ciudadanos que ejercerán como jurados en las elecciones.",
      url: "https://videos.registraduria.gov.co/jurados-votacion",
      duration: "14:30",
      category: categories[2]._id,
    },
    {
      title: "Inducción para Nuevos Funcionarios de la Registraduría",
      description: "Video de bienvenida que explica la estructura organizacional y los deberes de los funcionarios de la Delegación Cauca.",
      url: "https://videos.registraduria.gov.co/induccion-funcionarios",
      duration: "18:00",
      category: categories[10]._id,
    },
  ];
  const videos = await Video.insertMany(videosData);
  console.log(`  ${videos.length} videos creados`);

  console.log("Creando simulaciones...");
  const simulacionesData = [
    {
      title: "Simulación: Registro Civil de Nacimiento",
      description: "Practique el proceso completo de inscripción de un nacimiento en el SIR, desde la recepción de documentos hasta la impresión del folio.",
      category: categories[0]._id,
      difficulty: "basico",
      steps: [
        { order: 1, title: "Recepción de Documentos", instruction: "Un ciudadano llega a la ventanilla con un certificado de nacido vivo para registrar a su hijo recién nacido. ¿Cuál es el primer paso?", fieldLabel: "Primer paso", fieldType: "select", options: ["Pedir la cédula de los padres", "Verificar que el certificado esté completo y legible", "Llamar al Delegado", "Pedir dinero por el trámite"], correctAnswer: "Verificar que el certificado esté completo y legible" },
        { order: 2, title: "Confirmar Identidad", instruction: "El certificado está completo. Ahora debe confirmar la identidad de los padres. ¿Qué documentos solicita?", fieldLabel: "Documentos de los padres", fieldType: "text", options: null, correctAnswer: "cédula de ciudadanía" },
        { order: 3, title: "Ingresar al SIR", instruction: "Abra el Sistema de Información de Registro (SIR). ¿Qué módulo debe seleccionar?", fieldLabel: "Módulo del SIR", fieldType: "select", options: ["Identificación", "Registro Civil", "Electoral", "Consultas"], correctAnswer: "Registro Civil" },
        { order: 4, title: "Tipo de Registro", instruction: "Dentro del módulo de Registro Civil, seleccione el tipo de registro correcto.", fieldLabel: "Tipo de registro", fieldType: "select", options: ["Nacimiento", "Matrimonio", "Defunción"], correctAnswer: "Nacimiento" },
        { order: 5, title: "Diligenciar Datos", instruction: "Complete los campos obligatorios. ¿Cuál es el dato más importante para evitar duplicados?", fieldLabel: "Dato clave", fieldType: "text", options: null, correctAnswer: "nombres y apellidos" },
        { order: 6, title: "Validación del Sistema", instruction: "Después de ingresar los datos, el sistema muestra una alerta: 'Verificación de duplicados completada. Sin coincidencias.' ¿Qué significa?", fieldLabel: "Significado", fieldType: "select", options: ["Hubo un error", "No existe un registro previo con los mismos datos", "El registro ya existe", "Debe reiniciar el sistema"], correctAnswer: "No existe un registro previo con los mismos datos" },
        { order: 7, title: "Impresión del Folio", instruction: "El registro ha sido validado. Proceda a imprimir el certificado. ¿A quién entrega la copia?", fieldLabel: "Destinatario de la copia", fieldType: "select", options: ["Al Delegado", "A los declarantes (padres)", "Al archivo de la Registraduría", "Al hospital"], correctAnswer: "A los declarantes (padres)" },
      ],
    },
    {
      title: "Simulación: Expedición de Cédula por Primera Vez",
      description: "Simule el enrolamiento de un joven de 18 años que solicita su cédula de ciudadanía por primera vez, incluyendo captura biométrica y validación.",
      category: categories[1]._id,
      difficulty: "intermedio",
      steps: [
        { order: 1, title: "Verificar Documentos", instruction: "Un joven de 18 años llega con su registro civil de nacimiento. ¿Qué más necesita para iniciar el trámite?", fieldLabel: "Documento adicional", fieldType: "select", options: ["Pasaporte", "Foto 3x4 fondo blanco", "Libreta militar", "Certificado de estudio"], correctAnswer: "Foto 3x4 fondo blanco" },
        { order: 2, title: "Validar Registro Civil", instruction: "Verifique el registro civil en el SIR. ¿Qué dato debe coincidir exactamente?", fieldLabel: "Dato a verificar", fieldType: "select", options: ["Dirección", "Nombres y fecha de nacimiento", "Color de ojos", "Estatura"], correctAnswer: "Nombres y fecha de nacimiento" },
        { order: 3, title: "Captura de Huellas", instruction: "Proceda a tomar las huellas dactilares en el sistema AFIS. ¿Cuántas huellas se capturan?", fieldLabel: "Número de huellas", fieldType: "select", options: ["2", "5", "10", "1"], correctAnswer: "10" },
        { order: 4, title: "Fotografía Digital", instruction: "Tome la fotografía digital del ciudadano. ¿Qué tipo de fondo debe tener?", fieldLabel: "Fondo de la foto", fieldType: "text", options: null, correctAnswer: "blanco" },
        { order: 5, title: "Captura de Firma", instruction: "Solicite al ciudadano que firme en el pad de captura. ¿Qué característica debe cumplir la firma?", fieldLabel: "Característica", fieldType: "select", options: ["Debe ser igual a la del registro civil", "Debe ser legible", "No importa", "Debe ser en mayúsculas"], correctAnswer: "Debe ser legible" },
        { order: 6, title: "Generar Comprobante", instruction: "El sistema genera el comprobante de trámite. ¿Qué información debe dar al ciudadano?", fieldLabel: "Información para el ciudadano", fieldType: "select", options: ["La cédula está lista ya", "Entrega en 15 días hábiles con el comprobante", "Vuelva mañana", "No necesita más información"], correctAnswer: "Entrega en 15 días hábiles con el comprobante" },
      ],
    },
    {
      title: "Simulación: Inscripción Electoral",
      description: "Practique el proceso de inscripción de un ciudadano en el puesto de votación, verificando requisitos y registrando en el sistema electoral.",
      category: categories[2]._id,
      difficulty: "basico",
      steps: [
        { order: 1, title: "Verificar Cédula", instruction: "Un ciudadano presenta su cédula para inscribirse. ¿Qué tipo de cédula es válida?", fieldLabel: "Cédula válida", fieldType: "select", options: ["Amarilla con hologramas", "Digital", "Ambas son válidas", "Solo la física"], correctAnswer: "Ambas son válidas" },
        { order: 2, title: "Consultar Inscripción Actual", instruction: "Consulte en el sistema si el ciudadano ya está inscrito en otro puesto. El sistema muestra: 'Inscrito en Puesto 03, Municipio de Popayán'. ¿Qué hace?", fieldLabel: "Acción a tomar", fieldType: "select", options: ["No hacer nada", "Actualizar la inscripción al nuevo puesto", "Rechazar la solicitud", "Llamar a la Policía"], correctAnswer: "Actualizar la inscripción al nuevo puesto" },
        { order: 3, title: "Seleccionar Puesto", instruction: "El ciudadano vive en el barrio La Esmeralda. ¿Qué puesto le asigna?", fieldLabel: "Criterio de asignación", fieldType: "select", options: ["El más cercano a su residencia", "Cualquiera", "El del centro", "Donde haya menos gente"], correctAnswer: "El más cercano a su residencia" },
        { order: 4, title: "Confirmar Registro", instruction: "El sistema confirma la inscripción. ¿Qué entrega al ciudadano?", fieldLabel: "Documento a entregar", fieldType: "select", options: ["Nada", "Comprobante de inscripción impreso", "La cédula nueva", "Una carta"], correctAnswer: "Comprobante de inscripción impreso" },
        { order: 5, title: "Informar Fechas", instruction: "El ciudadano pregunta cuándo son las elecciones. ¿Qué responde?", fieldLabel: "Respuesta correcta", fieldType: "select", options: ["No sé", "Consulte el calendario electoral publicado en la página web de la Registraduría", "Mañana", "No hay elecciones"], correctAnswer: "Consulte el calendario electoral publicado en la página web de la Registraduría" },
      ],
    },
    {
      title: "Simulación: Detección de Documento Fraudulento",
      description: "Aprenda a identificar una cédula de ciudadanía falsa utilizando las herramientas de validación disponibles en la Delegación.",
      category: categories[5]._id,
      difficulty: "avanzado",
      steps: [
        { order: 1, title: "Inspección Visual", instruction: "Un ciudadano presenta una cédula. Al inspeccionarla visualmente, nota que los colores se ven diferentes al estándar. ¿Qué hace?", fieldLabel: "Acción inicial", fieldType: "select", options: ["Ignorarlo", "Devolver la cédula y continuar", "Examinar más elementos de seguridad", "Llamar a la prensa"], correctAnswer: "Examinar más elementos de seguridad" },
        { order: 2, title: "Verificar Microtexto", instruction: "Use una lupa para revisar el microtexto en la cédula. ¿Qué debe ver?", fieldLabel: "Microtexto esperado", fieldType: "select", options: ["Texto diminuto legible con aumento", "Nada", "Puntos aleatorios", "Solo líneas"], correctAnswer: "Texto diminuto legible con aumento" },
        { order: 3, title: "Luz Ultravioleta", instruction: "Exponga la cédula a luz ultravioleta. ¿Qué elemento de seguridad debería ser visible?", fieldLabel: "Elemento UV", fieldType: "select", options: ["Tinta reactiva con el escudo nacional", "Nada", "Solo el número", "Solo la foto"], correctAnswer: "Tinta reactiva con el escudo nacional" },
        { order: 4, title: "Escanear Código QR", instruction: "Escanee el código QR de la cédula. El sistema muestra 'Documento no encontrado en la base de datos'. ¿Qué significa?", fieldLabel: "Interpretación", fieldType: "select", options: ["Error del sistema", "El documento probablemente es fraudulento", "Intente de nuevo", "El QR está dañado"], correctAnswer: "El documento probablemente es fraudulento" },
        { order: 5, title: "Activar Protocolo", instruction: "Ha confirmado que la cédula es fraudulenta. ¿Cuál es el procedimiento correcto?", fieldLabel: "Protocolo", fieldType: "select", options: ["Devolver el documento en silencio", "Retener el documento e informar discretamente al Delegado", "Gritar al ciudadano", "No hacer nada"], correctAnswer: "Retener el documento e informar discretamente al Delegado" },
      ],
    },
    {
      title: "Simulación: Atención a Víctimas del Conflicto",
      description: "Simule la atención de una persona registrada como víctima del conflicto armado que solicita el duplicado gratuito de su cédula.",
      category: categories[11]._id,
      difficulty: "intermedio",
      steps: [
        { order: 1, title: "Recibir al Ciudadano", instruction: "Una persona se acerca a la ventanilla y se identifica como víctima del conflicto armado. Solicita un duplicado de cédula. ¿Cuál es la actitud correcta?", fieldLabel: "Actitud correcta", fieldType: "select", options: ["Trato respetuoso y sensible", "Trato normal sin distinción", "Remitirlo a otra oficina", "Pedir que vuelva otro día"], correctAnswer: "Trato respetuoso y sensible" },
        { order: 2, title: "Verificar Inclusión en RUV", instruction: "Consulte el Registro Único de Víctimas. La persona SÍ está incluida. ¿Qué implica esto para el trámite?", fieldLabel: "Implicación", fieldType: "select", options: ["No cambia nada", "El trámite es gratuito", "El trámite es más costoso", "No se puede atender"], correctAnswer: "El trámite es gratuito" },
        { order: 3, title: "Solicitar Documentos", instruction: "¿Qué documento debe presentar la persona para el duplicado de cédula?", fieldLabel: "Documento requerido", fieldType: "select", options: ["Registro civil y denuncia por pérdida", "Solo el carné de víctima", "Nada", "Pasaporte"], correctAnswer: "Registro civil y denuncia por pérdida" },
        { order: 4, title: "Realizar Enrolamiento", instruction: "Proceda con el enrolamiento. ¿El trámite es diferente al de un ciudadano no víctima?", fieldLabel: "Diferencia en el trámite", fieldType: "select", options: ["Sí, es completamente distinto", "No, es el mismo proceso pero sin costo", "No se hace enrolamiento", "Sí, se saltan pasos"], correctAnswer: "No, es el mismo proceso pero sin costo" },
        { order: 5, title: "Finalizar Atención", instruction: "El trámite está listo. ¿Qué información adicional puede ser útil para la persona?", fieldLabel: "Información adicional", fieldType: "select", options: ["Nada más", "Informar que todos los trámites de identificación son gratuitos para víctimas del conflicto", "Pedir una donación", "Decir que no vuelva"], correctAnswer: "Informar que todos los trámites de identificación son gratuitos para víctimas del conflicto" },
      ],
    },
  ];
  const simulations = await Simulation.insertMany(simulacionesData);
  console.log(`  ${simulations.length} simulaciones creadas`);

  console.log("Creando progreso de ejemplo...");
  const someUsers = funcionarios.slice(0, 15);
  for (const user of someUsers) {
    const docsRandom = documents.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 10) + 3);
    const vidsRandom = videos.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 6) + 1);
    const simsRandom = simulations.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 4) + 1);

    await UserProgress.create({
      user: user._id,
      documentsViewed: docsRandom.map((d) => d._id),
      videosWatched: vidsRandom.map((v) => v._id),
      simulationsCompleted: simsRandom.map((s) => s._id),
      searchHistory: [
        { query: "cédula", timestamp: new Date(Date.now() - Math.random() * 30 * 86400000) },
        { query: "registro civil nacimiento", timestamp: new Date(Date.now() - Math.random() * 15 * 86400000) },
        { query: "AFIS", timestamp: new Date() },
      ],
      lastAccess: new Date(),
    });
  }
  console.log(`  Progreso creado para 15 funcionarios`);

  console.log("Recreando índices de búsqueda...");
  await Document.createIndexes();
  console.log("  Índices creados");

  console.log("\n=== SEED COMPLETADO EXITOSAMENTE ===");
  console.log("Credenciales de prueba:");
  console.log("  Admin: admin@registraduria.gov.co / registraduria2024");
  console.log("  Funcionario: funcionario001@registraduria.gov.co / registraduria2024");
  console.log("  (Todos los 119 funcionarios usan la misma contraseña)");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error en seed:", err);
  process.exit(1);
});
