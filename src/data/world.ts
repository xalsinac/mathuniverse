// =============================================================================
// CATÁLOGO DE EXPERIENCIAS — 11 · MATH WORLD (MATEMÁTICAS EN EL DÍA A DÍA)
// =============================================================================

export type WorldRealmId = 'codigos' | 'digital' | 'ciudad' | 'vida';

export interface WorldRealm {
  id: WorldRealmId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  description: string;
}

export interface WorldExperience {
  id: string;
  realm: WorldRealmId;
  icon: string;
  hookQuestion: string;
  title: string;
  everydayContext: string;
  hiddenMath: string;
  level: string;
  href: string | null;
  status: 'live' | 'soon';
  coverImage?: string;
  tags: string[];
}

export const WORLD_REALMS: WorldRealm[] = [
  {
    id: 'codigos',
    name: 'Privacidad y Códigos',
    shortName: 'Códigos',
    icon: '🔐',
    color: '#84cc16',
    description: 'Mensajes secretos, DNI, códigos de barras e ISBN.',
  },
  {
    id: 'digital',
    name: 'Móvil, Internet e IA',
    shortName: 'Digital e IA',
    icon: '📱',
    color: '#38bdf8',
    description: 'Recomendadores, compresión de imágenes y buscadores.',
  },
  {
    id: 'ciudad',
    name: 'Ciudad, Mapas y GPS',
    shortName: 'Mapas y GPS',
    icon: '🗺️',
    color: '#f59e0b',
    description: 'Geolocalización, rutas rápidas y redes urbanas.',
  },
  {
    id: 'vida',
    name: 'Dinero, Música y Deporte',
    shortName: 'Vida y Arte',
    icon: '💶',
    color: '#ec4899',
    description: 'Hipotecas, interés compuesto, acordes y estadística.',
  },
];

export const worldExperiences: WorldExperience[] = [
  {
    id: 'cubo-rubik',
    realm: 'vida',
    icon: '🧊',
    hookQuestion: 'Cómo resolver un Cubo de Rubik',
    title: 'Guía 2×2, 3×3, CFOP y Simulador 3D',
    everydayContext:
      'Aprende desde cero con un cubo 3D interactivo: primeros movimientos, método 2×2 y 3×3, CFOP avanzado, cronómetro WCA y las matemáticas detrás del cubo.',
    hiddenMath: 'Permutaciones, paridad y teoría de grupos',
    level: 'ESO – BACH',
    href: '/world/cubo-rubik',
    status: 'live',
    tags: ['rubik', 'cubo', '2x2', '3x3', 'cfop', 'fridrich', 'algoritmos', 'permutaciones', 'combinatoria', 'grupos'],
  },
  {
    id: 'criptografia-matrices',
    realm: 'codigos',
    icon: '🔒',
    hookQuestion: '¿Cómo protegen los espías y las apps un mensaje secreto?',
    title: 'Criptografía con matrices',
    everydayContext:
      'Escribe un mensaje, ciérralo con una clave secreta de 3×3 y descubre por qué sin la matriz inversa es imposible leerlo.',
    hiddenMath: 'Matrices 3×3, determinante e inversa',
    level: '2.º BACH',
    href: '/world/criptografia-matrices',
    status: 'live',
    tags: ['criptografía', 'matrices', 'cifrado', 'hill', 'inversa', 'determinante', 'seguridad'],
  },
  {
    id: 'codigos-dni-ean',
    realm: 'codigos',
    icon: '🪪',
    hookQuestion: '¿Cómo sabe una web o un supermercado en 1 segundo si tecleaste mal un número?',
    title: 'La letra del DNI y código EAN-13',
    everydayContext:
      'Prueba a sabotear una cifra de tu DNI o intercambiar dos números de un código de barras e ISBN para ver cómo te pillan al instante.',
    hiddenMath: 'Resto de la división y aritmética modular',
    level: '1.º ESO – BACH',
    href: '/world/codigos-dni-ean',
    status: 'live',
    tags: ['dni', 'nie', 'ean', 'isbn', 'código de barras', 'módulo 23', 'resto', 'divisibilidad'],
  },
  {
    id: 'gps-trilateracion',
    realm: 'ciudad',
    icon: '📍',
    hookQuestion: '¿Cómo sabe tu móvil en qué calle estás usando satélites a 20.000 km?',
    title: 'Trilateración y GPS',
    everydayContext:
      'Descubre por qué hacen falta al menos tres satélites (y un reloj atómico preciso) para señalar tu posición exacta en el mapa.',
    hiddenMath: 'Circunferencias y distancias',
    level: '4.º ESO – BACH',
    href: '/world/gps-trilateracion',
    status: 'live',
    tags: ['gps', 'mapas', 'satélites', 'circunferencias', 'esferas', 'geometría'],
  },
  {
    id: 'mapas-camino-corto',
    realm: 'ciudad',
    icon: '🧭',
    hookQuestion: '¿Cómo calcula Google Maps la ruta más rápida entre miles de calles?',
    title: 'El camino más corto',
    everydayContext:
      'Un mapa urbano lleno de semáforos y atascos esconde una red de puntos y flechas con peso que se resuelve en milisegundos.',
    hiddenMath: 'Grafos y algoritmo de Dijkstra',
    level: 'ESO – BACH',
    href: '/world/mapas-camino-corto',
    status: 'live',
    tags: ['mapas', 'rutas', 'grafos', 'google maps', 'dijkstra'],
  },
  {
    id: 'recomendadores-ia',
    realm: 'digital',
    icon: '🎧',
    hookQuestion: '¿Cómo adivina Spotify o Netflix qué canción o serie te va a gustar?',
    title: 'Recomendadores e IA',
    everydayContext:
      'Tus gustos musicales se convierten en flechas apuntando en el espacio: cuanto menor es el ángulo entre dos usuarios, más coincidís.',
    hiddenMath: 'Vectores y similitud coseno',
    level: '1.º – 2.º BACH',
    href: '/world/recomendadores-ia',
    status: 'live',
    tags: ['spotify', 'netflix', 'ia', 'vectores', 'producto escalar', 'coseno'],
  },
  {
    id: 'bandadas-pajaros',
    realm: 'vida',
    icon: '🐦',
    hookQuestion: '¿Cómo vuelan miles de pájaros a la vez sin chocar y sin tener un jefe?',
    title: 'Bandadas de pájaros y peces (Boids)',
    everydayContext:
      'Basta con 3 reglas vectoriales muy simples (separación, alineación y cohesión) para que nazcan coreografías hipnóticas en el cielo y en el océano.',
    hiddenMath: 'Vectores, promedios y 3 reglas locales',
    level: '4.º ESO – BACH',
    href: '/world/bandadas-pajaros',
    status: 'live',
    tags: ['pájaros', 'peces', 'bandada', 'boids', 'vectores', 'estorninos', 'naturaleza', 'emergencia'],
  },
  {
    id: 'fotos-matrices',
    realm: 'digital',
    icon: '📸',
    hookQuestion: '¿Cómo guarda y comprime una foto tu teléfono sin ocupar gigas?',
    title: 'Imágenes y compresión',
    everydayContext:
      'Cada foto de tu móvil es una cuadrícula gigante de números entre 0 y 255 que se puede girar, filtrar y comprimir con álgebra.',
    hiddenMath: 'Matrices de píxeles y compresión',
    level: 'ESO – BACH',
    href: '/world/fotos-matrices',
    status: 'live',
    tags: ['fotos', 'píxeles', 'rgb', 'matrices', 'compresión', 'jpeg'],
  },
  {
    id: 'hipotecas-interes',
    realm: 'vida',
    icon: '🏦',
    hookQuestion: '¿Por qué una hipoteca o un ahorro cambia tanto por un 1 % de interés?',
    title: 'Hipotecas e interés compuesto',
    everydayContext:
      'Visualiza la diferencia real entre pagar durante 20 o 30 años y descubre por qué empezar a ahorrar pronto multiplica el resultado.',
    hiddenMath: 'Progresiones geométricas y exponenciales',
    level: '4.º ESO – BACH',
    href: null,
    status: 'soon',
    tags: ['hipoteca', 'interés compuesto', 'dinero', 'finanzas', 'exponenciales', 'ahorro'],
  },
  {
    id: 'musica-logaritmos',
    realm: 'vida',
    icon: '🎸',
    hookQuestion: '¿Por qué suenan bien ciertos acordes en una guitarra o un piano?',
    title: 'Armonía y escalas musicales',
    everydayContext:
      'Las notas que te emocionan en una canción esconden proporciones sencillas entre cuerdas y una escala basada en raíces y logaritmos.',
    hiddenMath: 'Fracciones, ondas y logaritmos',
    level: '4.º ESO – BACH',
    href: null,
    status: 'soon',
    tags: ['música', 'acordes', 'guitarra', 'piano', 'ondas', 'logaritmos', 'pitágoras'],
  },
  {
    id: 'latas-cocacola',
    realm: 'vida',
    icon: '🥫',
    hookQuestion: '¿Por qué las latas de refresco tienen esa forma y no son más altas o más anchas?',
    title: 'La forma de una lata',
    everydayContext:
      'Para envasar 330 ml gastando el mínimo aluminio posible, los ingenieros resuelven un problema real de máximos y mínimos.',
    hiddenMath: 'Derivadas y optimización de cilindros',
    level: '1.º – 2.º BACH',
    href: null,
    status: 'soon',
    tags: ['lata', 'coca-cola', 'cocacola', 'refresco', 'cilindro', 'derivadas', 'optimización', 'área', 'volumen'],
  },
  {
    id: 'torre-eiffel',
    realm: 'ciudad',
    icon: '🗼',
    hookQuestion: '¿Qué curva matemática esconden las patas de la Torre Eiffel para resistir el viento?',
    title: 'La curva de la Torre Eiffel',
    everydayContext:
      'Su famosa silueta no es solo estética: sigue una curva exponencial calculada para que la fuerza del viento nunca pueda doblarla.',
    hiddenMath: 'Exponenciales, logaritmos y momentos de fuerza',
    level: '1.º – 2.º BACH',
    href: null,
    status: 'soon',
    tags: ['torre eiffel', 'parís', 'exponencial', 'logaritmo', 'arquitectura', 'viento', 'curvas', 'derivadas'],
  },
];
