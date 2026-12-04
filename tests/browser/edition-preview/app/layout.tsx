import type {ReactNode} from "react";
import {LocaleProvider} from "@/components/i18n/locale-provider";
import "@/app/globals.css";
import "./preview.css";
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body><LocaleProvider>{children}</LocaleProvider></body></html>}
