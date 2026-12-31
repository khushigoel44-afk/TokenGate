export interface promptdata {
    model: string,
    prompt_token: number,
    completion_token: number,
    reply: string
}

export async function llmresponsegenerate(
    prompt: string,
    maxtoken: number,
    model: string
){
    const apikey_llm = process.env.GEMINI_API_KEY;
    if(!apikey_llm){
        throw new Error ("Api Key not found inside .env")
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(
        url,{
            method: "post",
            headers: {
                "content-type": "application/json",
                "x-goog-api-key": apikey_llm,
            },
            body: JSON.stringify({
            contents: [
                {
                role: "user",
                parts: [{ text: prompt }],
                },
            ],
            generationConfig: {
                maxOutputTokens: maxtoken,
            },
        }),
        }
    )
    if(!response.ok){
        const errormsg = await response.text();
        throw new Error (`${errormsg}`);
    }
    const data_from_llm = (await response.json()) as {
        candidates?: Array< { 
            content?: {
                parts?: Array< { text?: string } >
            }
        } >,
        usageMetadata?: { 
            promptTokenCount?: number, 
            completionTokenCount?: number 
        }
    } 
    return {
        reply: data_from_llm.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
        prompt_token: data_from_llm.usageMetadata?.promptTokenCount ?? 0,
        completion_token: data_from_llm.usageMetadata?.completionTokenCount ?? 0,
        model
    }
}