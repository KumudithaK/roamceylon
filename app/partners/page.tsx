import type {Metadata} from "next";
import {PartnerRecruitmentPage} from "@/features/partners/partner-recruitment-page";

export const metadata:Metadata={
  title:"Partner with ELAVA8 TRAVELS",
  description:"Introduce your stay, transport service or local expertise. Help shape thoughtful private journeys through Sri Lanka with ELAVA8 TRAVELS.",
  alternates:{canonical:"/partners"},
  openGraph:{title:"Partner with ELAVA8 TRAVELS",description:"Exceptional journeys begin with exceptional local partners.",url:"/partners",images:["/og.png"]}
};

export default function Page(){return <PartnerRecruitmentPage/>}
