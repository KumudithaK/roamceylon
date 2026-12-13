import {PartnerApplicationForm} from "@/features/partners/partner-application-form";
import type {JourneyBootstrap} from "@/lib/journey/journey-service";
import {partnerTypeFromRoute} from "@/lib/partners/partner-application";
import catalogue from "../../../catalogue.generated.json";
import {PreviewHeader} from "../../preview-header";
export default async function Page({searchParams}:{searchParams:Promise<{type?:string}>}){
  const type=partnerTypeFromRoute((await searchParams).type);
  const data=catalogue as unknown as JourneyBootstrap;
  return <><PreviewHeader/><PartnerApplicationForm initialType={type??"accommodation"} explicitType={Boolean(type)} destinationOptions={data.destinations.map(item=>({value:item.name,label:item.name}))} experienceOptions={data.experiences.map(item=>({value:item.name,label:item.name}))} previewOnly/></>;
}
