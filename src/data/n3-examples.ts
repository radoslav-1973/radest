export type N3Example = {
  id: string;
  group: 'Real — Pragmatic' | 'Puzzles' | 'Hello world';
  title: string;
  description: string;
  n3: string;
  sparqlEndpoint?: string;
  sparqlQuery?: string;
};

export const GROUPS = ['Real — Pragmatic', 'Puzzles', 'Hello world'] as const;

export const EXAMPLES: N3Example[] = [

  {
      id: 'Notation3',
      group: 'Real — Pragmatic',
      title: 'What is actually N3?',
      description: 'Expressiveness of: N3, OWL-RL and OWL-DL',
      n3: `# What is actually Notation3?
# ===========================
# Expressiveness of: N3, OWL-RL and OWL-DL
# OWL-RL ⊂ N3 , OWL-RL ⊂ OWL-DL , N3 ⊄ OWL-DL , OWL-DL ⊄ N3

# Facts
# ------
  :Socrates a :Philosopher .
  :Socrates :age 105 .
  :Archimedes a :Mathematician .
  :Archimedes a :Physicist .
  :Archimedes a :Astronomer .
  :Archimedes a :Engineer .
  :Mathematician rdfs:subClassOf :Person .
  :Physicist rdfs:subClassOf :Person .
  :Astronomer rdfs:subClassOf :Person .
  :Engineer rdfs:subClassOf :Person .
  :Philosopher rdfs:subClassOf :Person .

# We can say:
# -----------
  :Person owl:unionOf ( :Mathematician :Physicist :Astronomer :Engineer :Philosopher ) .

# Can we say:
# -----------
  :Philosopher owl:disjointWith :Engineer .
# Yes, of course but it means we do not allow Archimedes to be as well as a Philosopher

# We can use the same logic when compare expresevnes of different languages:
  :OWL-RL rdfs:subClassOf :N3 .
  :OWL-RL rdfs:subClassOf :OWL-DL .
# Or in other words:
# ------------------
  :Shared owl:intersectionOf ( :N3 :OWL-DL ) .
  :OWL-RL rdfs:subClassOf :Shared .

# Facts about Languages:
# ---------------------
# OWL-RL is in both
  :OWL-RL rdfs:subClassOf :N3 .
  :OWL-RL rdfs:subClassOf :OWL-DL .

# Or in other formula:
# --------------------
  :Shared owl:intersectionOf ( :N3 :OWL-DL ) .
  :OWL-RL rdfs:subClassOf :Shared .
# Shared OWL-RL means: lives inside it.
# Just like :Archimedes who is at the same time mathematician and engineer.

# 1. OWL-RL lives in both
# =======================
# Class Axiom - SubClassOf (cax-sco)
{
  ?S a ?A .
  ?A rdfs:subClassOf ?B .
} => {
  ?S a ?B .
}.
# → :Socrates a :Person .
# → :Archimedes a :Person .
# → :OWL-RL a :N3 .
# → :OWL-RL a :OWL-DL .

# (Class Axiom - Disjoint With) (cax-dw)
{
  ?C owl:disjointWith ?D .
  ?X a ?C .
  ?X a ?D .
} => {
  ?X a :Inconsistent .
}.

# Does that mean OWL-RL or Notation3 are inconsistent?
# No at all, because we would NEVER define:
# :N3 owl:disjointWith :OWL-DL .
# Just like in the real world we would never define:
# :Philosopher owl:disjointWith :Engineer .
# :Philosopher owl:disjointWith :Mathematician .

# 2. What can N3 do that OWL-DL cannot?
# =====================================
{
  ?X a :Philosopher .
  ?X :age ?A .
  ?A math:greaterThan 100 .
} => {
  ?X a :OldPhilosopher .
}.
# Custom rule + builtin math. No OWL equivalent.

# 3. OWL-DL only : hard / impossible in N3
# N3 has no OR, no NOT, no EXISTS in the head.
# ===========================================

# 3a. OR — unionOf
# -----------------
# :Person owl:unionOf (...) means:
# Person => Philosopher OR Mathematician OR Physicist OR Astronomer OR Engineer
# Inclusive OR: at least one, can be more, can be all — Archimedes is 4 at once.
# N3 can only do the easy direction:
{ ?X a :Philosopher } => { ?X a :Person } .
{ ?X a :Mathematician } => { ?X a :Person } .
{ ?X a :Physicist } => { ?X a :Person } .
{ ?X a :Astronomer } => { ?X a :Person } .
{ ?X a :Engineer } => { ?X a :Person } .
# The reverse — Person => ... OR ... — N3 cannot do.

# 3b. NOT — complementOf
# ----------------------
:NonPhilosopher owl:complementOf :Philosopher .
# Means: if you are NonPhilosopher, you are NOT a Philosopher.
# N3 has no NOT in the head.

# 3c. EXISTS — someValuesFrom
# ---------------------------
  :Person rdfs:subClassOf [ a owl:Restriction ;
  owl:onProperty :teacher ;
  owl:someValuesFrom :Person ] .
# Means: every Person has SOME teacher who is a Person.
# N3 cannot invent a new unknown parent in the head.

# 3d. ONLY — allValuesFrom
# ------------------------
  :Philosopher rdfs:subClassOf [ a owl:Restriction ;
  owl:onProperty :student ;
  owl:allValuesFrom :Philosopher ] .
# Means: all students of a Philosopher are Philosophers.
# N3 has no ALL.

# 3e. COUNTING — cardinality
# --------------------------
  :Person rdfs:subClassOf [ a owl:Restriction ;
  owl:onProperty :teacher ;
  owl:cardinality 2 ] .
# Means: a Person has exactly 2 teachers.
# N3 has no counting.`,
  },
  {
    id: 'zebra',
    group: 'Puzzles',
    title: 'Zebra',
    description: 'Puzzle from Life International magazine...',
    n3: `# ?L is the list of 5 houses
# Each house is a tuple of 5: (color, nationality, pet, drink, cigar)
# list:member is "one of these houses must look like this"
# :pair / :sublist is hint rules for:
# "next to" and "immediately left of "The last list:member (?A67 ?X :zebra ...)
# the trick is to ask for the person who has zebra
# the rule forces ?X to be the only person left who can have the zebra.

@prefix list: <http://www.w3.org/2000/10/swap/list#>.
@prefix log: <http://www.w3.org/2000/10/swap/log#>.
@prefix : <http://eulersharp.sourceforge.net/2005/11swap/zebra#>.

{ ?L log:equalTo ((?A1 :norwegian ?A2 ?A3 ?A4) (:blue ?A5 ?A6 ?A7 ?A8) (?A9 ?A10 ?A11 :milk ?A12) ?A13 ?A14);
 :pair ((?A15 ?A16 ?A17 ?A18 :blends) (?A19 ?A20 :cats ?A21 ?A22));
 :pair ((?A23 ?A24 :horse ?A25 ?A26) (?A27 ?A28 ?A29 ?A30 :dunhill));
 :sublist ((:green ?A31 ?A32 :coffee ?A33) (:white ?A34 ?A35 ?A36 ?A37));
 :pair ((?A38 ?A39 ?A40 ?A41 :blends) (?A42 ?A43 ?A44 :water ?A45));
 list:member (:red :brit ?A46 ?A47 ?A48);
 list:member (?A49 :swede :dogs ?A50 ?A51);
 list:member (?A52 :dane ?A53 :tea ?A54);
 list:member (?A55 ?A56 :birds ?A57 :pallmall);
 list:member (:yellow ?A58 ?A59 ?A60 :dunhill);
 list:member (?A61 ?A62 ?A63 :beer :bluemasters);
 list:member (?A64 :german ?A65 ?A66 :prince);
 list:member (?A67 ?X :fish ?A69 ?A70).
}
   =>
{ ?X :has :zebra.
}.

{?A :pair (?X ?C)} <=
{   ?A :sublist (?X ?C).
}.

{?A :pair (?X ?C)} <=
{   ?A :sublist (?C ?X).
}.

{?A :sublist ?X} <=
{ (?C ?D) list:append ?A.
  (?E ?X) list:append ?C.
}.`,
  },
  {
    id: 'socrates-hello',
    group: 'Hello world',
    title: 'Hello world by Socrates',
    description: 'Socrates: "I know that I know nothing"',
    n3: `:Socrates :knowsThat [ :about :Socrates ; :knows :Nothing ] .
# :Philosopher a :Smart .
{ ?x a :Smart } => { ?x a :Philosopher } .
{ ?x a :Wise } => { ?x a :Philosopher } .
{ ?x :knowsThat [ :knows :Nothing ] } => { ?x a :Wise } .`,
  },
  {
    id: 'philosophy',
    group: 'Hello world',
    title: 'Philosophy',
    description: 'Hello world by Notation3',
    n3: `@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#>.
@prefix log: <http://www.w3.org/2000/10/swap/log#>.
@prefix : <http://example.org/socrates#>.

# facts
:Socrates a :Human.
:Human rdfs:subClassOf :Mortal.
# subclass rule
{
  ?S a ?A.
  ?A rdfs:subClassOf ?B.
  } => {
  ?S a ?B.
}.`,
},
];
