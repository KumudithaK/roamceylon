import {readFileSync} from "node:fs";
import type {JourneyBootstrap} from "../../lib/journey/journey-service.ts";
import type {JourneyDestination,JourneyExperience,JourneyTheme} from "../../lib/types.ts";
import {applyPublicExperienceCopy,isPubliclyDiscoverableExperience} from "../../lib/experience-discovery.ts";

type RawTheme={id:string;name:string;description:string;heroImage:string;destinations:string[];icon?:string};
type RawPlace={id:string;name:string;province:string;heroImage:string;shortDescription:string;coordinates:{lat:number;lon:number};comingSoon?:boolean};
type RawExperience={id:string;name:string;category:string;destinationIds:string[];themeIds:string[];heroImage:string;shortDescription:string;duration:string|null;difficulty:string|null;bestSeason:string|null;featured?:boolean;priority?:string;comingSoon?:boolean};
type Editorial={slug:string;name:string;category:string;destinationSlugs:string[];themeSlugs:string[];shortDescription:string;fullDescription:string;heroImage:string;imageAlt:string;gallery:string[];galleryAltTexts?:string[];highlights?:string[];uniquePoints?:string[];included?:string[];thingsToKnow?:string[];travellerTips?:string[];badges?:string[];bestSeason?:string|null};
type Sporting={slug:string;name:string;category:string;short:string;about:string;hero:string;alt:string;destinations:string[];duration:string;difficulty:string;season:string;gallery:string[];family:boolean;children:boolean;private:boolean;featured:boolean};
const load=<T>(relative:string):T=>JSON.parse(readFileSync(new URL(relative,import.meta.url),"utf8")) as T;
const aliases:Record<string,string>={balapitiya:"ahungalla",mountlavinia:"colombo",nilaveli:"trinco"};
const publicNames:Record<string,string>={
  "galle-observing-traditional-beeralu-lace-making-and-gem-cutting-workshops":"Southern Beeralu Lace Artisan Encounter",
  "mirissa-panoramic-photography-from-coconut-tree-hill-and-secret-beach":"Mirissa Headlands & Hidden-Cove Photography Walk"
};

/**
 * Retained source fixture, not a live staging export. Reads files only.
 * Base JSON provides stable IDs; editorial JSON supplies richer public copy;
 * the retained Sporting migration's JSON supplies its separately owned products.
 * Nothing executes SQL. Shared public holds and archived-place aliases still apply.
 */
export function createOfflineJourneyCatalogue():JourneyBootstrap{
  const rawThemes=load<RawTheme[]>("../../data/themes.json");
  const rawPlaces=load<RawPlace[]>("../../data/destinations.json");
  const rawExperiences=load<RawExperience[]>("../../data/experiences.json");
  const editorial=new Map(load<Editorial[]>("../../data/experience-editorial-catalogue.json").map(item=>[item.slug,item]));
  const themes:JourneyTheme[]=rawThemes.map(theme=>({id:theme.id,slug:theme.id,name:theme.name,short_description:theme.description,full_description:null,hero_image_url:theme.heroImage,image_alt:theme.name,icon:theme.icon??null,highlights:[],badges:[],why_choose:[],suggested_itinerary:[],gallery:[],travel_inspiration:null,destinationIds:[...new Set(theme.destinations.map(id=>aliases[id]??id))]}));
  const destinations:JourneyDestination[]=rawPlaces.filter(place=>!aliases[place.id]&&!place.comingSoon).map(place=>({
    id:place.id,slug:place.id,name:place.name,province:place.province,region:null,short_description:place.shortDescription,full_description:null,hero_image_url:place.heroImage,image_alt:place.name,gallery:[],latitude:place.coordinates.lat,longitude:place.coordinates.lon,coming_soon:false,historical_importance:null,cultural_significance:null,why_visit:null,unesco_information:null,nature_wildlife:null,local_highlights:[],best_time_to_visit:null,weather:null,nearby_attractions:[],travel_tips:[],themeIds:themes.filter(theme=>theme.destinationIds.includes(place.id)).map(theme=>theme.id)
  }));
  const destinationIds=new Set(destinations.map(place=>place.id));
  const toPlaces=(ids:string[])=>[...new Set(ids.map(id=>aliases[id]??id).filter(id=>destinationIds.has(id)))];
  const experiences:JourneyExperience[]=rawExperiences.filter(item=>!item.comingSoon&&isPubliclyDiscoverableExperience({slug:item.id})).map(item=>{
    const copy=editorial.get(item.id),placeIds=toPlaces(copy?.destinationSlugs??item.destinationIds);
    const experience:JourneyExperience={id:item.id,slug:item.id,name:publicNames[item.id]??copy?.name??item.name,category:copy?.category??item.category,short_description:copy?.shortDescription??item.shortDescription,full_description:copy?.fullDescription??null,hero_image_url:copy?.heroImage??item.heroImage,image_alt:copy?.imageAlt??item.name,image_credit:null,gallery:copy?.gallery??[item.heroImage],gallery_alt_texts:copy?.galleryAltTexts??[],duration:item.duration,difficulty:item.difficulty,best_season:copy?.bestSeason??item.bestSeason,highlights:copy?.highlights??[],unique_points:copy?.uniquePoints??[],included:copy?.included??[],things_to_know:copy?.thingsToKnow??[],nearby_attractions:[],traveller_tips:copy?.travellerTips??[],badges:copy?.badges??[],family_friendly:false,suitable_for_children:false,private_option:false,priority:item.priority??null,featured:item.featured??false,price_per_person_usd:null,destinationIds:placeIds,themeIds:copy?.themeSlugs??item.themeIds,pricingPlans:[]};
    return applyPublicExperienceCopy(experience);
  }).filter(item=>item.destinationIds.length);
  const sportingSql=readFileSync(new URL("../../supabase/migrations/202608060005_sporting_sri_lanka_editorial_reset.sql",import.meta.url),"utf8");
  const retainedJson=sportingSql.match(/\$catalog\$(\[[\s\S]*?\])\$catalog\$/)?.[1];
  if(!retainedJson)throw new Error("Retained Sporting fixture JSON is missing.");
  for(const item of JSON.parse(retainedJson) as Sporting[]){
    if(!isPubliclyDiscoverableExperience(item))continue;
    experiences.push({id:item.slug,slug:item.slug,name:item.name,category:item.category,short_description:item.short,full_description:item.about,hero_image_url:item.hero,image_alt:item.alt,image_credit:null,gallery:item.gallery,gallery_alt_texts:[],duration:item.duration,difficulty:item.difficulty,best_season:item.season,highlights:[],unique_points:[],included:[],things_to_know:[],nearby_attractions:[],traveller_tips:[],badges:[],family_friendly:item.family,suitable_for_children:item.children,private_option:item.private,priority:"popular",featured:item.featured,price_per_person_usd:null,destinationIds:toPlaces(item.destinations),themeIds:["sporting"],pricingPlans:[]});
  }
  for(const experience of experiences){
    experience.destinations=destinations.filter(place=>experience.destinationIds.includes(place.id)).map(place=>({id:place.id,name:place.name,slug:place.slug,latitude:place.latitude,longitude:place.longitude}));
    experience.destinationNames=experience.destinations.map(place=>place.name);
    experience.themes=themes.filter(theme=>experience.themeIds.includes(theme.id)).map(theme=>({id:theme.id,name:theme.name,slug:theme.slug}));
  }
  return {themes,destinations,experiences,stays:[],vehicles:[],guides:[]};
}
