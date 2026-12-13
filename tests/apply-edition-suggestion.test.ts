import assert from "node:assert/strict";
import test from "node:test";
import type {JourneyState} from "../features/journey/journey-store.tsx";
import {applyEditionSuggestion} from "../lib/journey/apply-edition-suggestion.ts";
import {startCustomJourney} from "../lib/journey/start-custom-journey.ts";
import {suggestEditionJourneys} from "../lib/journey/edition-recommendations.ts";
import {createOfflineJourneyCatalogue} from "./fixtures/edition-journey-catalogue.ts";

const data=createOfflineJourneyCatalogue();
const suggestion=suggestEditionJourneys(data,["tropical","culture","wellness"])[0];
function state():JourneyState{return {
  currentStep:1,selectedThemeIds:["tropical","culture","wellness"],selectedDestinationIds:[],selectedExperienceIds:[],destinationPreferences:{},
  journeyGuidePreference:"recommend",journeyGuideLanguages:[],journeyGuideNotes:"",
  pickup:{type:null,airportCode:"",location:"",date:"",time:"",flightNumber:""},dropoff:{type:null,airportCode:"",location:"",date:"",time:"",flightNumber:""},
  globalTravelPreference:"recommend",travelPreferencesByLeg:{},selectedStayIdsByDestination:{},selectedVehicleId:null,selectedGuideId:null,selectedPricingPlanIds:{},
  travelDates:{start:"",end:""},travellerCounts:{adults:0,children:0,infants:0},experienceParticipants:{},budgetPreference:"flexible",travelPace:"balanced",accessibilityRequirements:""
}}

test("using a suggestion applies its ordered route atomically without fabricating travel details",()=>{
  const before=state(),snapshot=structuredClone(before);
  const after=applyEditionSuggestion(data,before,suggestion,{mode:"use"})!;
  assert(after);assert.equal(after.currentStep,3);
  assert.equal(after.journeyPath,"suggested");
  assert.deepEqual(after.selectedDestinationIds,["galle","mirissa","tangalle"]);
  assert.deepEqual(after.selectedExperienceIds,suggestion.stops.map(stop=>stop.experienceId));
  assert.deepEqual(after.experienceParticipants,{});assert.deepEqual(after.travellerCounts,before.travellerCounts);
  assert.deepEqual(after.travelDates,{start:"",end:""});
  assert(suggestion.stops.every(stop=>after.destinationPreferences[stop.destinationId].nights===stop.nights));
  assert.deepEqual(before,snapshot);
});

test("customising opens destination editing while using skips to preferences",()=>{
  const using=applyEditionSuggestion(data,state(),suggestion,{mode:"use"})!;
  const customising=applyEditionSuggestion(data,using,suggestion,{mode:"customise",replaceConfirmed:true})!;
  assert.equal(customising.currentStep,1);
  assert.equal(customising.journeyPath,"custom","customising must exit the suggested shortcut");
  assert.equal(applyEditionSuggestion(data,state(),suggestion,{mode:"use"})!.currentStep,3);
});

test("existing places or experiences require an explicit replacement action",()=>{
  for(const existing of [{selectedDestinationIds:["colombo"]},{selectedExperienceIds:[suggestion.stops[0].experienceId]}]){
    const before={...state(),...existing};
    assert.equal(applyEditionSuggestion(data,before,suggestion,{mode:"use"}),null);
    assert.equal(applyEditionSuggestion(data,before,suggestion,{mode:"use",replaceConfirmed:false}),null);
    assert(applyEditionSuggestion(data,before,suggestion,{mode:"use",replaceConfirmed:true}));
  }
});

test("replacement preserves actual dates, travellers and compatible preferences but removes stale selections",()=>{
  const before=state(),experienceId=suggestion.stops[0].experienceId;
  before.selectedDestinationIds=["galle","colombo"];
  before.selectedExperienceIds=[experienceId,"removed-experience"];
  before.travelDates={start:"2027-02-10",end:"2027-02-20"};
  before.travellerCounts={adults:2,children:1,infants:0};
  before.pickup={type:"airport",airportCode:"CMB",location:"",date:"2027-02-10",time:"09:00",flightNumber:"DEMO1"};
  before.destinationPreferences={galle:{stayPreference:"boutique_hotels_villas",guidePreference:"recommend",nights:4,notes:"Step-free access"},colombo:{stayPreference:"recommend",guidePreference:"recommend",nights:1,notes:"Old"}};
  before.experienceParticipants={[experienceId]:{adults:2,children:0,infants:0},"removed-experience":{adults:1,children:0,infants:0}};
  before.travelPreferencesByLeg={"galle:mirissa":{fromDestinationId:"galle",toDestinationId:"mirissa",travelPreference:"private_chauffeur_car_suv"},"colombo:galle":{fromDestinationId:"colombo",toDestinationId:"galle",travelPreference:"scenic_train"}};
  before.selectedStayIdsByDestination={galle:"old-stay"};before.selectedVehicleId="old-vehicle";before.selectedGuideId="old-guide";
  before.selectedPricingPlanIds={[`experience:${experienceId}`]:"missing-plan","guide:old-guide":"old-plan"};
  const snapshot=structuredClone(before),after=applyEditionSuggestion(data,before,suggestion,{mode:"customise",replaceConfirmed:true})!;
  assert.deepEqual(after.travelDates,before.travelDates);assert.deepEqual(after.travellerCounts,before.travellerCounts);assert.deepEqual(after.pickup,before.pickup);
  assert.equal(after.destinationPreferences.galle.notes,"Step-free access");assert.equal(after.destinationPreferences.galle.stayPreference,"boutique_hotels_villas");assert.equal(after.destinationPreferences.galle.nights,2);
  assert.equal(after.destinationPreferences.colombo,undefined);
  assert.deepEqual(after.experienceParticipants,{[experienceId]:{adults:2,children:0,infants:0}});
  assert.notEqual(after.experienceParticipants[experienceId],before.experienceParticipants[experienceId]);
  assert.equal(after.travelPreferencesByLeg["destination:galle:destination:mirissa"].travelPreference,"private_chauffeur_car_suv");
  assert.equal(Object.keys(after.travelPreferencesByLeg).length,1);
  assert.deepEqual(after.selectedPricingPlanIds,{});assert.deepEqual(after.selectedStayIdsByDestination,{});assert.equal(after.selectedVehicleId,null);assert.equal(after.selectedGuideId,null);
  assert.deepEqual(before,snapshot);
});

test("stale catalogue, changed Editions and tampered suggestions cannot replace a wishlist",()=>{
  const stale=structuredClone(data);stale.experiences=stale.experiences.filter(item=>item.id!==suggestion.stops[0].experienceId);
  assert.equal(applyEditionSuggestion(stale,state(),suggestion,{mode:"use"}),null);
  const changed=state();changed.selectedThemeIds=["heritage"];
  assert.equal(applyEditionSuggestion(data,changed,suggestion,{mode:"use"}),null);
  const tampered=structuredClone(suggestion);tampered.stops[0].nights=99;
  assert.equal(applyEditionSuggestion(data,state(),tampered,{mode:"use"}),null);
});

test("starting a custom journey requires an explicit reset action when a wishlist exists",()=>{
  assert(startCustomJourney(state()));
  for(const existing of [{selectedDestinationIds:["galle"]},{selectedExperienceIds:[suggestion.stops[0].experienceId]}]){
    const before={...state(),...existing},snapshot=structuredClone(before);
    assert.equal(startCustomJourney(before),null);
    assert.equal(startCustomJourney(before,false),null);
    assert.deepEqual(before,snapshot);
    assert(startCustomJourney(before,true));
  }
});

test("a confirmed custom start clears route dependencies and preserves shared traveller choices",()=>{
  const before=applyEditionSuggestion(data,state(),suggestion,{mode:"use"})!;
  before.travelDates={start:"2027-02-10",end:"2027-02-20"};
  before.travellerCounts={adults:2,children:1,infants:0};
  before.pickup={type:"airport",airportCode:"CMB",location:"",date:"2027-02-10",time:"09:00",flightNumber:"DEMO1"};
  before.journeyGuideLanguages=["English"];before.journeyGuideNotes="Birdwatching interests";
  before.globalTravelPreference="private_chauffeur_car_suv";
  before.budgetPreference="premium";before.travelPace="relaxed";before.accessibilityRequirements="Step-free access";
  before.experienceParticipants={[before.selectedExperienceIds[0]]:{adults:2,children:1,infants:0}};
  before.selectedStayIdsByDestination={galle:"stay"};before.selectedVehicleId="vehicle";before.selectedGuideId="guide";
  before.selectedPricingPlanIds={[`experience:${before.selectedExperienceIds[0]}`]:"plan","vehicle:vehicle":"vehicle-plan"};
  before.travelPreferencesByLeg={"galle:mirissa":{fromDestinationId:"galle",toDestinationId:"mirissa",travelPreference:"scenic_train"}};
  const snapshot=structuredClone(before),after=startCustomJourney(before,true)!;
  assert.equal(after.currentStep,1);
  assert.equal(after.journeyPath,"custom","starting a blank route must exit the suggested shortcut");
  for(const field of ["selectedDestinationIds","selectedExperienceIds"] as const)assert.deepEqual(after[field],[]);
  for(const field of ["destinationPreferences","experienceParticipants","selectedPricingPlanIds","selectedStayIdsByDestination","travelPreferencesByLeg"] as const)assert.deepEqual(after[field],{});
  assert.equal(after.selectedVehicleId,null);assert.equal(after.selectedGuideId,null);
  for(const field of ["selectedThemeIds","travelDates","travellerCounts","pickup","dropoff","journeyGuidePreference","journeyGuideLanguages","journeyGuideNotes","globalTravelPreference","budgetPreference","travelPace","accessibilityRequirements"] as const)assert.deepEqual(after[field],before[field],field);
  assert.deepEqual(before,snapshot,"reset must not mutate the previous draft");
});
