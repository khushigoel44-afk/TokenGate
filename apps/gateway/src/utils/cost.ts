export interface ModelRate{
    inputPer1M: number,
    outputPer1M: number;
}

const models_list: Record<string, ModelRate> = {
    "gemini-2.5-flash": { inputPer1M: 0.3, outputPer1M: 2.5 },
    "gemini-2.5-flash-lite": { inputPer1M: 0.1, outputPer1M: 0.4 },
    "gemini-3.5-flash-lite": { inputPer1M: 0.3, outputPer1M: 2.5 },
    "gemini-3.8-flash": { inputPer1M: 0.75, outputPer1M: 3.75 },
    "gemini-4-hydrogen": { inputPer1M: 1.5, outputPer1M: 7.5 },
    "gemini-4-carbon": { inputPer1M: 4.0, outputPer1M: 20.0 },
}

export function calculatecost(
    model: string,
    prompttoken: number, 
    completiontoken: number
): string{
    const rate = models_list[model] ?? {
        inputPer1M: 0.3,
        outputPer1M: 2.5
    }
    const inputcost = ((prompttoken)/1000000)*rate.inputPer1M;
    const outputcost = ((completiontoken)/1000000)*rate.outputPer1M;

    return (inputcost+outputcost).toFixed(6);
}