import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  EXTERNAL_LESSONS,
  LEARNING_PATHS,
  detectCourseFromQuery,
  detectGoalFromQuery,
  matchLearningPaths,
  orderStopsForGoal,
  searchDirectLessons,
  totalPathMinutes,
} from '../src/lib/learningPaths.ts';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PAGES_DIR = path.join(ROOT_DIR, 'src', 'pages');
const MATH_LAB_DIR = path.join(ROOT_DIR, 'Math Lab');
const MATH_DOJO_DIR = path.join(ROOT_DIR, 'Math Dojo');

const MATH_LAB_ORIGIN = 'https://mathlab-phi.vercel.app/';
const MATH_DOJO_ORIGIN = 'https://mathdojo-one.vercel.app/';

function externalDeepLinkExists(href: string): boolean {
  const clean = href.split('?')[0].split('#')[0];
  if (clean.startsWith(MATH_LAB_ORIGIN)) {
    const rel = clean.slice(MATH_LAB_ORIGIN.length);
    return rel.length > 0 && rel.endsWith('.html') && fs.existsSync(path.join(MATH_LAB_DIR, rel));
  }
  if (clean.startsWith(MATH_DOJO_ORIGIN)) {
    const rel = clean.slice(MATH_DOJO_ORIGIN.length);
    return rel.length > 0 && rel.endsWith('.html') && fs.existsSync(path.join(MATH_DOJO_DIR, rel));
  }
  return false;
}

function internalHrefExists(href: string): boolean {
  const clean = href.split('?')[0].split('#')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(PAGES_DIR, 'index.astro'));
  const rel = clean.replace(/^\//, '');
  return (
    fs.existsSync(path.join(PAGES_DIR, `${rel}.astro`)) ||
    fs.existsSync(path.join(PAGES_DIR, rel, 'index.astro'))
  );
}

// Parseador ligero de objetos de catálogo gym.ts / challenge.ts
function loadCatalogEntries(relFile: string): Array<{ level: string; branch: string; haystack: string }> {
  const src = fs.readFileSync(path.join(ROOT_DIR, relFile), 'utf-8');
  const blocks = src.split(/\{\s*\n\s*id:/).slice(1);
  return blocks
    .filter((b) => b.includes('pdfPath'))
    .map((b) => {
      const level = b.match(/level:\s*['"]([^'"]+)['"]/)?.[1] || '';
      const branch = b.match(/branch:\s*['"]([^'"]+)['"]/)?.[1] || '';
      const topic = b.match(/topic:\s*['"]([^'"]+)['"]/)?.[1] || '';
      const title = b.match(/title:\s*['"]([^'"]+)['"]/)?.[1] || '';
      const description = b.match(/description:\s*['"]([^'"]+)['"]/)?.[1] || '';
      return {
        level,
        branch,
        haystack: `${title} ${description} ${topic} ${level}`.toLowerCase(),
      };
    });
}

describe('learningPaths', () => {
  it('contiene 11 rutas con IDs únicos y el 100 % de enlaces internos existentes en src/pages/', () => {
    assert.equal(LEARNING_PATHS.length, 11);
    const pathIds = new Set<string>();
    const stopIds = new Set<string>();

    for (const lp of LEARNING_PATHS) {
      assert.ok(!pathIds.has(lp.id), `ID de ruta duplicado: ${lp.id}`);
      pathIds.add(lp.id);
      assert.ok(lp.stops.length >= 5, `Ruta con muy pocas paradas: ${lp.id}`);
      assert.ok(totalPathMinutes(lp) > 20);

      for (const stop of lp.stops) {
        assert.ok(!stopIds.has(stop.id), `ID de parada duplicado: ${stop.id}`);
        stopIds.add(stop.id);
        if (!stop.external) {
          assert.ok(
            internalHrefExists(stop.href),
            `Enlace interno roto en ruta ${lp.id} (${stop.id}): ${stop.href}`,
          );
        } else {
          assert.ok(stop.href.startsWith('https://'), `URL externa inválida: ${stop.href}`);
        }
      }
    }
  });

  it('todos los enlaces filtrados /gym?... y /challenge?... devuelven >= 1 resultado real', () => {
    const gymEntries = loadCatalogEntries('src/data/gym.ts');
    const chalEntries = loadCatalogEntries('src/data/challenge.ts');

    for (const lp of LEARNING_PATHS) {
      for (const stop of lp.stops) {
        if (!stop.href.startsWith('/gym?') && !stop.href.startsWith('/challenge?')) continue;
        const [base, qs] = stop.href.split('?');
        const params = new URLSearchParams(qs);
        const level = params.get('level');
        const branch = params.get('branch');
        const q = (params.get('q') || '').trim().toLowerCase();
        const entries = base === '/gym' ? gymEntries : chalEntries;

        const hits = entries.filter((e) => {
          if (level && e.level !== level) return false;
          if (branch && e.branch !== branch) return false;
          if (q && !e.haystack.includes(q)) return false;
          return true;
        });

        assert.ok(
          hits.length > 0,
          `Filtro sin resultados en ${lp.id} (${stop.id}): ${stop.href}`,
        );
      }
    }
  });

  it('detecta correctamente intención de estudio y curso desde frases naturales', () => {
    assert.equal(detectGoalFromQuery('mañana tengo examen de derivadas'), 'exam');
    assert.equal(detectGoalFromQuery('no entiendo las matrices desde cero'), 'understand');
    assert.equal(detectGoalFromQuery('quiero ver curiosidades y demostraciones'), 'explore');

    assert.equal(detectCourseFromQuery('trigonometria 4 eso'), '3-4-eso');
    assert.equal(detectCourseFromQuery('selectividad matrices'), '2-bach');
    assert.equal(detectCourseFromQuery('ecuaciones 1.º eso'), '1-2-eso');
    assert.equal(detectCourseFromQuery('logaritmos 1 bach'), '1-bach');
  });

  it('separa correctamente ecuaciones de polinomios/Ruffini/potencias en las búsquedas', () => {
    const ecMatch = matchLearningPaths('ecuaciones', 'all')[0];
    assert.equal(ecMatch.id, 'ecuaciones-sistemas');
    for (const s of ecMatch.stops) {
      assert.ok(!/potencias|ruffini/i.test(s.title), `No debe mezclar ${s.title} en ecuaciones`);
    }

    assert.equal(matchLearningPaths('ruffini', 'all')[0].id, 'polinomios-potencias');
    assert.equal(matchLearningPaths('potencias y exponentes', 'all')[0].id, 'polinomios-potencias');
    assert.equal(matchLearningPaths('mañana tengo examen de derivadas', 'all')[0].id, 'limites-derivadas');
    assert.equal(matchLearningPaths('no entiendo las matrices', 'all')[0].id, 'matrices-sistemas');
    assert.equal(matchLearningPaths('bayes y probabilidad', 'all')[0].id, 'probabilidad-combinatoria');
  });

  it('aplica exactamente el orden pedido para modo estándar y modo examen', () => {
    const derivadas = LEARNING_PATHS.find((p) => p.id === 'limites-derivadas')!;
    const stdOrbits = orderStopsForGoal(derivadas, 'understand').map((s) => s.orbit);

    // Math Lab -> Math Gym -> Math Dojo -> Math World -> (Simulator) -> Math Academy
    const idx = (o: string) => stdOrbits.indexOf(o as typeof stdOrbits[number]);
    assert.ok(idx('lab') >= 0 && idx('gym') > idx('lab'));
    assert.ok(idx('dojo') > idx('gym'));
    assert.ok(idx('world') > idx('dojo'));
    assert.ok(idx('academy') > idx('world'));
    assert.equal(idx('challenge'), -1);

    const collapseOrbits = (orbits: string[]) =>
      orbits.filter((o, i) => i === 0 || o !== orbits[i - 1]);

    const examOrbits = orderStopsForGoal(derivadas, 'exam').map((s) => s.orbit);
    assert.deepEqual(collapseOrbits(examOrbits), ['lab', 'gym', 'challenge', 'selectividad']);
    assert.ok(!examOrbits.includes('world'));
    assert.ok(!examOrbits.includes('craft'));

    const ecExamOrbits = orderStopsForGoal(
      LEARNING_PATHS.find((p) => p.id === 'ecuaciones-sistemas')!,
      'exam',
    ).map((s) => s.orbit);
    assert.deepEqual(collapseOrbits(ecExamOrbits), ['lab', 'gym', 'challenge', 'tools']);
    assert.ok(!ecExamOrbits.includes('world'));
  });

  it('todos los enlaces de Math Lab y Math Dojo en rutas y catálogo existen en disco', () => {
    for (const lp of LEARNING_PATHS) {
      for (const stop of lp.stops) {
        if (stop.orbit === 'lab' || stop.orbit === 'dojo') {
          assert.ok(
            externalDeepLinkExists(stop.href),
            `Enlace directo roto o genérico en ${lp.id} (${stop.id}): ${stop.href}`,
          );
        }
      }
    }

    const ids = new Set<string>();
    for (const lesson of EXTERNAL_LESSONS) {
      assert.ok(!ids.has(lesson.id), `ID duplicado en EXTERNAL_LESSONS: ${lesson.id}`);
      ids.add(lesson.id);
      assert.ok(
        externalDeepLinkExists(lesson.href),
        `Archivo inexistente en EXTERNAL_LESSONS (${lesson.id}): ${lesson.href}`,
      );
    }
  });

  it('searchDirectLessons devuelve exactamente las lecciones clave esperadas', () => {
    assert.deepEqual(searchDirectLessons(''), []);

    const ecuHrefs = searchDirectLessons('ecuaciones').map((l) => l.href);
    assert.ok(
      ecuHrefs.some((h) => h.endsWith('algebra/balanzaecuaciones.html')),
      `Falta balanzaecuaciones.html en ${ecuHrefs.join(', ')}`,
    );
    assert.ok(
      ecuHrefs.some((h) => h.endsWith('algebra/segundo_grado.html')),
      `Falta segundo_grado.html en ${ecuHrefs.join(', ')}`,
    );
    assert.ok(
      ecuHrefs.some((h) => h === 'https://mathdojo-one.vercel.app/balanza.html'),
      `Falta balanza.html (Dojo) en ${ecuHrefs.join(', ')}`,
    );

    assert.ok(searchDirectLessons('bicuadradas')[0].href.endsWith('algebra/biquadradas.html'));
    assert.ok(searchDirectLessons('complejos')[0].href.endsWith('algebra/numeros_complejos.html'));

    const intHrefs = searchDirectLessons('integrales').map((l) => l.href);
    assert.ok(intHrefs.some((h) => h.endsWith('analisis/integrales.html')));

    const notHrefs = searchDirectLessons('identidades notables').map((l) => l.href);
    assert.ok(
      notHrefs.some((h) => h.endsWith('algebra/notables.html')),
      `Falta algebra/notables.html (Lab) en ${notHrefs.join(', ')}`,
    );
    assert.ok(
      notHrefs.some((h) => h === 'https://mathdojo-one.vercel.app/notables.html'),
      `Falta notables.html (Dojo) en ${notHrefs.join(', ')}`,
    );
  });
});
