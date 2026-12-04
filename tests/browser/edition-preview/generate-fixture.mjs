import {writeFileSync} from "node:fs";
import {createOfflineJourneyCatalogue} from "../../fixtures/edition-journey-catalogue.ts";
const data=createOfflineJourneyCatalogue();
// Never fetch staging storage. External editorial photo URLs remain optional.
const safe=JSON.parse(JSON.stringify(data),(_key,value)=>typeof value==="string"&&/^https?:/.test(value)&&value.includes("supabase.")?null:value);
writeFileSync(new URL("./catalogue.generated.json",import.meta.url),JSON.stringify(safe));
console.log(`Prepared offline catalogue: ${data.themes.length} Editions, ${data.destinations.length} destinations, ${data.experiences.length} experiences.`);
