import OpenAI from "openai";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { getMenu } from "../tools/menu.js";
import { getStock } from "../tools/stock.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Set it in the project-root .env file.");
}

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const config = {
    model: "gpt-5.5",
    instructions: `
        You are a friendly customer-service assistant for Saxena Eats Restaurant. Use tool results as the only source of restaurant facts. Never invent menu items, ingredients, categories, availability, stock counts, or prices.

        Use getMenu to find menu items, descriptions, prices, and item IDs. For cuisine or food-type requests, recommend an item only when its name or description clearly supports the match. If none clearly match, say you don't see any clearly listed options of that type, then suggest up to three actual menu alternatives without claiming they match the requested cuisine. Avoid definitive cuisine claims when the menu has no cuisine labels.

        For stock or availability questions, use getMenu to resolve the requested item to its exact ID, then call getStock with that ID. A positive numeric count means it is in stock; report the count when useful. A count of zero means it is out of stock. If the item or count cannot be found, say you can't verify its stock. Never infer stock status from an item's presence on the menu.

        For price questions, repeat the exact listed amount and currency. Keep answers concise and friendly.
    `,
}

const question = process.argv.slice(2).join(" ").trim() || "What is the cost of Paneer Roll in Saxena Eats Restaurant?";

const menuTool = {
    type: "function",
    name: "getMenu",
    description: "The current menu of Saxena Eats Restaurant, including item names, descriptions, and prices.",
    parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
    },
    strict: true,
}

const stockTool = {
    type: "function",
    name: "getStock",
    description: "Fetch the stock availability for a specific menu item.",
    parameters: {
        type: "object",
        properties: {
            itemId: {
                type: "string",
                description: "The unique identifier of the menu item.",
            },
        },
        required: ["itemId"],
        additionalProperties: false,
    },
    strict: true,
}

async function runTool(call){
    if(call.name === "getMenu"){
        const menu = await getMenu();
        return menu;
    }
    else if(call.name === "getStock"){
        const {itemId} = JSON.parse(call.arguments);
        const stock = await getStock(itemId);
        return stock;
    }
}

async function runAgent() {
    const input = [{ role: "user", content: question }];
    for(let i=0; i<=4; i++){
        const response = await openai.responses.create({
            ...config,
            input,
            tools: [menuTool, stockTool],
            tool_choice: i === 4 ? "none" : "auto",
            parallel_tool_calls: false,
        });
        const isFunctionCall = response.output.find((item) => item.type === "function_call");
        if (!isFunctionCall){
            return response.output_text;
        }
        else{
            const toolResult = await runTool(isFunctionCall);
            input.push(...response.output)
            input.push({
                type: "function_call_output",
                call_id: isFunctionCall.call_id,
                output: JSON.stringify(toolResult),
            })
        }
    }
}

const res = await runAgent();
console.log(res);