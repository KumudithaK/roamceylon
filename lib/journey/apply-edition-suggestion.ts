import type {JourneyState} from "../../features/journey/journey-store.tsx";
import type {JourneyBootstrap} from "./journey-service.ts";
import {validateEditionSuggestion,type EditionSuggestion} from "./edition-recommendations.ts";
import {normaliseDestinationPreferences} from "./journey-preferences.ts";
import {completeJourneyLegs,normaliseCompleteTravelPreferences} from "./travel-preferences.ts";

export type EditionSuggestionMode="use"|"customise";

export function hasJourneyWishlist(state:JourneyState){
  return state.selectedDestinationIds.length>0||state.selectedExperienceIds.length>0;
}

/** Replace the proposed route atomically after an explicit traveller choice. */
export function applyEditionSuggestion(
  data:JourneyBootstrap,
  state:JourneyState,
  suggestion:EditionSuggestion,
  options:{mode:EditionSuggestionMode;replaceConfirmed?:boolean}
):JourneyState|null{
  if(options.mode!=="use"&&options.mode!=="customise")return null;
  if(hasJourneyWishlist(state)&&options.replaceConfirmed!==true)return null;
  if(!validateEditionSuggestion(data,state.selectedThemeIds,suggestion))return null;

  const selectedDestinationIds=suggestion.stops.map(stop=>stop.destinationId);
  const selectedExperienceIds=suggestion.stops.map(stop=>stop.experienceId);
  const destinationPreferences=normaliseDestinationPreferences(state.destinationPreferences,selectedDestinationIds);
  for(const stop of suggestion.stops){
    destinationPreferences[stop.destinationId]={...destinationPreferences[stop.destinationId],nights:stop.nights};
  }
  // Participants remain explicit traveller choices. Existing selections can
  // retain their agreed group; newly suggested experiences need confirmation.
  const experienceParticipants=Object.fromEntries(selectedExperienceIds.flatMap(id=>{
    const counts=state.experienceParticipants[id];
    return counts?[[id,{...counts}]]:[];
  }));
  const selectedPricingPlanIds=Object.fromEntries(selectedExperienceIds.flatMap(id=>{
    const key=`experience:${id}`,planId=state.selectedPricingPlanIds[key];
    const experience=data.experiences.find(item=>item.id===id);
    return planId&&experience?.pricingPlans.some(plan=>plan.id===planId)?[[key,planId]]:[];
  }));
  const legs=completeJourneyLegs(selectedDestinationIds,Boolean(state.pickup.type),Boolean(state.dropoff.type));
  return {
    ...state,
    currentStep:options.mode==="use"?3:1,
    journeyPath:options.mode==="use"?"suggested":"custom",
    selectedDestinationIds,
    selectedExperienceIds,
    destinationPreferences,
    experienceParticipants,
    selectedPricingPlanIds,
    travelPreferencesByLeg:normaliseCompleteTravelPreferences(state.travelPreferencesByLeg,legs),
    selectedStayIdsByDestination:{},
    selectedVehicleId:null,
    selectedGuideId:null
  };
}
