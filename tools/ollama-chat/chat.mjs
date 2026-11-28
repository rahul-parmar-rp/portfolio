import readline from "node:readline/promises";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const messages = [
  {
    role: "system",
    content:
      "You are a helpful assistant. You do NOT know the current date or time. " +
      "Whenever the user asks about the date, day, or time, you MUST call the get_current_datetime tool yourself. Never guess. " +
      'To call it, reply with only: {"name": "get_current_datetime", "arguments": {}} ' +
      "After using a tool, answer in plain, friendly sentences, never JSON.",
  },
];

// tools the AI is allowed to call
const tools = [
  {
    type: "function",
    function: {
      name: "get_current_datetime",
      description: "Get the user's current date and time",
      parameters: { type: "object", properties: {} },
    },
  },
];

// what actually runs when the AI calls a tool
function runTool(name) {
  if (name === "get_current_datetime") return new Date().toString();
  return "Unknown tool";
}

async function askAI() {
  const res = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    body: JSON.stringify({ model: "qwen2.5-coder:7b", messages, tools, stream: false }),
  });
  const data = await res.json();
  const message = data.message;

  // qwen2.5-coder often writes the tool call as JSON text inside its reply instead of tool_calls
  if (!message.tool_calls) {
    const found = message.content.match(/\{\s*"name"\s*:\s*"[^"]+"[\s\S]*?\}\s*\}/);
    if (found) {
      try {
        message.tool_calls = [{ function: JSON.parse(found[0]) }];
      } catch {}
    }
  }

  return message;
}

while (true) {
  const question = await rl.question("you> ");
  if (question === "exit") break;

  messages.push({ role: "user", content: question });

  let reply = await askAI();
  messages.push(reply);

  // if the AI asked for a tool, run it and send the result back
  if (reply.tool_calls) {
    for (const call of reply.tool_calls) {
      console.log(`(tool: ${call.function.name})`);
      messages.push({ role: "tool", content: runTool(call.function.name) });
    }
    reply = await askAI();
    messages.push(reply);
  }

  console.log("ai>", reply.content, "\n");
}

rl.close();
