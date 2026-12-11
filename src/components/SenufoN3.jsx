import { useState, useEffect } from 'react';
import { Parser, Store } from 'n3';

const SENUFO_URL = '/ontology/senufo/senufo.ttl';
const MAKONDE_URL = '/ontology/makonde/makonde.ttl';
const RDFS_LABEL = 'http://www.w3.org/2000/01/rdf-schema#label';
const RDFS_COMMENT = 'http://www.w3.org/2000/01/rdf-schema#comment';

const SENUFO_NS = 'https://w3id.org/radest-senufo#';
const MAKONDE_NS = 'https://w3id.org/radest-makonde#';

export default function OntologyQAN3() {
  const [stores, setStores] = useState(null);

  useEffect(() => {
    async function load() {
      const loadOne = async (url) => {
        const text = await fetch(url).then(r => r.text());
        return new Store(new Parser().parse(text));
      };
      setStores({
        senufo: await loadOne(SENUFO_URL),
        makonde: await loadOne(MAKONDE_URL),
      });
    }
    load();
  }, []);

  function getLabel(store, iri) {
    const q = store.getQuads(iri, RDFS_LABEL, null, null)[0];
    return q ? q.object.value : iri.split('#')[1];
  }

  function getComment(store, iri) {
    const q = store.getQuads(iri, RDFS_COMMENT, null, null)[0];
    return q ? q.object.value : null;
  }

  function getObjects(store, subject, pred) {
    return store.getQuads(subject, pred, null, null)
      .map(q => getLabel(store, q.object.value));
  }

  function answerOne(question) {
    if (!stores) return 'Loading ontologies...';
    const q = question.toLowerCase();

    // --- Determine entity ---
    let store, subject, ns;
    if (q.includes('porpianong')) {
      store = stores.senufo; ns = SENUFO_NS; subject = ns + 'Porpianong';
    } else if (q.includes('mapiko')) {
      store = stores.makonde; ns = MAKONDE_NS; subject = ns + 'Mapiko';
    } else if (q.includes('makonde')) {
      store = stores.makonde; ns = MAKONDE_NS; subject = ns + 'MakondePeople';
    } else if (q.includes('senufo')) {
      store = stores.senufo; ns = SENUFO_NS; subject = ns + 'SenufoPeople';
    } else {
      return 'No answer in ontology. Try: Who is Porpianong? Where do Senufo live?';
    }

    // --- Determine property from question words ---
    if (q.includes('where') && q.includes('live')) {
      const places = getObjects(store, subject, ns + 'livesIn');
      return places.length ? `${getLabel(store, subject)} live in: ${places.join(', ')}.` : 'No answer in ontology.';
    }
    if (q.includes('religion') || q.includes('practice') || q.includes('practic')) {
      const rel = getObjects(store, subject, ns + 'practices');
      return rel.length ? `${getLabel(store, subject)} practice: ${rel.join(', ')}.` : 'No answer in ontology.';
    }
    if (q.includes('who') || q.includes('what is') || q.includes('what are')) {
      return getComment(store, subject) || 'No answer in ontology.';
    }
    if (q.includes('alive in') || q.includes('isalive')) {
      const alive = getObjects(store, subject, ns + 'isAliveIn');
      return alive.length ? `Porpianong is alive in: ${alive.join(', ')}.` : 'No answer in ontology.';
    }

    return getComment(store, subject) || 'No answer in ontology.';
  }

  const questions = [
    'Who are Senufo people?',
    'Where do they live?',
    'What religion do they practice?',
    'What is Porpianong?',
  ];

  // For "they" questions, assume Senufo context on this page
  function answerWithContext(question) {
    if (question === 'Where do they live?') return answerOne('Where do Senufo live?');
    if (question === 'What religion do they practice?') return answerOne('What religion do Senufo practice?');
    return answerOne(question);
  }

  return (
    <div className="rounded-2xl p-5 my-8! border border-slate-200 dark:border-slate-600 shadow-md dark:shadow-black/50">
      <p>The answers below were not written by hand. They are retrieved in real time from the ontology senufo.ttl.</p>
      {questions.map((qq) => (
        <div key={qq}>
          <strong>{qq}</strong>
          <p>{stores ? answerWithContext(qq) : 'Loading...'}</p>
        </div>
      ))}
    </div>
  );
}

