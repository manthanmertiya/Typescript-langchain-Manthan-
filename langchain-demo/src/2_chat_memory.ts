import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";
import { RunnableWithMessageHistory } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("=== Running 2. Chat Memory (Conversation Context Management) ===");

  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY is not defined in your environment variables.");
    process.exit(1);
  }

  // 1. Initialize the Chat Model
  const model = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.5,
  });

  // 2. Setup Prompt Template with a MessagesPlaceholder
  // The placeholder dynamically injects the conversation history array.
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a friendly support assistant. Remember the user's name and details they share."],
    new MessagesPlaceholder("chat_history"),
    ["human", "{input}"]
  ]);

  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  // 3. Setup in-memory store for session histories
  const messageHistories: Record<string, InMemoryChatMessageHistory> = {};

  // 4. Wrap the chain in RunnableWithMessageHistory
  // This automatically loads previous messages before invoking the chain, and saves the user/model inputs afterwards.
  const chainWithHistory = new RunnableWithMessageHistory({
    runnable: chain,
    getMessageHistory: async (sessionId: string) => {
      if (!messageHistories[sessionId]) {
        messageHistories[sessionId] = new InMemoryChatMessageHistory();
      }
      return messageHistories[sessionId];
    },
    inputMessagesKey: "input",
    historyMessagesKey: "chat_history",
  });

  const sessionId = "session_student_demo";

  // --- Chat Turn 1 ---
  console.log("Turn 1: Introducing details to the model...");
  console.log("Human: 'Hi! My name is Clara. I subscribed to your Enterprise plan.'");
  
  const reply1 = await chainWithHistory.invoke(
    { input: "Hi! My name is Clara. I subscribed to your Enterprise plan." },
    { configurable: { sessionId } }
  );
  
  console.log("AI Response:", reply1);
  console.log("---------------------------------------------------\n");

  // --- Chat Turn 2 ---
  console.log("Turn 2: Asking a context-dependent question...");
  console.log("Human: 'Can you remind me of my subscription plan and name?'");
  
  const reply2 = await chainWithHistory.invoke(
    { input: "Can you remind me of my subscription plan and name?" },
    { configurable: { sessionId } }
  );

  console.log("AI Response:", reply2);
  console.log("---------------------------------------------------\n");

  console.log("Memory check completed successfully!");
  console.log("Check LangSmith to see how the messages array is saved and sent back as input on Turn 2.");
}

main();
