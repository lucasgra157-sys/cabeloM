import React, { useState } from 'react';
import {
  Palette,
  Play,
  Scissors,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  ACCESSORIES,
  CHARACTERS,
  COLORS,
  FACIAL_HAIRS,
  HAIR_EFFECTS,
  HAIR_STYLES,
  PRESET_EPISODES,
  SCENARIOS,
  SHIRTS,
  SKINS,
} from '../data/catalog';
import { EpisodeConfig, PresetEpisode } from '../types/studio';
import {
  CharacterMiniSvg,
  HairMiniSvg,
  ScenarioMiniSvg,
} from './MiniPreviewSvg';

type StudioTab = 'hair' | 'character' | 'scenario' | 'extras';

interface ControlSidebarProps {
  config: EpisodeConfig;
  searchQuery: string;
  onUpdate: (patch: Partial<EpisodeConfig>, stopPlayback?: boolean) => void;
  onSelectPreset: (preset: PresetEpisode) => void;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  config,
  searchQuery,
  onUpdate,
  onSelectPreset,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('hair');
  const [hairFilter, setHairFilter] = useState<'all' | 'new'>('all');
  const [charFilter, setCharFilter] = useState<'all' | 'brazil'>('all');

  const q = searchQuery.trim().toLowerCase();

  const brazilIds = new Set(['capybara', 'macaw', 'boto', 'toucan']);
  const newHairIds = new Set([
    'spaghetti',
    'popcorn',
    'cotton_candy',
    'christmas_tree',
    'bird_nest',
    'volcano',
    'jelly',
    'cupcake',
    'invisible',
    'watermelon',
    'cloud_rain',
    'mushroom',
    'pizza',
    'rocket_clay',
    'sunflower',
    'music_notes',
    'balloon_bunch',
    'honeycomb',
    'lego_blocks',
    'snail_shell',
  ]);

  const filteredHairs = HAIR_STYLES.filter(
    (h) =>
      (hairFilter === 'all' || newHairIds.has(h.id)) &&
      (!q ||
        h.name.toLowerCase().includes(q) ||
        h.shortDesc.toLowerCase().includes(q))
  );
  const filteredChars = CHARACTERS.filter(
    (c) =>
      (charFilter === 'all' || brazilIds.has(c.id)) &&
      (!q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q))
  );
  const filteredScenarios = SCENARIOS.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.shortDesc.toLowerCase().includes(q)
  );
  const filteredPresets = PRESET_EPISODES.filter(
    (p) => !q || p.title.toLowerCase().includes(q)
  );

  const activeClayColor =
    config.color < 0 ? '#ff6fae' : COLORS[config.color]?.[1] || '#ffd21f';

  return (
    <aside className="flex flex-col gap-4 min-w-0">
      {/* Studio Tabs Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-xs">
        <div
          className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1.5 rounded-xl mb-4"
          role="tablist"
          aria-label="Estúdio de criação"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hair'}
            onClick={() => setActiveTab('hair')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 min-h-[44px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'hair'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scissors className="w-4 h-4 text-[#FF6B5B]" />
            <span>Cabelos</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'character'}
            onClick={() => setActiveTab('character')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 min-h-[44px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'character'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smile className="w-4 h-4 text-[#1D9BC4]" />
            <span>Turma</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scenario'}
            onClick={() => setActiveTab('scenario')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 min-h-[44px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'scenario'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#D97706]" />
            <span>Cenários</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'extras'}
            onClick={() => setActiveTab('extras')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 min-h-[44px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'extras'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-[#7C3AED]" />
            <span>Ajustes</span>
          </button>
        </div>

        {/* Tab 1: 44 Modelos de Cabelo + 12 Efeitos Mágicos + Cores rápidas */}
        {activeTab === 'hair' && (
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Cabelo Maluco
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setHairFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      hairFilter === 'all'
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Todos ({HAIR_STYLES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHairFilter('new')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      hairFilter === 'new'
                        ? 'bg-[#FF6B5B] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Novos (+20)
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-[296px] overflow-y-auto pr-1">
                {filteredHairs.map((h) => {
                  const selected = config.style === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onUpdate({ style: h.id }, true)}
                      className={`flex items-center gap-2 p-2 min-h-[58px] rounded-xl border-2 text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#FFFBEB] border-[#FFC83A] shadow-xs scale-[1.01]'
                          : 'bg-slate-50 border-slate-200 hover:border-[#1D9BC4] hover:bg-white'
                      }`}
                    >
                      <HairMiniSvg styleId={h.id} color={activeClayColor} />
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-slate-900 truncate">
                          {h.name}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500 truncate">
                          {h.shortDesc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 12 Efeitos Mágicos no Cabelo */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 text-[#7C3AED]" />
                  <span className="text-xs font-extrabold text-slate-700">
                    Efeitos Mágicos (12)
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  {HAIR_EFFECTS.find((e) => e.id === (config.effect || 'none'))?.name}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[172px] overflow-y-auto pr-1">
                {HAIR_EFFECTS.map((ef) => {
                  const active = (config.effect || 'none') === ef.id;
                  return (
                    <button
                      key={ef.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ effect: ef.id }, false)}
                      className={`flex items-center gap-2 px-2.5 py-2 min-h-[42px] rounded-xl border-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5F3FF] border-[#7C3AED] text-[#4C1D95]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: ef.color }}
                      />
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs truncate">
                          {ef.name}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 truncate">
                          {ef.shortDesc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paleta de Massinha sempre à mão */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 mb-2">
                <Palette className="w-4 h-4 text-[#FF6B5B]" />
                <span className="text-xs font-extrabold text-slate-700">
                  Cor da Massinha
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(([name, hex], idx) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={name}
                    title={name}
                    aria-pressed={config.color === idx}
                    onClick={() => onUpdate({ color: idx }, true)}
                    style={{ backgroundColor: hex }}
                    className={`w-10 h-10 rounded-full border-2 border-white shadow-xs transition-transform cursor-pointer ${
                      config.color === idx
                        ? 'ring-3 ring-[#1D9BC4] scale-110'
                        : 'ring-1 ring-slate-300 hover:scale-105'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  aria-label="Massinha Colorida"
                  title="Todas as cores"
                  aria-pressed={config.color === -1}
                  onClick={() => onUpdate({ color: -1 }, true)}
                  style={{
                    background:
                      'conic-gradient(#ff4d4d,#ffc83a,#5ad26a,#34b6ff,#a76bff,#ff4d4d)',
                  }}
                  className={`w-10 h-10 rounded-full border-2 border-white shadow-xs transition-transform cursor-pointer ${
                    config.color === -1
                      ? 'ring-3 ring-[#1D9BC4] scale-110'
                      : 'ring-1 ring-slate-300 hover:scale-105'
                  }`}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 24 Personagens (incluindo Turma Brasileira) + Acessórios + Pele/Roupa */}
        {activeTab === 'character' && (
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Personagem
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCharFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      charFilter === 'all'
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Todos ({CHARACTERS.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCharFilter('brazil')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      charFilter === 'brazil'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Brasil (4)
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-1">
                {filteredChars.map((ch) => {
                  const selected = config.character === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onUpdate(
                          {
                            character: ch.id,
                            skin: ch.defaultSkin,
                            shirt: ch.defaultShirt,
                          },
                          true
                        )
                      }
                      className={`flex items-center gap-2 p-2 min-h-[58px] rounded-xl border-2 text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E0F2FE] border-[#1D9BC4] shadow-xs'
                          : 'bg-slate-50 border-slate-200 hover:border-[#1D9BC4] hover:bg-white'
                      }`}
                    >
                      <CharacterMiniSvg charId={ch.id} />
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-slate-900 truncate">
                          {ch.name}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500 truncate">
                          {ch.role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="block text-xs font-extrabold text-slate-700 mb-2">
                Acessório Divertido
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    aria-pressed={config.accessory === acc.id}
                    onClick={() => onUpdate({ accessory: acc.id }, true)}
                    className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                      config.accessory === acc.id
                        ? 'bg-[#FFC83A] border-[#FFC83A] text-[#2A1B00]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {acc.name}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={config.glasses}
                  onClick={() => onUpdate({ glasses: !config.glasses }, true)}
                  className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                    config.glasses
                      ? 'bg-[#1D9BC4] border-[#1D9BC4] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {config.glasses ? 'Óculos: Sim' : 'Óculos: Não'}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="block text-xs font-extrabold text-slate-700 mb-2">
                Barba ou Bigode de Massinha
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FACIAL_HAIRS.map((fh) => (
                  <button
                    key={fh.id}
                    type="button"
                    aria-pressed={config.facialHair === fh.id}
                    onClick={() => onUpdate({ facialHair: fh.id }, true)}
                    className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer whitespace-nowrap ${
                      config.facialHair === fh.id
                        ? 'bg-[#FFC83A] border-[#FFC83A] text-[#2A1B00]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {fh.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <span className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Cor do Personagem
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SKINS.map((hex, idx) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Cor ${idx + 1}`}
                      onClick={() => onUpdate({ skin: idx }, true)}
                      style={{ backgroundColor: hex }}
                      className={`w-7 h-7 rounded-full border-2 border-white cursor-pointer ${
                        config.skin === idx
                          ? 'ring-2 ring-[#1D9BC4] scale-110'
                          : 'ring-1 ring-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Camiseta
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SHIRTS.map((hex, idx) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Camiseta ${idx + 1}`}
                      onClick={() => onUpdate({ shirt: idx }, true)}
                      style={{ backgroundColor: hex }}
                      className={`w-7 h-7 rounded-full border-2 border-white cursor-pointer ${
                        config.shirt === idx
                          ? 'ring-2 ring-[#1D9BC4] scale-110'
                          : 'ring-1 ring-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: 10 Cenários Animados */}
        {activeTab === 'scenario' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Escolha o Cenário
              </h2>
              <span className="text-xs font-bold text-slate-500">
                {filteredScenarios.length} cenários
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredScenarios.map((sc) => {
                const selected = config.scenario === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdate({ scenario: sc.id }, true)}
                    className={`flex items-center gap-3 p-2.5 min-h-[60px] rounded-xl border-2 text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#FFFBEB] border-[#FFC83A] shadow-xs'
                        : 'bg-slate-50 border-slate-200 hover:border-[#1D9BC4] hover:bg-white'
                    }`}
                  >
                    <ScenarioMiniSvg scenarioId={sc.id} />
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-slate-900">
                        {sc.name}
                      </div>
                      <div className="text-xs font-bold text-slate-500">
                        {sc.shortDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Textos, Quantidade de Fios e Velocidade */}
        {activeTab === 'extras' && (
          <div className="flex flex-col gap-3.5">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Textos e Ritmo
            </h2>

            <div>
              <label
                htmlFor="video-title"
                className="block text-xs font-extrabold text-slate-600 mb-1"
              >
                Título no vídeo (abertura)
              </label>
              <input
                id="video-title"
                type="text"
                maxLength={38}
                value={config.title}
                onChange={(e) => onUpdate({ title: e.target.value }, false)}
                className="w-full px-3 py-2 min-h-[44px] rounded-xl border-2 border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="video-end"
                className="block text-xs font-extrabold text-slate-600 mb-1"
              >
                Frase final (comemoração)
              </label>
              <input
                id="video-end"
                type="text"
                maxLength={30}
                value={config.endText}
                onChange={(e) => onUpdate({ endText: e.target.value }, false)}
                className="w-full px-3 py-2 min-h-[44px] rounded-xl border-2 border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D9BC4] focus:bg-white"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-extrabold text-slate-700 mb-1">
                <label htmlFor="strand-count">Fios de massinha</label>
                <span className="tabular-nums text-[#1D9BC4]">
                  {config.count}
                </span>
              </div>
              <input
                id="strand-count"
                type="range"
                min={6}
                max={26}
                value={config.count}
                onChange={(e) =>
                  onUpdate({ count: Number(e.target.value) }, true)
                }
                className="w-full accent-[#1D9BC4] h-2 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-extrabold text-slate-700 mb-1">
                <label htmlFor="play-speed">Velocidade da mãozinha</label>
                <span className="tabular-nums text-[#1D9BC4]">
                  {config.speed.toFixed(1)}x
                </span>
              </div>
              <input
                id="play-speed"
                type="range"
                min={6}
                max={16}
                value={Math.round(config.speed * 10)}
                onChange={(e) =>
                  onUpdate({ speed: Number(e.target.value) / 10 }, true)
                }
                className="w-full accent-[#1D9BC4] h-2 cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* YouTube "Up Next" — Episódios Prontos para Kids */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            A Seguir · Episódios Prontos
          </h2>
          <span className="text-xs font-bold text-slate-500">1 clique</span>
        </div>

        <div className="flex flex-col gap-2.5">
          {filteredPresets.map((preset) => {
            const pChar = preset.config.character || 'leo';
            const pStyle = preset.config.style || 'spiky';
            const pScenario = preset.config.scenario || 'wood';
            const scObj = SCENARIOS.find((s) => s.id === pScenario);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all text-left cursor-pointer"
              >
                {/* Mini Thumbnail style YouTube */}
                <div
                  className="relative w-28 h-16 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-black/10"
                  style={{ background: scObj?.bgPreview }}
                >
                  <div className="scale-90 flex items-center -space-x-2">
                    <CharacterMiniSvg charId={pChar} />
                    <HairMiniSvg styleId={pStyle} color="#ffd21f" />
                  </div>
                  <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded tabular-nums">
                    {preset.durationLabel}
                  </span>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 flex items-center justify-center transition-colors">
                    <Play className="w-6 h-6 text-white fill-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-sm text-slate-900 leading-snug line-clamp-2 group-hover:text-[#1D9BC4] transition-colors">
                    {preset.title}
                  </div>
                  <div className="text-xs font-bold text-slate-500 mt-1">
                    {preset.channelNote} · {preset.viewsLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
