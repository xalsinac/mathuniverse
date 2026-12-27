// =============================================================================
// Motor puro del GPS educativo: «¿Qué quieres aprender hoy?» (/rutas)
// Orden estándar: Math Lab -> Math Gym (filtrado) -> Math Dojo -> Math World -> Math Academy
// Modo examen:    Math Lab -> Math Gym (filtrado) -> Math Challenge (filtrado) (+ Selectividad)
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export type CourseId = 'all' | '1-2-eso' | '3-4-eso' | '1-bach' | '2-bach' | 'curioso';
export type CourseTag = Exclude<CourseId, 'all'>;
export type StudyGoal = 'understand' | 'exam' | 'explore';
export type OrbitKey =
  | 'world'
  | 'lab'
  | 'simulator'
  | 'academy'
  | 'dojo'
  | 'gym'
  | 'challenge'
  | 'selectividad'
  | 'craft'
  | 'tools';
export type StopRole = 'hook' | 'visual' | 'theory' | 'practice';

export interface RouteStop {
  id: string;
  orbit: OrbitKey;
  role: StopRole;
  title: string;
  why: string;
  href: string;
  external?: boolean;
  minutes: number;
}

export interface LearningPath {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  courses: CourseTag[];
  keywords: string[];
  accent: string;
  stops: RouteStop[];
}

export const ORBIT_META: Record<OrbitKey, { label: string; color: string }> = {
  lab: { label: 'Math Lab', color: '#4d94ff' },
  gym: { label: 'Math Gym', color: '#3fe0b5' },
  dojo: { label: 'Math Dojo', color: '#ff8a5b' },
  world: { label: 'Math World', color: '#84cc16' },
  academy: { label: 'Math Academy', color: '#ffc14d' },
  challenge: { label: 'Math Challenge', color: '#ff70a6' },
  selectividad: { label: 'Selectividad', color: '#7ea3ff' },
  simulator: { label: 'Math Simulator', color: '#06b6d4' },
  craft: { label: 'Math Gaming', color: '#b48cff' },
  tools: { label: 'Math Tools', color: '#e68aff' },
};

export const ROLE_META: Record<StopRole, { label: string; short: string }> = {
  hook: { label: 'Mundo real', short: 'Por qué existe' },
  visual: { label: 'Explorar', short: 'Intuición' },
  theory: { label: 'Entender la base', short: 'Rigor' },
  practice: { label: 'Practicar', short: 'Práctica' },
};

export const COURSE_OPTIONS: Array<{ id: CourseId; label: string; short: string }> = [
  { id: 'all', label: 'Todos los cursos', short: 'Todos' },
  { id: '1-2-eso', label: '1.º – 2.º ESO', short: '1.º–2.º ESO' },
  { id: '3-4-eso', label: '3.º – 4.º ESO', short: '3.º–4.º ESO' },
  { id: '1-bach', label: '1.º Bachillerato', short: '1.º Bach' },
  { id: '2-bach', label: '2.º Bach / Selectividad', short: '2.º Bach' },
  { id: 'curioso', label: 'Curiosidad libre', short: 'Curiosidad' },
];

export const GOAL_OPTIONS: Array<{ id: StudyGoal; emoji: string; label: string; hint: string }> = [
  {
    id: 'understand',
    emoji: '🧭',
    label: 'Aprender el tema',
    hint: 'Math Lab → Math Gym → Math Dojo → Math World → Math Academy',
  },
  {
    id: 'exam',
    emoji: '🎯',
    label: 'Preparar un examen',
    hint: 'Math Lab → Math Gym → Math Challenge (filtrados)',
  },
  {
    id: 'explore',
    emoji: '🔭',
    label: 'Curiosear y demostrar',
    hint: 'Math World → Simulator → Gaming → Academy',
  },
];

export const EXAMPLE_PROMPTS: string[] = [
  'Ecuaciones',
  'Mañana tengo examen de derivadas',
  'No entiendo las matrices',
  'Trigonometría de 4.º ESO',
  'Probabilidad y Bayes',
];

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'ecuaciones-sistemas',
    title: 'Ecuaciones y sistemas de ecuaciones',
    emoji: '⚖️',
    summary: 'Despejar la incógnita, resolver ecuaciones de 1.º y 2.º grado, bicuadradas y sistemas sin rodeos.',
    courses: ['1-2-eso', '3-4-eso', '1-bach'],
    keywords: [
      'ecuacion', 'ecuaciones', 'primer grado', 'segundo grado', 'cuadratica', 'bicuadradas',
      'bicuadrada', 'sistemas de ecuaciones', 'despejar', 'incognita', 'incognitas', 'solucion',
      'soluciones', 'formula cuadratica',
    ],
    accent: '#ffc14d',
    stops: [
      {
        id: 'ecu-lab-1',
        orbit: 'lab',
        role: 'visual',
        title: 'Ecuaciones de 1.º grado: La Balanza',
        why: 'Entiende visualmente qué significa despejar la incógnita manteniendo el equilibrio.',
        href: 'https://mathlab-phi.vercel.app/algebra/balanzaecuaciones.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'ecu-lab-2',
        orbit: 'lab',
        role: 'visual',
        title: 'Ecuaciones de 2.º grado y parábola',
        why: 'Fórmula general, discriminante y cortes de la parábola paso a paso.',
        href: 'https://mathlab-phi.vercel.app/algebra/segundo_grado.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'ecu-lab-3',
        orbit: 'lab',
        role: 'visual',
        title: 'Sistemas de ecuaciones 2×2',
        why: 'Resuelve por sustitución, igualación y reducción viendo el punto de corte.',
        href: 'https://mathlab-phi.vercel.app/algebra/sistemas_ecuaciones.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'ecu-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Fichas de ecuaciones (1.º, 2.º grado, bicuadradas y sistemas)',
        why: 'Ya filtrado en Math Gym: hojas listas para practicar con paréntesis, denominadores y problemas.',
        href: '/gym?branch=algebra&q=ecuacion',
        minutes: 15,
      },
      {
        id: 'ecu-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Balanza del Monje (ecuaciones y transposición)',
        why: 'Gana agilidad y detecta fallos de signo despejando términos en partidas cortas.',
        href: 'https://mathdojo-one.vercel.app/balanza.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'ecu-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes resueltos de ecuaciones y sistemas',
        why: 'Ya filtrado en Math Challenge: modelos reales de evaluación para probar tu nivel.',
        href: '/challenge?branch=algebra&q=ecuacion',
        minutes: 20,
      },
      {
        id: 'ecu-world',
        orbit: 'world',
        role: 'hook',
        title: 'Sistemas de ecuaciones en el GPS (trilateración)',
        why: 'Descubre cómo cruzar ecuaciones de distancias permite saber en qué calle estás.',
        href: '/world/gps-trilateracion',
        minutes: 6,
      },
      {
        id: 'ecu-tool',
        orbit: 'tools',
        role: 'visual',
        title: 'Resolutor paso a paso de 2.º grado',
        why: 'Comprueba discriminante, vértice y raíces exactas de cualquier ecuación cuadrática.',
        href: '/herramientas?tab=quadratic',
        minutes: 4,
      },
      {
        id: 'ecu-acad',
        orbit: 'academy',
        role: 'theory',
        title: 'De dónde sale la fórmula cuadrática',
        why: 'Aprende la deducción completando el cuadrado para entenderla para siempre.',
        href: '/academy/algebra/formula-cuadratica',
        minutes: 7,
      },
    ],
  },
  {
    id: 'polinomios-potencias',
    title: 'Polinomios, Ruffini y potencias',
    emoji: '🧩',
    summary: 'Potencias, monomios, identidades notables, teorema del resto y factorización con Ruffini.',
    courses: ['1-2-eso', '3-4-eso', '1-bach'],
    keywords: [
      'polinomio', 'polinomios', 'ruffini', 'factorizar', 'factorizacion', 'identidades notables',
      'monomios', 'potencia', 'potencias', 'exponentes', 'binomio', 'resto', 'algebra',
    ],
    accent: '#e68aff',
    stops: [
      {
        id: 'pol-lab-mon',
        orbit: 'lab',
        role: 'visual',
        title: 'Polinomios avanzados, división y factor común',
        why: 'Domina la división por caja, extracción de factor común y fracciones algebraicas.',
        href: 'https://mathlab-phi.vercel.app/algebra/polinomios_avanzados.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'pol-lab-ruf',
        orbit: 'lab',
        role: 'visual',
        title: 'Ruffini y factorización',
        why: 'Encuentra raíces y factoriza polinomios de grado 3 o superior paso a paso.',
        href: 'https://mathlab-phi.vercel.app/algebra/ruffini_raices.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'pol-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Potencias y exponentes',
        why: 'Domina las propiedades básicas de potencias antes de operar polinomios.',
        href: 'https://mathlab-phi.vercel.app/aritmetica/potencias.html',
        external: true,
        minutes: 7,
      },
      {
        id: 'pol-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de polinomios y Ruffini',
        why: 'Ya filtrado en Math Gym: ejercicios de suma, producto y división sintética.',
        href: '/gym?branch=algebra&q=polinom',
        minutes: 15,
      },
      {
        id: 'pol-dojo-not',
        orbit: 'dojo',
        role: 'practice',
        title: 'Katana de Binomios (productos notables)',
        why: 'Entrena (a + b)², (a − b)² y suma por diferencia a velocidad de examen.',
        href: 'https://mathdojo-one.vercel.app/notables.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'pol-dojo-fac',
        orbit: 'dojo',
        role: 'practice',
        title: 'Maestro del Factor (factor común)',
        why: 'Evita la trampa del 1 y gana reflejos sacando factor común.',
        href: 'https://mathdojo-one.vercel.app/factor.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'pol-dojo-ron',
        orbit: 'dojo',
        role: 'practice',
        title: 'Ronin de las Potencias',
        why: 'Refuerza bases, exponentes y signos negativos en sesiones cortas.',
        href: 'https://mathdojo-one.vercel.app/ronin.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'pol-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de polinomios y Ruffini',
        why: 'Ya filtrado en Math Challenge: controles listos para repasar antes del examen.',
        href: '/challenge?branch=algebra&q=polinom',
        minutes: 20,
      },
      {
        id: 'pol-ident',
        orbit: 'academy',
        role: 'theory',
        title: 'Identidades notables (visual y formal)',
        why: 'Visualiza el área de un cuadrado dividido para dominar (a + b)² y (a − b)².',
        href: '/academy/algebra/identidades-notables',
        minutes: 6,
      },
      {
        id: 'pol-ruffini',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema del resto y Ruffini',
        why: 'Comprende por qué evaluar en x = a coincide con el resto de dividir por (x − a).',
        href: '/academy/algebra/teorema-resto-ruffini',
        minutes: 8,
      },
    ],
  },
  {
    id: 'numeros-proporcion',
    title: 'Números, divisibilidad y proporción',
    emoji: '🪪',
    summary: 'Fracciones, restos, letra del DNI, el secreto del folio A4, irracionalidad de √2 y números primos.',
    courses: ['1-2-eso', '3-4-eso', 'curioso'],
    keywords: [
      'numero', 'numeros', 'divisibilidad', 'resto', 'modulo', 'dni', 'codigo', 'barras', 'ean',
      'isbn', 'fraccion', 'fracciones', 'proporcion', 'semejanza', 'a4', 'raiz', 'irracional',
      'primo', 'primos', 'aritmetica', 'vida real', 'curiosear',
    ],
    accent: '#84cc16',
    stops: [
      {
        id: 'num-frac',
        orbit: 'lab',
        role: 'visual',
        title: 'Fracciones y proporciones',
        why: 'Domina equivalencias, simplificación y razones con ejercicios guiados.',
        href: 'https://mathlab-phi.vercel.app/aritmetica/fracciones.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'num-mcm',
        orbit: 'lab',
        role: 'visual',
        title: 'm.c.m. y M.C.D.',
        why: 'Descomposición factorial y diagramas de Venn para múltiplos y divisores.',
        href: 'https://mathlab-phi.vercel.app/aritmetica/mcm_mcd.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'num-div',
        orbit: 'lab',
        role: 'visual',
        title: 'Reglas de divisibilidad y restos',
        why: 'Afianza criterios del 2, 3, 5, 9 y 11 de forma visual e interactiva.',
        href: 'https://mathlab-phi.vercel.app/tablas/reglas_divisibilidad.html',
        external: true,
        minutes: 6,
      },
      {
        id: 'num-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de números y aritmética',
        why: 'Ya filtrado en Math Gym: enteros, fracciones, decimales y porcentajes.',
        href: '/gym?branch=numeros',
        minutes: 15,
      },
      {
        id: 'num-dojo-sig',
        orbit: 'dojo',
        role: 'practice',
        title: 'Ninja de los Signos (enteros y jerarquía)',
        why: 'Gana reflejos con sumas, restas, productos y paréntesis.',
        href: 'https://mathdojo-one.vercel.app/signos.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'num-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Shuriken de Fracciones',
        why: 'Gana agilidad mental con operaciones racionales y simplificación.',
        href: 'https://mathdojo-one.vercel.app/fracciones.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'num-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de números y aritmética',
        why: 'Ya filtrado en Math Challenge: pruebas de divisibilidad, enteros y fracciones.',
        href: '/challenge?branch=numeros',
        minutes: 20,
      },
      {
        id: 'num-dni',
        orbit: 'world',
        role: 'hook',
        title: '¿Para qué sirve la letra del DNI?',
        why: 'Comprueba cómo el resto de dividir entre 23 detecta errores al instante.',
        href: '/world/codigos-dni-ean',
        minutes: 5,
      },
      {
        id: 'num-a4',
        orbit: 'world',
        role: 'hook',
        title: 'El secreto de la hoja A4 (√2)',
        why: 'Dobla folios virtuales y descubre por qué solo √2 conserva la forma.',
        href: '/world/papel-a4-raiz2',
        minutes: 5,
      },
      {
        id: 'num-sqrt2',
        orbit: 'academy',
        role: 'theory',
        title: 'Demostración de la irracionalidad de √2',
        why: 'Una de las pruebas más elegantes de la historia por reducción al absurdo.',
        href: '/academy/teoremas/irracionalidad-raiz-2',
        minutes: 6,
      },
      {
        id: 'num-primos',
        orbit: 'academy',
        role: 'theory',
        title: 'Infinitud de los números primos',
        why: 'La demostración clásica de Euclides explicada paso a paso.',
        href: '/academy/teoremas/infinitud-primos',
        minutes: 5,
      },
    ],
  },
  {
    id: 'matrices-sistemas',
    title: 'Matrices, determinantes y sistemas 3×3',
    emoji: '🔒',
    summary: 'Producto matricial, determinantes, inversa, criptografía de Hill, Rouché–Frobenius y Selectividad.',
    courses: ['2-bach'],
    keywords: [
      'matriz', 'matrices', 'determinante', 'determinantes', 'inversa', 'sarrus', 'rango',
      'rouche', 'frobenius', 'gauss', 'cramer', 'criptografia', 'hill', '2 bach', 'selectividad',
    ],
    accent: '#4d94ff',
    stops: [
      {
        id: 'mat-intro',
        orbit: 'lab',
        role: 'visual',
        title: 'Introducción a las matrices',
        why: 'Suma, producto fila×columna y por qué el orden sí altera el resultado.',
        href: 'https://mathlab-phi.vercel.app/algebra/intro_matrices.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'mat-det',
        orbit: 'lab',
        role: 'visual',
        title: 'Determinantes y matriz inversa',
        why: 'Domina Sarrus, adjuntos y Gauss–Jordan paso a paso.',
        href: 'https://mathlab-phi.vercel.app/algebra/determinantes.html',
        external: true,
        minutes: 12,
      },
      {
        id: 'mat-sis3',
        orbit: 'lab',
        role: 'visual',
        title: 'Sistemas lineales 3×3, Rouché y Cramer',
        why: 'Discusión según parámetros, triangulación de Gauss y regla de Cramer.',
        href: 'https://mathlab-phi.vercel.app/algebra/sistemas_lineales3.html',
        external: true,
        minutes: 12,
      },
      {
        id: 'mat-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de matrices y determinantes',
        why: 'Ya filtrado en Math Gym: ejercicios de inversas, rango y ecuaciones matriciales.',
        href: '/gym?branch=algebra&q=matric',
        minutes: 15,
      },
      {
        id: 'mat-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Ninja de los Signos (agilidad en determinantes)',
        why: 'Entrena rapidez de cálculo con signos para evitar fallos en Sarrus y adjuntos.',
        href: 'https://mathdojo-one.vercel.app/signos.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'mat-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de matrices y determinantes',
        why: 'Ya filtrado en Math Challenge: modelos reales de 2.º Bach.',
        href: '/challenge?branch=algebra&q=matric',
        minutes: 20,
      },
      {
        id: 'mat-sel',
        orbit: 'selectividad',
        role: 'practice',
        title: 'Ejercicios oficiales de Selectividad',
        why: 'Convocatorias reales con criterios de corrección.',
        href: '/selectividad',
        minutes: 20,
      },
      {
        id: 'mat-cripto',
        orbit: 'world',
        role: 'hook',
        title: 'Criptografía con matrices (cifrado de Hill)',
        why: 'Cifra y rompe mensajes 3×3 para sentir en vivo por qué hace falta det(A) ≠ 0.',
        href: '/world/criptografia-matrices',
        minutes: 8,
      },
      {
        id: 'mat-fotos',
        orbit: 'world',
        role: 'hook',
        title: 'Cómo guarda y comprime fotos tu móvil',
        why: 'Comprueba que una imagen digital es una enorme matriz de números.',
        href: '/world/fotos-matrices',
        minutes: 6,
      },
      {
        id: 'mat-rouche',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema de Rouché–Frobenius',
        why: 'Discute cualquier sistema con parámetros usando el rango sin dudas.',
        href: '/academy/algebra/rouche-frobenius',
        minutes: 10,
      },
    ],
  },
  {
    id: 'funciones-exponenciales',
    title: 'Exponenciales, logaritmos y finanzas',
    emoji: '🗼',
    summary: 'Interés compuesto, la curva de la Torre Eiffel y la música junto con logaritmos y funciones.',
    courses: ['3-4-eso', '1-bach', '2-bach'],
    keywords: [
      'exponencial', 'exponenciales', 'logaritmo', 'logaritmos', 'numero e', 'ln', 'hipoteca',
      'interes compuesto', 'ahorro', 'finanzas', 'torre eiffel', 'musica', 'acordes', 'progresion',
      'geometrica', 'sucesiones', 'funciones', 'grafica',
    ],
    accent: '#06b6d4',
    stops: [
      {
        id: 'exp-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Funciones exponenciales y logaritmos',
        why: 'Manipula bases, asíntotas y propiedades de los logaritmos.',
        href: 'https://mathlab-phi.vercel.app/funciones/funciones_avanzadas.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'exp-lab-suc',
        orbit: 'lab',
        role: 'visual',
        title: 'Sucesiones y progresiones',
        why: 'Término general y suma de progresiones aritméticas y geométricas.',
        href: 'https://mathlab-phi.vercel.app/algebra/sucesiones.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'exp-lab-fin',
        orbit: 'lab',
        role: 'visual',
        title: 'Matemática financiera (interés simple y compuesto)',
        why: 'Compara capitalización simple y compuesta con ejemplos interactivos.',
        href: 'https://mathlab-phi.vercel.app/algebra/financiera.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'exp-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Fichas de logaritmos y reales',
        why: 'Ya filtrado en Math Gym: ejercicios de propiedades y ecuaciones logarítmicas.',
        href: '/gym?q=logaritm',
        minutes: 15,
      },
      {
        id: 'exp-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Ronin de las Potencias (bases y exponentes)',
        why: 'Afianza potencias, raíces y exponentes negativos antes de pasar a logaritmos.',
        href: 'https://mathdojo-one.vercel.app/ronin.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'exp-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de funciones, logaritmos y finanzas',
        why: 'Ya filtrado en Math Challenge: modelos de funciones y exponenciales.',
        href: '/challenge?branch=funciones',
        minutes: 20,
      },
      {
        id: 'exp-hip',
        orbit: 'world',
        role: 'hook',
        title: 'Hipotecas e interés compuesto',
        why: 'Observa cómo los intereses generan nuevos intereses como una bola de nieve.',
        href: '/world/hipotecas-interes',
        minutes: 7,
      },
      {
        id: 'exp-eiffel',
        orbit: 'world',
        role: 'hook',
        title: 'La curva de la Torre Eiffel',
        why: 'Ajusta a·e^(−ky) sobre la torre real y túmbala 90° para ver el logaritmo.',
        href: '/world/torre-eiffel',
        minutes: 7,
      },
      {
        id: 'exp-mus',
        orbit: 'world',
        role: 'hook',
        title: 'Armonía y escalas musicales',
        why: 'Escucha en vivo cómo los logaritmos ordenan las notas de un piano.',
        href: '/world/musica-logaritmos',
        minutes: 6,
      },
      {
        id: 'exp-sim',
        orbit: 'simulator',
        role: 'visual',
        title: 'La esencia del número e en 3D',
        why: 'Visualiza por qué e nace del crecimiento continuo.',
        href: '/simulator/esencia-de-e-3d',
        minutes: 6,
      },
      {
        id: 'exp-tool',
        orbit: 'tools',
        role: 'visual',
        title: 'Graficador de funciones',
        why: 'Dibuja exponenciales y logaritmos lado a lado para verificar cortes y simetrías.',
        href: '/herramientas',
        minutes: 4,
      },
      {
        id: 'exp-zenon',
        orbit: 'academy',
        role: 'theory',
        title: 'Serie geométrica y paradoja de Zenón',
        why: 'Comprende cómo una suma infinita puede dar un resultado finito.',
        href: '/academy/calculo/serie-geometrica-zenon',
        minutes: 7,
      },
    ],
  },
  {
    id: 'limites-derivadas',
    title: 'Límites, derivadas y optimización',
    emoji: '🥫',
    summary: 'Reglas de derivación, fichas filtradas, exámenes, diseño óptimo de una lata y teoremas clave.',
    courses: ['1-bach', '2-bach'],
    keywords: [
      'derivada', 'derivadas', 'limite', 'limites', 'optimizacion', 'maximos', 'minimos', 'lata',
      'pendiente', 'tangente', 'lhopital', 'rolle', 'valor medio', 'analisis', 'continuidad',
      'asintotas', 'crecimiento', 'atascos', '2 bach', '1 bach',
    ],
    accent: '#ff70a6',
    stops: [
      {
        id: 'der-lab-lim',
        orbit: 'lab',
        role: 'visual',
        title: 'Límites y continuidad',
        why: 'Indeterminaciones (0/0, ∞/∞), asíntotas y tipos de discontinuidad.',
        href: 'https://mathlab-phi.vercel.app/analisis/limites_continuidad.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'der-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Introducción a las derivadas',
        why: 'Reglas de derivación, regla de la cadena y práctica guiada.',
        href: 'https://mathlab-phi.vercel.app/analisis/derivadas_intro.html',
        external: true,
        minutes: 12,
      },
      {
        id: 'der-lab-apl',
        orbit: 'lab',
        role: 'visual',
        title: 'Aplicaciones de las derivadas y optimización',
        why: 'Monotonía, extremos relativos, curvatura y problemas de máximos y mínimos.',
        href: 'https://mathlab-phi.vercel.app/algebra/derivadas_aplicaciones.html',
        external: true,
        minutes: 11,
      },
      {
        id: 'der-lab-adv',
        orbit: 'lab',
        role: 'visual',
        title: 'Derivadas avanzadas: Rolle y L\'Hôpital',
        why: 'Visualizador de teoremas y resolución de indeterminaciones.',
        href: 'https://mathlab-phi.vercel.app/analisis/derivadas_avanzadas.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'der-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Fichas de derivadas y optimización',
        why: 'Ya filtrado en Math Gym: 10 colecciones de derivadas y aplicaciones.',
        href: '/gym?branch=funciones&q=derivad',
        minutes: 15,
      },
      {
        id: 'der-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Dragón de las Rectas (pendiente y recta tangente)',
        why: 'Entrena pendiente y ordenada en el origen para clavar la recta tangente.',
        href: 'https://mathdojo-one.vercel.app/rectas.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'der-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de análisis y funciones',
        why: 'Ya filtrado en Math Challenge: simulacros completos del bloque de funciones.',
        href: '/challenge?branch=funciones',
        minutes: 20,
      },
      {
        id: 'der-sel',
        orbit: 'selectividad',
        role: 'practice',
        title: 'Bloque de análisis de Selectividad',
        why: 'Entrena con convocatorias oficiales reales.',
        href: '/selectividad',
        minutes: 20,
      },
      {
        id: 'der-lata',
        orbit: 'world',
        role: 'hook',
        title: 'La forma de una lata (optimización)',
        why: 'Moldea una lata de 330 ml y caza el instante exacto en que A′(r) = 0.',
        href: '/world/latas-cocacola',
        minutes: 8,
      },
      {
        id: 'der-jam',
        orbit: 'world',
        role: 'hook',
        title: 'Atascos fantasma y ondas de tráfico',
        why: 'Ve cómo pequeños cambios de velocidad crean reacciones en cadena.',
        href: '/world/atascos-fantasma',
        minutes: 6,
      },
      {
        id: 'der-sim',
        orbit: 'simulator',
        role: 'visual',
        title: 'Cálculo visual 3D',
        why: 'Mueve el punto y la secante hasta convertirla en recta tangente en vivo.',
        href: '/simulator/calculo-visual-3d',
        minutes: 7,
      },
      {
        id: 'der-lim',
        orbit: 'academy',
        role: 'theory',
        title: 'El concepto de límite',
        why: 'Intuición gráfica y base formal antes de derivar.',
        href: '/academy/calculo/concepto-limite',
        minutes: 7,
      },
      {
        id: 'der-def',
        orbit: 'academy',
        role: 'theory',
        title: 'Definición de derivada (pendiente instantánea)',
        why: 'Conecta el cociente incremental con la velocidad y los extremos.',
        href: '/academy/calculo/derivada-definicion',
        minutes: 8,
      },
      {
        id: 'der-rolle',
        orbit: 'academy',
        role: 'theory',
        title: 'Teoremas de Rolle y del Valor Medio',
        why: 'Imprescindibles en preguntas teóricas de 2.º de Bachillerato.',
        href: '/academy/calculo/rolle-valor-medio',
        minutes: 8,
      },
    ],
  },
  {
    id: 'integrales-calculo',
    title: 'Integrales, áreas y teoremas del cálculo',
    emoji: '∫',
    summary: 'Primitivas, áreas bajo curvas, exámenes filtrados y el Teorema Fundamental del Cálculo.',
    courses: ['2-bach'],
    keywords: [
      'integral', 'integrales', 'area', 'primitiva', 'primitivas', 'barrow', 'riemann',
      'fundamental', 'calculo', 'bolzano', 'weierstrass', 'lhopital', '2 bach', 'selectividad',
    ],
    accent: '#06b6d4',
    stops: [
      {
        id: 'int-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Integrales y métodos',
        why: 'Sumas de Riemann, inmediatas, cambio de variable y método por partes (ALPES).',
        href: 'https://mathlab-phi.vercel.app/analisis/integrales.html',
        external: true,
        minutes: 12,
      },
      {
        id: 'int-lab-apl',
        orbit: 'lab',
        role: 'visual',
        title: 'Aplicaciones de la integral y regla de Barrow',
        why: 'Integral definida y áreas entre curvas con laboratorio visual.',
        href: 'https://mathlab-phi.vercel.app/analisis/aplicaciones_integrales.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'int-lab-tab',
        orbit: 'lab',
        role: 'visual',
        title: 'Tabla de integrales inmediatas',
        why: 'Formulario de primitivas inmediatas, compuestas y tipos arco para repasar.',
        href: 'https://mathlab-phi.vercel.app/tablas/tabla_integrales.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'int-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de integrales y áreas',
        why: 'Ya filtrado en Math Gym: primitivas, partes, cambio de variable y áreas.',
        href: '/gym?branch=funciones&q=integral',
        minutes: 18,
      },
      {
        id: 'int-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Shuriken de Fracciones (cálculo al evaluar Barrow)',
        why: 'Afianza agilidad con fracciones para evaluar límites de integración sin errores.',
        href: 'https://mathdojo-one.vercel.app/fracciones.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'int-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de integrales',
        why: 'Ya filtrado en Math Challenge: problemas de cálculo integral resueltos.',
        href: '/challenge?branch=funciones&q=integral',
        minutes: 20,
      },
      {
        id: 'int-sel',
        orbit: 'selectividad',
        role: 'practice',
        title: 'Selectividad · Ejercicios de integrales',
        why: 'Convocatorias reales para ganar soltura antes de junio.',
        href: '/selectividad',
        minutes: 20,
      },
      {
        id: 'int-sim',
        orbit: 'simulator',
        role: 'visual',
        title: 'Cálculo visual 3D (sumas de áreas)',
        why: 'Observa cómo los rectángulos se afinan hasta dibujar el área exacta.',
        href: '/simulator/calculo-visual-3d',
        minutes: 8,
      },
      {
        id: 'int-tfc',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema Fundamental del Cálculo',
        why: 'Entiende por qué derivar e integrar son operaciones inversas.',
        href: '/academy/calculo/teorema-fundamental-calculo',
        minutes: 10,
      },
      {
        id: 'int-bolz',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema de Bolzano',
        why: 'Garantiza raíces de funciones continuas por cambio de signo.',
        href: '/academy/calculo/teorema-bolzano',
        minutes: 7,
      },
      {
        id: 'int-weier',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema de Weierstrass',
        why: 'Por qué toda función continua en [a, b] alcanza máximo y mínimo.',
        href: '/academy/calculo/teorema-weierstrass',
        minutes: 6,
      },
    ],
  },
  {
    id: 'geometria-conicas',
    title: 'Geometría, Pitágoras y cónicas 3D',
    emoji: '🍯',
    summary: 'Áreas, perímetros, Pitágoras, Tales, panales hexagonales, GPS y secciones cónicas 3D.',
    courses: ['1-2-eso', '3-4-eso', '1-bach'],
    keywords: [
      'geometria', 'pitagoras', 'tales', 'thales', 'semejanza', 'area', 'areas', 'perimetro',
      'perimetros', 'poligonos', 'abejas', 'panal', 'hexagono', 'circunferencia', 'gps', 'elipse',
      'parabola', 'hiperbola', 'conicas', 'triangulo', 'poliedros',
    ],
    accent: '#3fe0b5',
    stops: [
      {
        id: 'geo-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Áreas y perímetros de figuras planas',
        why: 'Repasa las fórmulas fundamentales entendiendo de dónde salen.',
        href: 'https://mathlab-phi.vercel.app/geometria/areas_perimetros.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'geo-lab-pit',
        orbit: 'lab',
        role: 'visual',
        title: 'Teorema de Pitágoras',
        why: 'Demostración con cuadrados, ternas pitagóricas y cálculo de alturas.',
        href: 'https://mathlab-phi.vercel.app/geometria/pitagoras.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'geo-lab-tal',
        orbit: 'lab',
        role: 'visual',
        title: 'Teorema de Tales y semejanza',
        why: 'Proporciones de triángulos semejantes y cálculo con sombras.',
        href: 'https://mathlab-phi.vercel.app/geometria/tales.html',
        external: true,
        minutes: 8,
      },
      {
        id: 'geo-lab-con',
        orbit: 'lab',
        role: 'visual',
        title: 'Cónicas: La circunferencia',
        why: 'Ecuación reducida y general, posiciones relativas y potencia de un punto.',
        href: 'https://mathlab-phi.vercel.app/geometria/conicas_circumferencia.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'geo-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de geometría',
        why: 'Ya filtrado en Math Gym: Thales, Pitágoras, áreas y figuras planas.',
        href: '/gym?branch=geometria',
        minutes: 15,
      },
      {
        id: 'geo-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Dragón de las Rectas',
        why: 'Agiliza pendiente, ordenada en el origen y lectura de gráficas en el plano.',
        href: 'https://mathdojo-one.vercel.app/rectas.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'geo-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de geometría',
        why: 'Ya filtrado en Math Challenge: controles de medida, polígonos y Thales.',
        href: '/challenge?branch=geometria',
        minutes: 20,
      },
      {
        id: 'geo-bee',
        orbit: 'world',
        role: 'hook',
        title: 'La geometría perfecta del panal',
        why: 'Compara triángulos, cuadrados y hexágonos para ver quién ahorra más cera.',
        href: '/world/panales-abejas',
        minutes: 6,
      },
      {
        id: 'geo-gps',
        orbit: 'world',
        role: 'hook',
        title: 'Trilateración y GPS',
        why: 'Cruza tres circunferencias de satélites para clavar tu posición.',
        href: '/world/gps-trilateracion',
        minutes: 7,
      },
      {
        id: 'geo-con',
        orbit: 'simulator',
        role: 'visual',
        title: 'Secciones cónicas 3D',
        why: 'Corta un cono en vivo para generar circunferencia, elipse, parábola e hipérbola.',
        href: '/simulator/secciones-conicas-3d',
        minutes: 7,
      },
      {
        id: 'geo-craft',
        orbit: 'craft',
        role: 'visual',
        title: 'Poliedros interactivos (Voxel Polyhedra)',
        why: 'Construye y gira cuerpos geométricos en 3D.',
        href: '/craft/voxel-polyhedra',
        minutes: 6,
      },
      {
        id: 'geo-pit',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema de Pitágoras por disección',
        why: 'Una demostración visual imposible de olvidar.',
        href: '/academy/teoremas/teorema-pitagoras-diseccion',
        minutes: 5,
      },
      {
        id: 'geo-tales',
        orbit: 'academy',
        role: 'theory',
        title: 'Teorema de Tales y semejanza',
        why: 'Clave para medir alturas inaccesibles, mapas y escalas.',
        href: '/academy/geometria/teorema-tales-semejanza',
        minutes: 7,
      },
    ],
  },
  {
    id: 'trigonometria-ondas',
    title: 'Trigonometría, ondas y mapas',
    emoji: '🎧',
    summary: 'Seno, coseno y tangente con fichas, exámenes, cancelación activa de ruido, huracanes y Mercator.',
    courses: ['3-4-eso', '1-bach'],
    keywords: [
      'trigonometria', 'seno', 'coseno', 'tangente', 'onda', 'ondas', 'ruido', 'cancelacion',
      'auriculares', 'coriolis', 'huracan', 'huracanes', 'mercator', 'mapa', 'mapas', 'angulo',
      'angulos', 'radianes', '4 eso', '1 bach',
    ],
    accent: '#84cc16',
    stops: [
      {
        id: 'tri-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Razones trigonométricas y función seno',
        why: 'Domina triángulo rectángulo, circunferencia goniométrica y cuadrantes.',
        href: 'https://mathlab-phi.vercel.app/geometria/trigonometria.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'tri-lab-adv',
        orbit: 'lab',
        role: 'visual',
        title: 'Trigonometría avanzada (seno y coseno)',
        why: 'Teoremas del seno y del coseno, cuadrantes y doble observación.',
        href: 'https://mathlab-phi.vercel.app/geometria/trigonometria_avanzada.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'tri-lab-tab',
        orbit: 'lab',
        role: 'visual',
        title: 'Tabla de trigonometría básica',
        why: 'Formulario de razones notables de 0º a 90º y relaciones fundamentales.',
        href: 'https://mathlab-phi.vercel.app/tablas/tabla_trigonometria.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'tri-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Ejercicios de trigonometría',
        why: 'Ya filtrado en Math Gym: identidades, ecuaciones y problemas con alturas.',
        href: '/gym?branch=geometria&q=trigonometr',
        minutes: 15,
      },
      {
        id: 'tri-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Shuriken de Fracciones (razones y radianes)',
        why: 'Afianza fracciones para manejar π/6, π/4, π/3 y razones sin dudas.',
        href: 'https://mathdojo-one.vercel.app/fracciones.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'tri-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de trigonometría',
        why: 'Ya filtrado en Math Challenge: controles de 4.º ESO y 1.º Bach.',
        href: '/challenge?branch=geometria&q=trigonometr',
        minutes: 20,
      },
      {
        id: 'tri-anc',
        orbit: 'world',
        role: 'hook',
        title: 'Cancelación activa de ruido (con audio)',
        why: 'Suma dos ondas desfasadas 180° y escucha el silencio real.',
        href: '/world/cancelacion-ruido',
        minutes: 8,
      },
      {
        id: 'tri-cor',
        orbit: 'world',
        role: 'hook',
        title: '¿Por qué en el ecuador no hay huracanes?',
        why: 'Ve en acción el factor sen(φ) sobre la rotación de la Tierra.',
        href: '/world/huracanes-coriolis',
        minutes: 6,
      },
      {
        id: 'tri-mer',
        orbit: 'world',
        role: 'hook',
        title: 'La mentira de los mapas (Mercator)',
        why: 'Mueve países y comprueba la deformación 1/cos(φ).',
        href: '/world/mapas-mercator',
        minutes: 6,
      },
      {
        id: 'tri-sim',
        orbit: 'simulator',
        role: 'visual',
        title: 'Trigonometría 3D interactiva',
        why: 'Observa cómo girar en la circunferencia dibuja las ondas seno y coseno.',
        href: '/simulator/trigonometria-3d',
        minutes: 6,
      },
      {
        id: 'tri-th',
        orbit: 'academy',
        role: 'theory',
        title: 'Teoremas del seno y del coseno',
        why: 'Resuelve cualquier triángulo, aunque no sea rectángulo.',
        href: '/academy/geometria/teoremas-seno-coseno',
        minutes: 8,
      },
    ],
  },
  {
    id: 'vectores-grafos-ia',
    title: 'Vectores, grafos e inteligencia artificial',
    emoji: '🧭',
    summary: 'Producto escalar, ejercicios y exámenes filtrados, Spotify, bandadas de pájaros y rutas de Google Maps.',
    courses: ['3-4-eso', '1-bach', '2-bach', 'curioso'],
    keywords: [
      'vector', 'vectores', 'producto escalar', 'spotify', 'netflix', 'ia', 'inteligencia artificial',
      'recomendadores', 'bandadas', 'pajaros', 'boids', 'grafo', 'grafos', 'dijkstra',
      'google maps', 'rutas', 'billar', 'cauchy', 'schwarz', 'tren', 'salto', 'inercia',
      'galileo', 'parabola', 'vida real', 'curiosear',
    ],
    accent: '#b48cff',
    stops: [
      {
        id: 'vec-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Vectores y producto escalar',
        why: 'Módulo, dirección, sentido y ángulo entre dos vectores.',
        href: 'https://mathlab-phi.vercel.app/geometria/vectores.html',
        external: true,
        minutes: 9,
      },
      {
        id: 'vec-lab-rec',
        orbit: 'lab',
        role: 'visual',
        title: 'Geometría analítica: rectas en el plano',
        why: 'Vector director, las 6 ecuaciones de la recta y puntos de corte.',
        href: 'https://mathlab-phi.vercel.app/geometria/geometria_analitica_rectas.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'vec-lab-tab',
        orbit: 'lab',
        role: 'visual',
        title: 'Geometría vectorial en ℝ³ (formulario)',
        why: 'Producto escalar, vectorial y mixto, áreas y volúmenes en el espacio.',
        href: 'https://mathlab-phi.vercel.app/tablas/geometria_vectorial.html',
        external: true,
        minutes: 6,
      },
      {
        id: 'vec-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Ejercicios de vectores',
        why: 'Ya filtrado en Math Gym: operaciones vectoriales y geometría analítica.',
        href: '/gym?branch=geometria&q=vector',
        minutes: 15,
      },
      {
        id: 'vec-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Dragón de las Rectas (pendiente y coordenadas)',
        why: 'Gana precisión en pendientes, coordenadas y representación de rectas.',
        href: 'https://mathdojo-one.vercel.app/rectas.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'vec-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de vectores',
        why: 'Ya filtrado en Math Challenge: pruebas de vectores en el plano.',
        href: '/challenge?branch=geometria&q=vector',
        minutes: 20,
      },
      {
        id: 'vec-sel',
        orbit: 'selectividad',
        role: 'practice',
        title: 'Geometría en el espacio de Selectividad',
        why: 'Problemas oficiales de 2.º de Bachillerato.',
        href: '/selectividad',
        minutes: 20,
      },
      {
        id: 'vec-ia',
        orbit: 'world',
        role: 'hook',
        title: 'Cómo adivina Spotify o Netflix tus gustos',
        why: 'Convierte preferencias en flechas y mide su similitud con el coseno.',
        href: '/world/recomendadores-ia',
        minutes: 6,
      },
      {
        id: 'vec-boids',
        orbit: 'world',
        role: 'hook',
        title: 'Bandadas de pájaros y peces (Boids)',
        why: 'Tres reglas vectoriales simples crean coreografías hipnóticas.',
        href: '/world/bandadas-pajaros',
        minutes: 7,
      },
      {
        id: 'vec-train',
        orbit: 'world',
        role: 'hook',
        title: '¿Por qué al saltar en un tren no te vas hacia atrás?',
        why: 'Dos cámaras, suma de vectores, viento en el techo vs. vacío y relatividad de Galileo.',
        href: '/world/salto-en-el-tren',
        minutes: 8,
      },
      {
        id: 'vec-map',
        orbit: 'world',
        role: 'hook',
        title: 'Cómo calcula Google Maps el camino corto',
        why: 'Recorre un grafo urbano con atascos paso a paso (Dijkstra).',
        href: '/world/mapas-camino-corto',
        minutes: 7,
      },
      {
        id: 'vec-billar',
        orbit: 'craft',
        role: 'visual',
        title: 'Billar vectorial (juego interactivo)',
        why: 'Apunta sumando vectores y calculando rebotes reales.',
        href: '/craft/billar-vectorial',
        minutes: 6,
      },
      {
        id: 'vec-cs',
        orbit: 'academy',
        role: 'theory',
        title: 'Desigualdad de Cauchy–Schwarz y triangular',
        why: 'El porqué riguroso de que el coseno siempre esté entre −1 y 1.',
        href: '/academy/geometria/cauchy-schwarz-triangular',
        minutes: 8,
      },
    ],
  },
  {
    id: 'probabilidad-combinatoria',
    title: 'Probabilidad, Bayes y combinatoria',
    emoji: '🎲',
    summary: 'Combinatoria, fichas y exámenes filtrados, Cubo de Rubik, Monty Hall, Galton y teorema de Bayes.',
    courses: ['3-4-eso', '1-bach', '2-bach', 'curioso'],
    keywords: [
      'probabilidad', 'bayes', 'condicionada', 'combinatoria', 'permutaciones', 'factoriales',
      'azar', 'estadistica', 'normal', 'gauss', 'galton', 'monty hall', 'cumpleanos', 'rubik',
      'kolmogorov', 'grandes numeros', 'tcl', 'curiosear',
    ],
    accent: '#ff8a5b',
    stops: [
      {
        id: 'pro-lab-bas',
        orbit: 'lab',
        role: 'visual',
        title: 'Probabilidad básica, Laplace y distribuciones',
        why: 'Ley de Laplace, diagramas de árbol, Binomial y Normal.',
        href: 'https://mathlab-phi.vercel.app/estadistica/probabilidad.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'pro-lab',
        orbit: 'lab',
        role: 'visual',
        title: 'Combinatoria y probabilidad compuesta',
        why: 'Álgebra de Venn, teorema de Bayes y diagramas condicionales.',
        href: 'https://mathlab-phi.vercel.app/estadistica/probabilidad_combinatoria.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'pro-lab-inf',
        orbit: 'lab',
        role: 'visual',
        title: 'Inferencia estadística e intervalos de confianza',
        why: 'Medias muestrales, intervalos al 95 % y tamaño muestral mínimo.',
        href: 'https://mathlab-phi.vercel.app/estadistica/inferencia.html',
        external: true,
        minutes: 10,
      },
      {
        id: 'pro-gym',
        orbit: 'gym',
        role: 'practice',
        title: 'Hojas de probabilidad y estadística',
        why: 'Ya filtrado en Math Gym: Laplace, condicionada y estadística descriptiva.',
        href: '/gym?branch=estadistica',
        minutes: 15,
      },
      {
        id: 'pro-dojo',
        orbit: 'dojo',
        role: 'practice',
        title: 'Shuriken de Fracciones (Laplace y Bayes)',
        why: 'Agiliza fracciones, porcentajes y proporciones para resolver árboles y Bayes.',
        href: 'https://mathdojo-one.vercel.app/fracciones.html',
        external: true,
        minutes: 5,
      },
      {
        id: 'pro-chal',
        orbit: 'challenge',
        role: 'practice',
        title: 'Exámenes de estadística y probabilidad',
        why: 'Ya filtrado en Math Challenge: pruebas completas del bloque.',
        href: '/challenge?branch=estadistica',
        minutes: 20,
      },
      {
        id: 'pro-sel',
        orbit: 'selectividad',
        role: 'practice',
        title: 'Problemas de probabilidad de Selectividad',
        why: 'Convocatorias oficiales con solución detallada.',
        href: '/selectividad',
        minutes: 20,
      },
      {
        id: 'pro-rubik',
        orbit: 'world',
        role: 'hook',
        title: 'Cómo resolver un Cubo de Rubik (permutaciones)',
        why: 'Explora en 3D por qué un cubo tiene 43 trillones de estados.',
        href: '/world/cubo-rubik',
        minutes: 10,
      },
      {
        id: 'pro-monty',
        orbit: 'craft',
        role: 'visual',
        title: 'Paradoja de Monty Hall',
        why: 'Juega 50 rondas para comprobar por qué cambiar de puerta duplica tus opciones.',
        href: '/craft/monty-hall',
        minutes: 5,
      },
      {
        id: 'pro-galton',
        orbit: 'simulator',
        role: 'visual',
        title: 'Tablero de Galton interactivo',
        why: 'Suelta bolas para ver nacer la campana de Gauss frente a tus ojos.',
        href: '/simulator/tablero-galton',
        minutes: 6,
      },
      {
        id: 'pro-bayes',
        orbit: 'academy',
        role: 'theory',
        title: 'Probabilidad condicionada y Bayes',
        why: 'Domina los diagramas de árbol y falsos positivos.',
        href: '/academy/probabilidad/bayes-condicionada',
        minutes: 9,
      },
      {
        id: 'pro-tcl',
        orbit: 'academy',
        role: 'theory',
        title: 'Ley de los Grandes Números y TCL',
        why: 'Por qué los promedios se estabilizan y acaban siendo normales.',
        href: '/academy/probabilidad/ley-grandes-numeros-tcl',
        minutes: 8,
      },
    ],
  },
];

const STOP_WORDS = new Set([
  'de', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'en', 'a', 'al', 'del',
  'que', 'por', 'para', 'con', 'sin', 'no', 'si', 'mi', 'tu', 'su', 'hoy', 'manana', 'tengo',
  'quiero', 'aprender', 'estudiar', 'ver', 'como', 'sobre', 'desde', 'cero', 'algo', 'mas',
  'entiendo', 'explica', 'necesito', 'ayuda', 'tema', 'examen', 'prueba', 'repasar', 'repaso',
  'eso', 'bach', 'bachillerato', 'curso',
]);

/** Normaliza texto: sin tildes, minúsculas y sin signos de puntuación. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Detecta el objetivo del usuario a partir de una frase libre. */
export function detectGoalFromQuery(query: string): StudyGoal | null {
  const q = normalizeText(query);
  if (!q) return null;
  if (/(examen|selectividad|evau|ebau|pau|practicar|ejercicios|repas|test|prueba)/.test(q)) {
    return 'exam';
  }
  if (/(curiosear|curiosidad|demostra|teorema|juego|jugar|por que|vida real)/.test(q)) {
    return 'explore';
  }
  if (/(cero|no entiendo|empezar|basico|explica|comprender)/.test(q)) {
    return 'understand';
  }
  return null;
}

/** Detecta el curso a partir de una frase libre. */
export function detectCourseFromQuery(query: string): CourseId | null {
  const q = normalizeText(query);
  if (!q) return null;
  if (/\b(1|2|primero|segundo)\s*(?:[oºª]\s*)?(?:de\s+)?eso\b/.test(q)) return '1-2-eso';
  if (/\b(3|4|tercero|cuarto)\s*(?:[oºª]\s*)?(?:de\s+)?eso\b/.test(q)) return '3-4-eso';
  if (/\b(1|primero)\s*(?:[oºª]\s*)?(?:de\s+)?bach/.test(q)) return '1-bach';
  if (/\b(2|segundo)\s*(?:[oºª]\s*)?(?:de\s+)?bach|\b(selectividad|evau|ebau|pau)\b/.test(q)) return '2-bach';
  if (/(curiosear|curiosidad|vida real)/.test(q)) return 'curioso';
  return null;
}

const stemToken = (tok: string): string => {
  if (tok.length > 5 && tok.endsWith('es')) return tok.slice(0, -2);
  if (tok.length > 4 && tok.endsWith('s')) return tok.slice(0, -1);
  return tok;
};

/** Puntúa y devuelve las rutas ordenadas por relevancia para la consulta y el curso. */
export function matchLearningPaths(query: string, course: CourseId = 'all'): LearningPath[] {
  const norm = normalizeText(query);
  const tokens = norm.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const pool =
    course === 'all'
      ? LEARNING_PATHS
      : LEARNING_PATHS.filter((p) => p.courses.includes(course));

  if (tokens.length === 0) {
    return pool.length > 0 ? pool : LEARNING_PATHS;
  }

  const scored = LEARNING_PATHS.map((path) => {
    const titleNorm = normalizeText(path.title);
    const titleWords = titleNorm.split(' ').map(stemToken);
    const summaryNorm = normalizeText(path.summary);
    const kwNorm = path.keywords.map(normalizeText);
    const kwStems = kwNorm.map((k) => k.split(' ').map(stemToken).join(' '));
    const stopsNorm = path.stops.map((s) => normalizeText(`${s.title} ${s.why}`)).join(' ');

    let score = 0;

    if (norm.length >= 4 && kwNorm.some((kw) => norm.includes(kw) && kw.length >= 4)) {
      score += 22;
    }

    for (const tok of tokens) {
      const st = stemToken(tok);
      if (titleWords.includes(st)) score += 20;
      else if (titleNorm.includes(tok)) score += 12;

      if (kwNorm.includes(tok) || kwStems.includes(st)) score += 18;
      else if (kwNorm.some((kw) => kw.includes(st) && st.length >= 4)) score += 8;

      if (summaryNorm.includes(st) && st.length >= 4) score += 4;
      if (stopsNorm.includes(st) && st.length >= 4) score += 2;
    }

    if (score > 0 && course !== 'all' && path.courses.includes(course)) {
      score += 5;
    }

    return { path, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return pool.length > 0 ? pool : LEARNING_PATHS;
  }

  return scored.map((item) => item.path);
}

/**
 * Ordena y filtra las paradas según el objetivo elegido:
 * - understand: Math Lab -> Math Gym -> Math Dojo -> Math World -> Simulator/Craft/Tools -> Math Academy
 * - exam:       Math Lab -> Math Gym -> Math Challenge (+ Selectividad / Tools)
 * - explore:    Math World -> Math Simulator -> Math Gaming -> Math Academy -> Math Lab -> Tools
 */
export function orderStopsForGoal(path: LearningPath, goal: StudyGoal): RouteStop[] {
  if (goal === 'exam') {
    const examWeight: Partial<Record<OrbitKey, number>> = {
      lab: 0,
      gym: 1,
      challenge: 2,
      selectividad: 3,
      tools: 4,
    };
    return path.stops
      .filter((s) => examWeight[s.orbit] !== undefined)
      .sort((a, b) => (examWeight[a.orbit] ?? 99) - (examWeight[b.orbit] ?? 99));
  }

  if (goal === 'explore') {
    const exploreWeight: Partial<Record<OrbitKey, number>> = {
      world: 0,
      simulator: 1,
      craft: 2,
      academy: 3,
      lab: 4,
      tools: 5,
    };
    return path.stops
      .filter((s) => exploreWeight[s.orbit] !== undefined)
      .sort((a, b) => (exploreWeight[a.orbit] ?? 99) - (exploreWeight[b.orbit] ?? 99));
  }

  // Estándar ('understand'): Math Lab -> Math Gym -> Math Dojo -> Math World -> Simulator/Craft/Tools -> Math Academy
  const standardWeight: Partial<Record<OrbitKey, number>> = {
    lab: 0,
    gym: 1,
    dojo: 2,
    world: 3,
    simulator: 4,
    craft: 5,
    tools: 6,
    academy: 7,
  };
  return path.stops
    .filter((s) => standardWeight[s.orbit] !== undefined)
    .sort((a, b) => (standardWeight[a.orbit] ?? 99) - (standardWeight[b.orbit] ?? 99));
}

/** Suma los minutos estimados de las paradas dadas (o de toda la ruta). */
export function totalPathMinutes(path: LearningPath, goal?: StudyGoal): number {
  const list = goal ? orderStopsForGoal(path, goal) : path.stops;
  return list.reduce((acc, s) => acc + s.minutes, 0);
}

// =============================================================================
// Catálogo directo completo de lecciones reales en Math Lab y Math Dojo
// Todos los enlaces apuntan a archivos .html verificados en ./Math Lab y ./Math Dojo
// =============================================================================

export interface ExternalLesson {
  id: string;
  orbit: 'lab' | 'dojo';
  category: string;
  title: string;
  summary: string;
  href: string;
  courses: CourseTag[];
  keywords: string[];
}

const LAB = 'https://mathlab-phi.vercel.app';
const DOJO = 'https://mathdojo-one.vercel.app';

export const EXTERNAL_LESSONS: ExternalLesson[] = [
  // ---- MATH DOJO (8 entrenadores) ----
  {
    id: 'dojo-signos',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Ninja de los Signos',
    summary: 'Números enteros, regla de los signos y jerarquía de operaciones.',
    href: `${DOJO}/signos.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['signos', 'enteros', 'negativos', 'jerarquia', 'pemdas', 'dojo', 'calculo mental'],
  },
  {
    id: 'dojo-algebra',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Sensei del Álgebra',
    summary: 'Operaciones rápidas con monomios, coeficientes y exponentes.',
    href: `${DOJO}/algebra.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['monomios', 'algebra', 'exponentes', 'letras', 'terminos semejantes', 'dojo'],
  },
  {
    id: 'dojo-notables',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Katana de Binomios (productos notables)',
    summary: 'Entrena cuadrado de la suma, resta y suma por diferencia.',
    href: `${DOJO}/notables.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['identidades notables', 'productos notables', 'binomios', 'binomio', 'cuadrado', 'dojo'],
  },
  {
    id: 'dojo-factor',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Maestro del Factor',
    summary: 'Factor común y la trampa del 1 en expresiones algebraicas.',
    href: `${DOJO}/factor.html`,
    courses: ['3-4-eso'],
    keywords: ['factor comun', 'factorizar', 'factorizacion', 'polinomios', 'dojo'],
  },
  {
    id: 'dojo-ronin',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Ronin de las Potencias',
    summary: 'Bases, exponentes, potencias negativas y signos.',
    href: `${DOJO}/ronin.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['potencias', 'potencia', 'exponentes', 'bases', 'signos', 'dojo'],
  },
  {
    id: 'dojo-balanza',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Balanza del Monje (ecuaciones)',
    summary: 'Ecuaciones y transposición de términos manteniendo el equilibrio.',
    href: `${DOJO}/balanza.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['ecuacion', 'ecuaciones', 'balanza', 'transposicion', 'despejar', 'primer grado', 'dojo'],
  },
  {
    id: 'dojo-fracciones',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Shuriken de Fracciones',
    summary: 'Agilidad con operaciones racionales, sumas y simplificación.',
    href: `${DOJO}/fracciones.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['fraccion', 'fracciones', 'racionales', 'denominador', 'simplificar', 'dojo'],
  },
  {
    id: 'dojo-rectas',
    orbit: 'dojo',
    category: 'Entrenador',
    title: 'Dragón de las Rectas',
    summary: 'Pendiente (m) y ordenada en el origen (n) de funciones lineales.',
    href: `${DOJO}/rectas.html`,
    courses: ['1-2-eso', '3-4-eso', '1-bach'],
    keywords: ['rectas', 'recta', 'pendiente', 'ordenada', 'lineal', 'tangente', 'grafica', 'dojo'],
  },

  // ---- MATH LAB · ÁLGEBRA ----
  {
    id: 'lab-balanza',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Ecuaciones: La Balanza (1.º grado)',
    summary: 'Despeja la incógnita manteniendo el equilibrio paso a paso.',
    href: `${LAB}/algebra/balanzaecuaciones.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['ecuacion', 'ecuaciones', 'balanza', 'primer grado', 'despejar', 'incognita'],
  },
  {
    id: 'lab-segundo-grado',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Ecuaciones de 2.º Grado',
    summary: 'Fórmula general, discriminante y cortes de la parábola.',
    href: `${LAB}/algebra/segundo_grado.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['ecuacion', 'ecuaciones', 'segundo grado', 'cuadratica', 'discriminante', 'parabola', 'formula'],
  },
  {
    id: 'lab-bicuadradas',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Ecuaciones Bicuadradas',
    summary: 'Cambio de variable t = x² para resolver ecuaciones de cuarto grado.',
    href: `${LAB}/algebra/biquadradas.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['bicuadradas', 'bicuadrada', 'ecuacion', 'ecuaciones', 'cuarto grado', 'cambio de variable'],
  },
  {
    id: 'lab-sistemas',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Sistemas de Ecuaciones 2×2',
    summary: 'Sustitución, igualación, reducción y cruce gráfico de dos rectas.',
    href: `${LAB}/algebra/sistemas_ecuaciones.html`,
    courses: ['3-4-eso'],
    keywords: ['sistemas', 'sistema', 'ecuaciones', 'reduccion', 'sustitucion', 'igualacion'],
  },
  {
    id: 'lab-sistemas-nl',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Sistemas No Lineales',
    summary: 'Cruce de rectas con parábolas, circunferencias y ecuaciones cuadráticas.',
    href: `${LAB}/algebra/sistemas_no_lineales.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['sistemas no lineales', 'no lineales', 'ecuaciones', 'sistemas', 'parabola'],
  },
  {
    id: 'lab-sistemas3',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Sistemas Lineales 3×3 y Rouché',
    summary: 'Teorema de Rouché–Frobenius, Gauss y regla de Cramer con parámetros.',
    href: `${LAB}/algebra/sistemas_lineales3.html`,
    courses: ['2-bach'],
    keywords: ['sistemas', '3x3', 'rouche', 'frobenius', 'gauss', 'cramer', 'parametros', 'matrices'],
  },
  {
    id: 'lab-inecuaciones',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Inecuaciones e Intervalos',
    summary: 'Desigualdades lineales, cuadráticas y regiones en el plano.',
    href: `${LAB}/algebra/inecuaciones.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['inecuaciones', 'inecuacion', 'desigualdad', 'intervalos', 'regiones'],
  },
  {
    id: 'lab-monomios',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Introducción a los Monomios',
    summary: 'El lenguaje de las letras, coeficientes, parte literal y grado.',
    href: `${LAB}/algebra/monomios.html`,
    courses: ['1-2-eso'],
    keywords: ['monomios', 'monomio', 'algebra', 'grado', 'coeficiente', 'letras'],
  },
  {
    id: 'lab-notables',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Identidades Notables (visual)',
    summary: 'Desarrollos geométricos del cuadrado de sumas, diferencias y binomios.',
    href: `${LAB}/algebra/notables.html`,
    courses: ['3-4-eso'],
    keywords: ['identidades notables', 'productos notables', 'binomios', 'cuadrado', 'diferencia'],
  },
  {
    id: 'lab-polinomios',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Polinomios Avanzados',
    summary: 'División por caja, factor común y fracciones algebraicas.',
    href: `${LAB}/algebra/polinomios_avanzados.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['polinomios', 'polinomio', 'division', 'factor comun', 'fracciones algebraicas'],
  },
  {
    id: 'lab-ruffini',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Ruffini y Factorización',
    summary: 'Raíces enteras y descomposición de polinomios de grado 3 o superior.',
    href: `${LAB}/algebra/ruffini_raices.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['ruffini', 'raices', 'factorizar', 'factorizacion', 'polinomios', 'resto'],
  },
  {
    id: 'lab-matrices',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Matrices y Operaciones',
    summary: 'Dimensiones, suma, producto fila por columna y matriz identidad.',
    href: `${LAB}/algebra/intro_matrices.html`,
    courses: ['2-bach'],
    keywords: ['matrices', 'matriz', 'producto', 'identidad', 'dimensiones', 'multiplicacion'],
  },
  {
    id: 'lab-determinantes',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Determinantes, Rango e Inversa',
    summary: 'Regla de Sarrus visual, rango por menores y matriz inversa por adjuntos.',
    href: `${LAB}/algebra/determinantes.html`,
    courses: ['2-bach'],
    keywords: ['determinantes', 'determinante', 'sarrus', 'rango', 'inversa', 'adjuntos', 'matrices'],
  },
  {
    id: 'lab-complejos',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Números Complejos (ℂ)',
    summary: 'Plano de Argand, forma binómica y polar, De Moivre e identidad de Euler.',
    href: `${LAB}/algebra/numeros_complejos.html`,
    courses: ['1-bach'],
    keywords: ['complejos', 'complejo', 'imaginario', 'argand', 'polar', 'binomica', 'moivre', 'euler'],
  },
  {
    id: 'lab-sucesiones',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Sucesiones y Progresiones',
    summary: 'Término general y suma de series aritméticas y geométricas infinitas.',
    href: `${LAB}/algebra/sucesiones.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['sucesiones', 'progresiones', 'aritmetica', 'geometrica', 'serie'],
  },
  {
    id: 'lab-fibonacci',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Fibonacci y Proporción Áurea',
    summary: 'La sucesión de Fibonacci, la espiral áurea y el número Φ.',
    href: `${LAB}/algebra/fibonacci.html`,
    courses: ['3-4-eso', 'curioso'],
    keywords: ['fibonacci', 'aurea', 'phi', 'espiral', 'sucesiones'],
  },
  {
    id: 'lab-financiera',
    orbit: 'lab',
    category: 'Álgebra',
    title: 'Matemática Financiera',
    summary: 'Interés simple, interés compuesto, porcentajes y capitalización.',
    href: `${LAB}/algebra/financiera.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['financiera', 'interes', 'compuesto', 'simple', 'hipoteca', 'porcentajes', 'tae'],
  },
  {
    id: 'lab-func-concepto',
    orbit: 'lab',
    category: 'Funciones',
    title: 'Concepto de Función',
    summary: 'La máquina de transformar entradas (x) en salidas (y).',
    href: `${LAB}/algebra/funciones_concepto.html`,
    courses: ['1-2-eso'],
    keywords: ['funcion', 'funciones', 'maquina', 'dominio', 'imagen', 'variable'],
  },
  {
    id: 'lab-func-lineales',
    orbit: 'lab',
    category: 'Funciones',
    title: 'Funciones Lineales (y = mx + n)',
    summary: 'Manipula la pendiente y la ordenada en el origen en directo.',
    href: `${LAB}/FuncionesLineales.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['funciones lineales', 'lineal', 'recta', 'pendiente', 'ordenada', 'afin'],
  },

  // ---- MATH LAB · ANÁLISIS Y FUNCIONES ----
  {
    id: 'lab-analisis-func',
    orbit: 'lab',
    category: 'Funciones',
    title: 'Análisis de Funciones',
    summary: 'Dominio, recorrido, continuidad, extremos relativos y límites.',
    href: `${LAB}/funciones/analisis_funciones.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['funciones', 'dominio', 'recorrido', 'continuidad', 'maximos', 'minimos', 'grafica'],
  },
  {
    id: 'lab-func-avanzadas',
    orbit: 'lab',
    category: 'Funciones',
    title: 'Funciones Avanzadas (exponenciales y logaritmos)',
    summary: 'Proporcionalidad inversa, funciones exponenciales y logarítmicas.',
    href: `${LAB}/funciones/funciones_avanzadas.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['exponencial', 'exponenciales', 'logaritmo', 'logaritmos', 'hiperbola', 'funciones'],
  },
  {
    id: 'lab-limites',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Límites y Continuidad',
    summary: 'Indeterminaciones (0/0, ∞/∞), asíntotas y discontinuidades.',
    href: `${LAB}/analisis/limites_continuidad.html`,
    courses: ['1-bach', '2-bach'],
    keywords: ['limites', 'limite', 'continuidad', 'asintotas', 'indeterminacion', 'salto', 'conjugado'],
  },
  {
    id: 'lab-derivadas-intro',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Derivadas: Concepto y Cálculo',
    summary: 'Tasa de variación, recta tangente y reglas de derivación paso a paso.',
    href: `${LAB}/analisis/derivadas_intro.html`,
    courses: ['1-bach', '2-bach'],
    keywords: ['derivadas', 'derivada', 'tangente', 'reglas', 'cadena', 'tasa variacion'],
  },
  {
    id: 'lab-derivadas-apl',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Aplicaciones de las Derivadas',
    summary: 'Monotonía, máximos y mínimos, curvatura, inflexión y optimización.',
    href: `${LAB}/algebra/derivadas_aplicaciones.html`,
    courses: ['2-bach'],
    keywords: ['derivadas', 'derivada', 'aplicaciones', 'optimizacion', 'maximos', 'minimos', 'curvatura', 'monotonia'],
  },
  {
    id: 'lab-derivadas-adv',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Derivadas: Teoremas Avanzados',
    summary: 'Visualizador del teorema de Rolle y regla de L\'Hôpital.',
    href: `${LAB}/analisis/derivadas_avanzadas.html`,
    courses: ['2-bach'],
    keywords: ['derivadas', 'rolle', 'hopital', 'lhopital', 'teoremas', 'limites', 'valor medio'],
  },
  {
    id: 'lab-integrales',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Integrales y Métodos',
    summary: 'Sumas de Riemann, inmediatas, cambio de variable y por partes (ALPES).',
    href: `${LAB}/analisis/integrales.html`,
    courses: ['2-bach'],
    keywords: ['integrales', 'integral', 'primitivas', 'riemann', 'partes', 'alpes', 'cambio variable'],
  },
  {
    id: 'lab-integrales-apl',
    orbit: 'lab',
    category: 'Análisis',
    title: 'Aplicaciones de la Integral',
    summary: 'Integral definida, regla de Barrow y área entre curvas.',
    href: `${LAB}/analisis/aplicaciones_integrales.html`,
    courses: ['2-bach'],
    keywords: ['integral', 'integrales', 'barrow', 'area', 'curvas', 'definida', 'calculo'],
  },

  // ---- MATH LAB · ARITMÉTICA ----
  {
    id: 'lab-operaciones',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Operaciones Básicas',
    summary: 'Suma, resta, multiplicación como área y división entera.',
    href: `${LAB}/aritmetica/operaciones.html`,
    courses: ['1-2-eso'],
    keywords: ['operaciones', 'suma', 'resta', 'multiplicacion', 'division', 'naturales'],
  },
  {
    id: 'lab-enteros',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Números Enteros (ℤ)',
    summary: 'Termómetro, ascensor y operaciones en la recta numérica.',
    href: `${LAB}/aritmetica/enteros.html`,
    courses: ['1-2-eso'],
    keywords: ['enteros', 'negativos', 'positivos', 'recta numerica', 'signos'],
  },
  {
    id: 'lab-fracciones',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Fracciones Visuales',
    summary: 'Pizza interactiva, fracciones equivalentes y sumas.',
    href: `${LAB}/aritmetica/fracciones.html`,
    courses: ['1-2-eso'],
    keywords: ['fracciones', 'fraccion', 'equivalentes', 'pizza', 'suma fracciones'],
  },
  {
    id: 'lab-combinadas',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Operaciones Combinadas',
    summary: 'Jerarquía y orden estricto de las operaciones (PEMDAS).',
    href: `${LAB}/aritmetica/combinadas.html`,
    courses: ['1-2-eso'],
    keywords: ['combinadas', 'jerarquia', 'pemdas', 'parentesis', 'prioridad'],
  },
  {
    id: 'lab-potencias',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Potencias y Exponentes',
    summary: 'Propiedades básicas de potencias y exponente negativo.',
    href: `${LAB}/aritmetica/potencias.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['potencias', 'potencia', 'exponentes', 'exponente negativo', 'propiedades'],
  },
  {
    id: 'lab-mcm-mcd',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'MCM y MCD',
    summary: 'Descomposición factorial y diagramas de Venn.',
    href: `${LAB}/aritmetica/mcm_mcd.html`,
    courses: ['1-2-eso'],
    keywords: ['mcm', 'mcd', 'minimo comun multiplo', 'maximo comun divisor', 'factores'],
  },
  {
    id: 'lab-unidades',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Cambio de Unidades',
    summary: 'Escala métrica y equivalencia 1 L = 1 dm³.',
    href: `${LAB}/aritmetica/unitats.html`,
    courses: ['1-2-eso'],
    keywords: ['unidades', 'sistema metrico', 'litros', 'metros', 'conversion'],
  },
  {
    id: 'lab-generatriz',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Fracción Generatriz',
    summary: 'Convierte decimales exactos y periódicos en fracciones.',
    href: `${LAB}/aritmetica/generatriz.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['generatriz', 'periodicos', 'decimales', 'fraccion'],
  },
  {
    id: 'lab-notacion',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Notación Científica',
    summary: 'Opera números astronómicos y microscópicos con potencias de 10.',
    href: `${LAB}/aritmetica/notacion_cientifica.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['notacion cientifica', 'potencias de 10', 'cientifica'],
  },
  {
    id: 'lab-reales-rad',
    orbit: 'lab',
    category: 'Aritmética',
    title: 'Reales y Radicales',
    summary: 'Números irracionales, operaciones con raíces y racionalización.',
    href: `${LAB}/aritmetica/reales_radicales.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['reales', 'radicales', 'raices', 'raiz', 'racionalizar', 'irracionales'],
  },

  // ---- MATH LAB · GEOMETRÍA Y TRIGONOMETRÍA ----
  {
    id: 'lab-coordenadas',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Coordenadas Cartesianas',
    summary: 'Cuadrantes, simetrías y representación de puntos en el plano.',
    href: `${LAB}/geometria/coordenadas.html`,
    courses: ['1-2-eso'],
    keywords: ['coordenadas', 'cartesianas', 'ejes', 'cuadrantes', 'plano'],
  },
  {
    id: 'lab-planols',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Elementos del Plano',
    summary: 'Transportador interactivo y clasificación de ángulos y triángulos.',
    href: `${LAB}/geometria/elements_planols.html`,
    courses: ['1-2-eso'],
    keywords: ['angulos', 'transportador', 'triangulos', 'plano', 'recto'],
  },
  {
    id: 'lab-poligonos',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Polígonos Regulares e Irregulares',
    summary: 'Suma de ángulos interiores y propiedades de polígonos.',
    href: `${LAB}/geometria/poligonos.html`,
    courses: ['1-2-eso'],
    keywords: ['poligonos', 'poligono', 'angulos interiores', 'hexagono', 'regular'],
  },
  {
    id: 'lab-pi',
    orbit: 'lab',
    category: 'Geometría',
    title: 'El Número π y la Rueda',
    summary: 'Despliega una circunferencia y comprueba que mide π diámetros.',
    href: `${LAB}/geometria/nombre_pi.html`,
    courses: ['1-2-eso', 'curioso'],
    keywords: ['pi', 'circunferencia', 'rueda', 'diametro', 'longitud'],
  },
  {
    id: 'lab-centros',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Los Centros del Triángulo',
    summary: 'Baricentro, ortocentro, circuncentro, incentro y recta de Euler.',
    href: `${LAB}/geometria/centros_triangulos.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['centros triangulo', 'baricentro', 'ortocentro', 'circuncentro', 'incentro', 'euler'],
  },
  {
    id: 'lab-areas',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Perímetros y Áreas',
    summary: 'Deduce visualmente las áreas de las figuras planas.',
    href: `${LAB}/geometria/areas_perimetros.html`,
    courses: ['1-2-eso'],
    keywords: ['areas', 'area', 'perimetros', 'perimetro', 'triangulo', 'rectangulo'],
  },
  {
    id: 'lab-pitagoras',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Teorema de Pitágoras',
    summary: 'Demostración con cuadrados, ternas pitagóricas y cálculo de alturas.',
    href: `${LAB}/geometria/pitagoras.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['pitagoras', 'hipotenusa', 'cateto', 'triangulo rectangulo'],
  },
  {
    id: 'lab-cuerpos',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Cuerpos Geométricos 3D',
    summary: 'Sólidos platónicos, desarrollos planos de prismas y volúmenes.',
    href: `${LAB}/geometria/cuerpos_geometricos.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['cuerpos geometricos', 'volumenes', 'volumen', 'poliedros', 'platonicos', 'prismas'],
  },
  {
    id: 'lab-tales',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Teorema de Tales',
    summary: 'Semejanza de triángulos y cálculo de alturas por sombras.',
    href: `${LAB}/geometria/tales.html`,
    courses: ['3-4-eso'],
    keywords: ['tales', 'thales', 'semejanza', 'sombras', 'proporcion'],
  },
  {
    id: 'lab-vectores',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Vectores en el Plano',
    summary: 'Módulo, dirección, sentido, operaciones y producto escalar.',
    href: `${LAB}/geometria/vectores.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['vectores', 'vector', 'modulo', 'producto escalar', 'direccion'],
  },
  {
    id: 'lab-trig',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Trigonometría Básica',
    summary: 'SOH-CAH-TOA, razones trigonométricas y circunferencia goniométrica.',
    href: `${LAB}/geometria/trigonometria.html`,
    courses: ['3-4-eso'],
    keywords: ['trigonometria', 'seno', 'coseno', 'tangente', 'sohcahtoa', 'goniometrica'],
  },
  {
    id: 'lab-trig-adv',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Trigonometría Avanzada',
    summary: 'Teoremas del seno y del coseno, cuadrantes y doble observación.',
    href: `${LAB}/geometria/trigonometria_avanzada.html`,
    courses: ['1-bach'],
    keywords: ['trigonometria', 'teorema seno', 'teorema coseno', 'triangulos', 'angulos'],
  },
  {
    id: 'lab-analitica',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Geometría Analítica (rectas)',
    summary: 'Vector director, las 6 ecuaciones de la recta y punto de corte.',
    href: `${LAB}/geometria/geometria_analitica_rectas.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['geometria analitica', 'rectas', 'vector director', 'ecuacion recta'],
  },
  {
    id: 'lab-conicas',
    orbit: 'lab',
    category: 'Geometría',
    title: 'Cónicas: La Circunferencia',
    summary: 'Ecuación reducida y general, posiciones relativas y potencia.',
    href: `${LAB}/geometria/conicas_circumferencia.html`,
    courses: ['1-bach'],
    keywords: ['conicas', 'circunferencia', 'centro', 'radio', 'tangencias'],
  },

  // ---- MATH LAB · ESTADÍSTICA Y PROBABILIDAD ----
  {
    id: 'lab-est-basica',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Estadística Descriptiva',
    summary: 'Tablas de frecuencias, media, mediana y moda en vivo.',
    href: `${LAB}/estadistica/estadistica_basica.html`,
    courses: ['1-2-eso'],
    keywords: ['estadistica', 'media', 'mediana', 'moda', 'frecuencias'],
  },
  {
    id: 'lab-est-adv',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Estadística Analítica',
    summary: 'Cuartiles, varianza, desviación típica y correlación.',
    href: `${LAB}/estadistica/estadistica_avanzada.html`,
    courses: ['3-4-eso'],
    keywords: ['estadistica', 'cuartiles', 'varianza', 'desviacion tipica', 'correlacion'],
  },
  {
    id: 'lab-prob',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Probabilidad y Distribuciones',
    summary: 'Laplace, Bayes con árbol, Binomial B(n, p) y Normal N(μ, σ).',
    href: `${LAB}/estadistica/probabilidad.html`,
    courses: ['1-2-eso', '1-bach', '2-bach'],
    keywords: ['probabilidad', 'laplace', 'bayes', 'binomial', 'normal', 'gauss', 'arbol'],
  },
  {
    id: 'lab-prob-comb',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Probabilidad Compuesta y Combinatoria',
    summary: 'Álgebra de Venn, teorema de Bayes y diagramas condicionales.',
    href: `${LAB}/estadistica/probabilidad_combinatoria.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['probabilidad', 'combinatoria', 'bayes', 'condicionada', 'venn', 'permutaciones'],
  },
  {
    id: 'lab-prob-batx',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Probabilidad y Distribuciones (Bachillerato)',
    summary: 'Modelos de probabilidad avanzada y distribuciones continuas.',
    href: `${LAB}/estadistica/probabilidad_batx.html`,
    courses: ['1-bach', '2-bach'],
    keywords: ['probabilidad', 'bachillerato', 'normal', 'binomial', 'bayes'],
  },
  {
    id: 'lab-factoriales',
    orbit: 'lab',
    category: 'Estadística',
    title: 'El Número Factorial (n!)',
    summary: 'Multiplicación en cascada y por qué 0! = 1.',
    href: `${LAB}/estadistica/factoriales.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['factorial', 'factoriales', 'combinatoria', 'permutaciones'],
  },
  {
    id: 'lab-inferencia',
    orbit: 'lab',
    category: 'Estadística',
    title: 'Inferencia Estadística',
    summary: 'Medias muestrales, intervalos de confianza y tamaño muestral mínimo.',
    href: `${LAB}/estadistica/inferencia.html`,
    courses: ['2-bach'],
    keywords: ['inferencia', 'intervalo confianza', 'error', 'tamano muestral', 'estadistica'],
  },

  // ---- MATH LAB · PRÁCTICAS GUIADAS ----
  {
    id: 'lab-prac-ecu',
    orbit: 'lab',
    category: 'Práctica guiada',
    title: 'Práctica: Ecuaciones de 1.º Grado',
    summary: 'Ejercicios interactivos guiados paso a paso con pistas.',
    href: `${LAB}/ejercicios/practica_ecuaciones.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['practica', 'ecuacion', 'ecuaciones', 'primer grado', 'ejercicios'],
  },
  {
    id: 'lab-prac-prob-ecu',
    orbit: 'lab',
    category: 'Práctica guiada',
    title: 'Práctica: Problemas de Ecuaciones',
    summary: 'Traduce enunciados cotidianos a ecuaciones y resuélvelos.',
    href: `${LAB}/ejercicios/practica_problemas_ecuaciones.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['problemas', 'ecuacion', 'ecuaciones', 'plantear', 'enunciados'],
  },
  {
    id: 'lab-prac-mcm',
    orbit: 'lab',
    category: 'Práctica guiada',
    title: 'Práctica: m.c.m. y M.C.D.',
    summary: 'Retos guiados de descomposición y múltiplos comunes.',
    href: `${LAB}/ejercicios/practica_mcm_mcd.html`,
    courses: ['1-2-eso'],
    keywords: ['practica', 'mcm', 'mcd', 'multiplos', 'divisores'],
  },
  {
    id: 'lab-prac-frac',
    orbit: 'lab',
    category: 'Práctica guiada',
    title: 'Práctica: Suma y Resta de Fracciones',
    summary: 'Entrenador paso a paso con denominador común.',
    href: `${LAB}/ejercicios/practica_suma_fracciones.html`,
    courses: ['1-2-eso'],
    keywords: ['practica', 'fracciones', 'suma', 'resta', 'denominador'],
  },
  {
    id: 'lab-entrenador',
    orbit: 'lab',
    category: 'Práctica guiada',
    title: 'Entrenador Matemático General',
    summary: 'Retos aleatorios con pistas y corrección detallada.',
    href: `${LAB}/ejercicios/entrenador.html`,
    courses: ['1-2-eso', '3-4-eso', '1-bach', '2-bach'],
    keywords: ['entrenador', 'practicar', 'ejercicios', 'retos'],
  },

  // ---- MATH LAB · TABLAS Y FORMULARIOS ----
  {
    id: 'tab-divisibilidad',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Reglas de Divisibilidad (tabla)',
    summary: 'Criterios del 2, 3, 5, 11, 13 en ficha A4 imprimible.',
    href: `${LAB}/tablas/reglas_divisibilidad.html`,
    courses: ['1-2-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'divisibilidad', 'criterios', 'multiplos'],
  },
  {
    id: 'tab-derivadas',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Tabla de Derivadas',
    summary: 'Álgebra de derivadas, simples y regla de la cadena.',
    href: `${LAB}/tablas/tabla_derivadas.html`,
    courses: ['1-bach', '2-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'derivadas', 'derivada', 'cadena'],
  },
  {
    id: 'tab-integrales',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Tabla de Integrales Inmediatas',
    summary: 'Primitivas inmediatas, compuestas y tipos arco para imprimir.',
    href: `${LAB}/tablas/tabla_integrales.html`,
    courses: ['2-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'integrales', 'primitivas', 'inmediatas'],
  },
  {
    id: 'tab-trig-id',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Identidades Trigonométricas',
    summary: 'Suma y resta, ángulo doble, ángulo mitad y productos.',
    href: `${LAB}/tablas/identidades_trigonometricas.html`,
    courses: ['1-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'identidades', 'trigonometricas', 'angulo doble'],
  },
  {
    id: 'tab-trig',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Tabla de Trigonometría Básica',
    summary: 'Razones notables de 0º a 90º y relaciones fundamentales.',
    href: `${LAB}/tablas/tabla_trigonometria.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'trigonometria', 'seno', 'coseno', 'notables'],
  },
  {
    id: 'tab-geo-vec',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Geometría Vectorial en ℝ³ (tabla)',
    summary: 'Producto escalar, vectorial, mixto, áreas y volúmenes.',
    href: `${LAB}/tablas/geometria_vectorial.html`,
    courses: ['2-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'geometria vectorial', 'vectores', 'mixto', 'espacio'],
  },
  {
    id: 'tab-notables',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Identidades Notables (chuleta)',
    summary: 'Resumen imprimible de los 3 productos notables esenciales.',
    href: `${LAB}/tablas/identidades_notables.html`,
    courses: ['3-4-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'identidades notables', 'binomios'],
  },
  {
    id: 'tab-geo-form',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Áreas, Perímetros y Volúmenes (tabla)',
    summary: 'Catálogo de fórmulas para figuras 2D y cuerpos 3D.',
    href: `${LAB}/tablas/geometria_formulas.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'areas', 'perimetros', 'volumenes', 'geometria'],
  },
  {
    id: 'tab-potencias',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Potencias y Radicales (tabla)',
    summary: 'Leyes de exponentes, raíces y racionalización.',
    href: `${LAB}/tablas/potencias_radicales.html`,
    courses: ['1-2-eso', '3-4-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'potencias', 'radicales', 'exponentes'],
  },
  {
    id: 'tab-progresiones',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Progresiones Aritméticas y Geométricas',
    summary: 'Término general, sumas finitas y series infinitas.',
    href: `${LAB}/tablas/progresiones.html`,
    courses: ['3-4-eso', '1-bach'],
    keywords: ['tabla', 'formula', 'chuleta', 'progresiones', 'sucesiones'],
  },
  {
    id: 'tab-jerarquia',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Jerarquía de Operaciones (PEMDAS)',
    summary: 'Guía rápida de prioridades de cálculo.',
    href: `${LAB}/tablas/jerarquia_operaciones.html`,
    courses: ['1-2-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'jerarquia', 'pemdas', 'prioridad'],
  },
  {
    id: 'tab-signos',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Regla de los Signos (Enteros)',
    summary: 'Sumas, restas, multiplicación y división con enteros.',
    href: `${LAB}/tablas/signos_enteros.html`,
    courses: ['1-2-eso'],
    keywords: ['tabla', 'formula', 'chuleta', 'signos', 'enteros'],
  },
  {
    id: 'tab-pitagorica',
    orbit: 'lab',
    category: 'Formulario',
    title: 'Tabla Pitagórica (1 al 12)',
    summary: 'Matriz de multiplicación para detectar patrones y múltiplos.',
    href: `${LAB}/tablas/tabla_pitagorica.html`,
    courses: ['1-2-eso'],
    keywords: ['tabla', 'pitagorica', 'multiplicar', 'chuleta'],
  },
];

/** Busca lecciones y entrenadores directos exactos en Math Lab y Math Dojo. */
export function searchDirectLessons(
  query: string,
  course: CourseId = 'all',
  limit = 6,
): ExternalLesson[] {
  const norm = normalizeText(query);
  const tokens = norm.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  if (tokens.length === 0) return [];

  const wantsFormula = /(tabla|formula|chuleta|resumen)/.test(norm);

  const scored = EXTERNAL_LESSONS.map((lesson) => {
    const titleNorm = normalizeText(lesson.title);
    const titleWords = titleNorm.split(' ').map(stemToken);
    const summaryNorm = normalizeText(lesson.summary);
    const kwNorm = lesson.keywords.map(normalizeText);
    const kwStems = kwNorm.map((k) => k.split(' ').map(stemToken).join(' '));

    let score = 0;

    if (norm.length >= 4 && kwNorm.some((kw) => norm.includes(kw) && kw.length >= 4)) {
      score += 24;
    }

    for (const tok of tokens) {
      const st = stemToken(tok);
      if (titleWords.includes(st)) score += 24;
      else if (titleNorm.includes(st) && st.length >= 4) score += 14;

      if (kwNorm.includes(tok) || kwStems.includes(st)) score += 20;
      else if (kwNorm.some((kw) => kw.includes(st) && st.length >= 4)) score += 10;

      if (summaryNorm.includes(st) && st.length >= 4) score += 5;
    }

    if (score > 0) {
      if (course !== 'all' && lesson.courses.includes(course)) {
        score += 4;
      }
      if (
        !wantsFormula &&
        lesson.category !== 'Formulario' &&
        lesson.category !== 'Práctica guiada'
      ) {
        score += 2;
      }
    }

    return { lesson, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((item) => item.lesson);
}
