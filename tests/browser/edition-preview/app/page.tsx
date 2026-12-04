import {JourneyBuilder} from "@/features/journey/journey-builder";
import type {JourneyBootstrap} from "@/lib/journey/journey-service";
import catalogue from "../catalogue.generated.json";
import {PreviewHeader} from "./preview-header";
export default function Page(){return <><PreviewHeader/><main><JourneyBuilder data={catalogue as unknown as JourneyBootstrap} previewOnly/></main></>}
