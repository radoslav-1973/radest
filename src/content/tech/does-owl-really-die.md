---
title: 'Does OWL Really Die?'
description: 'Why the most powerful language on the Web only seems dead and how a Senufo Bird, and a Makonde Mask prove it is alive.'
pubDate: 2026-12-03
updatedDate: 2026-12-06
featured: true
tags: ['OWL', 'schema.org', 'WEB', 'semantic']
---

### 1. My Student Dream

As a student of AI, my dream was the Semantic Web.

Tim Berners-Lee — not just a developer, but a physicist from [CERN](https://home.cern/) — invented the Web to share physics papers. Then he had a bigger dream: a web where machines understand meaning.

The stack was: **RDF** for triples, **RDFS** for vocabularies, and **OWL** — Web Ontology Language — for real reasoning.

OWL was the dream: If you say `A makes wine` and `wine is a drink`, the machine can *infer* `A makes a drink` without you telling it. That is not search. That is intelligence.

I believed in it. I still do.

### 2. Why It SEEMS Like OWL Died

People say OWL died for three reasons, and they are all true — but they don't mean death:

**1. Too academic, too hard.**

In order to write real OWL you needed to understand Description Logic, Open World vs Closed World. To write a page with OWL-DL, you needed a university degree.

**2. Schema.org is the OWL, but with Description Logic removed.**

In 2011, Google, Bing and Yahoo launched schema.org. They didn't say in words "OWL is too hard" — they said it in architecture. They created a common set of schemas for structured data markup, without logical inference.

**3. Google and LLMs chose statistics implemented by ML.**

Instead of perfect semantics, Google said "We will guess meaning with machine learning." LLMs guess too. But guessing fails exactly where it matters most.

### 3. Proof 1: The Senufo Bird — Porpianong

Let's try to put the following description of Côte d'Ivoire [Porpianong](/calendar) to schema.org:

> Like many other indigenous populations of that region, the Senufo believe in spirits that exist in different elements of nature. In other words, that all plants, animals, water, etc., are alive with spiritual energy.The Porpianong are the most important Nature Spirit to the Senufo - as they are reflected in their creation story. In which, the Porpianong flies over all the land, dropping and spreading the seeds of life. Of all the Nature Spirits, its image is the most sacred and referenced in their artwork.

Using appropriate schema.org syntax, we can only write:

```json
{ "@type": "Thing", "name": "Bird", "additionalType": "https://en.wikipedia.org/wiki/Bird" }
```

Schema.org documentation does not expect data publishers to define new classes. We are expected to reuse their types.

We can't even express something like this — which is actually not true:

```javascript
Porpianong isA Bird
Bird isA Animal
Animal subClassOf Spirit
Spirit subClassOf Abstract
```
It is not true because the Senufo Bird is not a Bird. It is not an animal. It is a Porpianong. Porpianong is not a Thing. It is a Nature Spirit that IS in the plant, IS in the water, IS in the animal.

OWL can say the truth:

```text
# Web Ontology Language
@prefix senufo: <https://radest.top/ontology/senufo#> .
senufo:Porpianong a owl:Class ;
    rdfs:subClassOf senufo:NatureSpirit ;
    senufo:isAliveIn senufo:Plant , senufo:Animal , senufo:Water ;
    senufo:fliesOver senufo:Land ;
    senufo:spreads senufo:SeedOfLife
```

### Proof 2: The Makonde Mask — Anwalindembo

> A typical Tanzanian mask. One character that is often represented in the masks of Makonde people is a pregnant female. A male dancer will wear a full body mask, called the Anwalindembo, representing a pregnant stomach. During a performance with these masks the dancer dramatizes the agonies of children. The dance not only celebrates the initiation of young women into adulthood, it also is performed to ensure the fertility of both the fields and the women within the community.

```text
# Web Ontology Language
@prefix makonde: <https://radest.top/ontology/makonde#> .
makonde:Anwalindembo a owl:Class ;
    makonde:is makonde:PregnantStomach ;
    makonde:wornBy makonde:MaleDancer ;
    makonde:during makonde:InitiationRitual .

makonde:InitiationRitual a owl:Class ;
    makonde:ensures makonde:FertilityOfField ;
    makonde:ensures makonde:FertilityOfWoman ;
    makonde:dramatizes makonde:AgonyOfChildbirth ;
    makonde:celebrates makonde:InitiationOfYoungWomenIntoAdulthood .

# What OWL infers, schema.org cannot:
# MaleDancer + Anwalindembo = PregnantFemale
# Dance IS agriculture. Dance IS initiation.
```

### The Final Proof — schemaorg.owl Itself

Today, the creators of [schema.org](https://schema.org/) themselves publish an experimental file:

> An experimental feature, an OWL definition file [schemaorg.owl](https://schema.org/docs/developers.html) is available. It includes the core and all current extensions to the vocabulary. The structure of the file differs... in that schema:domainIncludes and schema:rangeIncludes values are converted into rdfs:domain and rdfs:range values using owl:unionOf... This file has been made available to enable the representation of the vocabulary in some OWL-based modeling tools. The mapping into OWL is an approximation, and should not be considered an authoritative definition for Schema.org's terms.

Translation: Even the light version needs OWL to be modeled. They must use owl:unionOf — real Description Logic — to capture multiplicity. And they must call it "approximation" and "not authoritative" because if OWL took schema.org seriously, it would find it logically inconsistent.

### Conclusion: Schema.org is a great tool for sellers who want to offer masks

OWL didn't die. It was too powerful for things like products, so we put it in a drawer. It is waiting in the basement of schema.org, as an experimental file. It is waiting for descriptions that actually need power. Like Senufo cosmology. Like Makonde ritual. The Semantic Web was never about e-commerce. It was about making a web where a physicist from CERN, a Senufo elder and a Makonde dancer can all be understood by a machine without losing their meaning.

That is why I built two ontologies. Not to be academic. To be true to what I saw.

Full ontologies:<br />
Senufo: https://radest.top/ontology/senufo <br />
Makonde: https://radest.top/ontology/makonde <br />

Permanent IDs (PR #7401 — under review):<br />
https://w3id.org/radest-senufo <br />
https://w3id.org/radest-makonde

### Post Script — December 6, 2026

In my view, the file schemaorg.owl will probably stay experimental for a long time and keep being regenerated automatically with each release, but it is unlikely to become authoritative.

Making the file normative would force Schema.org to commit to formal semantics, which would conflict with its loose, pragmatic design.

If we need richer semantics, the practical route is to build our own layer. That could be an OWL or SHACL profile that imports or aligns with Schema.org, rather than waiting for the official file to improve.

That is the fair reading in 2026: OWL is repositioned, not replaced.

- Property graphs for storage and traversal
- SHACL for validation / integrity
- OWL EL where formal reasoning matters — classification, consistency checking, and large biomedical ontologies like [Gene Ontology](https://geneontology.org/) and [SNOMED CT](https://www.snomed.org/what-is-snomed-ct), library science, and enterprise knowledge representation.

Only the idea of a "universal ontology web language" is on the decline.

That decline is also computational: OWL DL requires non-deterministic exponential time in the worst case, while OWL Full is undecidable. You don't pay that price for product markup — you pay it when inconsistency would be fatal, like in medicine.

Complexity means the worst case grows as 2^n — with 100 concepts, no datacenter on Earth can solve. Undecidable means no algorithm can guarantee an answer at all, no matter how powerful data centers we have.

In 2004 we had the enthusiasm but no tools. Now we have the tools — OWL libraries in Python and even an experimental schemaorg.owl — but we finally understand where to use them, and where not to.

#### References:

W3C Recommendation of [OWL](https://www.w3.org/TR/owl-features/)<br />
Ontology Quality with [SHACLE](https://ceur-ws.org/Vol-4064/UKG-paper3.pdf)<br />
Semantic Technologies [Oxford](https://www.oxfordsemantic.tech/faqs)<br />
Schema.org vocabulary, [JSON-LD](https://schema.org/)

Read also [The Name of the Mountain Flower](/blog/tech/the-name-of-the-mountain-flower) – an article on semantics and semiotics.

See also [Cultural Diversity in Tanzania](/blog/hiker/cultural-diversity) – a short story on tribes, temples, and songs




