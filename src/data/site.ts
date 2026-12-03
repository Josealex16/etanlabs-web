/**
 * ÚNICA fuente de datos del sitio: textos, enlaces, cifras, servicios, casos, método y preguntas.
 * Todo lo que aparece en la página y en el JSON-LD sale de aquí.
 */

const WHATSAPP_NUMBER = '51000000000'; // PROVISIONAL: reemplazar por el número real (solo dígitos, con código de país)
const WHATSAPP_DISPLAY = '+51 000 000 000'; // PROVISIONAL: texto visible del número
const WHATSAPP_MESSAGE = 'Hola, quiero conversar sobre un proyecto con Etan Labs.';

export const site = {
  name: 'Etan Labs',
  url: 'https://etanlabs.com',
  domain: 'etanlabs.com',
  locale: 'es-PE',
  ogLocale: 'es_PE',
  foundingYear: '2004',
  title: 'Etan Labs | Software a medida y automatización con IA, Perú',
  description:
    'Consultoría tecnológica, desarrollo de software a medida y automatización con inteligencia artificial en Perú. Más de 20 años y 400 clientes.',
  ogImage: {
    path: '/og.png',
    width: 1200,
    height: 630,
    alt: 'Etan Labs: software que trabaja mientras su empresa avanza. Consultoría tecnológica, software a medida y automatización con IA en Perú.',
  },
  logoPath: '/apple-touch-icon.png',
  themeColor: { oscuro: '#0B0C0E', claro: '#F1EEE8' },
  knowsAbout: [
    'Consultoría tecnológica',
    'Desarrollo de software a medida',
    'Automatización con inteligencia artificial',
    'Integración de sistemas',
    'Análisis de datos',
  ],
} as const;

export const whatsapp = {
  number: WHATSAPP_NUMBER,
  display: WHATSAPP_DISPLAY,
  message: WHATSAPP_MESSAGE,
  url: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`,
  /** Nombre accesible: incluye el texto visible y avisa de la pestaña nueva. */
  label: (visible: string) => `${visible}. Se abre en una pestaña nueva`,
  /** Glifo oficial de WhatsApp (viewBox 0 0 24 24). */
  path: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z',
};

/** Escenas del recorrido, en orden. `hash` es el ancla; `nav` el rótulo del dial. */
export const scenes = [
  { id: 'tesis', nav: 'Tesis' },
  { id: 'servicios', nav: 'Qué hacemos' },
  { id: 'casos', nav: 'Casos' },
  { id: 'metodo', nav: 'Método' },
  { id: 'trayectoria', nav: 'Trayectoria' },
  { id: 'preguntas', nav: 'Preguntas' },
  { id: 'contacto', nav: 'Contacto' },
] as const;

export const tesis = {
  titular: 'Software que trabaja mientras su empresa avanza.',
  apoyo:
    'Consultoría tecnológica, desarrollo a medida y automatización con inteligencia artificial. Desde 2004.',
  accion: 'Escríbanos por WhatsApp',
};

export const servicios = {
  titulo: 'Qué hacemos',
  items: [
    {
      nombre: 'Consultoría tecnológica',
      descripcion:
        'Diagnóstico de procesos y arquitectura. Le decimos qué automatizar, qué comprar y qué no tocar.',
      entregables: ['diagnóstico de procesos', 'hoja de ruta tecnológica', 'evaluación de proveedores'],
    },
    {
      nombre: 'Software a medida',
      descripcion:
        'Plataformas web, móviles e integraciones construidas para su operación, no adaptadas de un molde.',
      entregables: ['plataformas web', 'aplicaciones móviles', 'portales de clientes'],
    },
    {
      nombre: 'Automatización con IA',
      descripcion:
        'Agentes que leen documentos, atienden clientes y ejecutan tareas repetitivas con supervisión humana.',
      entregables: ['agentes de atención', 'lectura de documentos', 'flujos de aprobación'],
    },
    {
      nombre: 'Datos e integración',
      descripcion:
        'Conectamos ERP, sistemas heredados y hojas de cálculo en una sola fuente confiable.',
      entregables: ['integración con ERP y CRM', 'tableros de control', 'migración de sistemas heredados'],
    },
  ],
};

/** CASOS DE EJEMPLO: son ficticios. Reemplazar por clientes reales antes de publicar. */
export const casos = {
  titulo: 'Casos',
  items: [
    { nombre: 'Andina Cargo', sector: 'logística', hizo: 'Lectura automática de guías y documentos aduaneros.', cifra: '4 horas', resultado: 'despacho de 3 días a 4 horas' },
    { nombre: 'Clínica Altavida', sector: 'salud', hizo: 'Agendamiento y recordatorios por WhatsApp con agentes de IA.', cifra: '38 %', resultado: 'menos citas perdidas' },
    { nombre: 'Cooperativa Sumaq', sector: 'finanzas', hizo: 'Evaluación crediticia asistida.', cifra: '15 min', resultado: 'respuesta de 48 horas a 15 minutos' },
    { nombre: 'Valle Verde Agroexport', sector: 'agroindustria', hizo: 'Pronóstico de cosecha y trazabilidad por lote.', cifra: '21 %', resultado: 'menos merma' },
    { nombre: 'Distribuidora Qori', sector: 'retail', hizo: 'Conciliación automática de 14 000 facturas al mes.', cifra: '2 días', resultado: 'para el cierre contable' },
    { nombre: 'Minera Apu Norte', sector: 'minería', hizo: 'Mantenimiento predictivo de flota.', cifra: '31 %', resultado: 'menos paradas no programadas' },
  ],
};

export const metodo = {
  titulo: 'Método',
  pasos: [
    { nombre: 'Diagnóstico', detalle: 'Dos semanas' },
    { nombre: 'Diseño', detalle: 'Arquitectura y prototipo antes de construir' },
    { nombre: 'Construcción por entregas', detalle: 'Entregas parciales cada dos semanas' },
    { nombre: 'Operación y mejora continua', detalle: 'Soporte, monitoreo y evolución' },
  ],
};

export const trayectoria = {
  titulo: 'Trayectoria',
  cifras: [
    { prefijo: 'Más de', valor: '20', texto: 'años en el mercado' },
    { prefijo: 'Más de', valor: '400', texto: 'clientes en todo el Perú' },
    { prefijo: '', valor: '9 de 10', texto: 'clientes vuelven con un segundo proyecto' },
  ],
};

export const preguntas = {
  titulo: 'Preguntas frecuentes',
  items: [
    {
      pregunta: '¿Qué tipo de empresas atienden?',
      respuesta:
        'Medianas y grandes empresas en todo el Perú: logística, salud, finanzas, agroindustria, retail y minería. También instituciones que necesitan modernizar sistemas heredados.',
    },
    {
      pregunta: '¿Cuánto demora un proyecto?',
      respuesta:
        'El diagnóstico toma dos semanas. Una primera automatización en producción suele tardar de 4 a 8 semanas; una plataforma a medida, de 3 a 6 meses, con entregas parciales cada dos semanas.',
    },
    {
      pregunta: '¿Qué procesos se pueden automatizar con inteligencia artificial?',
      respuesta:
        'Lectura y clasificación de documentos, atención de consultas por WhatsApp y correo, conciliaciones contables, evaluación de solicitudes, pronósticos de demanda y mantenimiento predictivo.',
    },
    {
      pregunta: '¿La IA reemplaza a mi equipo?',
      respuesta:
        'No. Diseñamos automatizaciones con supervisión humana: el sistema hace el trabajo repetitivo y su equipo revisa, decide y atiende las excepciones.',
    },
    {
      pregunta: '¿Trabajan con los sistemas que ya tengo?',
      respuesta:
        'Sí. Integramos ERP, CRM, sistemas heredados y hojas de cálculo; no pedimos reemplazar lo que funciona.',
    },
    {
      pregunta: '¿Cómo protegen mis datos?',
      respuesta:
        'Los datos permanecen en la infraestructura que usted elija, con accesos por rol, cifrado y acuerdos de confidencialidad desde el primer día.',
    },
    {
      pregunta: '¿Cómo empezamos?',
      respuesta:
        'Escríbanos por WhatsApp. En una primera conversación de 30 minutos identificamos el proceso con mayor retorno y le proponemos un diagnóstico.',
    },
  ],
};

export const contacto = {
  titular: 'Cuéntenos qué proceso le quita más tiempo.',
  accion: 'Escríbanos por WhatsApp',
};
