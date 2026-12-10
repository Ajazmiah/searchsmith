//fetch each and every page
// tge LLM itself cant browse the web
// out code acts as a browser tool, decide exactly what content is safe and what
//  we want model to show.

import { convert } from "html-to-text"
import { OpenUrlOutputSchema } from "./schemas"

// fetch the url , strip all the unnecessary infos, keep ecact article like content that we need
// 

export async function openUrl(url: string) {
    // step1
    const normalized = validateUrl(url)

    //step 2 - fetch the page by ourselfs

    const res = await fetch(normalized, {
        headers: {
            'User-Agent': 'agent-core/1.0 (+course-demo)'//avoid instant 403 error- some website stops generic node fetch

        }
    })
    if (!res.ok) {
        const body = await safeText(res)
        throw new Error(`OpenURL failed ${res.status} ${body.slice(0, 200)}`)
    }

    // step 3
    const contentType = res.headers.get('content-type') ?? ''
    const raw = await res.text()

    //step 4 : html -> plain text
    const text = contentType.includes('text/html') ? convert(raw, {
        wordwrap: false,
        selectors: [
            {
                selector: 'nav', format: 'skip'
            },
            {
                selector: 'header', format: 'skip'
            },
            {
                selector: 'footer', format: 'skip'
            },
            {
                selector: 'style', format: 'skip'
            },
            {
                selector: 'script', format: 'skip'
            }
        ]
    }) : raw


    //step 5
    const cleaned = collapseWhitespace(text)
    const capped = cleaned.slice(0, 8000);

    return OpenUrlOutputSchema.parse({
        url: normalized,
        content: capped
    })


}
function validateUrl(url: string) {
    try {
        const parsed = new URL(url)

        if (!/^https?:$/.test(parsed.protocol)) {
            throw new Error('Only http/https are supported')
        }

        return parsed.toString();
    }
    catch (err) {
        throw new Error("Invalid URL")
    }
}

async function safeText(res: Response) {
    try {
        return await res.text()
    } catch {
        return '<no body>'
    }
}

function collapseWhitespace(s: string) {
    return s.replace(/\s+/g, " ").trim();
}