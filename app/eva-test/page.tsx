import type {Metadata} from "next";
import {createElement} from "react";
import Script from "next/script";

const evaAgentId="agent_6701m8exps46fc9a328342dksc3s";

export const metadata:Metadata={
  title:"Eva voice test",
  description:"Staff rehearsal of the Elevate AI voice agent.",
  robots:{index:false,follow:false},
  alternates:{canonical:null}
};

export default function EvaTestPage(){
  return <main className="min-h-[70svh] bg-ivory px-6 py-16 text-forest md:py-24">
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[.18em]">Voice test</p>
      <h1 className="mt-5 font-serif text-4xl leading-tight md:text-5xl">Talk to Eva</h1>
      <p className="mt-6 text-lg leading-8">This is a test of Elevate’s AI voice agent, hosted on The Ceylon Edition for rehearsal. It is not a live university application or adviser service.</p>
      <p className="mt-5 text-base leading-7">Use the voice button to begin. Allow microphone access when your browser asks. This conversation is recorded and may be shared with ElevenLabs and its AI providers. Please do not share sensitive personal or financial details.</p>
      <div className="mt-8 rounded-xl border border-forest/20 bg-white p-6 text-sm leading-6">
        <p className="font-semibold">For testers</p>
        <p className="mt-2">Try asking about studying in England, student finance, or what happens if you are not interested in further education.</p>
      </div>
      {createElement("elevenlabs-convai",{
        "agent-id":evaAgentId,
        variant:"expanded",
        "start-call-text":"Start test conversation"
      })}
      <Script src="https://unpkg.com/@elevenlabs/convai-widget-embed" strategy="afterInteractive" />
    </div>
  </main>;
}
