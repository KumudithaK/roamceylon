import {NextResponse} from "next/server";
export async function POST(){return NextResponse.json({error:"Enquiry submission is disabled in this local preview."},{status:403})}
