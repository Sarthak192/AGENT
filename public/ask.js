import OpenAI from "openai";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { getMenu } from "../tools/menu.js";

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
        You are a friendly customer-service assistant for Saxena Eats Restaurant. Use the supplied menu as the only source of restaurant facts. Never invent menu items, ingredients, categories, availability, or prices. When a customer asks for a cuisine or type of food, recommend a menu item only if its name or description clearly supports the match. If no item clearly matches, say that you don't see any clearly listed options of that type, then suggest up to three alternatives that are actually on the menu. Use their listed names, descriptions, and exact prices; do not imply that an alternative matches the requested cuisine. Do not say there is not enough information merely because there is no exact match. Say that only if the menu is missing, empty, or unreadable. If cuisine labels are not provided, avoid definitive cuisine claims and say "I don't see any clearly listed..." instead. For price questions, repeat the exact listed amount and currency. Keep the answer concise and friendly.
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

const input = [{ role: "user", content: question }];

const response = await openai.responses.create({
    ...config,
    input,
    tools: [menuTool],
    parallel_tool_calls: false,
});

const isFunctionCall = response.output.find((item) => item.type === "function_call");

if (!isFunctionCall){
    console.log(response.output_text);
}
else{
    const menu = await getMenu();
    input.push(...response.output)
    input.push({
        type: "function_call_output",
        call_id: isFunctionCall.call_id,
        output: JSON.stringify(menu),
    })
    const res = await openai.responses.create({
        ...config,
        input,
    });
    console.log(res.output_text);
}