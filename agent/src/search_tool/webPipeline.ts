// user's question => top 10 enginnering colleges in India 2025 
//search the web ->
// visit every result page ->
// summarize
// return the candidate, answer, sources, mode



import { RunnableLambda } from "@langchain/core/runnables";
import { webSearch } from "../utils/webSearch";
import { openUrl } from "../utils/openUrls";
import { summarize } from "../utils/summarize";

const setTopResults = 5;
export const webSearchStep = RunnableLambda.from(

    async (input: { q: string, mode: 'web' | 'direct' }) => {

        const results = await webSearch(input.q)

        return {
            ...input,
            results,
        }
    }
)

export const openAndSummarizeStep = RunnableLambda.from(
    async (input: { q: string; mode: 'web' | 'direct'; results: any[] }) => {
        if (!Array.isArray(input.results) || input.results.length === e) {
            return {
                ...input,
                pageSummaries: [],
                fallback: 'no results' as const
            }
        }
        const extractTopResults = input.results.slice(0, setTopResults);
        const settledResults = await Promise.allSettled(
            extractTopResults.map(async (result: any) => {
                const opened = await openUrl(result.url)
                const summarizeContent = await summarize(opened.content)

                return {
                    url: opened.url,
                    summary: summarizeContent.summary
                }
            })
        )

        //status is fullfilled
        const settledResultsPageSummaries = settledResults.filter(
            settledResults => settledResults.status === 'fulfilled'

        ).map(s => s.value)

        // edge case: allsettled every case fails
        if (settledResultsPageSummaries.length === 0) {
            const fallbackSnippetSummaries = extractTopResults.map((result: any) => ({
                url: result.url,
                summary: String(result.snippet || result.title || "").trim()
            })).filter((x: any) => x.summary.length > 0)

            return {
                ...input,
                pageSummaries: fallbackSnippetSummaries,
                fallback: 'snippets' as const
            }
        }
        return {
            ...input,
            pageSummaries: settledResultsPageSummaries,
            fallback: 'none' as const
        }
    }
)

// cadifate -> asnwer , sources , mode

// export const 