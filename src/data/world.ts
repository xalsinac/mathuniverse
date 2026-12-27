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
    hookQuestion: '¿Para qué sirve la letra del DNI?',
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
    href: '/world/hipotecas-interes',
    status: 'live',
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
    href: '/world/musica-logaritmos',
    status: 'live',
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
    href: '/world/latas-cocacola',
    status: 'live',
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
    href: '/world/torre-eiffel',
    status: 'live',
    tags: ['torre eiffel', 'parís', 'exponencial', 'logaritmo', 'arquitectura', 'viento', 'curvas', 'derivadas'],
  },
  {
    id: 'huracanes-coriolis',
    realm: 'ciudad',
    icon: '🌀',
    hookQuestion: '¿Por qué en el ecuador no hay huracanes?',
    title: 'Efecto Coriolis y tormentas',
    everydayContext:
      'En los mapas reales de huracanes hay una franja completamente vacía entre 5° S y 5° N: la rotación de la Tierra y la función seno explican por qué allí no se forma el giro.',
    hiddenMath: 'Efecto Coriolis, sen(φ) y producto vectorial',
    level: '4.º ESO – BACH',
    href: '/world/huracanes-coriolis',
    status: 'live',
    tags: ['huracanes', 'coriolis', 'ecuador', 'tierra', 'seno', 'trigonometría', 'tormentas', 'vectores'],
  },
  {
    id: 'mapas-mercator',
    realm: 'ciudad',
    icon: '🗺️',
    hookQuestion: '¿Por qué Groenlandia parece tan grande como África en los mapas si es 14 veces más pequeña?',
    title: 'La mentira de los mapas (Mercator)',
    everydayContext:
      'Aplanar una esfera sin deformarla es matemáticamente imposible: cuanto más te acercas a los polos, el mapa estira las superficies con el factor 1/cos(φ).',
    hiddenMath: 'Proyección de Mercator y factor 1/cos(φ)',
    level: '3.º ESO – BACH',
    href: '/world/mapas-mercator',
    status: 'live',
    tags: ['mapas', 'mercator', 'groenlandia', 'áfrica', 'esfera', 'coseno', 'geografía', 'distorsión'],
  },
  {
    id: 'panales-abejas',
    realm: 'vida',
    icon: '🍯',
    hookQuestion: '¿Por qué las abejas hacen panales hexagonales y no cuadrados ni redondos?',
    title: 'La geometría perfecta del panal',
    everydayContext:
      'Para encerrar la máxima miel gastando la mínima cera posible sin dejar huecos, el hexágono regular gana por goleada al triángulo, al cuadrado y al círculo.',
    hiddenMath: 'Teselaciones, polígonos y perímetro mínimo',
    level: '1.º – 3.º ESO',
    href: '/world/panales-abejas',
    status: 'live',
    tags: ['abejas', 'panal', 'hexágono', 'teselación', 'área', 'perímetro', 'optimización', 'naturaleza'],
  },
  {
    id: 'cancelacion-ruido',
    realm: 'digital',
    icon: '🎧',
    hookQuestion: '¿Cómo borran el ruido del avión unos auriculares con cancelación activa?',
    title: 'Cancelación activa de ruido',
    everydayContext:
      'Un micrófono escucha el zumbido exterior y crea en milisegundos exactamente la misma onda del revés: al sumarse, ruido más antirruido dan silencio.',
    hiddenMath: 'Ondas seno e interferencia destructiva',
    level: '4.º ESO – 1.º BACH',
    href: '/world/cancelacion-ruido',
    status: 'live',
    tags: ['auriculares', 'ruido', 'cancelación', 'ondas', 'seno', 'interferencia', 'trigonometría', 'sonido'],
  },
  {
    id: 'atascos-fantasma',
    realm: 'ciudad',
    icon: '🚗',
    hookQuestion: '¿Por qué aparecen atascos «fantasma» en la autopista sin ningún accidente?',
    title: 'Atascos fantasma y ondas de tráfico',
    everydayContext:
      'Basta con que un conductor frene medio segundo en una vía cargada para que nazca una ola de detenciones que viaja hacia atrás durante kilómetros.',
    hiddenMath: 'Ondas de choque y sistemas dinámicos',
    level: '4.º ESO – BACH',
    href: '/world/atascos-fantasma',
    status: 'live',
    tags: ['atascos', 'tráfico', 'autopista', 'ondas', 'reacción', 'coches', 'sistemas dinámicos'],
  },
  {
    id: 'salto-en-el-tren',
    realm: 'ciudad',
    icon: '🚄',
    hookQuestion: '¿Por qué si saltas dentro de un tren en marcha no te vas hacia atrás?',
    title: 'El salto en el tren y la inercia',
    everydayContext:
      'Compara dos cámaras a la vez, prueba qué ocurre en el techo con aire o en el vacío y descubre que la Tierra te lleva a más de 1.200 km/h al saltar.',
    hiddenMath: 'Vectores, inercia, parábolas y relatividad de Galileo',
    level: '3.º ESO – 1.º BACH',
    href: '/world/salto-en-el-tren',
    status: 'live',
    tags: ['tren', 'salto', 'inercia', 'vectores', 'parábola', 'aire', 'vacío', 'galileo', 'relatividad'],
  },
  {
    id: 'papel-a4-raiz2',
    realm: 'vida',
    icon: '📄',
    hookQuestion: '¿Por qué un folio A4 doblado por la mitad mantiene exactamente la misma forma?',
    title: 'El secreto de la hoja A4',
    everydayContext:
      'No es casualidad que un A3 sea el doble de un A4 y un A5 la mitad: sus lados guardan una proporción mágica que solo se cumple con la raíz de 2.',
    hiddenMath: 'Proporcionalidad y raíz cuadrada de 2 (√2)',
    level: '1.º – 3.º ESO',
    href: '/world/papel-a4-raiz2',
    status: 'live',
    tags: ['papel', 'a4', 'a5', 'folio', 'raíz de 2', 'proporcionalidad', 'semejanza', 'geometría'],
  },
];

// =============================================================================
// PUENTES CRISTALINOS HACIA MATH LAB, MATH ACADEMY Y MATH SIMULATOR
// =============================================================================

export type BridgeOrbit = 'academy' | 'lab' | 'simulator';

export interface WorldBridgeLink {
  orbit: BridgeOrbit;
  kicker: string;
  title: string;
  href: string;
  external?: boolean;
}

export const WORLD_BRIDGE_LINKS: Record<string, WorldBridgeLink[]> = {
  'papel-a4-raiz2': [
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Demostración de la irracionalidad de √2',
      href: '/academy/teoremas/irracionalidad-raiz-2',
    },
    {
      orbit: 'academy',
      kicker: 'Geometría y proporción',
      title: 'Teorema de Tales y semejanza',
      href: '/academy/geometria/teorema-tales-semejanza',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Números reales y radicales',
      href: 'https://mathlab-phi.vercel.app/aritmetica/reales_radicales.html',
      external: true,
    },
  ],
  'criptografia-matrices': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Introducción a matrices',
      href: 'https://mathlab-phi.vercel.app/algebra/intro_matrices.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Determinantes y matriz inversa',
      href: 'https://mathlab-phi.vercel.app/algebra/determinantes.html',
      external: true,
    },
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Teorema de Rouché–Frobenius',
      href: '/academy/algebra/rouche-frobenius',
    },
  ],
  'recomendadores-ia': [
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Desigualdad de Cauchy–Schwarz y triangular',
      href: '/academy/geometria/cauchy-schwarz-triangular',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Vectores y producto escalar',
      href: 'https://mathlab-phi.vercel.app/geometria/vectores.html',
      external: true,
    },
  ],
  'bandadas-pajaros': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Vectores y operaciones geométricas',
      href: 'https://mathlab-phi.vercel.app/geometria/vectores.html',
      external: true,
    },
  ],
  'panales-abejas': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Polígonos y ángulos interiores',
      href: 'https://mathlab-phi.vercel.app/geometria/poligonos.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Áreas y perímetros de figuras planas',
      href: 'https://mathlab-phi.vercel.app/geometria/areas_perimetros.html',
      external: true,
    },
  ],
  'gps-trilateracion': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'La circunferencia y sus ecuaciones',
      href: 'https://mathlab-phi.vercel.app/geometria/conicas_circumferencia.html',
      external: true,
    },
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Teorema de Pitágoras por disección',
      href: '/academy/teoremas/teorema-pitagoras-diseccion',
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Secciones cónicas 3D',
      href: '/simulator/secciones-conicas-3d',
    },
  ],
  'huracanes-coriolis': [
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Trigonometría 3D interactiva',
      href: '/simulator/trigonometria-3d',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Razones trigonométricas y función seno',
      href: 'https://mathlab-phi.vercel.app/geometria/trigonometria.html',
      external: true,
    },
  ],
  'mapas-mercator': [
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Trigonometría 3D interactiva',
      href: '/simulator/trigonometria-3d',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Trigonometría (coseno y tangente)',
      href: 'https://mathlab-phi.vercel.app/geometria/trigonometria.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Funciones exponenciales y logaritmos',
      href: 'https://mathlab-phi.vercel.app/funciones/funciones_avanzadas.html',
      external: true,
    },
  ],
  'musica-logaritmos': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Fracciones y proporciones',
      href: 'https://mathlab-phi.vercel.app/aritmetica/fracciones.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Potencias y exponentes',
      href: 'https://mathlab-phi.vercel.app/aritmetica/potencias.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Funciones exponenciales y logaritmos',
      href: 'https://mathlab-phi.vercel.app/funciones/funciones_avanzadas.html',
      external: true,
    },
  ],
  'atascos-fantasma': [
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Definición de derivada (pendiente instantánea)',
      href: '/academy/calculo/derivada-definicion',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Introducción a las derivadas',
      href: 'https://mathlab-phi.vercel.app/analisis/derivadas_intro.html',
      external: true,
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Cálculo visual 3D',
      href: '/simulator/calculo-visual-3d',
    },
  ],
  'salto-en-el-tren': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Vectores en el plano y operaciones',
      href: 'https://mathlab-phi.vercel.app/geometria/vectores.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Ecuaciones de 2.º grado y parábola',
      href: 'https://mathlab-phi.vercel.app/algebra/segundo_grado.html',
      external: true,
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Cálculo visual 3D',
      href: '/simulator/calculo-visual-3d',
    },
  ],
  'fotos-matrices': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Introducción a matrices',
      href: 'https://mathlab-phi.vercel.app/algebra/intro_matrices.html',
      external: true,
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Trigonometría 3D (ondas coseno)',
      href: '/simulator/trigonometria-3d',
    },
  ],
  'codigos-dni-ean': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Reglas de divisibilidad y restos',
      href: 'https://mathlab-phi.vercel.app/tablas/reglas_divisibilidad.html',
      external: true,
    },
  ],
  'cubo-rubik': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Factoriales y conteo',
      href: 'https://mathlab-phi.vercel.app/estadistica/factoriales.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Combinatoria y permutaciones',
      href: 'https://mathlab-phi.vercel.app/estadistica/probabilidad_combinatoria.html',
      external: true,
    },
  ],
  'torre-eiffel': [
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'La esencia del número e en 3D',
      href: '/simulator/esencia-de-e-3d',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Funciones exponenciales y logaritmos',
      href: 'https://mathlab-phi.vercel.app/funciones/funciones_avanzadas.html',
      external: true,
    },
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Definición de derivada (pendiente instantánea)',
      href: '/academy/calculo/derivada-definicion',
    },
  ],
  'cancelacion-ruido': [
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Trigonometría 3D interactiva',
      href: '/simulator/trigonometria-3d',
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Identidades trigonométricas 3D',
      href: '/simulator/identidades-trigonometricas-3d',
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Razones trigonométricas y funciones seno y coseno',
      href: 'https://mathlab-phi.vercel.app/geometria/trigonometria.html',
      external: true,
    },
  ],
  'latas-cocacola': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Introducción a las derivadas',
      href: 'https://mathlab-phi.vercel.app/analisis/derivadas_intro.html',
      external: true,
    },
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Definición de derivada (pendiente instantánea)',
      href: '/academy/calculo/derivada-definicion',
    },
    {
      orbit: 'simulator',
      kicker: 'Simulación 3D interactiva',
      title: 'Cálculo visual 3D',
      href: '/simulator/calculo-visual-3d',
    },
  ],
  'hipotecas-interes': [
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Matemática financiera e interés compuesto',
      href: 'https://mathlab-phi.vercel.app/algebra/financiera.html',
      external: true,
    },
    {
      orbit: 'lab',
      kicker: 'Lección interactiva y práctica',
      title: 'Sucesiones y progresiones geométricas',
      href: 'https://mathlab-phi.vercel.app/algebra/sucesiones.html',
      external: true,
    },
    {
      orbit: 'academy',
      kicker: 'Ampliación y demostración formal',
      title: 'Serie geométrica y paradoja de Zenón',
      href: '/academy/calculo/serie-geometrica-zenon',
    },
  ],
};
