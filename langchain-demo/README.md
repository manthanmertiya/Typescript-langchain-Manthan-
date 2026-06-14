# LangChain TypeScript AI Assistant Demo

This TypeScript project demonstrates the core concepts of building intelligent LLM-powered applications using LangChain v0.3. It also demonstrates how to trace and debug execution trees using LangSmith.

## Core Concepts Explained

### 1. What does LangChain solve?
Building LLM applications requires connecting multiple disparate building blocks:
* **Statelessness**: LLMs do not keep state. LangChain abstractly manages **Chat History / Memory** to give LLMs conversation context.
* **Complex Data Flows**: Custom logic often requires piping data (e.g., retrieving context, formatting prompts, sending to the model, parsing output). LangChain uses **LCEL (LangChain Expression Language)** to pipeline these operations with strict TypeScript type checks.
* **Decision-Making**: A single prompt cannot always handle multiple scenarios. **Agents** allow LLMs to evaluate user intent dynamically, decide which external tools to call (e.g., database lookup, calculation), execute them, and formulate a final answer.

### 2. Tracing and Debugging with LangSmith
LangSmith acts as a debugger for your LLM pipeline. In a single execution, your application might call multiple prompts, run embedded chains, call tools, and call the model multiple times. Without a tracer, debugging is a nightmare.
LangSmith traces let you:
* **Inspect the exact prompts** and historical context sent to the model at any point in the tree.
* **View raw inputs and outputs** of each nested step (e.g., did the tool parser format the argument correctly?).
* **Track latency and cost** (token consumption) for every step.
* **Pinpoint failures**: LangSmith highlights failed runs in red, displaying the exact error trace (e.g., API timeout, bad JSON formats, or tool exception errors).

---

## Codebase Tour

1. **`src/1_simple_chain.ts`**: A basic chain showing Model, Prompt, and Output Parser connectivity.
2. **`src/2_chat_memory.ts`**: Demonstrates stateful conversation management by holding and appending chat history dynamically.
3. **`src/3_agent.ts`**: An interactive CLI tool-calling Agent utilizing OpenAI's function calling to execute math operations and query database status.

---

## Setup & Running Guide

### 1. Installation
Install the necessary package dependencies:
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your credential values:
```bash
cp .env.example .env
```

Ensure you have:
* `OPENAI_API_KEY`: Required to make model invocations.
* `LANGCHAIN_TRACING_V2=true`: Tells LangChain to export telemetry.
* `LANGCHAIN_API_KEY`: Your private LangSmith token.
* `LANGCHAIN_PROJECT`: The project identifier on your LangSmith dashboard.

### 3. Run Demonstrations

* **Run Simple Chain**:
  ```bash
  npm run start:chain
  ```
* **Run Stateful Chat Memory**:
  ```bash
  npm run start:memory
  ```
* **Run Tool-Calling Agent (Interactive CLI)**:
  ```bash
  npm run start:agent
  ```

---

## Assignment Instructions

To complete your assignment:
1. Initialize a copy of this repository on your GitHub account.
2. Open `src/3_agent.ts`.
3. Add a new tool called `resetPassword` which validates user email input and returns a mock confirmation code.
4. Add the new tool to the `tools` array.
5. Launch the agent and test it by asking: *"Can you reset my password for user@example.com?"*
6. Verify the execution trace in your LangSmith project dashboard.
7. Submit your GitHub URL and the public trace URL of that request on the landing page!
