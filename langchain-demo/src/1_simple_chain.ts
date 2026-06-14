import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import * as dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

async function main() {
  console.log("=== Running 1. Simple Chain (Model + Prompt + Output Parser) ===");
  
  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY is not defined in your environment variables.");
    process.exit(1);
  }

  // 1. Initialize the Chat Model
  // This automatically binds to LangSmith tracing if LANGCHAIN_TRACING_V2=true is set.
  const model = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.2,
  });

  // 2. Define the Prompt Template
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are an expert tutor explaining technical concepts to a beginner. Keep it brief and clear."],
    ["human", "Please explain: {concept}"]
  ]);

  // 3. Compose the Chain using LCEL (pipe operator)
  // LCEL links prompts, models, and parsers together with strict type safety.
  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  const inputConcept = "What is a REST API?";
  console.log(`Sending query: "${inputConcept}"...\n`);
  
  try {
    const response = await chain.invoke({ concept: inputConcept });
    console.log("--- AI Response ---");
    console.log(response);
    console.log("-------------------\n");
    console.log("Success! If tracing is configured, you can now view this execution trace on your LangSmith dashboard.");
  } catch (error) {
    console.error("Execution failed:", error);
  }
}

main();
