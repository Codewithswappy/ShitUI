'use client';

import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import {
  DEFAULT_MODELS,
  ModelEffortBar,
  type EffortLevel,
  type ModelOption,
} from '@/components/ui/ai-elements/model-effort-selector';

const MODELS_WITH_AUTO: ModelOption[] = [
  {
    id: 'auto',
    name: 'Auto',
    shortName: 'Auto',
    provider: 'auto',
    description: 'Picks best model per prompt',
    tag: 'Smart',
  },
  ...DEFAULT_MODELS.slice(0, 4),
];

const LARGE_MODEL_CATALOG: ModelOption[] = [
  ...DEFAULT_MODELS,
  { id: 'o3', name: 'o3', provider: 'openai', tag: 'Reasoning' },
  { id: 'o4-mini', name: 'o4-mini', provider: 'openai', tag: 'Fast' },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'openai', tag: '1M' },
  { id: 'claude-opus-4-1', name: 'Claude Opus 4.1', provider: 'anthropic', tag: 'Deep' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', provider: 'google', tag: 'Ultra-fast' },
];

export function ModelEffortSelectorDemo() {
  const [model, setModel] = useState('gpt-5');
  const [autoModel, setAutoModel] = useState('auto');
  const [effort, setEffort] = useState<EffortLevel>('medium');
  const [prompt, setPrompt] = useState('');
  const [lastPayload, setLastPayload] = useState<string | null>(null);

  const handleSend = () => {
    const text = prompt.trim() || 'Explain how middleware rate limiting works';
    setLastPayload(JSON.stringify({ text, body: { model, effort } }));
    setPrompt('');
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4 p-2">
      {/* Prompt Composer */}
      <div className="rounded-2xl border-[0.5px] border-border/80 bg-neutral-50 px-3 pt-2.5 pb-2 dark:bg-neutral-900">
        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          aria-label="Prompt message"
          placeholder="Ask the agent to inspect or update your code..."
          className="w-full resize-none bg-transparent text-base sm:text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex items-center justify-between gap-2 pt-1.5">
          <ModelEffortBar
            modelId={model}
            effort={effort}
            onModelChange={setModel}
            onEffortChange={setEffort}
            variant="ghost"
            size="sm"
            menuSide="top"
          />
          <button
            type="button"
            onClick={handleSend}
            aria-label="Send message"
            className="inline-flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-white transition-[background-color,transform] duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-[#1d4ed8] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowUp className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {lastPayload && (
        <p className="truncate px-1 font-mono text-[10.5px] text-muted-foreground">
          {lastPayload}
        </p>
      )}

      {/* Trigger Variants */}
      <div className="flex flex-wrap items-center gap-2">
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          variant="outline"
        />
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          variant="secondary"
        />
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          variant="tinted"
        />
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          variant="outline"
          shape="rounded"
        />
      </div>

      {/* Segmented Effort + Logo Group & Auto / Submenu */}
      <div className="flex flex-wrap items-center gap-2.5">
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          effortMode="segmented"
          showLogoGroup
        />
        <ModelEffortBar
          models={MODELS_WITH_AUTO}
          modelId={autoModel}
          effort={effort}
          onModelChange={setAutoModel}
          onEffortChange={setEffort}
        />
        <ModelEffortBar
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          effortMode="submenu"
        />
      </div>

      {/* Searchable Provider Submenus & Grouped List */}
      <div className="flex flex-wrap items-center gap-2.5">
        <ModelEffortBar
          models={LARGE_MODEL_CATALOG}
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          catalogLayout="submenus"
          searchable
        />
        <ModelEffortBar
          models={LARGE_MODEL_CATALOG}
          modelId={model}
          effort={effort}
          onModelChange={setModel}
          onEffortChange={setEffort}
          catalogLayout="grouped"
          searchable
        />
      </div>
    </div>
  );
}

export { ModelEffortSelectorDemo as ModelSelectorDemo };
export default ModelEffortSelectorDemo;
