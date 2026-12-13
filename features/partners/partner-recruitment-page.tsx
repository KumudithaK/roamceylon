import Link from "next/link";
import {ArrowDown,ArrowRight,ArrowUpRight,Compass,Handshake,MoveUpRight} from "lucide-react";
import {Text} from "@/components/i18n/text";
import {PartnerEditorialImage} from "@/components/partners/partner-editorial-image";

const partnerPaths=[
  {type:"accommodation",label:"STAYS",title:"A place worth finding.",description:"Characterful hotels, private villas, intimate retreats and places with a story to share.",action:"Introduce your stay",image:"https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1200",alt:"An inviting poolside setting, illustrating the accommodation pathway"},
  {type:"vehicle",label:"TRANSPORT",title:"Every mile, considered.",description:"Vehicle owners, chauffeur services and fleet operators who care about the journey between places.",action:"Introduce your service",image:"https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=1200",alt:"A vehicle on the road, illustrating the transport pathway"},
  {type:"guide",label:"LOCAL EXPERTISE",title:"Bring a place to life.",description:"Guides, naturalists and local specialists with knowledge that makes a journey personal.",action:"Share your expertise",image:"https://upload.wikimedia.org/wikipedia/commons/e/e6/Sigiriya_%28141688197%29.jpeg",alt:"Sigiriya in Sri Lanka, illustrating the local guiding pathway"}
] as const;
const approach=[
  {icon:Compass,title:"Your knowledge. A thoughtful fit.",copy:"Tell us where you work and what you do best. We consider how your service could belong in a traveller’s journey."},
  {icon:Handshake,title:"People, before paperwork.",copy:"Introduce yourself to our team. Every application is a starting point for a human conversation."},
  {icon:MoveUpRight,title:"Room to share what makes you different.",copy:"The details that distinguish your stay, service or expertise help us understand what you bring to Sri Lanka."}
] as const;
const process=[
  {title:"Make an introduction.",copy:"Choose your pathway and share your contact details and service essentials."},
  {title:"A considered review.",copy:"Our team reviews your information and any supporting material you choose to share."},
  {title:"Explore the possibilities.",copy:"If there is a suitable opportunity, we can discuss the fit, practical details and next steps together."}
] as const;

export function PartnerRecruitmentPage(){
  return <main className="bg-ivory text-forest" data-testid="partner-recruitment">
    <section className="relative overflow-hidden border-b border-forest/15">
      <div className="grid lg:min-h-[45rem] lg:grid-cols-[1fr_1.02fr]">
        <div className="flex flex-col justify-center px-[max(1.5rem,calc((100vw-1280px)/2))] py-14 sm:px-10 lg:py-20 lg:pl-[max(2.5rem,calc((100vw-1280px)/2))] lg:pr-14 xl:pr-20">
          <p className="text-[.65rem] font-semibold uppercase tracking-[.24em] text-[#8a6427]"><Text>THE ELAVA8 PARTNER COLLECTIVE</Text></p>
          <h1 className="mt-7 max-w-full break-words font-serif text-[clamp(2.8rem,5.8vw,6.2rem)] sm:max-w-[11ch] leading-[.99] tracking-[-.045em]"><Text>Great journeys.</Text><br/><span className="font-normal italic text-[#8a6427]"><Text>Exceptional partners.</Text></span></h1>
          <p className="mt-8 max-w-md text-base leading-8 text-forest/70"><Text>Share your place, your service or your local knowledge. Help us shape thoughtful private journeys through Sri Lanka.</Text></p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            <Link href="/partners/apply" className="inline-flex min-h-14 items-center justify-center gap-5 rounded-full bg-gold px-7 py-4 text-sm font-semibold text-forest transition-colors hover:bg-gold-light focus-ring"><Text>Become a partner</Text><ArrowUpRight className="size-4" aria-hidden="true"/></Link>
            <Link href="#partner-pathways" className="inline-flex min-h-12 items-center gap-3 text-sm font-semibold underline-offset-4 hover:underline focus-ring"><Text>Find your pathway</Text><ArrowDown className="size-4" aria-hidden="true"/></Link>
          </div>
          <p className="mt-10 border-t border-forest/15 pt-6 text-[.65rem] uppercase tracking-[.16em] text-forest/60"><Text>Stays · Transport · Local expertise</Text></p>
        </div>
        <div className="relative min-h-[26rem] overflow-hidden bg-forest sm:min-h-[34rem] lg:min-h-full">
          <PartnerEditorialImage src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Sun_setting_over_Kandalama_Lake%2C_Sri_Lanka.jpg/1920px-Sun_setting_over_Kandalama_Lake%2C_Sri_Lanka.jpg" alt="Evening light across Kandalama Lake in Sri Lanka" sizes="(max-width: 1024px) 100vw, 51vw" priority className="object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-transparent to-forest/5"/>
          <div className="absolute inset-x-0 bottom-0 p-7 text-ivory sm:p-10 lg:p-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-ivory/35 bg-forest/20 px-3 py-2 text-[.6rem] uppercase tracking-[.16em] backdrop-blur-sm"><span className="size-1.5 rounded-full bg-gold-light" aria-hidden="true"/><Text>ROOTED IN SRI LANKA</Text></span>
            <p className="mt-5 max-w-sm font-serif text-3xl leading-tight sm:text-4xl"><Text>Built around places.</Text><br/><span className="italic text-gold-light"><Text>Brought to life by people.</Text></span></p>
          </div>
        </div>
      </div>
    </section>

    <section id="partner-pathways" className="scroll-mt-24 py-20 md:py-28">
      <div className="shell">
        <div className="grid items-end gap-6 md:grid-cols-[1.1fr_.9fr]"><div><p className="eyebrow"><Text>A PLACE FOR YOUR EXPERTISE</Text></p><h2 className="mt-5 max-w-2xl font-serif text-[clamp(2.6rem,4.3vw,4.5rem)] leading-[1.04] tracking-[-.035em]"><Text>For every part of the journey.</Text></h2></div><p className="max-w-md text-sm leading-7 text-forest/65 md:justify-self-end"><Text>From a warm welcome to a new perspective. Choose the way you would like to work with us.</Text></p></div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">{partnerPaths.map(path=><Link key={path.type} href={{pathname:"/partners/apply",query:{type:path.type}}} className="group block overflow-hidden rounded-2xl border border-forest/10 bg-white transition-shadow hover:shadow-[0_18px_45px_rgba(11,48,42,.08)] focus-ring" data-testid={`partner-path-${path.type}`}>
          <div className="relative aspect-[4/3] overflow-hidden bg-forest"><PartnerEditorialImage src={path.image} alt={path.alt} sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-forest/35 to-transparent"/><p className="absolute bottom-5 left-5 rounded-full border border-ivory/40 bg-forest/25 px-3 py-2 text-[.6rem] font-semibold tracking-[.16em] text-ivory backdrop-blur-sm"><Text>{path.label}</Text></p></div>
          <div className="p-6 lg:p-7"><h3 className="font-serif text-3xl leading-tight"><Text>{path.title}</Text></h3><p className="mt-4 min-h-[5.25rem] text-sm leading-7 text-forest/65"><Text>{path.description}</Text></p><p className="mt-6 flex items-center justify-between border-t border-forest/15 pt-5 text-sm font-semibold"><Text>{path.action}</Text><span className="grid size-10 place-items-center rounded-full bg-forest text-ivory transition-colors group-hover:bg-gold group-hover:text-forest"><ArrowUpRight className="size-4" aria-hidden="true"/></span></p></div>
        </Link>)}</div>
      </div>
    </section>

    <section className="border-y border-forest/10 bg-sand/55 py-20 md:py-28"><div className="shell grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-24"><div><p className="eyebrow"><Text>A SHARED POINT OF VIEW</Text></p><h2 className="mt-5 max-w-lg font-serif text-[clamp(2.7rem,4.3vw,4.5rem)] leading-[1.04] tracking-[-.035em]"><Text>You bring the island.</Text><br/><span className="italic text-[#8a6427]"><Text>We connect the journey.</Text></span></h2><p className="mt-7 max-w-md text-sm leading-8 text-forest/65"><Text>Private travel is personal. So is the care, character and local understanding behind it.</Text></p></div><div className="divide-y divide-forest/15">{approach.map(({icon:Icon,title,copy})=><article key={title} className="grid grid-cols-[2.75rem_1fr] gap-5 py-7 first:pt-0 last:pb-0"><span className="grid size-11 place-items-center rounded-full border border-gold/40"><Icon className="size-5 text-[#8a6427]" aria-hidden="true"/></span><div><h3 className="font-serif text-2xl leading-tight"><Text>{title}</Text></h3><p className="mt-3 text-sm leading-7 text-forest/65"><Text>{copy}</Text></p></div></article>)}</div></div></section>

    <section className="py-20 md:py-28"><div className="shell"><div className="max-w-2xl"><p className="eyebrow"><Text>A SIMPLE BEGINNING</Text></p><h2 className="mt-5 font-serif text-[clamp(2.6rem,4.3vw,4.5rem)] leading-[1.04] tracking-[-.035em]"><Text>From hello to possibility.</Text></h2></div><ol className="mt-12 grid gap-8 md:grid-cols-3">{process.map((step,index)=><li key={step.title} className="border-t border-forest/20 pt-6"><span className="text-[.65rem] font-semibold uppercase tracking-[.16em] text-[#8a6427]">0{index+1}</span><h3 className="mt-6 font-serif text-3xl"><Text>{step.title}</Text></h3><p className="mt-4 max-w-sm text-sm leading-7 text-forest/65"><Text>{step.copy}</Text></p></li>)}</ol></div></section>

    <section className="bg-forest py-20 text-ivory md:py-28"><div className="shell grid items-end gap-10 lg:grid-cols-[1.2fr_.8fr]"><div><p className="eyebrow text-gold-light"><Text>LET’S MAKE AN INTRODUCTION</Text></p><h2 className="mt-6 max-w-3xl font-serif text-[clamp(2.8rem,4.6vw,5rem)] leading-[1.03] tracking-[-.035em]"><Text>A remarkable journey starts with a conversation.</Text></h2></div><div className="lg:pl-12"><p className="max-w-sm text-sm leading-7 text-ivory/75"><Text>Tell us what makes your place, your service or your knowledge distinctive.</Text></p><Link href="/partners/apply" className="mt-7 inline-flex min-h-14 items-center gap-6 rounded-full bg-gold px-7 py-4 text-sm font-semibold text-forest transition-colors hover:bg-gold-light focus-ring"><Text>Become a partner</Text><ArrowRight className="size-4" aria-hidden="true"/></Link><p className="mt-6 max-w-sm text-xs leading-6 text-ivory/60"><Text>Applications are reviewed individually. Applying does not guarantee bookings or create a public listing.</Text></p></div></div></section>
  </main>;
}
