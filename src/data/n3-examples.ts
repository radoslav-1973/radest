export type N3Example = {
  id: string;
  group: 'Hello world' | 'Puzzles';
  title: string;
  description: string;
  n3: string;
  sparqlEndpoint?: string;
  sparqlQuery?: string;
};

export const GROUPS = ['Hello world', 'Puzzles'] as const;

export const EXAMPLES: N3Example[] = [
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
];
