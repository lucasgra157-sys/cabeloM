import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Tag,
  X,
} from 'lucide-react';
import {
  renderYouTubeThumbnail,
  THUMB_H,
  THUMB_W,
  ThumbnailOptions,
  ThumbnailTemplate,
} from '../canvas/thumbnailRenderer';
import { CHARACTERS, HAIR_STYLES } from '../data/catalog';
import { ClayStamp, EpisodeConfig, SceneItem } from '../types/studio';
import { generateYouTubeSeo } from '../utils/seoGenerator';

interface SeoThumbnailModalProps {
  open: boolean;
  config: EpisodeConfig;
  stamps: ClayStamp[];
  strandCount: number;
  scenes: SceneItem[];
  onClose: () => void;
  onApplyVideoTitle: (newTitle: string) => void;
  onThumbnailDownloaded: () => void;
}

const BADGE_OPTIONS = [
  'NOVO!',
  'EPISÓDIO KIDS',
  'SUPER FOFINHO',
  'DESAFIO!',
  'ARCO-ÍRIS',
  'Sem selo',
];

export const SeoThumbnailModal: React.FC<SeoThumbnailModalProps> = ({
  open,
  config,
  stamps,
  strandCount,
  scenes,
  onClose,
  onApplyVideoTitle,
  onThumbnailDownloaded,
}) => {
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const charInfo =
    CHARACTERS.find((c) => c.id === config.character) || CHARACTERS[0];
  const styleInfo =
    HAIR_STYLES.find((s) => s.id === config.style) || HAIR_STYLES[0];

  const seoDefaults = useMemo(
    () => generateYouTubeSeo(config, strandCount, scenes),
    [config, strandCount, scenes]
  );

  const [thumbOpts, setThumbOpts] = useState<ThumbnailOptions>({
    template: 'burst',
    headline: `CABELO ${styleInfo.name.toUpperCase()}!`,
    subline: `${charInfo.name} de Massinha`,
    badge: 'NOVO!',
    showArrow: true,
  });

  const [seoTitle, setSeoTitle] = useState(seoDefaults.suggestedTitles[0]);
  const [seoDesc, setSeoDesc] = useState(seoDefaults.description);
  const [tags, setTags] = useState<string[]>(seoDefaults.tags);
  const [newTagInput, setNewTagInput] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Sync defaults whenever modal opens or config changes
  useEffect(() => {
    if (!open) return;
    setThumbOpts((prev) => ({
      ...prev,
      headline: `CABELO ${styleInfo.name.toUpperCase()}!`,
      subline: `${charInfo.name} de Massinha`,
    }));
    setSeoTitle(seoDefaults.suggestedTitles[0]);
    setSeoDesc(seoDefaults.description);
    setTags(seoDefaults.tags);
  }, [open, styleInfo.name, charInfo.name, seoDefaults]);

  // Render live 1280x720 thumbnail canvas
  useEffect(() => {
    if (!open) return;
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    renderYouTubeThumbnail(ctx, config, stamps, thumbOpts);
  }, [open, config, stamps, thumbOpts]);

  if (!open) return null;

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const handleDownloadPng = () => {
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    const url = cv.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `capa-youtube-${config.character}-${config.style}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onThumbnailDownloaded();
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTagInput.trim().toLowerCase();
    if (!cleaned || tags.includes(cleaned)) return;
    setTags((prev) => [...prev, cleaned]);
    setNewTagInput('');
  };

  const titleLen = seoTitle.trim().length;
  const hasKeyword =
    seoTitle.toLowerCase().includes('massinha') ||
    seoTitle.toLowerCase().includes('cabelo');
  const checks = [
    {
      label: `Tamanho do título (${titleLen}/70 caracteres)`,
      ok: titleLen >= 25 && titleLen <= 75,
    },
    {
      label: 'Palavra-chave principal no título (Massinha / Cabelo)',
      ok: hasKeyword,
    },
    {
      label: `Tags de busca preenchidas (${tags.length} tags)`,
      ok: tags.length >= 6,
    },
    {
      label: 'Descrição com capítulos e hashtags',
      ok: seoDesc.includes('#') && seoDesc.length >= 80,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seo-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
          <div>
            <h2
              id="seo-modal-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900"
            >
              Estúdio de Capa & SEO para YouTube
            </h2>
            <p className="text-sm font-bold text-slate-500">
              Baixe a thumbnail oficial 1280×720 e copie título, descrição e tags prontas para o canal.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar estúdio de capa e SEO"
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: 1280x720 Thumbnail Builder */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#FF0033]" />
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Capa do Vídeo (1280×720)
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                16:9 HD
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-900 shadow-sm">
              <canvas
                ref={thumbCanvasRef}
                width={THUMB_W}
                height={THUMB_H}
                className="w-full h-auto block"
                aria-label="Prévia da capa do YouTube 1280 por 720"
              />
            </div>

            {/* Thumbnail Controls */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-3">
              <div>
                <span className="block text-xs font-extrabold text-slate-600 mb-1.5">
                  Estilo da capa
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['burst', 'Explosão'],
                      ['classic', 'Clássica'],
                      ['split', 'Desafio'],
                    ] as [ThumbnailTemplate, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setThumbOpts((prev) => ({ ...prev, template: id }))
                      }
                      className={`py-2 px-3 min-h-[40px] rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                        thumbOpts.template === id
                          ? 'bg-[#FFC83A] border-[#FFC83A] text-[#2A1B00]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#1D9BC4]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="thumb-headline"
                    className="block text-xs font-extrabold text-slate-600 mb-1"
                  >
                    Texto gigante da capa
                  </label>
                  <input
                    id="thumb-headline"
                    type="text"
                    maxLength={28}
                    value={thumbOpts.headline}
                    onChange={(e) =>
                      setThumbOpts((prev) => ({
                        ...prev,
                        headline: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="thumb-subline"
                    className="block text-xs font-extrabold text-slate-600 mb-1"
                  >
                    Faixa colorida
                  </label>
                  <input
                    id="thumb-subline"
                    type="text"
                    maxLength={28}
                    value={thumbOpts.subline}
                    onChange={(e) =>
                      setThumbOpts((prev) => ({
                        ...prev,
                        subline: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {BADGE_OPTIONS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() =>
                        setThumbOpts((prev) => ({ ...prev, badge: b }))
                      }
                      className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                        thumbOpts.badge === b
                          ? 'bg-[#1D9BC4] border-[#1D9BC4] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setThumbOpts((prev) => ({
                      ...prev,
                      showArrow: !prev.showArrow,
                    }))
                  }
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                    thumbOpts.showArrow
                      ? 'bg-[#FFE4E6] border-[#FF0033] text-[#9F1239]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {thumbOpts.showArrow ? 'Seta: Ligada' : 'Seta: Desligada'}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 min-h-[48px] rounded-2xl bg-[#FF0033] hover:bg-[#D9002B] text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Capa do YouTube (.png 1280×720)</span>
            </button>
          </div>

          {/* Right Column: YouTube SEO Optimizer */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                SEO para YouTube Kids
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSeoTitle(seoDefaults.suggestedTitles[0]);
                  setSeoDesc(seoDefaults.description);
                  setTags(seoDefaults.tags);
                }}
                className="flex items-center gap-1 text-xs font-extrabold text-[#1D9BC4] hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Gerar de novo</span>
              </button>
            </div>

            {/* SEO Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {checks.map((ck) => (
                <div
                  key={ck.label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold ${
                    ck.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      ck.ok ? 'text-emerald-600' : 'text-amber-500'
                    }`}
                  />
                  <span>{ck.label}</span>
                </div>
              ))}
            </div>

            {/* SEO Title Suggestions + Editor */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="seo-title-input"
                  className="text-xs font-extrabold text-slate-700"
                >
                  Título otimizado para buscas
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onApplyVideoTitle(seoTitle.slice(0, 38))}
                    className="text-xs font-extrabold text-[#1D9BC4] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Usar no vídeo
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText('title', seoTitle)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-extrabold text-slate-700 hover:border-[#1D9BC4] cursor-pointer"
                  >
                    {copiedField === 'title' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'title' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              <input
                id="seo-title-input"
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4]"
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-500">
                  Ideias prontas (clique para testar):
                </span>
                {seoDefaults.suggestedTitles.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setSeoTitle(idea)}
                    className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      seoTitle === idea
                        ? 'bg-[#E0F2FE] border-[#1D9BC4] text-[#0C4A6E]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags Manager */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-[#7C3AED]" />
                  <span className="text-xs font-extrabold text-slate-700">
                    Tags do YouTube ({tags.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('tags', tags.join(', '))}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-extrabold text-slate-700 hover:border-[#1D9BC4] cursor-pointer"
                >
                  {copiedField === 'tags' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedField === 'tags' ? 'Tags copiadas!' : 'Copiar tags'}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {tags.map((tg) => (
                  <button
                    key={tg}
                    type="button"
                    onClick={() =>
                      setTags((prev) => prev.filter((item) => item !== tg))
                    }
                    title="Clique para remover"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <span>{tg}</span>
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddTag} className="flex gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="Adicionar palavra-chave..."
                  className="flex-1 px-3 py-1.5 min-h-[38px] rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4]"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#1D9BC4] hover:bg-[#1787AC] text-white text-xs font-extrabold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Incluir</span>
                </button>
              </form>
            </div>

            {/* Description Editor */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="seo-desc-input"
                  className="text-xs font-extrabold text-slate-700"
                >
                  Descrição pronta (com capítulos e hashtags)
                </label>
                <button
                  type="button"
                  onClick={() => copyText('desc', seoDesc)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-extrabold text-slate-700 hover:border-[#1D9BC4] cursor-pointer"
                >
                  {copiedField === 'desc' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedField === 'desc' ? 'Copiada!' : 'Copiar descrição'}
                  </span>
                </button>
              </div>
              <textarea
                id="seo-desc-input"
                rows={6}
                value={seoDesc}
                onChange={(e) => setSeoDesc(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 leading-relaxed focus:outline-none focus:border-[#1D9BC4]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
