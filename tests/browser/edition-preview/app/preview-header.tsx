"use client";
import Image from "next/image";
import {useTranslation} from "@/components/i18n/locale-provider";
import {localeLabels,locales} from "@/lib/i18n/locale";
export function PreviewHeader(){const {locale,setLocale}=useTranslation();return <header className="border-b border-forest/15"><div className="shell flex flex-wrap items-center justify-between gap-4 py-5"><Image src="/brand/elava8-travels-horizontal.webp" alt="ELAVA8 TRAVELS" width={180} height={55} className="h-auto w-44" priority/><nav aria-label="Preview language" className="flex gap-4 text-xs">{locales.map(value=><button key={value} type="button" onClick={()=>setLocale(value)} aria-pressed={locale===value} className={locale===value?"font-bold text-forest underline underline-offset-4":"text-stone"}>{localeLabels[value]}</button>)}</nav></div><p className="bg-forest px-4 py-2 text-center text-xs text-ivory">Local preview · Your journey stays on this device · No enquiries are sent</p></header>}
