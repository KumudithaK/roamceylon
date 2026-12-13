import {commonMessages} from "./common-messages";
import {journeyMessages} from "./journey-messages";
import {publicMessages} from "./public-messages";
import {editionSuggestionMessages} from "./edition-suggestion-messages";
import {partnerRecruitmentMessages} from "./partner-recruitment-messages";
import type {Translations} from "./locale";

export const messages:Translations={...publicMessages,...journeyMessages,...commonMessages,...editionSuggestionMessages,...partnerRecruitmentMessages};
