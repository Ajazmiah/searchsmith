import { RunnableLambda } from "@langchain/core/runnables";
import { SearchInputSchema } from "../utils/schemas";

export function routeStrategy(q: string): "web" | "direct" {
    const trimedQuery = q.toLocaleLowerCase().trim();

    const isLongQuery = trimedQuery.length > 70;

    const recentYearRegex = /\b20(2[4-9]|3[0-9])\b/.test(trimedQuery);

    const patterns: RegExp[] = [
        // Recency / time-sensitive
        /\b(latest|newest|recent|recently|current|currently|up[-\s]?to[-\s]?date)\b/i,
        /\b(today|tonight|yesterday|tomorrow|this\s+(week|month|year|morning|weekend))\b/i,
        /\b(right\s+now|as\s+of\s+now|at\s+the\s+moment|these\s+days|nowadays)\b/i,
        /\b(last|past)\s+(\d+\s+)?(hours?|days?|weeks?|months?)\b/i,
        /\b(20[2-9]\d)\b/,                          // years 2020–2099
        /\b(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|jun(e)?|jul(y)?|aug(ust)?|sep(tember)?|oct(ober)?|nov(ember)?|dec(ember)?)\s+\d{1,2}\b/i,

        // News / events
        /\b(news|headlines?|breaking|announce(d|ment)?|update[sd]?|press\s+release)\b/i,
        /\b(happening|happened|just\s+(released|launched|announced))\b/i,
        /\b(election|poll(s|ing)?|results?|score[sd]?|match|game\s+tonight|standings)\b/i,

        // Rankings / lists / comparisons
        /\btop\s+\d+\b/i,
        /\b(best|top|leading|most\s+popular|trending|viral)\b/i,
        /\b(ranking|rankings|ranked|leaderboard)\b/i,
        /\b(vs\.?|versus|compared?\s+to|comparison)\b/i,

        // Prices / markets / live data
        /\b(price|prices|pricing|cost|how\s+much)\b/i,
        /\b(stock|stocks|share\s+price|market\s+cap|crypto|bitcoin|btc|eth|exchange\s+rate)\b/i,
        /\$\s?\d+|\b\d+\s?(usd|eur|gbp)\b/i,
        /\b(weather|forecast|temperature|traffic)\b/i]

    const isQueryPresentInPatterns = patterns.some(pattern => pattern.test(trimedQuery))

    if (isQueryPresentInPatterns || recentYearRegex || isLongQuery) {
        return 'web'
    } else {
        return 'direct'
    }
}

// routerStep
// LCEL - 

export const routerStep = RunnableLambda.from(async (input: { q: string }) => {
    const { q } = SearchInputSchema.parse(input)

    //decide the mode web or direct
    const mode = routeStrategy(q)

    return {
        q,
        mode,
    }


})

