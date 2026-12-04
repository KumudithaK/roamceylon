import assert from "node:assert/strict";
import test from "node:test";
import {applyExperienceParty,experienceParticipationIssue,validTravelParty,unconfirmedExperienceIds} from "../lib/journey/experience-participation.ts";
import {createOfflineJourneyCatalogue} from "./fixtures/edition-journey-catalogue.ts";

const party={adults:2,children:1,infants:0};
const experience=createOfflineJourneyCatalogue().experiences[0];
const fresh=()=>({selectedExperienceIds:["galle","mirissa","tangalle"],experienceParticipants:{},travellerCounts:{adults:0,children:0,infants:0},travelDates:{start:"2027-02-10",end:"2027-02-17"},selectedPricingPlanIds:{"experience:galle":"retained-plan"},budgetPreference:"flexible"});

test("party confirmation requires explicit, non-negative integer numbers and at least one adult",()=>{
  assert(validTravelParty(party));
  for(const value of [0,-1,NaN,Infinity,1.5,Number.MAX_SAFE_INTEGER+1])assert(!validTravelParty({...party,adults:value}));
  assert(!validTravelParty({...party,children:-1}));assert(!validTravelParty({...party,infants:0.5}));assert(!validTravelParty(undefined));
});

test("one explicit action confirms every selected experience and the whole journey without other changes",()=>{
  const before=fresh(),snapshot=structuredClone(before),after=applyExperienceParty(before,party)!;
  assert.deepEqual(after.travellerCounts,party);
  for(const id of before.selectedExperienceIds)assert.deepEqual(after.experienceParticipants[id as keyof typeof after.experienceParticipants],party);
  assert.deepEqual(after.travelDates,before.travelDates);assert.deepEqual(after.selectedPricingPlanIds,before.selectedPricingPlanIds);assert.equal(after.budgetPreference,before.budgetPreference);
  assert.deepEqual(before,snapshot);assert.notEqual(after.travellerCounts,party);
});

test("a revised party replaces all groups atomically, including reducing a previously larger group",()=>{
  const before={...fresh(),travellerCounts:{adults:4,children:2,infants:0},experienceParticipants:{galle:{adults:4,children:2,infants:0},removed:{adults:1,children:0,infants:0}}};
  const after=applyExperienceParty(before,party)!;
  assert.deepEqual(after.travellerCounts,party);assert.deepEqual(Object.keys(after.experienceParticipants),before.selectedExperienceIds);
  const groups=after.experienceParticipants as Record<string,typeof party>;
  assert.notEqual(groups.galle,groups.mirissa);assert.notEqual(groups.galle,party);
});

test("invalid or empty selection cannot silently populate participant groups",()=>{
  assert.equal(applyExperienceParty(fresh(),{adults:0,children:0,infants:0}),null);
  assert.equal(applyExperienceParty({...fresh(),selectedExperienceIds:[]},party),null);
});

test("pending participant setup becomes complete after confirming the party",()=>{
  assert.equal(experienceParticipationIssue(experience,undefined,{adults:0,children:0,infants:0}),"party");
  assert.equal(experienceParticipationIssue(experience,undefined,party),"participants");
  assert.equal(experienceParticipationIssue(experience,party,party),null);
});

test("individual participants must fit every traveller category and use valid counts",()=>{
  assert.equal(experienceParticipationIssue(experience,{adults:1,children:0,infants:0},party),null);
  for(const counts of [{...party,adults:3},{...party,children:2},{...party,infants:1},{...party,children:-1},{...party,adults:0}])assert.equal(experienceParticipationIssue(experience,counts,party),"participants");
});

test("bulk confirmation never invents a plan and existing option requirements remain enforced",()=>{
  const plan={id:"reviewed-plan"} as typeof experience.pricingPlans[number];
  const withPlan={pricingPlans:[plan]};
  assert.equal(experienceParticipationIssue(withPlan,party,party),"plan");
  assert.equal(experienceParticipationIssue(withPlan,party,party,"stale-plan"),"plan");
  assert.equal(experienceParticipationIssue(withPlan,party,party,plan.id),null);
});


test("submission revalidation catches a restored pending route, stale options and unknown experiences",()=>{
  const selected={...fresh(),selectedExperienceIds:[experience.id],selectedPricingPlanIds:{},experienceParticipants:{[experience.id]:party},travellerCounts:party};
  assert.deepEqual(unconfirmedExperienceIds([experience],selected),[]);
  assert.deepEqual(unconfirmedExperienceIds([experience],{...selected,experienceParticipants:{}}),[experience.id]);
  assert.deepEqual(unconfirmedExperienceIds([] ,selected),[experience.id]);
  const withPlan={...experience,pricingPlans:[{id:"live-option"} as typeof experience.pricingPlans[number]]};
  assert.deepEqual(unconfirmedExperienceIds([withPlan],selected),[experience.id]);
  assert.deepEqual(unconfirmedExperienceIds([withPlan],{...selected,selectedPricingPlanIds:{[`experience:${experience.id}`]:"live-option"}}),[]);
});
