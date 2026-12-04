import type {JourneyState} from "../../features/journey/journey-store.tsx";
import type {JourneyExperience,ParticipantCounts} from "../types.ts";

export function validTravelParty(counts:ParticipantCounts|undefined):counts is ParticipantCounts{
  return Boolean(counts&&counts.adults>=1&&[counts.adults,counts.children,counts.infants].every(value=>Number.isSafeInteger(value)&&value>=0));
}

export function experienceParticipationIssue(experience:Pick<JourneyExperience,"pricingPlans">,counts:ParticipantCounts|undefined,travellers:ParticipantCounts,planId?:string):"participants"|"party"|"plan"|null{
  if(!validTravelParty(travellers))return "party";
  if(!validTravelParty(counts)||counts.adults>travellers.adults||counts.children>travellers.children||counts.infants>travellers.infants)return "participants";
  if(experience.pricingPlans.length&&!experience.pricingPlans.some(plan=>plan.id===planId))return "plan";
  return null;
}

/** One explicit traveller action updates party and all selected groups atomically. */
export function applyExperienceParty<T extends Pick<JourneyState,"selectedExperienceIds"|"experienceParticipants"|"travellerCounts">>(state:T,counts:ParticipantCounts):T|null{
  if(!validTravelParty(counts)||!state.selectedExperienceIds.length)return null;
  return {...state,travellerCounts:{...counts},experienceParticipants:Object.fromEntries(state.selectedExperienceIds.map(id=>[id,{...counts}]))};
}

/** Recheck current saved selections at navigation and immediately before submission. */
export function unconfirmedExperienceIds(experiences:Pick<JourneyExperience,"id"|"pricingPlans">[],state:Pick<JourneyState,"selectedExperienceIds"|"experienceParticipants"|"travellerCounts"|"selectedPricingPlanIds">):string[]{
  return state.selectedExperienceIds.filter(id=>{
    const experience=experiences.find(item=>item.id===id);
    return !experience||Boolean(experienceParticipationIssue(experience,state.experienceParticipants[id],state.travellerCounts,state.selectedPricingPlanIds[`experience:${id}`]));
  });
}
