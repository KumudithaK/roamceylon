"use client";

import Image from "next/image";
import {ArrowRight,Compass,MapPin,MoonStar,Sparkles} from "lucide-react";
import {useId,useMemo,useState,type MouseEvent} from "react";
import {useTranslation} from "@/components/i18n/locale-provider";
import {Button} from "@/components/ui/button";
import {Dialog,DialogContent} from "@/components/ui/dialog";
import {editionDisplayName} from "@/lib/brand";
import {suggestEditionJourneys,type EditionSuggestion} from "@/lib/journey/edition-recommendations";
import type {JourneyBootstrap} from "@/lib/journey/journey-service";
import {useDialogFocusReturn} from "@/lib/ui/use-dialog-focus-return";

type SuggestionMode="use"|"customise";
type PreviewProps={
  data:JourneyBootstrap;
  selectedThemeIds:string[];
  hasWishlist:boolean;
  onApply:(suggestion:EditionSuggestion,mode:SuggestionMode)=>void;
  onBuildOwn:()=>void;
};

export function EditionSuggestionPreview({data,selectedThemeIds,hasWishlist,onApply,onBuildOwn}:PreviewProps){
  const {t}=useTranslation();
  const headingId=useId();
  const suggestions=useMemo(()=>suggestEditionJourneys(data,selectedThemeIds),[data,selectedThemeIds]);
  const suggestion=suggestions[0];
  const [pending,setPending]=useState<{id:string;mode:SuggestionMode}|null>(null);
  const rememberOpener=useDialogFocusReturn(Boolean(pending));
  const selectedThemes=data.themes.filter(theme=>selectedThemeIds.includes(theme.id));
  const destinationsById=useMemo(()=>new Map(data.destinations.map(destination=>[destination.id,destination])),[data.destinations]);
  const experiencesById=useMemo(()=>new Map(data.experiences.map(experience=>[experience.id,experience])),[data.experiences]);
  const stops=suggestion?.stops.map(stop=>({
    ...stop,
    destination:destinationsById.get(stop.destinationId),
    experience:experiencesById.get(stop.experienceId)
  }))??[];
  const complete=Boolean(suggestion&&stops.length>=3&&stops.every(stop=>stop.destination&&stop.experience));
  const choose=(event:MouseEvent<HTMLButtonElement>,mode:SuggestionMode)=>{
    if(!suggestion||!complete)return;
    if(hasWishlist){rememberOpener(event.currentTarget);setPending({id:suggestion.id,mode});return}
    onApply(suggestion,mode);
  };
  const confirm=()=>{
    if(!pending)return;
    const current=suggestions.find(item=>item.id===pending.id);
    const mode=pending.mode;
    setPending(null);
    if(current)onApply(current,mode);
  };

  return <section aria-labelledby={headingId} className="mt-10 min-w-0" data-testid="edition-suggestion">
    <div className="mb-7 flex items-start gap-4">
      <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold" aria-hidden="true"><Sparkles className="size-4"/></span>
      <div className="min-w-0">
        <p className="eyebrow">{t("A suggested starting point")}</p>
        <h2 id={headingId} className="mt-2 font-serif text-3xl leading-tight text-forest md:text-4xl">{t("Your Editions, beautifully connected.")}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-stone">{t("Begin with a considered route, then shape it around the places and moments that feel like you.")}</p>
      </div>
    </div>

    <div aria-label={t("Your selected Editions")} className="mb-6 flex flex-wrap gap-2">
      {selectedThemes.map(theme=><span key={theme.id} className="rounded-full border border-forest/15 bg-forest/5 px-3 py-1.5 text-xs font-semibold text-forest">{t(editionDisplayName(theme))}</span>)}
    </div>

    <div className="mb-8 grid items-center gap-6 border border-gold/35 bg-forest p-6 text-ivory sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto]" data-testid="custom-journey-primary">
      <div className="min-w-0">
        <h3 className="font-serif text-2xl leading-tight sm:text-3xl">{t("Your journey, your way.")}</h3>
        <p className="mt-3 max-w-xl text-sm leading-7 text-ivory/80">{t("Choose every place, experience and detail with our full journey builder.")}</p>
      </div>
      <Button type="button" variant="accent" size="lg" onClick={onBuildOwn} className="w-full shadow-[0_8px_24px_rgba(0,0,0,.12)] lg:w-auto">{t("Build my own journey")}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/></Button>
    </div>

    {complete&&suggestion?<div className="overflow-hidden border border-forest/15 bg-[var(--surface-elevated)] shadow-[0_20px_60px_rgba(11,48,42,.07)]">
      <div className="relative isolate w-full min-w-0 aspect-[16/9] min-h-64 overflow-hidden bg-forest sm:aspect-[2/1]">
        {stops[0].destination?.hero_image_url?<Image src={stops[0].destination.hero_image_url} alt={stops[0].destination.image_alt||stops[0].destination.name} fill sizes="(max-width: 1280px) 100vw, 65vw" className="object-cover"/>:<Compass className="absolute right-8 top-8 size-24 text-gold/25" aria-hidden="true"/>}
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-forest/10"/>
        <div className="absolute inset-x-0 bottom-0 p-6 text-ivory sm:p-8">
          <p className="text-[.62rem] font-bold uppercase tracking-[.18em] text-gold-light">{t("Our suggested journey")}</p>
          <h3 className="mt-3 max-w-xl break-words text-balance font-serif text-3xl leading-[1.08] sm:text-4xl" lang="en">{suggestion.title}</h3>
          <ol aria-label={t("Suggested route order")} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-ivory/85">
            {stops.map((stop,index)=><li key={stop.destinationId} className="inline-flex items-center gap-3"><span>{stop.destination?.name}</span>{index<stops.length-1?<ArrowRight className="size-3 text-gold-light" aria-hidden="true"/>:null}</li>)}
          </ol>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-forest/15 bg-sand/45 px-5 py-5 text-forest sm:px-8">
        <div className="flex items-start gap-2.5 pr-3"><MoonStar className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true"/><div><p className="text-[.6rem] font-bold uppercase tracking-[.15em] text-stone">{t("Suggested duration")}</p><p className="mt-1 text-sm font-semibold">{t("{days} days · {nights} nights",{days:suggestion.totalNights+1,nights:suggestion.totalNights})}</p></div></div>
        <div className="flex items-start gap-2.5 border-l border-forest/15 pl-5"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true"/><div><p className="text-[.6rem] font-bold uppercase tracking-[.15em] text-stone">{t("A connected route")}</p><p className="mt-1 text-sm font-semibold">{t("{count} destinations",{count:stops.length})}</p></div></div>
      </div>

      <div className="px-5 py-6 sm:px-8">
        <p className="text-sm leading-7 text-stone" lang="en">{suggestion.description}</p>
        <ol className="mt-6 divide-y divide-forest/15 border-y border-forest/15">
          {stops.map((stop,index)=><li key={stop.destinationId} className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-x-3 py-6 sm:grid-cols-[1.75rem_5.5rem_minmax(0,1fr)] sm:gap-x-4" data-testid="suggested-route-stop">
            <span className="pt-0.5 font-serif text-xl text-gold" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
            <div className="relative hidden aspect-[4/5] overflow-hidden bg-sand sm:block">{stop.destination?.hero_image_url?<Image src={stop.destination.hero_image_url} alt="" fill sizes="88px" className="object-cover"/>:<MapPin className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-gold" aria-hidden="true"/>}</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><h4 className="font-serif text-2xl leading-tight text-forest">{stop.destination?.name}</h4><span className="text-xs font-semibold text-stone">{t(stop.nights===1?"{count} night":"{count} nights",{count:stop.nights})}</span></div>
              <p className="mt-3 text-[.6rem] font-bold uppercase tracking-[.15em] text-gold">{t("Signature experience")}</p>
              <p className="mt-1 text-sm leading-6 text-slate" lang="en">{stop.experience?.name}</p>
              <div aria-label={t("Editions represented at this stop")} className="mt-3 flex flex-wrap gap-1.5">{selectedThemes.filter(theme=>stop.themeIds.includes(theme.id)).map(theme=><span key={theme.id} className="border border-gold/25 bg-gold/5 px-2 py-1 text-[.62rem] font-semibold text-forest">{t(editionDisplayName(theme))}</span>)}</div>
            </div>
          </li>)}
        </ol>
        <p className="mt-5 text-xs leading-6 text-stone">{t("A starting point for your private journey. Your journey designer confirms timings, availability and the final proposal.")}</p>
      </div>

      <div className="border-t border-forest/15 bg-sand/35 p-5 sm:p-8">
        <div className="grid gap-3 sm:grid-cols-2" data-testid="itinerary-actions">
          <Button type="button" variant="primary" onClick={event=>choose(event,"use")} className="w-full">{t("Use this itinerary")}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/></Button>
          <Button type="button" variant="outline" onClick={event=>choose(event,"customise")} className="w-full text-forest">{t("Customise this journey")}</Button>
          <Button type="button" variant="accent" size="lg" onClick={onBuildOwn} className="w-full sm:col-span-2">{t("Build my own journey")}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/></Button>
        </div>
        <p className="mt-4 text-center text-xs leading-6 text-stone">{t("Review the suggested experiences next, or customise the places first. Dates, travellers and participation remain yours to confirm.")}</p>
      </div>
    </div>:<div className="border-y border-forest/20 bg-sand/35 px-6 py-9 sm:px-8" data-testid="edition-suggestion-unavailable">
      <Compass className="size-7 text-gold" aria-hidden="true"/>
      <h3 className="mt-4 font-serif text-2xl text-forest">{t(selectedThemes.length?"Let's shape this combination together.":"Choose an Edition to begin.")}</h3>
      <p className="mt-3 max-w-xl text-sm leading-7 text-stone">{t(selectedThemes.length?"We do not yet have a complete suggested route covering all your Editions. You can choose your destinations and experiences freely.":"Pick one or more Editions to explore a suggested route, or choose the places yourself.")}</p>
    </div>}

    <Dialog open={Boolean(pending)} onOpenChange={open=>{if(!open)setPending(null)}}>
      <DialogContent title={t("Replace your current wishlist?")} description={t("Confirm before replacing your current destinations and experiences.")}>
        <div data-testid="wishlist-confirmation">
          <p className="text-sm leading-7 text-stone">{t("This replaces your current destinations and experiences with the suggested route. Your dates, travellers and other compatible preferences are kept.")}</p>
          <div className="mt-7 grid gap-3">
            <Button type="button" variant="outline" onClick={()=>setPending(null)}>{t("Keep my wishlist")}</Button>
            <Button type="button" variant="accent" onClick={confirm}>{t("Replace with this itinerary")}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </section>;
}
