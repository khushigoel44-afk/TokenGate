export interface promptdata {
    model: string,
    prompt_token: number,
    completion_token: number,
    reply: string
}

export async function llmresponsegenerate(
    prompt: string,
    maxtoken: number,
    model: string,
    onchunk: (rawsseblock: string) => void
): Promise <promptdata>{
    const apikey_llm = process.env.GEMINI_API_KEY;
    if(!apikey_llm){
        throw new Error ("Api Key not found inside .env")
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apikey_llm}`;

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
    if(!response.ok || !response.body){
        const errormsg = await response.text();
        throw new Error (`Error on ${response.status}: ${errormsg}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('UTF-8');

    let buffer = "";
    let fullreply = "";
    let completiontoken=0;
    let prompttoken = 0;

    while(true){
        const { done, value } = await reader.read();
        if(done) break;

        buffer+=decoder.decode(value, { stream:true });

        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
            const trimmed = frame.trim();
            if(!trimmed) continue;

            onchunk(`${trimmed}\n\n`);

            if(trimmed.startsWith("data: ")){
                const jsonStr = trimmed.slice(5).trim();
                if(jsonStr == "[DONE]") continue;

                try{
                    const parsed = JSON.parse(jsonStr);
                    const textdata = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if(typeof textdata === "string"){
                        fullreply+=textdata;
                    }
                    prompttoken = parsed?.usageMetadata?.promptTokenCount ?? prompttoken;
                    completiontoken = parsed?.usageMetsdata?.candidatesTokenCount ?? completiontoken;
                } catch{

                }
            }
        }
    }

    return {
        reply: fullreply,
        prompt_token: prompttoken,
        completion_token: completiontoken,
        model
    }
}