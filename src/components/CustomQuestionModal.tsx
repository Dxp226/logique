import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { Question, QuestionCategory, QuestionType } from '../game/types';

interface CustomQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (question: Omit<Question, 'id' | 'isCustom'>) => void;
}

const CATEGORIES: QuestionCategory[] = [
  'Observation',
  'Suite logique',
  'Calcul malin',
  'Géométrie',
  'Logique verbale',
  'Pensée latérale',
];

export const CustomQuestionModal: React.FC<CustomQuestionModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [prompt, setPrompt] = useState('');
  const [tier, setTier] = useState(50);
  const [category, setCategory] = useState<QuestionCategory>('Pensée latérale');
  const [type, setType] = useState<QuestionType>('mcq');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [textAnswer, setTextAnswer] = useState('');
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length < 5) {
      setError('Écrivez votre question (minimum 5 caractères).');
      return;
    }

    if (type === 'mcq') {
      const filled = options.map((o) => o.trim());
      if (filled.some((o) => !o)) {
        setError('Remplissez les 4 propositions de réponse.');
        return;
      }
      onAdd({
        prompt: cleanPrompt,
        tier,
        category,
        type: 'mcq',
        options: filled,
        correctAnswer: filled[correctIndex],
        explanation: explanation.trim() || `Bonne réponse : ${filled[correctIndex]}.`,
      });
    } else {
      const cleanAnswer = textAnswer.trim();
      if (!cleanAnswer) {
        setError('Indiquez la bonne réponse attendue.');
        return;
      }
      onAdd({
        prompt: cleanPrompt,
        tier,
        category,
        type: 'text',
        correctAnswer: cleanAnswer,
        acceptedAnswers: [cleanAnswer],
        explanation: explanation.trim() || `Bonne réponse : ${cleanAnswer}.`,
      });
    }

    setPrompt('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setTextAnswer('');
    setExplanation('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-q-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F1E36] border border-white/15 p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 id="custom-q-title" className="font-display font-bold text-xl text-slate-50">
            Ajouter une question
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cq-prompt" className="block text-sm font-medium text-slate-200 mb-1.5">
              Énoncé de la question
            </label>
            <textarea
              id="cq-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="Ex. : Quel est le double de la moitié de 10 ?"
              className="w-full rounded-xl bg-[#081121] border border-white/15 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cq-tier" className="block text-sm font-medium text-slate-200 mb-1.5">
                Niveau ({tier} %)
              </label>
              <select
                id="cq-tier"
                value={tier}
                onChange={(e) => setTier(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl bg-[#081121] border border-white/15 px-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {[95, 90, 80, 70, 60, 50, 40, 30, 20, 15, 10, 5, 1].map((t) => (
                  <option key={t} value={t}>
                    {t} % de réussite
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cq-category" className="block text-sm font-medium text-slate-200 mb-1.5">
                Catégorie
              </label>
              <select
                id="cq-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as QuestionCategory)}
                className="w-full min-h-[44px] rounded-xl bg-[#081121] border border-white/15 px-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200 mb-1.5">Type de réponse</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#081121] rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setType('mcq')}
                className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  type === 'mcq' ? 'bg-amber-400 text-[#081121]' : 'text-slate-300 hover:text-white'
                }`}
              >
                4 choix (QCM)
              </button>
              <button
                type="button"
                onClick={() => setType('text')}
                className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  type === 'text' ? 'bg-amber-400 text-[#081121]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Réponse libre
              </button>
            </div>
          </div>

          {type === 'mcq' ? (
            <div className="space-y-2.5">
              <span className="block text-xs text-slate-400">
                Cochez la bonne réponse parmi les 4 propositions :
              </span>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    aria-label={`Marquer l'option ${idx + 1} comme bonne réponse`}
                    className="w-5 h-5 accent-amber-400 shrink-0"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#081121] border border-white/15 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div>
              <label htmlFor="cq-answer" className="block text-sm font-medium text-slate-200 mb-1.5">
                Bonne réponse exacte
              </label>
              <input
                id="cq-answer"
                type="text"
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Ex. : 10"
                className="w-full min-h-[44px] rounded-xl bg-[#081121] border border-white/15 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          )}

          <div>
            <label htmlFor="cq-expl" className="block text-sm font-medium text-slate-200 mb-1.5">
              Explication (optionnel)
            </label>
            <input
              id="cq-expl"
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Affichée juste après le chrono"
              className="w-full min-h-[44px] rounded-xl bg-[#081121] border border-white/15 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#081121] font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Ajouter au quiz
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
