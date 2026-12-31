import BrowserOnly from "@docusaurus/BrowserOnly";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";

type Role = "system" | "user" | "assistant";
type Message = { role: Role; content: string };
type Status = "idle" | "loading" | "ready" | "generating" | "error";
type Device = "webgpu" | "wasm";

const MODELS = [
  { id: "HuggingFaceTB/SmolLM2-135M-Instruct", label: "SmolLM2 135M (~270 MB)" },
  { id: "HuggingFaceTB/SmolLM2-360M-Instruct", label: "SmolLM2 360M (~720 MB)" },
  { id: "onnx-community/Qwen2.5-0.5B-Instruct", label: "Qwen2.5 0.5B (~1 GB)" },
];

const SYSTEM_PROMPT: Message = {
  role: "system",
  content: "You are a helpful, concise assistant running fully in the user's browser.",
};

type Generator = ((
  messages: Message[],
  options: Record<string, unknown>,
) => Promise<unknown>) & {
  tokenizer: unknown;
  dispose?: () => Promise<void>;
};

function hasWebGPU(): boolean {
  return typeof navigator !== "undefined" && "gpu" in navigator;
}

function LocalLLMChat() {
  const [modelId, setModelId] = useState(MODELS[0].id);
  const [device, setDevice] = useState<Device>(hasWebGPU() ? "webgpu" : "wasm");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const generatorRef = useRef<Generator | null>(null);
  const stopperRef = useRef<{ interrupt: () => void } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  useEffect(
    () => () => {
      void generatorRef.current?.dispose?.();
    },
    [],
  );

  const loadModel = useCallback(async () => {
    setStatus("loading");
    setError(null);
    setProgress({});
    try {
      await generatorRef.current?.dispose?.();
      generatorRef.current = null;
      const { pipeline } = await import("@huggingface/transformers");
      const generator = (await pipeline("text-generation", modelId, {
        device,
        dtype: device === "webgpu" ? "q4f16" : "q4",
        progress_callback: (p: { status: string; file?: string; progress?: number }) => {
          if (p.status === "progress" && p.file) {
            setProgress((prev) => ({ ...prev, [p.file as string]: p.progress ?? 0 }));
          }
        },
      } as never)) as unknown as Generator;
      generatorRef.current = generator;
      setStatus("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  }, [modelId, device]);

  const send = useCallback(async () => {
    const generator = generatorRef.current;
    const text = input.trim();
    if (!generator || !text || status !== "ready") return;

    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setStatus("generating");

    try {
      const { TextStreamer, InterruptableStoppingCriteria } = await import(
        "@huggingface/transformers"
      );
      const stopper = new InterruptableStoppingCriteria();
      stopperRef.current = stopper;
      const streamer = new TextStreamer(generator.tokenizer as never, {
        skip_prompt: true,
        skip_special_tokens: true,
        callback_function: (chunk: string) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, content: last.content + chunk };
            return next;
          });
        },
      } as never);
      await generator([SYSTEM_PROMPT, ...history], {
        max_new_tokens: 256,
        do_sample: false,
        streamer,
        stopping_criteria: stopper,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      stopperRef.current = null;
      setStatus("ready");
    }
  }, [input, messages, status]);

  const progressValues = Object.values(progress);
  const overall = progressValues.length
    ? progressValues.reduce((a, b) => a + b, 0) / progressValues.length
    : 0;
  const busy = status === "loading" || status === "generating";

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <label>
          Model{" "}
          <select value={modelId} onChange={(e) => setModelId(e.target.value)} disabled={busy}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Backend{" "}
          <select
            value={device}
            onChange={(e) => setDevice(e.target.value as Device)}
            disabled={busy}
          >
            <option value="webgpu" disabled={!hasWebGPU()}>
              WebGPU{hasWebGPU() ? "" : " (unsupported)"}
            </option>
            <option value="wasm">WebAssembly</option>
          </select>
        </label>
        <button className="button button--primary button--sm" onClick={loadModel} disabled={busy}>
          {status === "idle" || status === "error" ? "Load model" : "Reload model"}
        </button>
        {messages.length > 0 && (
          <button
            className="button button--secondary button--sm"
            onClick={() => setMessages([])}
            disabled={busy}
          >
            Clear chat
          </button>
        )}
      </div>

      {status === "loading" && (
        <div className={styles.progress}>
          <progress max={100} value={overall} />
          <span>Downloading model… {overall.toFixed(0)}% (cached after first load)</span>
        </div>
      )}
      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.messages} ref={listRef}>
        {messages.length === 0 ? (
          <p className={styles.placeholder}>
            {status === "ready"
              ? "Model ready. Ask anything — nothing leaves your browser."
              : "Load a model to start chatting. Everything runs locally."}
          </p>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? styles.user : styles.assistant}>
              {m.content || "…"}
            </div>
          ))
        )}
      </div>

      <form
        className={styles.inputRow}
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={status === "ready" ? "Type a message…" : "Load a model first"}
          disabled={status !== "ready"}
        />
        {status === "generating" ? (
          <button
            type="button"
            className="button button--danger"
            onClick={() => stopperRef.current?.interrupt()}
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="button button--primary"
            disabled={status !== "ready" || !input.trim()}
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}

export default function LocalLLMChatPage() {
  return (
    <BrowserOnly fallback={<div>Loading local LLM demo…</div>}>
      {() => <LocalLLMChat />}
    </BrowserOnly>
  );
}
