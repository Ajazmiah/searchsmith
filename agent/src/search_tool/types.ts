//web path - browse, summarize , return src urls/cite urls//
// direct path -> LLM ( knows the answer and res directly without browsing)

//sahred shape -> candidate 

export type candidate = {
    answer: string;
    sources: string[];
    mode: 'web' | 'direct'
}





