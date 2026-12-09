import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getChatModel } from "../shared/models";
import { SummarizeInputSchema, SummarizeOutputSchema } from "./schemas";
import { normalize } from "path";


export async function summarize(text: string) {
    const { text: raw } = SummarizeInputSchema.parse({ text })
    const clipped = clip(raw, 4000)
    const model = getChatModel({ temperature: 0.2 })

    //ask the model to summarize in a controlled manner
    const res = await model.invoke([

        new SystemMessage([
            "You are a helpful assistant that writes short, accurate summaries.",
            "Guidelines:",
            "- Be factual and neutral, aviod marketing language.",
            "- 5-8 sentences; no lists unless absolutely necessary.",
            "- Do NOT invent sources; you only summarize the provided text.",
            "- Keep it readable for beginners"
        ].join("\n")),

        new HumanMessage([
            "summarize the following content for a beginner friendly audience",
            "Fpcis on key facts and remove fluffs",
            "TEXT:",
            clipped
        ].join("\n\n"))
    ])

    const rawModelOutput = typeof res.content === 'string'? res.content : String(res.content)

    const summary = normalizedSummary(rawModelOutput)

    return SummarizeOutputSchema.parse({summary})
}

function clip(s: string, max: number): string {
    return s.length > max ? s.slice(0, max) : s;
}

function normalizedSummary(s:string){
    const t=s
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g,"\n\n")
    .trim()

    return t.slice(0,2500)
}