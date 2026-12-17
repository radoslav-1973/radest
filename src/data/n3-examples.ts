export type N3Example = {
  id: string;
  group: 'Hello world';
  title: string;
  description: string;
  n3: string;
  sparqlEndpoint?: string;
  sparqlQuery?: string;
};

export const GROUPS = ['Hello world'] as const;

export const EXAMPLES: N3Example[] = [
  {
    id: 'socrates-hello',
    group: 'Hello world',
    title: 'Hello world by Socrates',
    description: 'Socrates: "I know that I know nothing"',
    n3: `:Socrates :knowsThat [ :about :Socrates ; :knows :Nothing ] .
:Philosopher a :Smart .
{ ?x a :Smart } => { ?x a :Philosopher } .
{ ?x a :Wise } => { ?x a :Philosopher } .
{ ?x :knowsThat [ :knows :Nothing ] } => { ?x a :Wise } .
`,
    sparqlQuery: '',
  },
];
