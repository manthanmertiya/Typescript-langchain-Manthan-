// script.js - Interactive mechanics for LangChain TS Assignment Hub

// Tracking user progress
const visitedTabs = new Set(['overview']);
let isSubmitted = false;

function updateProgress() {
  const totalSteps = 6; // 5 tabs + 1 form submission
  let stepsCompleted = visitedTabs.size;
  if (isSubmitted) {
    stepsCompleted += 1;
  }
  const percentage = Math.min(Math.round((stepsCompleted / totalSteps) * 100), 100);
  
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  if (progressBar && progressText) {
    progressBar.style.width = `${percentage}%`;
    progressText.innerText = `${percentage}% Completed`;
  }
}

// Tab Switching
function switchTab(tabId) {
  // Hide all panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  
  // Deactivate all nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Show selected panel
  const activePanel = document.getElementById(tabId);
  if (activePanel) {
    activePanel.classList.add('active');
  }

  // Find corresponding nav button and activate it
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const clickedBtn = navItems.find(item => item.onclick.toString().includes(tabId));
  if (clickedBtn) {
    clickedBtn.classList.add('active');
  }

  // Update progress
  visitedTabs.add(tabId);
  updateProgress();
}

// Subtab Switching (Architecture page)
function switchSubTab(subtabId) {
  // Hide subtab panels
  document.querySelectorAll('.subtab-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  // Deactivate tabs
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.remove('active');
  });

  // Activate selected subtab
  const activeSubpanel = document.getElementById(subtabId);
  if (activeSubpanel) {
    activeSubpanel.classList.add('active');
  }

  // Find tab button
  const tabBtn = Array.from(document.querySelectorAll('.nav-tab')).find(tab => tab.onclick.toString().includes(subtabId));
  if (tabBtn) {
    tabBtn.classList.add('active');
  }
}

// Copy Code Helper
function copyCode(elementId) {
  const codeText = document.getElementById(elementId).innerText;
  navigator.clipboard.writeText(codeText).then(() => {
    const copyBtn = document.querySelector(`[onclick="copyCode('${elementId}')"]`);
    if (copyBtn) {
      const originalText = copyBtn.innerText;
      copyBtn.innerText = 'Copied!';
      copyBtn.style.color = '#10b981';
      copyBtn.style.borderColor = '#10b981';
      setTimeout(() => {
        copyBtn.innerText = originalText;
        copyBtn.style.color = '';
        copyBtn.style.borderColor = '';
      }, 1500);
    }
  });
}

// Workflow Simulation Variables & Presets
const presets = {
  order_query: {
    input: "Where is my order #XYZ-9021?",
    memory: "Loaded 0 previous chat messages.",
    prompt: "System: Support Agent. Human: Query: 'Where is my order #XYZ-9021?'",
    model: "Decided Action: Call tool 'fetchOrderDetails' with args: { orderId: 'XYZ-9021' }",
    router: "Tool: fetchOrderDetails returned data. Output: 'Shipped, Estimated delivery: 2 days.'"
  },
  password_reset: {
    input: "I forgot my password, can you help me?",
    memory: "Loaded 0 previous chat messages.",
    prompt: "System: Support Agent. Human: Query: 'I forgot my password, can you help me?'",
    model: "Decided Action: No tool needed. Respond directly with password reset workflow URL.",
    router: "Output: Direct reply sent to user explaining how to trigger the password reset process."
  },
  math_problem: {
    input: "Solve the formula 15 * 8 + 4",
    memory: "Loaded 0 previous chat messages.",
    prompt: "System: Support Agent. Human: Query: 'Solve the formula 15 * 8 + 4'",
    model: "Decided Action: Call tool 'calculator' with args: { expression: '15 * 8 + 4' }",
    router: "Tool: calculator returned '124'. Output: 'The answer is 124.'"
  }
};

function applyPreset() {
  const presetKey = document.getElementById('simulatorPreset').value;
  const preset = presets[presetKey];
  if (preset) {
    document.getElementById('simulatorInput').value = preset.input;
  }
}

// Initialize default preset on load
window.addEventListener('DOMContentLoaded', () => {
  applyPreset();
  updateProgress();
});

// Run Simulation Loop
let simTimeout;
function startWorkflowSimulation() {
  const textInput = document.getElementById('simulatorInput').value.trim();
  if (!textInput) {
    alert("Please enter a user query before starting the simulation.");
    return;
  }

  // Clear previous runs
  clearAllNodeClasses();
  clearTimeout(simTimeout);

  const logs = document.getElementById('simulationLogs');
  const simStatus = document.getElementById('simStatus');
  logs.innerText = "";
  simStatus.innerText = "RUNNING";
  simStatus.classList.add('active');

  // Load correct preset details or fallback to custom text
  const presetKey = document.getElementById('simulatorPreset').value;
  const details = presets[presetKey] || {
    input: textInput,
    memory: "Loaded 0 previous chat messages.",
    prompt: `System: Support Agent. Human: Query: '${textInput}'`,
    model: "Decided Action: Direct reply.",
    router: "Output: Generated reply."
  };

  // Node 1: Input
  simLog("[INFO] Starting pipeline execution...", "text-main");
  simTimeout = setTimeout(() => {
    activateNode('node-input', 'active');
    document.getElementById('tag-input').innerText = textInput;
    simLog(`\n[INPUT NODE] User message received:\n"${textInput}"`, "text-highlight");
    
    // Node 2: Memory
    simTimeout = setTimeout(() => {
      activateNode('node-memory', 'active-teal');
      document.getElementById('tag-memory').innerText = "Loaded Context";
      simLog(`\n[MEMORY STORAGE] Loading history from memory store...\n${details.memory}`, "text-highlight");

      // Node 3: Prompt
      simTimeout = setTimeout(() => {
        activateNode('node-prompt', 'active-amber');
        document.getElementById('tag-prompt').innerText = "Rendered Prompt";
        simLog(`\n[PROMPT TEMPLATE] Compiling prompt with variables:\n${details.prompt}`, "text-highlight");

        // Node 4: Model
        simTimeout = setTimeout(() => {
          activateNode('node-model', 'active');
          document.getElementById('tag-model').innerText = "Invoked LLM";
          simLog(`\n[CHAT MODEL] Calling ChatOpenAI (gpt-4o-mini)...\n${details.model}`, "text-highlight");

          // Node 5: Router
          simTimeout = setTimeout(() => {
            activateNode('node-router', 'active-rose');
            document.getElementById('tag-router').innerText = "Action Dispatched";
            simLog(`\n[ACTION ROUTER] Processing model decision...\n${details.router}`, "text-highlight");
            simLog("\n[SUCCESS] Pipeline executed. Response returned.", "text-main");
            
            simStatus.innerText = "SUCCESS";
            simStatus.classList.remove('active');
          }, 1500);

        }, 1500);

      }, 1200);

    }, 1000);

  }, 500);
}

function clearAllNodeClasses() {
  const nodes = ['node-input', 'node-memory', 'node-prompt', 'node-model', 'node-router'];
  nodes.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.className = "node";
    }
  });
  document.getElementById('tag-input').innerText = "Idle";
  document.getElementById('tag-memory').innerText = "Idle";
  document.getElementById('tag-prompt').innerText = "Idle";
  document.getElementById('tag-model').innerText = "Idle";
  document.getElementById('tag-router').innerText = "Idle";
}

function activateNode(id, className) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add(className);
  }
}

function simLog(text, colorClass) {
  const logs = document.getElementById('simulationLogs');
  if (logs) {
    logs.innerText += text + "\n";
    logs.scrollTop = logs.scrollHeight;
  }
}

// LangSmith Trace interactive explorer data
let traceFailed = false;

const traceData = {
  success: {
    root: {
      name: "AgentExecutor",
      latency: "1.82s",
      tokens: "648 total",
      inputs: { input: "Where is my order #XYZ-9021?", chat_history: [] },
      outputs: { output: "According to the database, order #XYZ-9021 has been Shipped and is estimated to be delivered in 2 days." },
      metadata: { project_name: "TS-LangChain-AI-Assistant", model_name: "gpt-4o-mini", temperature: 0 },
      error: null
    },
    prompt: {
      name: "ChatPromptTemplate",
      latency: "8ms",
      tokens: "0 total",
      inputs: { input: "Where is my order #XYZ-9021?", agent_scratchpad: [] },
      outputs: { messages: [ { role: "system", content: "You are a support agent..." }, { role: "user", content: "Where is my order #XYZ-9021?" } ] },
      metadata: { component: "prompt_template" },
      error: null
    },
    model: {
      name: "ChatOpenAI",
      latency: "920ms",
      tokens: "184 prompt, 28 completion",
      inputs: { messages: [ { role: "system", content: "You are a support agent..." }, { role: "user", content: "Where is my order #XYZ-9021?" } ] },
      outputs: { choices: [ { message: { role: "assistant", tool_calls: [ { name: "fetchOrderDetails", args: { orderId: "XYZ-9021" } } ] } } ] },
      metadata: { model_name: "gpt-4o-mini", api_provider: "openai" },
      error: null
    },
    tool: {
      name: "Tool: fetchOrderDetails",
      latency: "320ms",
      tokens: "0 total",
      inputs: { orderId: "XYZ-9021" },
      outputs: { result: "Order XYZ-9021 status: Shipped. Estimated delivery: 2 days." },
      metadata: { tool_name: "fetchOrderDetails" },
      error: null
    },
    "model-final": {
      name: "ChatOpenAI (Final response)",
      latency: "580ms",
      tokens: "260 prompt, 38 completion",
      inputs: { messages: [ { role: "system", content: "You are a support agent..." }, { role: "user", content: "Where is my order #XYZ-9021?" }, { role: "assistant", tool_calls: [ { name: "fetchOrderDetails", args: { orderId: "XYZ-9021" } } ] }, { role: "tool", content: "Order XYZ-9021 status: Shipped..." } ] },
      outputs: { choices: [ { message: { role: "assistant", content: "According to the database, order #XYZ-9021 has been Shipped..." } } ] },
      metadata: { model_name: "gpt-4o-mini" },
      error: null
    }
  },
  failure: {
    root: {
      name: "AgentExecutor",
      latency: "420ms",
      tokens: "184 total",
      inputs: { input: "Where is my order #XYZ-9021?", chat_history: [] },
      outputs: null,
      metadata: { project_name: "TS-LangChain-AI-Assistant", model_name: "gpt-4o-mini", temperature: 0 },
      error: "Error: API Connection Timeout on Model invocation."
    },
    prompt: {
      name: "ChatPromptTemplate",
      latency: "8ms",
      tokens: "0 total",
      inputs: { input: "Where is my order #XYZ-9021?", agent_scratchpad: [] },
      outputs: { messages: [ { role: "system", content: "You are a support agent..." }, { role: "user", content: "Where is my order #XYZ-9021?" } ] },
      metadata: { component: "prompt_template" },
      error: null
    },
    model: {
      name: "ChatOpenAI",
      latency: "412ms",
      tokens: "0 total",
      inputs: { messages: [ { role: "system", content: "You are a support agent..." }, { role: "user", content: "Where is my order #XYZ-9021?" } ] },
      outputs: null,
      metadata: { model_name: "gpt-4o-mini", api_provider: "openai" },
      error: "Error: 504 Gateway Timeout. Failed to connect to api.openai.com."
    },
    tool: {
      name: "Tool: fetchOrderDetails",
      latency: "0ms",
      tokens: "0 total",
      inputs: {},
      outputs: null,
      metadata: { tool_name: "fetchOrderDetails" },
      error: "Run skipped due to parent failure."
    },
    "model-final": {
      name: "ChatOpenAI (Final response)",
      latency: "0ms",
      tokens: "0 total",
      inputs: {},
      outputs: null,
      metadata: { model_name: "gpt-4o-mini" },
      error: "Run skipped due to parent failure."
    }
  }
};

let activeRunKey = 'root';

function selectTraceRun(runKey) {
  activeRunKey = runKey;
  
  // Highlight active tree item
  document.querySelectorAll('.ls-tree-item').forEach(item => {
    item.classList.remove('active');
  });
  
  const selectedEl = document.getElementById(`run-${runKey}`);
  if (selectedEl) {
    selectedEl.classList.add('active');
  }

  // Update panels
  updateTraceDetails();
}

function updateTraceDetails() {
  const currentDataset = traceFailed ? traceData.failure : traceData.success;
  const run = currentDataset[activeRunKey];

  if (!run) return;

  document.getElementById('detailsRunName').innerText = run.name;
  document.getElementById('detailsLatency').innerText = `Latency: ${run.latency}`;
  document.getElementById('detailsTokens').innerText = `Tokens: ${run.tokens}`;

  document.getElementById('json-inputs').innerText = JSON.stringify(run.inputs, null, 2);
  document.getElementById('json-outputs').innerText = run.outputs ? JSON.stringify(run.outputs, null, 2) : "// No Output Generated";
  
  const metadataObj = {
    metadata: run.metadata,
    error: run.error
  };
  document.getElementById('json-metadata').innerText = JSON.stringify(metadataObj, null, 2);
}

function toggleTraceStatus() {
  traceFailed = !traceFailed;
  
  // Update status dots in sidebar
  const items = ['root', 'model', 'tool'];
  items.forEach(item => {
    const dot = document.getElementById(`dot-${item}`);
    if (dot) {
      if (traceFailed) {
        dot.className = "status-dot failure";
      } else {
        dot.className = "status-dot success";
      }
    }
  });

  // Reload current panel info
  updateTraceDetails();
}

function switchLsTab(tabType) {
  document.querySelectorAll('.ls-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelectorAll('.ls-code-block').forEach(block => {
    block.classList.remove('active');
  });

  // Highlight selected tab
  const clickedTab = Array.from(document.querySelectorAll('.ls-tab')).find(tab => tab.onclick.toString().includes(tabType));
  if (clickedTab) {
    clickedTab.classList.add('active');
  }

  // Show selected content
  const activeContent = document.getElementById(`ls-${tabType}-content`);
  if (activeContent) {
    activeContent.classList.add('active');
  }
}

// Assignment Form Submission Simulation
function handleFormSubmit(event) {
  event.preventDefault();
  
  const name = document.getElementById('subName').value;
  const email = document.getElementById('subEmail').value;
  const repo = document.getElementById('subRepo').value;
  const trace = document.getElementById('subTrace').value;

  if (!name || !email || !repo || !trace) {
    alert("Please fill in all submission fields.");
    return;
  }

  isSubmitted = true;
  updateProgress();

  document.getElementById('successBannerText').innerHTML = `
    <strong>Student</strong>: ${name} (${email})<br>
    <strong>Repository</strong>: <a href="${repo}" target="_blank" style="color: var(--primary);">${repo}</a><br>
    <strong>Trace</strong>: <a href="${trace}" target="_blank" style="color: var(--secondary);">${trace}</a>
  `;
  document.getElementById('successBanner').style.display = 'block';

  // Scroll to top of assignment page or success banner
  document.getElementById('successBanner').scrollIntoView({ behavior: 'smooth' });
}
