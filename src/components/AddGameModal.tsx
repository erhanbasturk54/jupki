import React, { useState } from 'react';
import { X, PlusCircle } from 'lucide-react';
import type { GameCategory } from '../games/catalog';

interface AddGameModalProps {
  t: Record<string, string>;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    embedUrl: string;
    category: GameCategory;
    description: string;
    accentColor: string;
    icon: string;
  }) => Promise<void>;
}

const ACCENTS = ['#ff4d6d', '#25a4f5', '#16a34a', '#f59e0b', '#ec4899', '#0d9488'];
const ICONS = ['🎮', '🏎️', '🚀', '⚽', '🧩', '👾', '🎯', '🐉'];

export const AddGameModal: React.FC<AddGameModalProps> = ({ t, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [category, setCategory] = useState<GameCategory>('arcade');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState(ACCENTS[0]);
  const [icon, setIcon] = useState(ICONS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const cleanTitle = title.trim();
    const cleanUrl = embedUrl.trim();
    const cleanDesc = description.trim() || 'Instant HTML5 browser game on Jupki.';

    if (cleanTitle.length < 2 || cleanTitle.length > 60) {
      setError('Title must be between 2 and 60 characters.');
      return;
    }
    if (!/^https:\/\/.+/.test(cleanUrl) || cleanUrl.length > 500) {
      setError('Please enter a valid HTTPS embed URL (starts with https://).');
      return;
    }
    if (cleanDesc.length > 240) {
      setError('Description must be at most 240 characters.');
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        title: cleanTitle,
        embedUrl: cleanUrl,
        category,
        description: cleanDesc,
        accentColor,
        icon,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish game.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1f3a]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl border-4 border-white relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#eef7ff] text-[#17406b] flex items-center justify-center hover:bg-[#dceeff] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-[#ffe03b] text-[#123154] flex items-center justify-center">
            <PlusCircle className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-black text-[#123154]">{t.submitTitle}</h2>
        </div>
        <p className="text-xs font-bold text-[#5a7fa6] mb-4">{t.submitHint}</p>

        {error && (
          <div role="alert" className="mb-3 rounded-xl bg-[#fff0f4] border border-[#ffc2d4] text-[#b91c48] text-xs font-bold px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-extrabold text-[#1c446e] mb-1">Game Title</label>
            <input
              type="text"
              required
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Moto X3M"
              className="w-full rounded-xl border-2 border-[#d8ecff] px-3 py-2 text-sm font-bold text-[#123154] outline-none focus:border-[#25a4f5]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#1c446e] mb-1">HTTPS Embed URL</label>
            <input
              type="url"
              required
              maxLength={500}
              value={embedUrl}
              onChange={(e) => setEmbedUrl(e.target.value)}
              placeholder="https://html5.gamedistribution.com/..."
              className="w-full rounded-xl border-2 border-[#d8ecff] px-3 py-2 text-sm font-bold text-[#123154] outline-none focus:border-[#25a4f5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-[#1c446e] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full rounded-xl border-2 border-[#d8ecff] px-3 py-2 text-sm font-bold text-[#123154] bg-white outline-none"
              >
                <option value="arcade">Arcade</option>
                <option value="action">Action</option>
                <option value="puzzle">Puzzle</option>
                <option value="reflex">Reflex</option>
                <option value="classic">Classic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1c446e] mb-1">Tile Icon</label>
              <div className="flex flex-wrap gap-1">
                {ICONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className={`w-8 h-8 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                      icon === ic ? 'bg-[#ffe03b] ring-2 ring-[#123154]' : 'bg-[#f1f7fd]'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#1c446e] mb-1">Tile Color</label>
            <div className="flex items-center gap-2">
              {ACCENTS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setAccentColor(col)}
                  style={{ background: col }}
                  className={`w-7 h-7 rounded-full cursor-pointer transition ${
                    accentColor === col ? 'ring-3 ring-offset-2 ring-[#123154] scale-110' : ''
                  }`}
                  aria-label={col}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#1c446e] mb-1">Controls / Description</label>
            <input
              type="text"
              maxLength={240}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Arrow keys to drive, Space to boost"
              className="w-full rounded-xl border-2 border-[#d8ecff] px-3 py-2 text-sm font-bold text-[#123154] outline-none focus:border-[#25a4f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-jupki bg-[#eef6ff] text-[#3d648c] px-4 py-2 text-xs"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="btn-jupki bg-[#25a4f5] text-white px-5 py-2 text-xs shadow-[0_3px_0_#1074b5] disabled:opacity-60"
            >
              {busy ? '...' : t.publishBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
