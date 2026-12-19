// legal contract backend -> AI models -> frontend
// save cost ->
import { text } from 'stream/consumers';
import { z } from 'zod'
export const WebSearchResultSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  snippet: z.string().optional().default(""),
});
export const WebSearchResultsSchema = z.array(WebSearchResultSchema).max(10);

export type WebSearchResults = z.infer<typeof WebSearchResultSchema>



export const OpenUrlInputSchema = z.object({
  url: z.url()
})
export const OpenUrlOutputSchema = z.object({
  url: z.url(),
  content: z.string().min(1)
})

export const SummarizeInputSchema = z.object({
  text: z.string().min(50, "Need a bit more text to summarize")
})

export const SummarizeOutputSchema = z.object({
  summary: z.string().min(1)
})


/*
  The first line creates a runtime validator. 
  The second line creates a compile-time TypeScript type. They're separate things, 
  and TypeScript can't use a Zod object as a type by itself.
  -----
  -----
  Why use z.infer and not write the type by hand
You could write type SearchInput = { q: string } yourself. 
Then you'd have two definitions of the same shape. 
If you later add a field to the schema and forget the type, 
they drift apart. z.infer derives the type from the schema, 
so the schema stays the single source of truth.
*/
export const SearchInputSchema = z.object({
  q: z.string().min(5, 'plase ask a specific query')
})

export type SearchInput = z.infer<typeof SearchInputSchema>


export const SearchAnswerSchema = z.object({
  answer: z.string().min(1),
  sources: z.array(z.url()).default([]),
});
export type SearchAnswer = z.infer<typeof SearchAnswerSchema>;