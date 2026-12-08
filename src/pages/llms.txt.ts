import type { APIRoute } from 'astro';
import { site as siteInfo, social } from '../config';

// llms.txt — a curated, Markdown index that points AI tools at the most useful pages.
// Curation, doesn't mean access control — the crawler stance lives in robots.txt.
// Spec: https://llmstxt.org/
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => (site ? new URL(path, site).href : path);

  const body = `# ${siteInfo.name}

> ${siteInfo.description}

## Home
- [Home](${url('/')}): RADEST - Radoslav and Ester, selected posts from tech and hiker blogs.  

## Galleries
- [Photo Gallery](${url('/photo-gallery')}): Selected photos by RADEST and links to other photo collections.
- [Retro Print](${url('/retro-print')}): Selected old photographs by RADEST.
- [Calendar](${url('/calendar')}): one slider per year, each captioned with the year and location.

## Blog
- [Tech Blog](${url('/blog/tech')}): Writing on engineering, edge & cloud systems, and building for the web.
- [Hiker Blog](${url('/blog/hiker')}): Field notes on light, weather, places, and mountaineering.

## About
- [About](${url('/about')}): a short story of ${siteInfo.name}.
- [Contact](${url('/contact')}): ways to follow and reach out.

## Peace Initiative
- [Peace Initiative](${url('/letter')}): Open letter to the Ukrainian and Russian embassies in Sofia.

## Featured blog posts 
- [Does OWL Really Die?](${url('/blog/tech/does-owl-really-die')}): Why the most powerful language on the Web only seems dead and how a Senufo Bird, and a Makonde Mask prove it is alive.
- [The Name of the Mountain Flower](${url('/blog/tech/the-name-of-the-mountain-flower')}): Semantic logic, semiotic meaning and dissociation.
- [Where Does Coffee Travel From?](${url('/blog/hiker/where-does-coffee-travel-from.md')}): How long has coffee been traveling from Ethiopia via Yemen and Mesopotamia to Europe? And how much longer have our words, from Proto-Bantu and Proto-Slavic, been traveling to say, mimi ni na yeye today?
- [Your AI Agent is Not Going to Steal Your Job. Politicians Will, By Keeping You Scared of It](${url('/blog/tech/ai-for-well-being')}): For AI from a positive perspective.
- [The Snows of Kilimanjaro: A Schoolboy Dream at 5,895 Meters](${url('/blog/hiker/the-snows-of-kilimanjaro/')}): From Réunion’s volcanic ridges, through Mayotte’s forests, to the glacier at Kilimanjaro Peak, 5,895 m.
- [Between Climate Dystopia and Climate Denial](${url('/blog/hiker/between-climate-dystopia-and-climate-denial')}): An article about the two ideological extremes that reinforce each other.
- [The mountain is her office](${url('/blog/hiker/my-office/')}): A brief story about Ester, a Kilimanjaro mountain guide.

## Elsewhere
- Instagram: ${social.instagram}
- LinkedIn: ${social.linkedin}
- GitHub: ${social.github}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
