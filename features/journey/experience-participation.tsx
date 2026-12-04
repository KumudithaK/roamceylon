"use client";

import {useId,useState,type MouseEvent} from "react";
import {Check,UsersRound} from "lucide-react";
import {useTranslation} from "@/components/i18n/locale-provider";
import {Button} from "@/components/ui/button";
import {Dialog,DialogContent} from "@/components/ui/dialog";
import {PricingPlanChoices} from "@/components/journey/pricing-plan-choices";
import type {JourneyExperience,ParticipantCounts} from "@/lib/types";
import {experienceParticipationIssue,validTravelParty} from "@/lib/journey/experience-participation";
import {useDialogFocusReturn} from "@/lib/ui/use-dialog-focus-return";

const groups=["adults","children","infants"] as const;
const labels={adults:"Adults",children:"Children",infants:"Infants"};
const ages={adults:"13 years and over",children:"2–12 years",infants:"Under 2 years"};
const planKey=(id:string)=>`experience:${id}`;

function ParticipantInputs({counts,onChange,wholeParty=false}:{counts:ParticipantCounts;onChange:(counts:ParticipantCounts)=>void;wholeParty?:boolean}){
  const {t}=useTranslation();
  const id=useId();
  return <div className="grid grid-cols-3 gap-3">{groups.map(group=><label key={group} htmlFor={`${id}-${group}`} className="grid min-w-0 content-start gap-1.5 text-sm font-semibold text-forest"><span>{t(labels[group])}</span><span className="min-h-8 text-[.65rem] font-normal leading-4 text-stone">{t(ages[group])}</span><input id={`${id}-${group}`} type="number" inputMode="numeric" min={group==="adults"?1:0} step={1} value={counts[group]} aria-label={t(wholeParty?"{group} in your travel party":"{group} for this experience",{group:t(labels[group])})} onChange={event=>onChange({...counts,[group]:Number.isNaN(event.currentTarget.valueAsNumber)?0:event.currentTarget.valueAsNumber})} className="form-control min-w-0 px-3"/></label>)}</div>;
}

function PartyForm({travellers,onApply}:{travellers:ParticipantCounts;onApply:(counts:ParticipantCounts)=>void}){
  const {t}=useTranslation();
  const [counts,setCounts]=useState<ParticipantCounts>(()=>({...travellers}));
  return <form onSubmit={event=>{event.preventDefault();if(validTravelParty(counts))onApply(counts)}} className="mt-6 border border-forest/15 bg-sand/35 p-5">
    <ParticipantInputs counts={counts} onChange={setCounts} wholeParty/>
    <Button type="submit" variant="accent" disabled={!validTravelParty(counts)} className="mt-5 w-full">{t("Apply travel party to all experiences")}<UsersRound className="size-4 shrink-0" aria-hidden="true"/></Button>
    <p className="mt-3 text-xs leading-6 text-stone">{t("This updates your whole-trip travellers and the participants in every selected experience.")}</p>
  </form>;
}

function ParticipantEditor({experience,travellers,initialCounts,initialPlanId,onSave,onCancel}:{experience:JourneyExperience;travellers:ParticipantCounts;initialCounts?:ParticipantCounts;initialPlanId?:string;onSave:(counts:ParticipantCounts,planId?:string)=>void;onCancel:()=>void}){
  const {t}=useTranslation();
  const [counts,setCounts]=useState<ParticipantCounts>(()=>({... (initialCounts??travellers)}));
  const [planId,setPlanId]=useState(initialPlanId??"");
  const issue=experienceParticipationIssue(experience,counts,travellers,planId);
  const overParty=groups.some(group=>counts[group]>travellers[group]);
  return <div>
    <p className="mb-5 text-sm leading-6 text-stone">{t("Choose who will take part in this experience.")}</p>
    <ParticipantInputs counts={counts} onChange={setCounts}/>
    {overParty?<p role="alert" className="mt-4 text-sm text-error">{t("Participants cannot exceed your travel party.")}</p>:null}
    {experience.pricingPlans.length?<PricingPlanChoices plans={experience.pricingPlans} value={planId} onChange={setPlanId}/>:null}
    <div className="mt-7 grid gap-3 sm:grid-cols-2"><Button type="button" variant="outline" onClick={onCancel}>{t("Cancel")}</Button><Button type="button" variant="accent" disabled={Boolean(issue)} onClick={()=>onSave(counts,planId||undefined)}>{t("Save participants")}</Button></div>
  </div>;
}

type Props={experiences:JourneyExperience[];selectedIds:string[];travellers:ParticipantCounts;participants:Record<string,ParticipantCounts>;selectedPlanIds:Record<string,string>;attempted:boolean;onApplyParty:(counts:ParticipantCounts)=>void;onSave:(experienceId:string,counts:ParticipantCounts,planId?:string)=>void};
export function ExperienceParticipation({experiences,selectedIds,travellers,participants,selectedPlanIds,attempted,onApplyParty,onSave}:Props){
  const {t}=useTranslation();
  const titleId=useId();
  const [editingId,setEditingId]=useState<string|null>(null);
  const rememberOpener=useDialogFocusReturn(Boolean(editingId));
  const selected=selectedIds.flatMap(id=>{const experience=experiences.find(item=>item.id===id);return experience?[experience]:[]});
  const editing=selected.find(experience=>experience.id===editingId);
  const remaining=selected.filter(experience=>experienceParticipationIssue(experience,participants[experience.id],travellers,selectedPlanIds[planKey(experience.id)]));
  const openEditor=(event:MouseEvent<HTMLButtonElement>,id:string)=>{rememberOpener(event.currentTarget);setEditingId(id)};
  if(!selected.length)return null;
  return <section aria-labelledby={titleId} className="mt-8 border border-forest/20 bg-[var(--surface-elevated)] p-5 sm:p-7" data-testid="experience-participation">
    <p className="eyebrow">{t("Your travel party")}</p>
    <h2 id={titleId} className="mt-2 font-serif text-3xl leading-tight text-forest">{t("Who is travelling?")}</h2>
    <p className="mt-3 text-sm leading-7 text-stone">{t("Enter everyone on the journey. Use this group for all selected experiences, then adjust any exceptions below.")}</p>
    <p role={attempted&&remaining.length?"alert":"status"} className="mt-4 text-sm font-semibold text-forest">{remaining.length?t("{count} experiences need confirmation.",{count:remaining.length}):<><Check className="mr-2 inline size-4" aria-hidden="true"/>{t("Participants confirmed. You can continue.")}</>}</p>
    <PartyForm key={`${travellers.adults}:${travellers.children}:${travellers.infants}`} travellers={travellers} onApply={onApplyParty}/>
    <ul className="mt-6 divide-y divide-forest/15 border-y border-forest/15">{selected.map(experience=>{
      const counts=participants[experience.id];
      const issue=experienceParticipationIssue(experience,counts,travellers,selectedPlanIds[planKey(experience.id)]);
      return <li key={experience.id} className="grid items-center gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto]" data-testid="experience-participant-row">
        <div className="min-w-0"><h3 className="font-serif text-xl leading-tight text-forest">{experience.name}</h3><p className="mt-2 text-xs leading-6 text-stone">{validTravelParty(counts)?groups.map(group=>`${t(labels[group])}: ${counts[group]}`).join(" · "):t("Participants not confirmed")}</p></div>
        <Button type="button" variant="outline" disabled={!validTravelParty(travellers)} aria-label={t("{action}: {experience}",{action:t(issue==="plan"?"Choose an option":issue?"Confirm participants":"Edit participants"),experience:experience.name})} onClick={event=>openEditor(event,experience.id)} className="w-full text-forest sm:w-auto">{t(issue==="plan"?"Choose an option":issue?"Confirm participants":"Edit participants")}</Button>
      </li>;
    })}</ul>
    <Dialog open={Boolean(editing)} onOpenChange={open=>{if(!open)setEditingId(null)}}><DialogContent title={editing?.name??t("Participants")} description={t("Choose who will take part in this experience.")}>{editing?<ParticipantEditor key={editing.id} experience={editing} travellers={travellers} initialCounts={participants[editing.id]} initialPlanId={selectedPlanIds[planKey(editing.id)]} onCancel={()=>setEditingId(null)} onSave={(counts,planId)=>{onSave(editing.id,counts,planId);setEditingId(null)}}/>:null}</DialogContent></Dialog>
  </section>;
}
