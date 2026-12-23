// =============================================================================
// CONTENIDO PEDAGÓGICO — CUBO DE RUBIK STUDIO (2×2 y 3×3)
// =============================================================================

export interface NotationItem {
  token: string;
  label: string;
  faceColor: string;
  desc: string;
}

export const NOTATION_MOVES: NotationItem[] = [
  { token: 'R', label: 'Right', faceColor: '#ef4444', desc: 'Cara derecha · 90° horario (hacia arriba).' },
  { token: "R'", label: 'Right prima', faceColor: '#ef4444', desc: 'Cara derecha · 90° antihorario (hacia abajo).' },
  { token: 'U', label: 'Up', faceColor: '#facc15', desc: 'Cara superior · 90° horario (hacia la izquierda).' },
  { token: "U'", label: 'Up prima', faceColor: '#facc15', desc: 'Cara superior · 90° antihorario (hacia la derecha).' },
  { token: 'F', label: 'Front', faceColor: '#22c55e', desc: 'Cara frontal · 90° horario.' },
  { token: "F'", label: 'Front prima', faceColor: '#22c55e', desc: 'Cara frontal · 90° antihorario.' },
  { token: 'L', label: 'Left', faceColor: '#f97316', desc: 'Cara izquierda · 90° horario (hacia abajo).' },
  { token: "L'", label: 'Left prima', faceColor: '#f97316', desc: 'Cara izquierda · 90° antihorario (hacia arriba).' },
  { token: 'D', label: 'Down', faceColor: '#f8fafc', desc: 'Cara inferior · 90° horario.' },
  { token: "D'", label: 'Down prima', faceColor: '#f8fafc', desc: 'Cara inferior · 90° antihorario.' },
  { token: 'B', label: 'Back', faceColor: '#3b82f6', desc: 'Cara trasera · 90° horario.' },
  { token: "B'", label: 'Back prima', faceColor: '#3b82f6', desc: 'Cara trasera · 90° antihorario.' },
  { token: 'R2', label: 'Doble R', faceColor: '#ef4444', desc: '180° en la cara derecha (da igual el sentido).' },
  { token: 'U2', label: 'Doble U', faceColor: '#facc15', desc: '180° en la cara superior.' },
];

export type FocusMode = 'all' | 'cross' | 'firstLayer' | 'f2l';

export interface GuideAlg {
  name: string;
  alg: string;
  note?: string;
  fromSolved?: boolean;
}

export interface GuideStep {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  goalHtml: string;
  tipHtml?: string;
  warnHtml?: string;
  focus: FocusMode;
  yellowTop: boolean;
  algs: GuideAlg[];
}

export const GUIDE_BASICS: GuideStep[] = [
  {
    id: 'bas-1',
    num: '1',
    title: 'La regla de oro: Apartar, Subir, Meter y Bajar',
    subtitle: 'Cómo mover una pieza nueva sin deshacer lo que ya tienes bien',
    goalHtml:
      'El mayor miedo al empezar es: <em>«si muevo esta cara, rompo la que ya hice»</em>. El truco de todos los métodos es siempre el mismo: <span class="hl-amber">aparta</span> la pieza que quieres guardar, <span class="hl-cyan">sube</span> el hueco libre, <span class="hl-lime">mete</span> la pieza y <span class="hl-rose">baja</span> el bloque otra vez.',
    tipHtml:
      'No memorices letras todavía: mira el cubo 3D despacio y sigue el recorrido de la esquina frontal derecha al hacer <code>U R U\' R\'</code>.',
    focus: 'firstLayer',
    yellowTop: true,
    algs: [
      { name: 'Apartar → Subir → Meter → Bajar', alg: "U R U' R'", note: 'La maniobra más intuitiva de todo el cubo.' },
    ],
  },
  {
    id: 'bas-2',
    num: '2',
    title: 'El truco de la Margarita (Cruz blanca infalible)',
    subtitle: 'Cómo construir la cruz blanca sin saber nada de la «T» todavía',
    goalHtml:
      'Empieza con el <span class="hl-amber">centro amarillo arriba</span>. Sube las <strong>4 aristas blancas</strong> alrededor del amarillo formando una flor (<em>«margarita»</em>). No te preocupes por los colores laterales todavía.',
    tipHtml:
      'Cuando tengas los 4 pétalos blancos arriba, gira <code>U</code> hasta que el color lateral de un pétalo coincida con su centro y gíralo <strong>180° (<code>F2</code>)</strong> hacia abajo. ¡En 4 giros dobles tienes la cruz blanca perfecta!',
    focus: 'cross',
    yellowTop: true,
    algs: [
      { name: 'Alinear pétalo y bajar a la cruz', alg: 'U F2', note: 'Hazlo con cada una de las 4 aristas blancas.' },
    ],
  },
  {
    id: 'bas-3',
    num: '3',
    title: '¿Cómo se forma la «T» de colores?',
    subtitle: 'Aclarando la duda número 1 de todos los principiantes',
    goalHtml:
      'Una arista tiene <strong>2 colores</strong>. Antes de bajarla, gira <em>solo la capa superior</em> (<code>U</code>) hasta que su color frontal toque el centro del <strong>mismo color</strong>. Así formas una <span class="hl-cyan">columna de 2 pegatinas</span> y al completar la primera capa abajo verás una <span class="hl-lime">«T» invertida</span> en cada lado.',
    tipHtml:
      'Las dos fichas de color que ves «sobrar» en la capa de arriba <strong>son normales</strong>: pertenecen a la última capa (amarilla) y todavía no les toca colocarse.',
    focus: 'firstLayer',
    yellowTop: true,
    algs: [
      { name: 'Emparejar con centro e insertar', alg: "U R U' R'", note: 'Asegúrate de que el color coincide antes de bajar.' },
    ],
  },
  {
    id: 'bas-4',
    num: '4',
    title: 'Los 2 gatillos básicos de dedos',
    subtitle: 'Dos secuencias de 4 giros que usarás en casi todos los pasos',
    goalHtml:
      'Antes de saltar al método de principiantes, entrena estos dos movimientos cortos: el <span class="hl-lime">Sexy Move derecho</span> y su espejo <span class="hl-cyan">izquierdo</span>. Si los repites <strong>6 veces</strong>, el cubo vuelve exactamente a como empezó.',
    tipHtml:
      'Prueba a pulsar <strong>▶ Ver en 3D</strong> y observa cómo solo 4 giros mueven esquinas limpiamente sin desordenar toda la base.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Gatillo derecho (Sexy Move)', alg: "R U R' U'", note: 'El movimiento más famoso del speedcubing.', fromSolved: true },
      { name: 'Gatillo izquierdo (espejo)', alg: "L' U' L U", note: 'Exactamente igual, pero con la mano izquierda.', fromSolved: true },
    ],
  },
];

export const GUIDE_2X2: GuideStep[] = [
  {
    id: '2x2-1',
    num: '1',
    title: 'Cara blanca y primera capa completa',
    subtitle: 'Las 4 esquinas inferiores en su sitio correcto',
    goalHtml:
      'El cubo 2×2 no tiene centros ni aristas: solo <strong>8 esquinas</strong>. Elige una esquina con blanco como referencia y coloca las otras 3 haciendo que coincidan tanto el <span class="hl-lime">blanco abajo</span> como los colores laterales.',
    tipHtml:
      'Pon la esquina que quieras bajar en la <strong>esquina superior derecha frontal</strong> y repite el famoso <em>Sexy Move</em> hasta que encaje bien orientada.',
    focus: 'firstLayer',
    yellowTop: true,
    algs: [
      { name: 'Insertar esquina (Sexy Move)', alg: "R U R' U'", note: 'Repítelo 1, 3 o 5 veces según cómo mire el blanco.' },
    ],
  },
  {
    id: '2x2-2',
    num: '2',
    title: 'Orientar la cara amarilla',
    subtitle: 'Poner las 4 pegatinas amarillas mirando hacia arriba',
    goalHtml:
      'Con la cara blanca intacta abajo, aplica el algoritmo <span class="hl-amber">Sune</span> para girar las esquinas superiores hasta que la <span class="hl-amber">cara superior quede totalmente amarilla</span>.',
    tipHtml:
      'Si solo tienes <strong>1 pegatina amarilla</strong> arriba, colócala en la esquina frontal izquierda antes de aplicar Sune. Si hay 0 o 2, haz Sune una vez para llegar a un caso mejor.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Sune (orientar amarillas)', alg: "R U R' U R U2 R'", note: 'El algoritmo estrella del 2×2 y del 3×3.' },
    ],
  },
  {
    id: '2x2-3',
    num: '3',
    title: 'Permutar las esquinas finales',
    subtitle: 'Resolver los laterales de la capa superior',
    goalHtml:
      'Busca si dos esquinas adyacentes ya tienen el <strong>mismo color lateral</strong> (<em>«faros»</em>). Si existen, ponlos <strong>detrás (o a la izquierda)</strong> y ejecuta el algoritmo de intercambio.',
    tipHtml:
      'Si no hay ningún par de «faros», aplica el algoritmo una vez desde cualquier ángulo: aparecerá un par en el siguiente paso.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Permutar esquinas (T / J rápida)', alg: "R' F R' B2 R F' R' B2 R2", note: 'Con los «faros» mirando hacia atrás.' },
      { name: 'Alternativa intuitiva (Niklas)', alg: "U R U' L' U R' U' L", note: 'Mueve 3 esquinas sin alterar el blanco.' },
    ],
  },
];

export const GUIDE_3X3: GuideStep[] = [
  {
    id: '3x3-1',
    num: '1',
    title: 'La Cruz Blanca',
    subtitle: 'Alinear 4 aristas blancas con sus centros',
    goalHtml:
      'Forma una <span class="hl-lime">cruz blanca</span> asegurando que el segundo color de cada arista coincide con su <span class="hl-cyan">centro lateral</span> (verde-verde, rojo-rojo…). Si aún te lías, usa primero el <strong>truco de la Margarita</strong> de la sección <em>01 · Primeros Movimientos</em>.',
    tipHtml:
      'Este paso es muy intuitivo: practica primero sin algoritmos. Si una arista llega al sitio correcto pero <strong>volteada</strong>, usa este movimiento corto para darle la vuelta.',
    focus: 'cross',
    yellowTop: false,
    algs: [
      { name: 'Voltear arista frontal', alg: "F' U L' U'", note: 'Arista en posición frontal-superior invertida.' },
    ],
  },
  {
    id: '3x3-2',
    num: '2',
    title: 'Esquinas de la primera capa',
    subtitle: 'Completar la cara blanca y el primer cinturón',
    goalHtml:
      'Coloca cada una de las 4 <span class="hl-lime">esquinas blancas</span> entre sus dos centros correspondientes. Si tienes la cruz blanca <strong>abajo</strong>, sitúa la esquina justo encima de su hueco y repite el gatillo.',
    tipHtml:
      'No te limites a llenar la cara blanca: comprueba que el primer piso forma <strong>3 pegatinas del mismo color</strong> en cada lateral (una «T» invertida).',
    focus: 'firstLayer',
    yellowTop: true,
    algs: [
      { name: 'Encajar esquina (clásico)', alg: "R' D' R D", note: 'Versión Ruwix (repítelo 1, 3 o 5 veces).' },
      { name: 'Encajar esquina (Sexy Move)', alg: "R U R' U'", note: 'Más cómodo para los dedos al coger velocidad.' },
    ],
  },
  {
    id: '3x3-3',
    num: '3',
    title: 'Segunda capa (F2L básico)',
    subtitle: 'Insertar las 4 aristas centrales sin amarillo',
    goalHtml:
      'Con la cara blanca abajo, busca en la capa superior una arista <strong>sin color amarillo</strong>. Alinéala con su centro formando una «T» vertical y decide si baja hacia la <span class="hl-cyan">derecha</span> o hacia la <span class="hl-amber">izquierda</span>.',
    tipHtml:
      'Fíjate en la simetría: el algoritmo izquierdo es exactamente el <strong>reflejo en espejo</strong> del derecho. ¡Solo tienes que aprender uno y reflejarlo!',
    focus: 'f2l',
    yellowTop: true,
    algs: [
      { name: 'Insertar arista a la DERECHA', alg: "U R U' R' U' F' U F", note: 'Desde la «T» frontal.' },
      { name: 'Insertar arista a la IZQUIERDA', alg: "U' L' U L U F U' F'", note: 'Espejo exacto hacia la izquierda.' },
    ],
  },
  {
    id: '3x3-4',
    num: '4',
    title: 'La Cruz Amarilla',
    subtitle: 'Orientar las 4 aristas superiores (punto → L → línea → cruz)',
    goalHtml:
      'Ahora ignoramos las esquinas y buscamos solo formar una <span class="hl-amber">cruz amarilla</span> arriba. Siempre avanzarás siguiendo el orden: <strong>Punto → «L» (a las 9 en punto) → Línea horizontal → Cruz</strong>.',
    tipHtml:
      'Solo necesitas <strong>un algoritmo</strong>. Coloca la «L» apuntando arriba y a la izquierda, o la línea completamente horizontal antes de girar <code>F</code>.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Avanzar a Cruz Amarilla', alg: "F R U R' U' F'", note: 'Punto → L → Línea → Cruz.' },
    ],
  },
  {
    id: '3x3-5',
    num: '5',
    title: 'Alinear las aristas amarillas',
    subtitle: 'Hacer que la cruz coincida con los 4 centros laterales',
    goalHtml:
      'Gira la capa superior <code>U</code> hasta que al menos <strong>2 aristas amarillas</strong> coincidan con sus centros. Coloca las dos bien colocadas <strong>detrás y a la derecha</strong> y ejecuta el algoritmo.',
    tipHtml:
      'Si las dos aristas que coinciden están <em>opuestas</em> (delante y detrás), haz el algoritmo una vez desde cualquier lado para conseguir dos adyacentes.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Intercambiar aristas adyacentes', alg: "R U R' U R U2 R' U", note: 'Mantiene intactas las 2 primeras capas.' },
    ],
  },
  {
    id: '3x3-6',
    num: '6',
    title: 'Colocar las esquinas en su posición',
    subtitle: 'Cada esquina en su sitio (aunque esté girada)',
    goalHtml:
      'Mira cuántas esquinas están en su <span class="hl-violet">hueco correcto</span> (sus 3 colores coinciden con los 3 centros vecinos, sin importar si el amarillo mira arriba). Pon una esquina buena <strong>delante a la derecha</strong> y cicla las otras tres.',
    tipHtml:
      'Si ninguna esquina está en su sitio todavía, aplica el algoritmo una vez desde cualquier posición y aparecerá al menos una.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Ciclar 3 esquinas (Niklas)', alg: "U R U' L' U R' U' L", note: 'La esquina frontal derecha no se mueve.' },
    ],
  },
  {
    id: '3x3-7',
    num: '7',
    title: 'Orientar las esquinas finales',
    subtitle: '¡El último paso para resolver el cubo 3×3!',
    goalHtml:
      'Coloca una esquina sin orientar en la posición <strong>frontal derecha superior</strong> y repite <code>R\' D\' R D</code> hasta que su pegatina amarilla quede mirando arriba.',
    warnHtml:
      '<strong>¡Regla de oro!</strong> Cuando la esquina ya mire arriba, <strong>NO gires todo el cubo</strong>: gira solo la capa superior (<code>U</code>) para traer la siguiente esquina mala a la misma posición. Parece que el cubo se desarma por abajo… ¡pero en la última esquina encaja como por arte de magia!',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Orientar esquina final', alg: "R' D' R D", note: 'Hazlo 2 o 4 veces por esquina y gira solo U.' },
    ],
  },
];

export const GUIDE_CFOP: GuideStep[] = [
  {
    id: 'cfop-1',
    num: 'C',
    title: 'Cross · Cruz blanca abajo (≤ 8 giros)',
    subtitle: 'El primer pilar del método Fridrich / CFOP',
    goalHtml:
      'En lugar de usar la Margarita arriba y dar la vuelta al cubo, los speedcubers resuelven la <span class="hl-lime">cruz blanca directamente en la cara inferior (D)</span>. Así no pierdes tiempo rotando el cubo y ya puedes ver las primeras esquinas.',
    tipHtml:
      'Puedes planificar la cruz entera durante los <strong>15 segundos de inspección</strong> antes de tocar el cronómetro. Cualquier cruz se resuelve en 8 giros o menos.',
    focus: 'cross',
    yellowTop: true,
    algs: [
      { name: 'Ajuste rápido de arista frontal', alg: "F' D R' D'", note: 'Ejemplo de inserción manteniendo la cruz abajo.' },
    ],
  },
  {
    id: 'cfop-2',
    num: 'F',
    title: 'F2L · First Two Layers (Dos capas a la vez)',
    subtitle: 'Emparejar esquina + arista e insertarlas juntas',
    goalHtml:
      'El gran salto de velocidad de CFOP: en vez de hacer primero las 4 esquinas blancas y luego las 4 aristas centrales, emparejas cada <span class="hl-cyan">esquina blanca con su arista media</span> arriba y las bajas <strong>juntas en un solo hueco</strong>.',
    tipHtml:
      'Aunque existen 41 casos de F2L, casi todos se entienden de forma <strong>intuitiva</strong> separando las piezas y uniéndolas como si fueran un bloque antes de insertarlas.',
    focus: 'f2l',
    yellowTop: true,
    algs: [
      { name: 'F2L básico · Insertar par unido', alg: "U R U' R'", note: 'Cuando esquina y arista ya forman un bloque arriba.' },
      { name: 'F2L básico · Caso directo', alg: "R U R'", note: 'Cuando el blanco mira a la derecha y arriba coincide.' },
      { name: 'F2L · Separar pegadas', alg: "U' R U' R' U R U R'", note: 'Si están juntas pero mal orientadas.' },
    ],
  },
  {
    id: 'cfop-3',
    num: 'O',
    title: 'OLL · Orient Last Layer (2-Look OLL)',
    subtitle: 'Poner toda la cara amarilla mirando hacia arriba',
    goalHtml:
      'El OLL completo tiene 57 algoritmos, pero con <strong>2-Look OLL</strong> solo necesitas unos pocos: primero haces la <span class="hl-amber">cruz amarilla</span> (igual que en principiantes) y luego resuelves las 4 esquinas en un solo algoritmo.',
    tipHtml:
      'Estos tres algoritmos cubren algunos de los casos más frecuentes de la cara amarilla y son facilísimos de recordar por su ritmo.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'Sune (1 esquina amarilla delante-izq)', alg: "R U R' U R U2 R'", note: 'El OLL más útil y rápido.' },
      { name: 'Anti-Sune (espejo inverso)', alg: "R U2 R' U' R U' R'", note: 'Perfecto para ahorrar un segundo Sune.' },
      { name: 'Caso T / Sledgehammer', alg: "R U R' U' R' F R F'", note: 'Combina Sexy Move + Sledgehammer.' },
    ],
  },
  {
    id: 'cfop-4',
    num: 'P',
    title: 'PLL · Permute Last Layer (2-Look PLL)',
    subtitle: 'Mover todas las piezas amarillas a su sitio final',
    goalHtml:
      'Con la cara amarilla ya completa arriba, un solo algoritmo de <span class="hl-violet">PLL</span> coloca tanto esquinas como aristas en su lugar definitivo. Con <strong>2-Look PLL</strong> (primero esquinas, luego aristas) solo memorizas 4–6 secuencias.',
    tipHtml:
      'Aprende primero <strong>T-Perm</strong> (intercambia 2 esquinas adyacentes) y <strong>Ua/Ub-Perm</strong> (ciclan 3 aristas): con solo esos ya puedes resolver el cubo en menos de 30 segundos.',
    focus: 'all',
    yellowTop: true,
    algs: [
      { name: 'T-Perm (esquinas adyacentes)', alg: "R U R' U' R' F R2 U' R' U' R U R' F'", note: 'Orden 2: hacerlo dos veces vuelve a resuelto.' },
      { name: 'Ua-Perm (3 aristas antihorario)', alg: "R U' R U R U R U' R' U' R2", note: 'Orden 3: solo usa capas R y U.' },
      { name: 'Ub-Perm (3 aristas horario)', alg: "R2 U R U R' U' R' U' R' U R'", note: 'Inverso exacto de Ua-Perm.' },
      { name: 'Y-Perm (esquinas diagonales)', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", note: 'Cuando no hay «faros» en ningún lado.' },
    ],
  },
];

export interface MathExperiment {
  id: string;
  name: string;
  alg: string;
  order: number;
  summary: string;
}

export const MATH_EXPERIMENTS: MathExperiment[] = [
  {
    id: 'sexy',
    name: 'Sexy Move (conmutador puro)',
    alg: "R U R' U'",
    order: 6,
    summary: 'Su estructura es A · B · A⁻¹ · B⁻¹. Repetirlo exactamente 6 veces devuelve el cubo al estado resuelto.',
  },
  {
    id: 'sune',
    name: 'Sune (orientación amarilla)',
    alg: "R U R' U R U2 R'",
    order: 6,
    summary: 'Altera solo la capa superior y vuelve al inicio en exactamente 6 repeticiones.',
  },
  {
    id: 'ru',
    name: 'Ciclo largo R U',
    alg: 'R U',
    order: 105,
    summary: 'Solo alternando derecha y arriba, el cubo recorre 105 estados distintos antes de resolverse solo.',
  },
];
