"use client";

import {createContext,useContext,useEffect,useMemo,useReducer,useRef,useState} from "react";
import type {JourneyBootstrap} from "@/lib/journey/journey-service";
import {availableDestinations,availableExperiences} from "@/lib/journey/journey-selectors";
import {normaliseDestinationPreferences,normaliseGuideLanguages,normaliseJourneyGuidePreference,type DestinationPreferences,type GuideLanguage,type JourneyGuidePreference,type StayPreference} from "@/lib/journey/journey-preferences";
import {completeJourneyLegs,normaliseCompleteTravelPreferences,normaliseTravelPreferences,travelPreferenceOptions,type TravelPreference,type TravelPreferencesByLeg} from "@/lib/journey/travel-preferences";
import {emptyJourneyEndpoint,normaliseJourneyEndpoint,type JourneyEndpoint} from "@/lib/journey/journey-endpoints";
import type {ParticipantCounts} from "@/lib/types";
import {clearJourneyLaunchParameters,readJourneyState,writeJourneyState} from "@/lib/journey/journey-persistence";
import {mergeJourneyRestoreState} from "@/lib/journey/journey-restore";
import {applyEditionSuggestion,type EditionSuggestionMode} from "@/lib/journey/apply-edition-suggestion";
import {applyExperienceParty} from "@/lib/journey/experience-participation";
import {startCustomJourney} from "@/lib/journey/start-custom-journey";
import type {EditionSuggestion} from "@/lib/journey/edition-recommendations";

export type JourneyState={
  currentStep:number;
  journeyPath?:"suggested"|"custom";
  selectedThemeIds:string[];
  selectedDestinationIds:string[];
  selectedExperienceIds:string[];
  destinationPreferences:DestinationPreferences;
  journeyGuidePreference:JourneyGuidePreference;
  journeyGuideLanguages:GuideLanguage[];
  journeyGuideNotes:string;
  pickup:JourneyEndpoint;
  dropoff:JourneyEndpoint;
  globalTravelPreference:TravelPreference;
  travelPreferencesByLeg:TravelPreferencesByLeg;
  selectedStayIdsByDestination:Record<string,string>;
  selectedVehicleId:string|null;
  selectedGuideId:string|null;
  selectedPricingPlanIds:Record<string,string>;
  travelDates:{start:string;end:string};
  travellerCounts:ParticipantCounts;
  experienceParticipants:Record<string,ParticipantCounts>;
  budgetPreference:string;
  travelPace:"relaxed"|"balanced"|"fast_paced";
  accessibilityRequirements:string;
};
type Action=
  |{type:"startCustomJourney";resetConfirmed:boolean}
  |{type:"applyExperienceParty";counts:ParticipantCounts}
  |{type:"applyEditionSuggestion";suggestion:EditionSuggestion;mode:EditionSuggestionMode;replaceConfirmed:boolean}
  |{type:"toggle";field:"selectedThemeIds"|"selectedDestinationIds"|"selectedExperienceIds";id:string}
  |{type:"stay";destinationId:string;stayId:string;pricingPlanId?:string}
  |{type:"vehicle"|"guide";id:string|null;pricingPlanId?:string}
  |{type:"dates";start:string;end:string}
  |{type:"travellers";counts:ParticipantCounts}
  |{type:"experienceParticipants";experienceId:string;counts:ParticipantCounts;pricingPlanId?:string}
  |{type:"includeExperience";experienceId:string;counts:ParticipantCounts;pricingPlanId?:string}
  |{type:"removeExperience";experienceId:string}
  |{type:"stayPreference";destinationId:string;value:StayPreference}
  |{type:"journeyGuidePreference";value:JourneyGuidePreference}
  |{type:"journeyGuideLanguage";value:GuideLanguage}
  |{type:"journeyGuideNotes";value:string}
  |{type:"specialistGuidePreference";destinationId:string;value:string}
  |{type:"destinationNotes";destinationId:string;value:string}
  |{type:"destinationNights";destinationId:string;value:number|null}
  |{type:"travelPreference";legKey:string;value:TravelPreference|null}
  |{type:"globalTravelPreference";value:TravelPreference}
  |{type:"pickup"|"dropoff";value:Partial<JourneyEndpoint>}
  |{type:"step";value:number}
  |{type:"budget";value:string}
  |{type:"pace";value:JourneyState["travelPace"]}
  |{type:"accessibility";value:string}
  |{type:"hydrate";state:JourneyState};

const emptyParticipants:ParticipantCounts={adults:0,children:0,infants:0};
const travelPreferenceValues=new Set<unknown>(travelPreferenceOptions.map(([value])=>value));
const normaliseCounts=(counts:ParticipantCounts,requireAdult=false):ParticipantCounts=>({
  adults:Math.max(requireAdult?1:0,Math.floor(counts.adults||0)),
  children:Math.max(0,Math.floor(counts.children||0)),
  infants:Math.max(0,Math.floor(counts.infants||0))
});
const maximumParticipants=(participants:Record<string,ParticipantCounts>):ParticipantCounts=>Object.values(participants).reduce((maximum,counts)=>({
  adults:Math.max(maximum.adults,counts.adults),
  children:Math.max(maximum.children,counts.children),
  infants:Math.max(maximum.infants,counts.infants)
}),emptyParticipants);
const fitWithinTrip=(counts:ParticipantCounts,trip:ParticipantCounts):ParticipantCounts=>totalParticipants(trip)?{
  adults:Math.min(counts.adults,trip.adults),
  children:Math.min(counts.children,trip.children),
  infants:Math.min(counts.infants,trip.infants)
}:counts;
const totalParticipants=(counts:ParticipantCounts)=>counts.adults+counts.children+counts.infants;
const keepParticipants=(participants:Record<string,ParticipantCounts>,ids:string[])=>Object.fromEntries(Object.entries(participants).filter(([id])=>ids.includes(id)));
export const pricingPlanKey=(type:"accommodation"|"vehicle"|"guide"|"experience",id:string)=>`${type}:${id}`;
const withoutPlan=(plans:Record<string,string>,type:"accommodation"|"vehicle"|"guide"|"experience",id:string|null)=>{
  if(!id)return plans;
  const {[pricingPlanKey(type,id)]:removed,...next}=plans;
  void removed;
  return next;
};
const withPlan=(plans:Record<string,string>,type:"accommodation"|"vehicle"|"guide"|"experience",id:string,planId?:string)=>{
  const next=withoutPlan(plans,type,id);
  return planId?{...next,[pricingPlanKey(type,id)]:planId}:next;
};
const keepPlans=(plans:Record<string,string>,type:"accommodation"|"experience",ids:string[])=>Object.fromEntries(Object.entries(plans).filter(([key])=>!key.startsWith(`${type}:`)||ids.includes(key.slice(type.length+1))));
export const emptyJourneyState:JourneyState={currentStep:0,selectedThemeIds:[],selectedDestinationIds:[],selectedExperienceIds:[],destinationPreferences:{},journeyGuidePreference:"recommend",journeyGuideLanguages:[],journeyGuideNotes:"",pickup:emptyJourneyEndpoint(),dropoff:emptyJourneyEndpoint(),globalTravelPreference:"recommend",travelPreferencesByLeg:{},selectedStayIdsByDestination:{},selectedVehicleId:null,selectedGuideId:null,selectedPricingPlanIds:{},travelDates:{start:"",end:""},travellerCounts:emptyParticipants,experienceParticipants:{},budgetPreference:"flexible",travelPace:"balanced",accessibilityRequirements:""};

const routePreferences=(state:JourneyState,destinationIds=state.selectedDestinationIds)=>{
  const legs=completeJourneyLegs(destinationIds,Boolean(state.pickup.type),Boolean(state.dropoff.type));
  return legs.length?normaliseCompleteTravelPreferences(state.travelPreferencesByLeg,legs):normaliseTravelPreferences(state.travelPreferencesByLeg,destinationIds);
};

const validateDependencies=(data:JourneyBootstrap,state:JourneyState):JourneyState=>{
  const themeIds=new Set(data.themes.map(item=>item.id));
  const selectedThemeIds=state.selectedThemeIds.filter(id=>themeIds.has(id));
  const validDestinations=new Set(availableDestinations(data.destinations,selectedThemeIds).map(item=>item.id));
  const selectedDestinationIds=state.selectedDestinationIds.filter(id=>validDestinations.has(id));
  const validExperiences=new Set(availableExperiences(data.experiences,selectedDestinationIds,selectedThemeIds).map(item=>item.id));
  const selectedExperienceIds=state.selectedExperienceIds.filter(id=>validExperiences.has(id));
  const destinationPreferences=normaliseDestinationPreferences(state.destinationPreferences,selectedDestinationIds);
  const pickup=normaliseJourneyEndpoint(state.pickup,state.travelDates.start),dropoff=normaliseJourneyEndpoint(state.dropoff,state.travelDates.end);
  const globalTravelPreference=travelPreferenceValues.has(state.globalTravelPreference)?state.globalTravelPreference:"recommend";
  const travelPreferencesByLeg=routePreferences({...state,pickup,dropoff,globalTravelPreference},selectedDestinationIds);
  const selectedPricingPlanIds=Object.fromEntries(Object.entries(keepPlans(state.selectedPricingPlanIds,"experience",selectedExperienceIds)).filter(([key])=>!key.startsWith("accommodation:")&&!key.startsWith("guide:")&&!key.startsWith("vehicle:")));
  return {...state,pickup,dropoff,globalTravelPreference,selectedThemeIds,selectedDestinationIds,selectedExperienceIds,destinationPreferences,journeyGuidePreference:normaliseJourneyGuidePreference(state.journeyGuidePreference),journeyGuideLanguages:normaliseGuideLanguages(state.journeyGuideLanguages),journeyGuideNotes:typeof state.journeyGuideNotes==="string"?state.journeyGuideNotes:"",travelPreferencesByLeg,selectedStayIdsByDestination:{},selectedVehicleId:null,selectedGuideId:null,experienceParticipants:keepParticipants(state.experienceParticipants,selectedExperienceIds),selectedPricingPlanIds};
};

function reducer(data:JourneyBootstrap,state:JourneyState,action:Action):JourneyState{
  if(action.type==="startCustomJourney")return startCustomJourney(state,action.resetConfirmed)??state;
  if(action.type==="applyExperienceParty")return applyExperienceParty(state,action.counts)??state;
  if(action.type==="hydrate")return validateDependencies(data,action.state);
  if(action.type==="applyEditionSuggestion")return applyEditionSuggestion(data,state,action.suggestion,{mode:action.mode,replaceConfirmed:action.replaceConfirmed})??state;
  if(action.type==="toggle"){
    const values=state[action.field];
    const next=values.includes(action.id)?values.filter(id=>id!==action.id):[...values,action.id];
    let result={...state,[action.field]:next};
    if(action.field==="selectedThemeIds"){
      const validDestinations=new Set(availableDestinations(data.destinations,next).map(item=>item.id));
      const selectedDestinationIds=state.selectedDestinationIds.filter(id=>validDestinations.has(id));
      const validExperiences=new Set(availableExperiences(data.experiences,selectedDestinationIds,next).map(item=>item.id));
      const selectedExperienceIds=state.selectedExperienceIds.filter(id=>validExperiences.has(id));
      const destinationPreferences=normaliseDestinationPreferences(state.destinationPreferences,selectedDestinationIds);
      const travelPreferencesByLeg=routePreferences(state,selectedDestinationIds);
      const selectedPricingPlanIds=Object.fromEntries(Object.entries(keepPlans(state.selectedPricingPlanIds,"experience",selectedExperienceIds)).filter(([key])=>!key.startsWith("accommodation:")&&!key.startsWith("guide:")&&!key.startsWith("vehicle:")));
      result={...result,selectedDestinationIds,selectedExperienceIds,destinationPreferences,travelPreferencesByLeg,experienceParticipants:keepParticipants(state.experienceParticipants,selectedExperienceIds),selectedStayIdsByDestination:{},selectedVehicleId:null,selectedGuideId:null,selectedPricingPlanIds};
    }
    if(action.field==="selectedDestinationIds"){
      const validExperiences=new Set(availableExperiences(data.experiences,next,state.selectedThemeIds).map(item=>item.id));
      const selectedExperienceIds=state.selectedExperienceIds.filter(id=>validExperiences.has(id));
      const destinationPreferences=normaliseDestinationPreferences(state.destinationPreferences,next);
      const travelPreferencesByLeg=routePreferences(state,next);
      const selectedPricingPlanIds=Object.fromEntries(Object.entries(keepPlans(state.selectedPricingPlanIds,"experience",selectedExperienceIds)).filter(([key])=>!key.startsWith("accommodation:")&&!key.startsWith("guide:")&&!key.startsWith("vehicle:")));
      result={...result,selectedExperienceIds,destinationPreferences,travelPreferencesByLeg,experienceParticipants:keepParticipants(state.experienceParticipants,selectedExperienceIds),selectedStayIdsByDestination:{},selectedVehicleId:null,selectedGuideId:null,selectedPricingPlanIds};
    }
    if(action.field==="selectedExperienceIds"&&!next.includes(action.id))result={...result,experienceParticipants:keepParticipants(state.experienceParticipants,next),selectedPricingPlanIds:withoutPlan(state.selectedPricingPlanIds,"experience",action.id)};
    return result;
  }
  if(action.type==="stay"){
    const previous=state.selectedStayIdsByDestination[action.destinationId]||null;
    const selectedStayIdsByDestination={...state.selectedStayIdsByDestination};
    if(action.stayId)selectedStayIdsByDestination[action.destinationId]=action.stayId;
    else delete selectedStayIdsByDestination[action.destinationId];
    return {...state,selectedStayIdsByDestination,selectedPricingPlanIds:action.stayId?withPlan(withoutPlan(state.selectedPricingPlanIds,"accommodation",previous),"accommodation",action.stayId,action.pricingPlanId):withoutPlan(state.selectedPricingPlanIds,"accommodation",previous)};
  }
  if(action.type==="vehicle")return {...state,selectedVehicleId:action.id,selectedPricingPlanIds:action.id?withPlan(withoutPlan(state.selectedPricingPlanIds,"vehicle",state.selectedVehicleId),"vehicle",action.id,action.pricingPlanId):withoutPlan(state.selectedPricingPlanIds,"vehicle",state.selectedVehicleId)};
  if(action.type==="guide")return {...state,selectedGuideId:action.id,selectedPricingPlanIds:action.id?withPlan(withoutPlan(state.selectedPricingPlanIds,"guide",state.selectedGuideId),"guide",action.id,action.pricingPlanId):withoutPlan(state.selectedPricingPlanIds,"guide",state.selectedGuideId)};
  if(action.type==="dates")return {...state,travelDates:{start:action.start,end:action.end},pickup:{...state.pickup,date:action.start},dropoff:{...state.dropoff,date:action.end}};
  if(action.type==="travellers"){
    const requested=normaliseCounts(action.counts);
    const minimum=maximumParticipants(state.experienceParticipants);
    return {...state,travellerCounts:{adults:Math.max(requested.adults,minimum.adults),children:Math.max(requested.children,minimum.children),infants:Math.max(requested.infants,minimum.infants)}};
  }
  if(action.type==="experienceParticipants")return {...state,experienceParticipants:{...state.experienceParticipants,[action.experienceId]:fitWithinTrip(normaliseCounts(action.counts,true),state.travellerCounts)},selectedPricingPlanIds:withPlan(state.selectedPricingPlanIds,"experience",action.experienceId,action.pricingPlanId)};
  if(action.type==="includeExperience"){
    const selectedExperienceIds=state.selectedExperienceIds.includes(action.experienceId)?state.selectedExperienceIds:[...state.selectedExperienceIds,action.experienceId];
    return {...state,selectedExperienceIds,experienceParticipants:{...state.experienceParticipants,[action.experienceId]:fitWithinTrip(normaliseCounts(action.counts,true),state.travellerCounts)},selectedPricingPlanIds:withPlan(state.selectedPricingPlanIds,"experience",action.experienceId,action.pricingPlanId)};
  }
  if(action.type==="removeExperience"){
    const selectedExperienceIds=state.selectedExperienceIds.filter(id=>id!==action.experienceId);
    return {...state,selectedExperienceIds,experienceParticipants:keepParticipants(state.experienceParticipants,selectedExperienceIds),selectedPricingPlanIds:withoutPlan(state.selectedPricingPlanIds,"experience",action.experienceId)};
  }
  if(action.type==="journeyGuidePreference")return {...state,journeyGuidePreference:action.value,journeyGuideLanguages:action.value==="no_guide"?[]:state.journeyGuideLanguages};
  if(action.type==="journeyGuideLanguage")return {...state,journeyGuideLanguages:state.journeyGuideLanguages.includes(action.value)?state.journeyGuideLanguages.filter(item=>item!==action.value):[...state.journeyGuideLanguages,action.value]};
  if(action.type==="journeyGuideNotes")return {...state,journeyGuideNotes:action.value};
  if(action.type==="stayPreference"||action.type==="specialistGuidePreference"||action.type==="destinationNotes"||action.type==="destinationNights"){
    if(!state.selectedDestinationIds.includes(action.destinationId))return state;
    const destinationPreferences=normaliseDestinationPreferences(state.destinationPreferences,state.selectedDestinationIds);
    const current=destinationPreferences[action.destinationId];
    const preference=action.type==="stayPreference"
      ?{...current,stayPreference:action.value}
      :action.type==="specialistGuidePreference"
        ?{...current,specialistGuidePreference:action.value}
        :action.type==="destinationNights"
          ?{...current,nights:action.value===null?null:Math.max(0,Math.floor(action.value))}
          :{...current,notes:action.value};
    return {...state,destinationPreferences:{...destinationPreferences,[action.destinationId]:preference}};
  }
  if(action.type==="travelPreference"){
    const legs=completeJourneyLegs(state.selectedDestinationIds,Boolean(state.pickup.type),Boolean(state.dropoff.type));
    const leg=legs.find(item=>item.key===action.legKey);
    if(!leg)return state;
    const preferences=normaliseCompleteTravelPreferences(state.travelPreferencesByLeg,legs);
    if(action.value===null){delete preferences[leg.key];return {...state,travelPreferencesByLeg:preferences}}
    return {...state,travelPreferencesByLeg:{...preferences,[leg.key]:{fromDestinationId:leg.fromLocationKey,toDestinationId:leg.toLocationKey,travelPreference:action.value}}};
  }
  if(action.type==="globalTravelPreference")return {...state,globalTravelPreference:action.value};
  if(action.type==="pickup"||action.type==="dropoff"){
    const endpoint=normaliseJourneyEndpoint({...state[action.type],...action.value},String(action.value.date??state[action.type].date));
    const next={...state,[action.type]:endpoint,travelDates:action.type==="pickup"?{...state.travelDates,start:endpoint.date}:{...state.travelDates,end:endpoint.date}};
    return {...next,travelPreferencesByLeg:routePreferences(next)};
  }
  if(action.type==="step")return {...state,currentStep:Math.min(6,Math.max(0,action.value))};
  if(action.type==="budget")return {...state,budgetPreference:action.value};
  if(action.type==="pace")return {...state,travelPace:action.value};
  if(action.type==="accessibility")return {...state,accessibilityRequirements:action.value};
  return state;
}

const Context=createContext<{state:JourneyState;dispatch:React.Dispatch<Action>}|null>(null);

export type JourneyInitialSelection={themeId?:string|null;themeIds?:string[];destinationIds?:string[];experienceId?:string|null;travellers?:ParticipantCounts;experienceParticipants?:ParticipantCounts;step?:number};
export function JourneyProvider({data,initialSelection,children}:{data:JourneyBootstrap;initialSelection?:JourneyInitialSelection;children:React.ReactNode}){
  const startingState=useMemo<JourneyState>(()=>{
    const experience=initialSelection?.experienceId?data.experiences.find(item=>item.id===initialSelection.experienceId):null;
    const destinationId=experience?.destinationIds[0];
    const destination=destinationId?data.destinations.find(item=>item.id===destinationId):null;
    const explicitThemes=[...(initialSelection?.themeIds??[]),...(initialSelection?.themeId?[initialSelection.themeId]:[])].filter(id=>data.themes.some(theme=>theme.id===id));
    const themeIds=explicitThemes.length?explicitThemes:experience?.themeIds.length?experience.themeIds:destination?.themeIds??[];
    const destinationIds=[...(initialSelection?.destinationIds??[]),...(destinationId?[destinationId]:[])].filter((id,index,values)=>data.destinations.some(item=>item.id===id)&&values.indexOf(id)===index);
    return {
      ...emptyJourneyState,
      currentStep:Math.min(6,Math.max(0,initialSelection?.step??(experience?2:0))),
      selectedThemeIds:themeIds,
      selectedDestinationIds:destinationIds,
      destinationPreferences:normaliseDestinationPreferences({},destinationIds),
      travelPreferencesByLeg:normaliseTravelPreferences({},destinationIds),
      travellerCounts:initialSelection?.travellers?normaliseCounts(initialSelection.travellers):emptyParticipants,
      selectedExperienceIds:experience?[experience.id]:[],
      experienceParticipants:experience&&initialSelection?.experienceParticipants?{[experience.id]:normaliseCounts(initialSelection.experienceParticipants,true)}:{}
    };
  },[data.destinations,data.experiences,data.themes,initialSelection]);
  const [state,dispatch]=useReducer((current:JourneyState,action:Action)=>reducer(data,current,action),startingState);
  const [hydrated,setHydrated]=useState(false);
  const launchSelectionPending=useRef(true);
  useEffect(()=>{
    const restore=()=>{
      const applyLaunchSelection=launchSelectionPending.current;
      launchSelectionPending.current=false;
      const saved=readJourneyState();
      if(!saved)return;
      dispatch({type:"hydrate",state:mergeJourneyRestoreState(saved,startingState,initialSelection,applyLaunchSelection)});
    };
    restore();
    const hydrationTimer=window.setTimeout(()=>setHydrated(true),0);
    const resume=(event:PageTransitionEvent)=>{if(event.persisted)restore()};
    const visible=()=>{if(document.visibilityState==="visible")restore()};
    window.addEventListener("pageshow",resume);
    document.addEventListener("visibilitychange",visible);
    return()=>{window.clearTimeout(hydrationTimer);window.removeEventListener("pageshow",resume);document.removeEventListener("visibilitychange",visible)};
  },[initialSelection,startingState]);
  useEffect(()=>{if(hydrated){writeJourneyState(state);clearJourneyLaunchParameters()}},[hydrated,state]);
  const value=useMemo(()=>({state,dispatch}),[state]);
  if(!hydrated)return <div className="shell grid min-h-[60svh] place-items-center py-20"><div className="text-center"><div className="mx-auto size-10 animate-spin rounded-full border-2 border-gold/25 border-t-gold"/><p className="eyebrow mt-6">Restoring your journey</p><p className="mt-2 text-sm text-stone">Bringing back your latest selections…</p></div></div>;
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useJourney(){
  const value=useContext(Context);
  if(!value)throw new Error("useJourney must be used inside JourneyProvider");
  return value;
}
