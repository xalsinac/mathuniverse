// =============================================================================
// CATÁLOGO EDITORIAL — 10 · MATH STORIES (DIVULGACIÓN, HISTORIA Y CULTURA)
// =============================================================================

export type StorySectionId = 'biografias' | 'hitos' | 'breves';

export type StoryArtworkId =
  | 'galois'
  | 'ada'
  | 'hipatia'
  | 'pi'
  | 'konigsberg'
  | 'ramanujan'
  | 'nobel'
  | 'equis'
  | 'cero';

export interface StoryBridge {
  orbitLabel: string;
  title: string;
  href: string;
  external?: boolean;
}

export interface MathStory {
  id: string;
  slug: string;
  section: StorySectionId;
  rubric: string;
  yearLabel: string;
  sortYear: number;
  place: string;
  title: string;
  subtitle: string;
  excerpt: string;
  openingParagraph: string;
  readMinutes: number;
  featured?: boolean;
  status: 'live' | 'soon';
  artwork: StoryArtworkId;
  bridge?: StoryBridge;
}

export interface StorySectionMeta {
  id: StorySectionId;
  roman: string;
  title: string;
  tagline: string;
}

export const STORY_SECTIONS: StorySectionMeta[] = [
  {
    id: 'biografias',
    roman: 'I',
    title: 'Biografías y Vidas',
    tagline: 'Personas que miraron un problema conocido y encontraron un lenguaje nuevo.',
  },
  {
    id: 'hitos',
    roman: 'II',
    title: 'Hitos, Problemas e Ideas',
    tagline: 'Un polígono de 96 lados y un paseo dominical que cambiaron la ciencia.',
  },
  {
    id: 'breves',
    roman: 'III',
    title: 'Mitos y Breves',
    tagline: 'Notas de cuaderno en dos minutos: curiosidades, símbolos y leyendas.',
  },
];

export const mathStories: MathStory[] = [
  {
    id: 'galois-duelo',
    slug: 'galois-duelo',
    section: 'biografias',
    rubric: 'Crónica de portada',
    yearLabel: '1832',
    sortYear: 1832,
    place: 'París',
    title: 'Évariste Galois y la noche antes del duelo',
    subtitle: 'Simetría y ecuaciones que no tienen fórmula',
    excerpt:
      'Con apenas veinte años y pocas horas antes de enfrentarse a una pistola al amanecer, Galois dejó garabateado en los márgenes de una carta el nacimiento de la teoría de grupos.',
    openingParagraph:
      'En la madrugada del 30 de mayo de 1832, en una habitación humilde del sur de París, la pluma de Évariste Galois corría más deprisa que su propia calma. Entre tachones, nombres de ecuaciones y un angustioso «no tengo tiempo» repetido en el margen, aquel joven de veinte años no solo estaba intentando cerrar la pregunta de por qué no existe una fórmula general para ecuaciones de grado cinco: estaba inventando el idioma matemático con el que hoy describimos la simetría de los cristales, la criptografía y la física de partículas.',
    readMinutes: 5,
    featured: true,
    status: 'live',
    artwork: 'galois',
    bridge: {
      orbitLabel: 'Math Academy',
      title: 'De dónde sale la fórmula cuadrática',
      href: '/academy/algebra/formula-cuadratica',
    },
  },
  {
    id: 'hipatia-alejandria',
    slug: 'hipatia-alejandria',
    section: 'biografias',
    rubric: 'Alejandría · Geometría',
    yearLabel: '415 d.C.',
    sortYear: 415,
    place: 'Alejandría',
    title: 'Hipatia de Alejandría y las curvas del cono',
    subtitle: 'Cómo un único corte dio nombre a órbitas y antenas',
    excerpt:
      'Filósofa, astrónoma y maestra en el corazón intelectual del Mediterráneo, Hipatia convirtió los tratados de Apolonio sobre elipses, parábolas e hipérbolas en un texto legible para generaciones.',
    openingParagraph:
      'Imagina sujetar un cono perfecto de madera y cortarlo con una hoja plana cambiando ligeramente la inclinación. Un ángulo quieto dibuja una circunferencia; inclinarlo un poco más la estira en una elipse; seguir girando abre una parábola infinita o dos ramas gemelas llamadas hipérbola. Quince siglos antes de que Kepler comprendiera las órbitas planetarias, Hipatia ya enseñaba en Alejandría a ver aquellas curvas como hermanas nacidas de una sola figura.',
    readMinutes: 5,
    status: 'live',
    artwork: 'hipatia',
    bridge: {
      orbitLabel: 'Math Simulator',
      title: 'Secciones cónicas 3D interactivas',
      href: '/simulator/secciones-conicas-3d',
    },
  },
  {
    id: 'ada-lovelace',
    slug: 'ada-lovelace',
    section: 'biografias',
    rubric: 'Londres · Computación',
    yearLabel: '1843',
    sortYear: 1843,
    place: 'Londres',
    title: 'Ada Lovelace y el primer algoritmo sin ordenador',
    subtitle: 'La Nota G y el salto de calcular números a tejer ideas',
    excerpt:
      'Un siglo antes del primer transistor, Ada vio que la máquina analítica de Babbage no solo servía para hacer cuentas: podía manipular símbolos, música y reglas lógicas.',
    openingParagraph:
      'Cuando Ada Lovelace tradujo una conferencia sobre la máquina analítica de Charles Babbage, añadió un apéndice tres veces más largo que el texto original. En la célebre Nota G escribió la primera tabla de instrucciones con bucles y variables pensada para ejecutarse en un mecanismo que todavía no existía. Pero su intuición más brillante fue comprender que una máquina capaz de combinar números según reglas exactas podría, algún día, componer piezas musicales o estudiar patrones complejos.',
    readMinutes: 5,
    status: 'live',
    artwork: 'ada',
    bridge: {
      orbitLabel: 'Math World',
      title: 'Cómo adivina Spotify o Netflix tus gustos',
      href: '/world/recomendadores-ia',
    },
  },
  {
    id: 'ramanujan-1729',
    slug: 'ramanujan-1729',
    section: 'biografias',
    rubric: 'Cambridge · Números',
    yearLabel: '1919',
    sortYear: 1919,
    place: 'Cambridge',
    title: 'Ramanujan y el taxi número 1729',
    subtitle: 'Un número «aburrido» que escondía dos sumas de cubos',
    excerpt:
      'En una visita de hospital en Londres, G. H. Hardy comentó que había llegado en el taxi 1729. La respuesta instantánea de Ramanujan convirtió aquella matrícula en leyenda matemática.',
    openingParagraph:
      'Hardy entró en la habitación buscando conversación ligera y confesó que su taxi llevaba un número bastante soso: 1729. Ramanujan, casi sin parpadear desde la cama, le corrigió con una sonrisa: «No, es un número muy interesante; es el menor entero positivo que se puede expresar como suma de dos cubos de dos maneras distintas». Tenía razón: 1³ + 12³ y 9³ + 10³ suman exactamente 1729.',
    readMinutes: 5,
    status: 'live',
    artwork: 'ramanujan',
    bridge: {
      orbitLabel: 'Math Academy',
      title: 'La suma de Gauss y los impares',
      href: '/academy/fundamentos/suma-gauss-impares',
    },
  },
  {
    id: 'carrera-por-pi',
    slug: 'carrera-por-pi',
    section: 'hitos',
    rubric: 'Siracusa · Constantes',
    yearLabel: '250 a.C.',
    sortYear: -250,
    place: 'Siracusa',
    title: 'La carrera por π: de los 96 lados de Arquímedes a los superordenadores',
    subtitle: 'Atrapar un círculo entre dos polígonos',
    excerpt:
      'Sin calculadoras ni decimales modernos, Arquímedes encerró al número π entre dos fracciones exactas doblando hexágonos hasta llegar a polígonos de 96 lados.',
    openingParagraph:
      '¿Cómo mides la longitud de una curva si solo sabes trazar segmentos rectos? La jugada maestra de Arquímedes fue encerrar el círculo como si fuera un sándwich: un polígono regular por dentro, siempre un poco más corto, y otro por fuera, siempre un poco más largo. Partió de un hexágono, dobló sus lados cuatro veces hasta llegar a 96 y acotó π entre 223/71 y 22/7, una precisión que tardó siglos en superarse.',
    readMinutes: 5,
    status: 'live',
    artwork: 'pi',
    bridge: {
      orbitLabel: 'Math Simulator',
      title: 'La esencia de π en 3D',
      href: '/simulator/esencia-de-pi-3d',
    },
  },
  {
    id: 'puentes-konigsberg',
    slug: 'puentes-konigsberg',
    section: 'hitos',
    rubric: 'Königsberg · Grafos',
    yearLabel: '1736',
    sortYear: 1736,
    place: 'Königsberg',
    title: 'Los 7 puentes de Königsberg: el paseo que fundó los grafos',
    subtitle: 'De un acertijo vecinal al algoritmo de Google Maps',
    excerpt:
      'Los habitantes se retaban a cruzar sus siete puentes sobre el río Pregel sin repetir ninguno. Euler borró el mapa entero, dejó solo puntos y rayas, y resolvió el misterio.',
    openingParagraph:
      'En el siglo XVIII, el río Pregel dividía la ciudad de Königsberg en cuatro zonas unidas por siete puentes. Durante años circularon apuestas sobre si existía un paseo capaz de cruzarlos todos exactamente una vez. En 1736, Leonhard Euler se dio cuenta de que las distancias, las casas y la forma de las islas no importaban en absoluto: bastaba dibujar cada orilla como un punto y cada puente como una línea. Con ese dibujo minimalista acababa de nacer la teoría de grafos.',
    readMinutes: 5,
    status: 'live',
    artwork: 'konigsberg',
    bridge: {
      orbitLabel: 'Math World',
      title: 'Cómo calcula Google Maps el camino corto',
      href: '/world/mapas-camino-corto',
    },
  },
  {
    id: 'mito-nobel',
    slug: 'mito-nobel',
    section: 'breves',
    rubric: 'Mito desmontado',
    yearLabel: '1936',
    sortYear: 1936,
    place: 'Oslo · Zúrich',
    title: '¿De verdad existe un Premio Nobel de Matemáticas?',
    subtitle: 'Medalla Fields, Premio Abel y una vieja leyenda romántica',
    excerpt:
      'La historia de un supuesto rival amoroso de Alfred Nobel es un mito muy repetido. La razón real era mucho más práctica: Nobel buscaba premios de impacto industrial inmediato.',
    openingParagraph:
      'Casi todo el mundo ha oído alguna vez la versión picante según la cual no hay Nobel de Matemáticas por culpa de un lío sentimental con un matemático sueco. Los historiadores lo desmienten desde hace décadas: Alfred Nobel premió disciplinas directamente ligadas a inventos e impacto práctico como la física, la química o la medicina. Para cubrir ese hueco nacieron la Medalla Fields (1936, otorgada cada cuatro años a menores de 40) y el Premio Abel (2003).',
    readMinutes: 4,
    status: 'live',
    artwork: 'nobel',
    bridge: {
      orbitLabel: 'Math Gaming',
      title: 'El Dilema del Prisionero (teoría de juegos)',
      href: '/craft/dilema-prisionero',
    },
  },
  {
    id: 'origen-letra-x',
    slug: 'origen-letra-x',
    section: 'breves',
    rubric: 'Historia de un símbolo',
    yearLabel: '1637',
    sortYear: 1637,
    place: 'Bagdad · Leiden',
    title: '¿Por qué llamamos «x» a lo desconocido?',
    subtitle: 'Un viaje lingüístico desde «al-shay» hasta la imprenta de Descartes',
    excerpt:
      'De la palabra árabe para «la cosa» a una letra cómoda para los tipógrafos franceses del siglo XVII: la incógnita más famosa del mundo es un accidente de traducción.',
    openingParagraph:
      'En los tratados medievales de álgebra escritos en Bagdad, lo desconocido se llamaba simplemente «al-shay», es decir, «la cosa». Al traducirse al castellano antiguo en Toledo, aquel sonido inicial se escribió con la letra «x» (de pronunciación parecida a la «sh» inglesa). Siglos después, en 1637, René Descartes consolidó el hábito en su Geometría usando a, b, c para lo conocido y x, y, z para lo desconocido.',
    readMinutes: 4,
    status: 'live',
    artwork: 'equis',
    bridge: {
      orbitLabel: 'Math Academy',
      title: 'Identidades notables paso a paso',
      href: '/academy/algebra/identidades-notables',
    },
  },
  {
    id: 'viaje-del-cero',
    slug: 'viaje-del-cero',
    section: 'breves',
    rubric: 'El número imposible',
    yearLabel: '628 d.C.',
    sortYear: 628,
    place: 'Bhinmal · Pisa',
    title: 'El cero que tardó siglos en cruzar Europa',
    subtitle: 'De la India de Brahmagupta a las cuentas de Fibonacci',
    excerpt:
      'Hoy parece obvio, pero operar con «la nada» desconcertó a imperios enteros durante siglos. Cuando al fin entró en el comercio europeo, transformó la contabilidad.',
    openingParagraph:
      'Durante milenios fue posible construir pirámides y predecir eclipses sin tener un número llamado cero. Fue en la India del siglo VII cuando Brahmagupta escribió por primera vez las reglas para sumar, restar y multiplicar con la nada. Tras viajar por el mundo islámico, Fibonacci lo llevó a Europa en 1202 dentro del Liber Abaci —donde incluso algunas ciudades llegaron a recelar de él antes de rendirse ante lo fácil que hacía sumar facturas.',
    readMinutes: 4,
    status: 'live',
    artwork: 'cero',
    bridge: {
      orbitLabel: 'Math Academy',
      title: '¿Por qué 1 + 1 es 2?',
      href: '/academy/fundamentos/por-que-1-mas-1-es-2',
    },
  },
];
