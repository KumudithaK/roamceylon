import type {JourneyState} from "../../features/journey/journey-store.tsx";
import {hasJourneyWishlist} from "./apply-edition-suggestion.ts";

/** Start an empty route without discarding the traveller's shared trip details. */
export function startCustomJourney(state:JourneyState,resetConfirmed=false):JourneyState|null{
  if(hasJourneyWishlist(state)&&!resetConfirmed)return null;
  return {
    ...state,
    currentStep:1,
    journeyPath:"custom",
    selectedDestinationIds:[],
    selectedExperienceIds:[],
    destinationPreferences:{},
    experienceParticipants:{},
    selectedPricingPlanIds:{},
    selectedStayIdsByDestination:{},
    selectedVehicleId:null,
    selectedGuideId:null,
    travelPreferencesByLeg:{}
  };
}
