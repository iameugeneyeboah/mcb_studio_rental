
import React, { useState } from 'react';
import { generateShootIdeas } from '../services/geminiService';
import type { ShootIdea } from '../types';
import { SparklesIcon } from '../components/Icons';

const IdeaCard: React.FC<{ idea: ShootIdea }> = ({ idea }) => (
  <div className="bg-brand-surface border border-white/10 rounded-lg p-6 animate-fade-in">
    <h3 className="text-2xl font-bold text-brand-gold">{idea.title}</h3>
    <div className="mt-4 space-y-4 text-brand-muted">
      <div>
        <h4 className="font-semibold text-white">Concept</h4>
        <p>{idea.concept}</p>
      </div>
      <div>
        <h4 className="font-semibold text-white">Lighting</h4>
        <p>{idea.lighting}</p>
      </div>
      <div>
        <h4 className="font-semibold text-white">Posing</h4>
        <p>{idea.posing}</p>
      </div>
      <div>
        <h4 className="font-semibold text-white">Props</h4>
        <ul className="list-disc list-inside">
          {idea.props.map((prop, i) => <li key={i}>{prop}</li>)}
        </ul>
      </div>
    </div>
  </div>
);

const LoadingSkeleton: React.FC = () => (
  <div className="bg-brand-surface border border-white/10 rounded-lg p-6 animate-pulse">
    <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
    <div className="space-y-4">
      <div className="h-4 bg-gray-700 rounded w-1/4 mb-2"></div>
      <div className="h-4 bg-gray-700 rounded"></div>
      <div className="h-4 bg-gray-700 rounded w-5/6"></div>
      <div className="h-4 bg-gray-700 rounded w-1/4 mb-2 mt-4"></div>
      <div className="h-4 bg-gray-700 rounded"></div>
       <div className="h-4 bg-gray-700 rounded w-1/4 mb-2 mt-4"></div>
       <div className="h-4 bg-gray-700 rounded w-1/2"></div>
    </div>
  </div>
);

export default function AIIdeasPage() {
  const [prompt, setPrompt] = useState('');
  const [idea, setIdea] = useState<ShootIdea | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please enter a theme or idea.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setIdea(null);
    try {
      const result = await generateShootIdeas(prompt);
      setIdea(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <div className="text-center">
        <SparklesIcon className="mx-auto h-12 w-12 text-brand-gold" />
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">AI Photoshoot Idea Generator</h1>
        <p className="mt-4 text-lg text-brand-muted">
          Feeling uninspired? Describe a theme, a mood, or a keyword, and let our AI craft a unique photoshoot concept for you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'Cyberpunk noir fashion', 'ethereal forest nymph', 'vintage 70s rockstar'"
            className="flex-grow w-full px-4 py-3 rounded-md bg-brand-surface border border-white/20 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-gold focus:outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-gold px-6 py-3 text-base font-bold text-gray-900 transition hover:bg-brand-gold-dark disabled:bg-gray-500 disabled:cursor-not-allowed"
          >
            <SparklesIcon className="w-5 h-5" />
            {isLoading ? 'Generating...' : 'Generate Idea'}
          </button>
        </div>
      </form>

      <div className="mt-12">
        {error && <div className="text-center text-red-400 bg-red-500/10 p-4 rounded-md">{error}</div>}
        {isLoading && <LoadingSkeleton />}
        {idea && <IdeaCard idea={idea} />}
      </div>
    </div>
  );
}