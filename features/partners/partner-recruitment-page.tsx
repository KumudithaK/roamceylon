import Link from "next/link";
import {ArrowRight,ArrowUpRight} from "lucide-react";
import {Text} from "@/components/i18n/text";
import {PartnerEditorialImage} from "@/components/partners/partner-editorial-image";

const partnerPaths=[
  {type:"accommodation",label:"Stays",description:"Hotels, villas and welcoming places with a character of their own.",action:"Introduce your stay"},
  {type:"vehicle",label:"Transport",description:"Vehicle owners, chauffeurs and fleet operators who care about every mile.",action:"Introduce your service"},
  {type:"guide",label:"Local expertise",description:"Guides and specialists who bring their knowledge of Sri Lanka to every journey.",action:"Share your expertise"}
] as const;
const process=[
  {title:"Make an introduction.",copy:"Choose your pathway and share your contact details and service essentials."},
  {title:"A considered review.",copy:"Our team reviews your information and any supporting material you choose to share."},
  {title:"Explore the possibilities.",copy:"If there is a suitable opportunity, we can discuss the fit, practical details and next steps together."}
] as const;

const actionClass="inline-flex min-h-12 items-center justify-center gap-6 rounded-md bg-forest px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald focus-ring";

export function PartnerRecruitmentPage(){
  return <main className="bg-[#fcfbf8] text-forest" data-testid="partner-recruitment">
    <section className="shell max-w-[1120px] py-12 sm:py-16 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div className="max-w-xl"><p className="text-xs tracking-[.08em] text-forest/55">ELAVA8 TRAVELS <span className="mx-2 text-forest/30" aria-hidden="true">/</span><Text>Partners</Text></p>
          <h1 className="mt-5 break-words font-sans text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.15] tracking-[-.045em]"><Text>Partner with ELAVA8.</Text></h1>
          <p className="mt-5 max-w-md text-[.95rem] leading-7 text-forest/65"><Text>Thoughtful journeys start with the right people. Introduce your stay, your service or your local expertise.</Text></p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3"><Link href="/partners/apply" className={actionClass}><Text>Become a partner</Text><ArrowRight className="size-4" aria-hidden="true"/></Link><Link href="#partner-pathways" className="inline-flex min-h-11 items-center gap-2 text-sm text-forest/65 underline-offset-4 hover:text-forest hover:underline focus-ring"><Text>Find your pathway</Text><ArrowUpRight className="size-3.5" aria-hidden="true"/></Link></div>
        </div>
        <div className="relative aspect-[4/3] max-h-[22rem] overflow-hidden rounded-lg bg-forest"><PartnerEditorialImage src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Sun_setting_over_Kandalama_Lake%2C_Sri_Lanka.jpg/1920px-Sun_setting_over_Kandalama_Lake%2C_Sri_Lanka.jpg" alt="Evening light across Kandalama Lake in Sri Lanka" sizes="(max-width: 1024px) 100vw, 440px" priority className="object-cover"/></div>
      </div>
    </section>

    <section id="partner-pathways" className="shell max-w-[1120px] scroll-mt-44 border-t border-forest/10 py-10 sm:py-14"><div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="font-sans text-2xl font-medium tracking-[-.035em]"><Text>Choose your area.</Text></h2><p className="text-sm text-forest/55"><Text>A simple introduction to our team.</Text></p></div>
      <div className="mt-7 grid gap-7 md:grid-cols-3 md:gap-10">{partnerPaths.map(path=><Link key={path.type} href={{pathname:"/partners/apply",query:{type:path.type}}} className="group border-t border-forest/15 py-5 focus-ring" data-testid={`partner-path-${path.type}`}><div className="flex items-center justify-between gap-4"><h3 className="text-lg font-medium tracking-[-.02em]"><Text>{path.label}</Text></h3><ArrowUpRight className="size-4 text-forest/45 transition-colors group-hover:text-forest" aria-hidden="true"/></div><p className="mt-3 max-w-sm text-sm leading-7 text-forest/65"><Text>{path.description}</Text></p><p className="mt-5 text-xs font-medium text-forest"><Text>{path.action}</Text></p></Link>)}</div>
    </section>

    <section className="shell max-w-[1120px] border-t border-forest/10 py-10 sm:py-14"><h2 className="font-sans text-2xl font-medium tracking-[-.035em]"><Text>What happens next</Text></h2><ol className="mt-7 grid gap-7 md:grid-cols-3 md:gap-10">{process.map((step,index)=><li key={step.title}><p className="text-xs text-forest/40">0{index+1}</p><h3 className="mt-3 text-sm font-medium"><Text>{step.title}</Text></h3><p className="mt-2 text-sm leading-7 text-forest/60"><Text>{step.copy}</Text></p></li>)}</ol></section>

    <section className="shell max-w-[1120px] border-t border-forest/10 py-10 sm:py-12"><div className="flex flex-wrap items-center justify-between gap-6"><div><h2 className="text-xl font-medium tracking-[-.025em]"><Text>Ready to introduce yourself?</Text></h2><p className="mt-2 text-sm text-forest/60"><Text>Start with the essentials. The conversation can grow from there.</Text></p></div><Link href="/partners/apply" className={actionClass}><Text>Become a partner</Text><ArrowRight className="size-4" aria-hidden="true"/></Link></div><p className="mt-8 max-w-2xl text-xs leading-6 text-forest/50"><Text>Applications are reviewed individually. Applying does not guarantee bookings or create a public listing.</Text></p></section>
  </main>;
}
