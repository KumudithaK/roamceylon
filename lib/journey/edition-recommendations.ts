import type {JourneyBootstrap} from "./journey-service.ts";
import {isPubliclyDiscoverableExperience} from "../experience-discovery.ts";

export type EditionSuggestionStop={destinationId:string;experienceId:string;nights:number;themeIds:string[]};
export type EditionSuggestion={id:string;title:string;description:string;stops:EditionSuggestionStop[];themeIds:string[];totalNights:number};
type Catalogue=Pick<JourneyBootstrap,"themes"|"destinations"|"experiences">;
type RouteTemplate={id:string;title:string;description:string;places:string[];nights?:number;affinity?:string[]};

/** Draft editorial corridors for the local prototype, not confirmed travel arrangements. */
const templates:RouteTemplate[]=[
  {id:"southern-balance",title:"Southern coast, craft & calm",description:"Living craft in Galle, coastal light in Mirissa and time to unwind in Tangalle.",places:["galle","mirissa","tangalle"],affinity:["tropical","culture","wellness"]},
  {id:"southern-shores",title:"Along the southern shores",description:"A gently paced coastal starting route through Bentota, Galle and Mirissa.",places:["bentota","galle","mirissa"],affinity:["tropical"]},
  {id:"living-culture",title:"Living traditions of the south",description:"Connect the capital, Galle's living craft and Kataragama's cultural landscape.",places:["colombo","galle","kataragama"],affinity:["culture"]},
  {id:"coastal-wellbeing",title:"A slower southern rhythm",description:"Allow space for restorative coastal stays across Kalutara, Ahungalla and Tangalle.",places:["kalutara","ahungalla","tangalle"],affinity:["wellness"]},
  {id:"active-island",title:"Rivers, highlands & the coast",description:"An active starting route connecting Kitulgala, Belihul Oya and Hikkaduwa.",places:["kitulgala","belihuloya","hikkaduwa"],affinity:["adventure"]},
  {id:"highland-nature",title:"From dry-zone green to highland air",description:"Discover Dambulla's quieter landscapes before the tea country and Ella.",places:["dambulla","nuwaraeliya","ella"],affinity:["nature"]},
  {id:"ancient-kingdoms",title:"Three perspectives on the ancient kingdoms",description:"Follow the cultural triangle through Anuradhapura, Sigiriya and Polonnaruwa.",places:["anuradhapura","sigiriya","polonnaruwa"],affinity:["heritage"]},
  {id:"sporting-highlands",title:"Sporting traditions, city to high country",description:"Connect Colombo, Kandy and Nuwara Eliya through the island's sporting character.",places:["colombo","kandy","nuwaraeliya"],affinity:["sporting"]},
  {id:"wild-landscapes",title:"Across Sri Lanka's wild landscapes",description:"An extended starting route through Minneriya, Udawalawe and Yala, with generous time between parks.",places:["minneriya","udawalawe","yala"],nights:3,affinity:["wildlife"]},
  {id:"triangle-highlands",title:"Kingdoms, tea country & highland trails",description:"Connect the cultural triangle with Kandy and the high country at a considered pace.",places:["sigiriya","dambulla","kandy","nuwaraeliya","ella"]},
  {id:"central-exploration",title:"The island's active heart",description:"A central-island corridor linking ancient landscapes, Kandy and river-and-highland country.",places:["sigiriya","dambulla","kandy","kitulgala","belihuloya"]},
  {id:"highlands-to-wild",title:"Highland air, open plains & the wild",description:"A southbound corridor from Kandy through tea country to Udawalawe and Yala.",places:["kandy","nuwaraeliya","ella","udawalawe","yala"]},
  {id:"southern-mosaic",title:"A considered southern journey",description:"A southern-coast corridor with space for the places and moments behind your chosen Editions.",places:["kalutara","bentota","galle","mirissa","tangalle"]},
  {id:"southern-culture-wild",title:"City, living culture & the deep south",description:"Connect Colombo and Galle with Kataragama, Yala and a slower finish in Tangalle.",places:["colombo","galle","kataragama","yala","tangalle"]},
  {id:"coast-and-wild",title:"Southern shores & wild country",description:"A southern starting route bringing together coastal time and Yala's landscapes.",places:["galle","mirissa","yala"]}
];

const preferredExperiences:Record<string,string[]>={
  galle:["galle-observing-traditional-beeralu-lace-making-and-gem-cutting-workshops","galle-walking-tour-of-galle-dutch-fort-17th-century-unesco-fortified-living-ci","galle-sunset-walking-along-the-historic-galle-fort-ramparts-overlooking-the-oc"],
  mirissa:["mirissa-panoramic-photography-from-coconut-tree-hill-and-secret-beach"],
  tangalle:["tangalle-oceanfront-morning-yoga-and-sound-healing-workshops"],
  colombo:["colombo-royal-golf-private-round","colombo-guided-street-food-tours-through-pettah-market-and-red-mosque-jami-ul-al"],
  kandy:["victoria-golf-country-resort-experience","kandy-visiting-the-temple-of-the-sacred-tooth-relic-sri-dalada-maligawa","kandy-visiting-artisan-centers-for-woodcarving-brassware-and-batik-crafts"],
  nuwaraeliya:["nuwara-eliya-golf-club-experience","nuwaraeliya-guided-tea-plantation-and-factory-tours-with-formal-tea-tasting"],
  kitulgala:["kitulgala-white-water-rafting-on-the-kelani-river-grade-2-3-rapids"],
  ella:["ella-photography-at-the-world-famous-nine-arches-railway-bridge"],
  yala:["yala-morning-and-evening-4x4-jeep-safaris-in-block-1-world-renowned-leopard-d"],
  udawalawe:["udawalawe-guaranteed-year-round-wild-elephant-sightings-across-open-grasslands"],
  sigiriya:["sigiriya-climbing-the-5th-century-sigiriya-rock-fortress-lion-rock"]
};

const unique=(values:string[])=>[...new Set(values)];
/** Repository results are already public; honour explicit lifecycle flags in fixtures and future callers too. */
function usable(record:object){
  const value=record as {status?:unknown;active?:unknown;coming_soon?:unknown;comingSoon?:unknown};
  return (value.status===undefined||value.status==="published")&&value.active!==false&&value.coming_soon!==true&&value.comingSoon!==true;
}

function selection(data:Catalogue,ids:string[]){
  if(!Array.isArray(ids)||!ids.length||ids.some(id=>typeof id!=="string"))return null;
  const requested=unique(ids);
  const themes=data.themes.filter(theme=>requested.includes(theme.id)&&usable(theme)).sort((a,b)=>a.slug.localeCompare(b.slug));
  // An unknown or unavailable Edition must never disappear silently.
  return themes.length===requested.length?themes:null;
}

function experienceScore(experience:Catalogue["experiences"][number],destinationSlug:string){
  const preference=preferredExperiences[destinationSlug]?.indexOf(experience.slug)??-1;
  return (preference<0?0:100-preference)+(experience.featured?10:0)+(experience.priority?.toLowerCase().replaceAll(" ","_")==="must_do"?5:0);
}

function candidate(data:Catalogue,themes:NonNullable<ReturnType<typeof selection>>,template:RouteTemplate):EditionSuggestion|null{
  const themeIds=themes.map(theme=>theme.id),wantedMask=(1<<themes.length)-1;
  // Keep each corridor's explicit geographical order; never join unrelated routes.
  const places=template.places.flatMap(slug=>{
    const destination=data.destinations.find(item=>item.slug===slug&&usable(item)&&Number.isFinite(item.latitude)&&Number.isFinite(item.longitude)&&item.latitude!>=5.5&&item.latitude!<=10.5&&item.longitude!>=79&&item.longitude!<=82.5&&item.themeIds.some(id=>themeIds.includes(id)));
    if(!destination)return [];
    const experiences=data.experiences.filter(item=>usable(item)&&isPubliclyDiscoverableExperience(item)&&item.destinationIds.includes(destination.id)&&item.themeIds.some(id=>themeIds.includes(id))).sort((a,b)=>experienceScore(b,slug)-experienceScore(a,slug)||a.slug.localeCompare(b.slug));
    return experiences.length?[{destination,experiences}]:[];
  });
  if(places.length<3||places.length>5||new Set(places.map(place=>place.destination.id)).size!==places.length)return null;
  const maskFor=(ids:string[])=>themes.reduce((mask,theme,index)=>ids.includes(theme.id)?mask|(1<<index):mask,0);
  const counts=new Map<string,number>();
  for(const place of places)for(const experience of place.experiences)counts.set(experience.id,(counts.get(experience.id)??0)+1);
  const sharedIds=new Set([...counts].filter(([,count])=>count>1).map(([id])=>id));
  type Choice={experiences:Catalogue["experiences"];score:number};
  const memo=new Map<string,Choice|null>();
  function choose(index:number,covered:number,used:Set<string>):Choice|null{
    if(index===places.length)return covered===wantedMask?{experiences:[],score:0}:null;
    const key=`${index}:${covered}:${[...used].filter(id=>sharedIds.has(id)).sort().join(",")}`;
    if(memo.has(key))return memo.get(key)!;
    let best:Choice|null=null;
    for(const experience of places[index].experiences){
      if(used.has(experience.id))continue;
      const next=choose(index+1,covered|maskFor(experience.themeIds),new Set([...used,experience.id]));
      if(!next)continue;
      const score=next.score+experienceScore(experience,places[index].destination.slug);
      if(!best||score>best.score)best={experiences:[experience,...next.experiences],score};
    }
    memo.set(key,best);return best;
  }
  const assignment=choose(0,0,new Set());
  if(!assignment)return null;
  const stops=places.map((place,index)=>({destinationId:place.destination.id,experienceId:assignment.experiences[index].id,nights:template.nights??2,themeIds:themeIds.filter(id=>assignment.experiences[index].themeIds.includes(id))}));
  const complete=places.length===template.places.length;
  const title=complete?template.title:`From ${places[0].destination.name} to ${places.at(-1)!.destination.name}`;
  const description=complete?template.description:`A suggested route through ${places.map(place=>place.destination.name).join(", ")}, with a core experience at each stop.`;
  return {id:`${template.id}:${themes.map(theme=>theme.slug).join("+")}`,title,description,stops,themeIds,totalNights:stops.reduce((sum,stop)=>sum+stop.nights,0)};
}

function candidates(data:Catalogue,selectedThemeIds:string[]){
  const themes=selection(data,selectedThemeIds);
  if(!themes||themes.length>8)return [];
  return templates.flatMap((template,index)=>{
    const suggestion=candidate(data,themes,template);
    if(!suggestion)return [];
    const exactAffinity=template.affinity?.length===themes.length&&template.affinity.every(slug=>themes.some(theme=>theme.slug===slug));
    // Prefer a focused Edition route over a longer general corridor.
    return [{suggestion,rank:(exactAffinity?1000:0)-suggestion.stops.length*10-index}];
  }).sort((a,b)=>b.rank-a.rank||a.suggestion.id.localeCompare(b.suggestion.id));
}

/** Deterministic catalogue matching only. No AI, price, date, availability or booking calls. */
export function suggestEditionJourneys(data:Catalogue,selectedThemeIds:string[]):EditionSuggestion[]{
  const seen=new Set<string>();
  return candidates(data,selectedThemeIds).filter(({suggestion})=>{
    const key=suggestion.stops.map(stop=>`${stop.destinationId}:${stop.experienceId}`).join("|");
    if(seen.has(key))return false;
    seen.add(key);return true;
  }).slice(0,2).map(({suggestion})=>suggestion);
}

/** Reconstruct from the current catalogue; edited IDs, nights or coverage are never trusted. */
export function validateEditionSuggestion(data:Catalogue,selectedThemeIds:string[],suggestion:EditionSuggestion):boolean{
  if(!suggestion||typeof suggestion!=="object"||!Array.isArray(suggestion.stops)||!Array.isArray(suggestion.themeIds))return false;
  const expected=candidates(data,selectedThemeIds).find(item=>item.suggestion.id===suggestion.id)?.suggestion;
  return Boolean(expected&&expected.title===suggestion.title&&expected.description===suggestion.description&&expected.totalNights===suggestion.totalNights&&JSON.stringify(expected.themeIds)===JSON.stringify(suggestion.themeIds)&&expected.stops.length===suggestion.stops.length&&expected.stops.every((stop,index)=>{
    const actual=suggestion.stops[index];
    return actual&&actual.destinationId===stop.destinationId&&actual.experienceId===stop.experienceId&&actual.nights===stop.nights&&JSON.stringify(actual.themeIds)===JSON.stringify(stop.themeIds);
  }));
}
