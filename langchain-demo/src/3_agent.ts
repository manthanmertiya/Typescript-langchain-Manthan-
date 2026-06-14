import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { tool } from "@langchain/core/tools";
import { createOpenAIToolsAgent, AgentExecutor } from "langchain/agents";
import { z } from "zod";
import * as readline from "readline";
import * as dotenv from "dotenv";

dotenv.config();

// ==========================================
// 1. Tool Definitions
// ==========================================

// Tool A: Fetch Order Status from DB
const fetchOrderDetails = tool(
  async ({ orderId }) => {
    console.log(`[TOOL CALL] fetchOrderDetails invoked with orderId: "${orderId}"`);
    // Simulated database query
    const db: Record<string, string> = {
      "XYZ-9021": "Status: Shipped. Estimated delivery: 2 days. Carrier: FedEx.",
      "ABC-1234": "Status: Processing. Items packaging in warehouse.",
      "ERR-9999": "Status: Cancelled. Refunded on 2026-06-12."
    };
    return db[orderId] || `Order ID "${orderId}" not found in our database records.`;
  },
  {
    name: "fetchOrderDetails",
    description: "Fetches details and delivery status of a customer order by its alphanumeric ID.",
    schema: z.object({
      orderId: z.string().describe("The order tracking identifier (e.g. XYZ-9021)"),
    }),
  }
);

// Tool B: Basic Calculator
const calculator = tool(
  async ({ expression }) => {
    console.log(`[TOOL CALL] calculator invoked with expression: "${expression}"`);
    try {
      // Basic validation to prevent arbitrary code injection
      if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
        throw new Error("Invalid characters in math expression");
      }
      // Safe evaluation of mathematical expression
      const result = new Function(`return (${expression})`)();
      return `Result of "${expression}" is: ${result}`;
    } catch (err) {
      return `Failed to calculate expression: ${(err as Error).message}`;
    }
  },
  {
    name: "calculator",
    description: "Evaluates simple mathematical calculations. Use only for arithmetic.",
    schema: z.object({
      expression: z.string().describe("The mathematical expression to evaluate, e.g. '15 * 8 + 4'"),
    }),
  }
);

// =========================================================================
// ASSIGNMENT TASK FOR STUDENTS:
// 1. Uncomment the tool below.
// 2. Complete the schema description and business logic.
// 3. Add 'resetPassword' into the `tools` array.
// =========================================================================
/*
const resetPassword = tool(
  async ({ email }) => {
    console.log(`[TOOL CALL] resetPassword invoked for email: "${email}"`);
    // Write your logic here
    return `Password reset email successfully sent to ${email}. Verification Token: [MOCK_TOKEN_99]`;
  },
  {
    name: "resetPassword",
    description: "Triggers a password reset request for the specified user email address.",
    schema: z.object({
      email: z.string().email().describe("The user's account email address"),
    }),
  }
);
*/

// Add all tools to the execution array
const tools = [
  fetchOrderDetails, 
  calculator,
  // resetPassword // Uncomment this as part of the assignment task!
];

// ==========================================
// 2. Agent Composition
// ==========================================

async function runAgent() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY is not defined in your environment variables.");
    process.exit(1);
  }

  // Model setup
  const model = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0, // 0 is recommended for tool-calling reliability
  });

  // Prompt configuration including system instructions, message placeholders, and scratchpad
  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a helpful customer support assistant for a SaaS company. " +
      "Use tools when needed to verify information or run calculations. " +
      "If you do not have a tool to answer a question, reply politely using your general knowledge."
    ],
    new MessagesPlaceholder("chat_history"),
    ["human", "{input}"],
    new MessagesPlaceholder("agent_scratchpad"),
  ]);

  console.log("=== Initializing Support Agent Executor ===");
  
  // Assemble the agent chain
  const agent = await createOpenAIToolsAgent({
    llm: model,
    tools,
    prompt,
  });

  // Create executor loop
  const executor = new AgentExecutor({
    agent,
    tools,
    verbose: false, // Set to true if you want LangChain logs in stdout
  });

  // Setup dynamic CLI interface
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const chatHistory: any[] = [];

  console.log("\nAgent running in chat mode. Ask queries like:");
  console.log(" - 'Where is my order XYZ-9021?'");
  console.log(" - 'What is the sum of 1024 * 3?'");
  console.log("Type 'exit' to terminate the session.\n");

  const ask = () => {
    rl.question("\nYou: ", async (userInput) => {
      if (userInput.toLowerCase().trim() === "exit") {
        rl.close();
        return;
      }

      if (!userInput.trim()) {
        ask();
        return;
      }

      console.log("AI is processing...");
      try {
        const response = await executor.invoke({
          input: userInput,
          chat_history: chatHistory,
        });

        console.log(`\nAgent: ${response.output}`);

        // Update local session history
        chatHistory.push(["human", userInput]);
        chatHistory.push(["ai", response.output]);

      } catch (err) {
        console.error("\n[AGENT ERROR] Failed to resolve query:", (err as Error).message);
      }
      
      ask();
    });
  };

  ask();
}

runAgent();
