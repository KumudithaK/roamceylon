import assert from "node:assert/strict";
import test from "node:test";
import {suggestEditionJourneys,validateEditionSuggestion} from "../lib/journey/edition-recommendations.ts";
import {createOfflineJourneyCatalogue} from "./fixtures/edition-journey-catalogue.ts";
import {publicExperienceExcludedSlugs} from "../lib/experience-discovery.ts";

const catalogue=createOfflineJourneyCatalogue();
const copy=()=>structuredClone(catalogue);
const blendedThemes=["tropical","culture","wellness"];

for(const theme of catalogue.themes)test(`${theme.name} has a valid local starting route`,()=>{
  const suggestions=suggestEditionJourneys(catalogue,[theme.id]);
  assert(suggestions.length>0);
  for(const suggestion of suggestions){
    assert(validateEditionSuggestion(catalogue,[theme.id],suggestion));
    assert(suggestion.stops.length>=3&&suggestion.stops.length<=5);
    assert.equal(new Set(suggestion.stops.map(stop=>stop.destinationId)).size,suggestion.stops.length);
    assert.equal(new Set(suggestion.stops.map(stop=>stop.experienceId)).size,suggestion.stops.length);
    assert.deepEqual(suggestion.themeIds,[theme.id]);
  }
});

test("the demonstrated three-Edition blend produces the ordered southern route and matching experiences",()=>{
  const suggestion=suggestEditionJourneys(catalogue,blendedThemes)[0];
  assert.deepEqual(suggestion.stops.map(stop=>stop.destinationId),["galle","mirissa","tangalle"]);
  assert.deepEqual(suggestion.stops.map(stop=>stop.experienceId),[
    "galle-observing-traditional-beeralu-lace-making-and-gem-cutting-workshops",
    "mirissa-panoramic-photography-from-coconut-tree-hill-and-secret-beach",
    "tangalle-oceanfront-morning-yoga-and-sound-healing-workshops"
  ]);
  assert.deepEqual(suggestion.stops.map(stop=>stop.themeIds),[["culture"],["tropical"],["wellness"]]);
  assert.equal(suggestion.totalNights,6);
  assert(suggestion.stops.every(stop=>stop.nights===2));
});

test("theme selection order and duplicate selections do not change recommendations",()=>{
  assert.deepEqual(suggestEditionJourneys(catalogue,blendedThemes),suggestEditionJourneys(catalogue,["wellness","culture","tropical","culture"]));
});

test("empty, unknown and unavailable Editions return no invented or partial match",()=>{
  assert.deepEqual(suggestEditionJourneys(catalogue,[]),[]);
  assert.deepEqual(suggestEditionJourneys(catalogue,["unknown"]),[]);
  assert.deepEqual(suggestEditionJourneys(catalogue,["culture","unknown"]),[]);
  const data=copy();Object.assign(data.themes.find(theme=>theme.id==="culture")!,{active:false});
  assert.deepEqual(suggestEditionJourneys(data,blendedThemes),[]);
});

test("the eight-Edition combination is not passed off as a complete five-experience route",()=>{
  assert.deepEqual(suggestEditionJourneys(catalogue,catalogue.themes.map(theme=>theme.id)),[]);
});

test("all offered combinations have 3-5 linked stops and cover every selected Edition",()=>{
  const allIds=catalogue.themes.map(theme=>theme.id);
  for(let mask=1;mask<(1<<allIds.length);mask++){
    const selected=allIds.filter((_,index)=>mask&(1<<index));
    for(const suggestion of suggestEditionJourneys(catalogue,selected)){
      assert(suggestion.stops.length>=3&&suggestion.stops.length<=5);
      assert.equal(suggestion.totalNights,suggestion.stops.reduce((sum,stop)=>sum+stop.nights,0));
      const covered=new Set(suggestion.stops.flatMap(stop=>stop.themeIds));
      assert(selected.every(id=>covered.has(id)));
      for(const stop of suggestion.stops){
        const destination=catalogue.destinations.find(place=>place.id===stop.destinationId)!;
        const experience=catalogue.experiences.find(item=>item.id===stop.experienceId)!;
        assert(destination.themeIds.some(id=>selected.includes(id)));
        assert(experience.destinationIds.includes(destination.id));
        assert(experience.themeIds.some(id=>selected.includes(id)));
      }
    }
  }
});

test("missing places or missing matching experiences never produce a two-stop suggestion",()=>{
  const missingPlace=copy();missingPlace.destinations=missingPlace.destinations.filter(place=>place.id!=="ella");
  assert.deepEqual(suggestEditionJourneys(missingPlace,["nature"]),[]);
  const missingExperiences=copy();missingExperiences.experiences=missingExperiences.experiences.filter(experience=>!experience.destinationIds.includes("ella"));
  assert.deepEqual(suggestEditionJourneys(missingExperiences,["nature"]),[]);
});

for(const lifecycle of [{active:false},{status:"draft"},{coming_soon:true}])test(`unavailable destination ${JSON.stringify(lifecycle)} cannot form a complete route`,()=>{
  const data=copy();Object.assign(data.destinations.find(place=>place.id==="ella")!,lifecycle);
  assert.deepEqual(suggestEditionJourneys(data,["nature"]),[]);
});

test("explicit inactive or unpublished experiences are not used",()=>{
  for(const lifecycle of [{active:false},{status:"draft"},{comingSoon:true}]){
    const data=copy();
    for(const experience of data.experiences.filter(item=>item.destinationIds.includes("ella")))Object.assign(experience,lifecycle);
    assert.deepEqual(suggestEditionJourneys(data,["nature"]),[]);
  }
});

test("a held public experience cannot complete an otherwise eligible route",()=>{
  const data=copy();
  data.experiences=data.experiences.filter(item=>!item.destinationIds.includes("ella"));
  const replacement=structuredClone(catalogue.experiences.find(item=>item.destinationIds.includes("ella"))!);
  replacement.id="held-fixture";replacement.slug=publicExperienceExcludedSlugs[0];
  data.experiences.push(replacement);
  assert.deepEqual(suggestEditionJourneys(data,["nature"]),[]);
});

test("missing or implausible map coordinates prevent a geographic route suggestion",()=>{
  for(const coordinates of [{latitude:null},{longitude:NaN},{latitude:50}]){
    const data=copy();Object.assign(data.destinations.find(place=>place.id==="ella")!,coordinates);
    assert.deepEqual(suggestEditionJourneys(data,["nature"]),[]);
  }
});

test("slugs resolve to runtime catalogue identifiers rather than assuming IDs are slugs",()=>{
  const data=copy();
  const themeIds=new Map(data.themes.map((theme,index)=>[theme.id,`00000000-0000-4000-8000-${String(index).padStart(12,"0")}`]));
  const destinationIds=new Map(data.destinations.map((place,index)=>[place.id,`10000000-0000-4000-8000-${String(index).padStart(12,"0")}`]));
  for(const theme of data.themes){theme.id=themeIds.get(theme.id)!;theme.destinationIds=theme.destinationIds.map(id=>destinationIds.get(id)!).filter(Boolean)}
  for(const place of data.destinations){place.id=destinationIds.get(place.id)!;place.themeIds=place.themeIds.map(id=>themeIds.get(id)!)}
  for(const [index,experience] of data.experiences.entries()){
    experience.id=`20000000-0000-4000-8000-${String(index).padStart(12,"0")}`;
    experience.destinationIds=experience.destinationIds.map(id=>destinationIds.get(id)!);
    experience.themeIds=experience.themeIds.map(id=>themeIds.get(id)!);
  }
  const selected=blendedThemes.map(id=>themeIds.get(id)!);
  const suggestion=suggestEditionJourneys(data,selected)[0];
  assert.deepEqual(suggestion.stops.map(stop=>stop.destinationId),["galle","mirissa","tangalle"].map(id=>destinationIds.get(id)));
  assert(suggestion.stops.every(stop=>stop.experienceId.startsWith("20000000-")));
  assert(validateEditionSuggestion(data,selected,suggestion));
});

test("validation rejects stale catalogue selections and tampered route, nights, experience and coverage",()=>{
  const original=suggestEditionJourneys(catalogue,blendedThemes)[0];
  assert(validateEditionSuggestion(catalogue,blendedThemes,structuredClone(original)));
  const mutations=[
    (value:typeof original)=>{value.stops.reverse()},
    (value:typeof original)=>{value.stops[0].nights=9},
    (value:typeof original)=>{value.totalNights=99},
    (value:typeof original)=>{value.stops[0].destinationId="unknown"},
    (value:typeof original)=>{value.stops[0].experienceId=value.stops[1].experienceId},
    (value:typeof original)=>{value.stops[0].themeIds=[]},
    (value:typeof original)=>{value.themeIds=["tropical"]},
    (value:typeof original)=>{value.title="Guaranteed confirmed journey"}
  ];
  for(const mutate of mutations){const changed=structuredClone(original);mutate(changed);assert(!validateEditionSuggestion(catalogue,blendedThemes,changed))}
  const stale=copy();stale.experiences=stale.experiences.filter(experience=>experience.id!==original.stops[0].experienceId);
  assert(!validateEditionSuggestion(stale,blendedThemes,original));
  assert(!validateEditionSuggestion(catalogue,["tropical"],original));
});

test("recommendation does not mutate the supplied catalogue or invent prices, dates or participants",()=>{
  const data=copy(),before=JSON.stringify(data);
  const suggestions=suggestEditionJourneys(data,blendedThemes);
  assert.equal(JSON.stringify(data),before);
  assert.equal(suggestions.length,2);
  assert(!JSON.stringify(suggestions).match(/price|travellerCounts|participants|travelDates|confirmed|available/i));
});
