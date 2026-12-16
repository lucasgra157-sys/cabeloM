import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildNarrationScript,
  buildScenarioStaticBg,
  buildStrands,
  computeTiming,
  mainCW,
  renderFrame,
  StageModeOpts,
} from './canvas/renderer';
import { ControlSidebar } from './components/ControlSidebar';
import {
  CelebrationBannerData,
  RewardCelebration,
} from './components/RewardCelebration';
import { RewardsModal } from './components/RewardsModal';
import { SeoThumbnailModal } from './components/SeoThumbnailModal';
import { VideoPlayerStage } from './components/VideoPlayerStage';
import { YouTubeHeader } from './components/YouTubeHeader';
import {
  ACCESSORIES,
  CHALLENGES,
  CHARACTERS,
  COLORS,
  DEFAULT_CONFIG,
  FORMATS,
  HAIR_EFFECTS,
  HAIR_STYLES,
  RAINBOW,
  SCENARIOS,
  SHIRTS,
  STICKERS,
} from './data/catalog';
import {
  CanvasToolMode,
  ClayStamp,
  EpisodeConfig,
  FloatingBurst,
  FormatId,
  GincanaModeId,
  PresetEpisode,
  RewardState,
  SceneItem,
} from './types/studio';
import {
  AudioSceneTiming,
  playGiggleSound,
  playPopSound,
  playRewardFanfare,
  speakScript,
  startEpisodeAudio,
  stopEpisodeAudio,
  stopSpeaking,
} from './utils/audio';

const STORAGE_KEY = 'massinha_tv_rewards_v1';
const MAX_SCENES = 30;

const INITIAL_REWARDS: RewardState = {
  stars: 10,
  episodesWatched: 0,
  videosRecorded: 0,
  ticklesCount: 0,
  stampsPlaced: 0,
  likesGiven: 12,
  testedStyles: ['spiky'],
  testedScenarios: ['wood'],
  testedCharacters: ['leo'],
  unlockedStickers: ['st-clay'],
  completedChallenges: [],
};

function loadRewards(): RewardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_REWARDS;
    const parsed = JSON.parse(raw) as Partial<RewardState>;
    return {
      ...INITIAL_REWARDS,
      ...parsed,
      testedStyles: parsed.testedStyles || ['spiky'],
      testedScenarios: parsed.testedScenarios || ['wood'],
      testedCharacters: parsed.testedCharacters || ['leo'],
      unlockedStickers: parsed.unlockedStickers || ['st-clay'],
      completedChallenges: parsed.completedChallenges || [],
    };
  } catch {
    return INITIAL_REWARDS;
  }
}

function makeSceneId(suffix: number | string) {
  return `scene-${Date.now()}-${suffix}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [scenes, setScenes] = useState<SceneItem[]>([
    {
      id: 'scene-initial-1',
      config: DEFAULT_CONFIG,
      stamps: [],
    },
  ]);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [playingSceneIndex, setPlayingSceneIndex] = useState<number | null>(
    null
  );

  const activeScene = scenes[activeSceneIndex] || scenes[0];
  const config = activeScene.config;
  const stamps = activeScene.stamps;

  const [searchQuery, setSearchQuery] = useState('');
  const [playing, setPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'Monte até 30 cenas de cabelo maluco ou toque no personagem!'
  );
  const [toolMode, setToolMode] = useState<CanvasToolMode>('tickle');
  const [isTickled, setIsTickled] = useState(false);
  const [bursts, setBursts] = useState<FloatingBurst[]>([]);
  const [playTimeSec, setPlayTimeSec] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rewards, setRewards] = useState<RewardState>(loadRewards);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);
  const [starPulse, setStarPulse] = useState(false);
  const [likedPulse, setLikedPulse] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [celebrationBanner, setCelebrationBanner] =
    useState<CelebrationBannerData | null>(null);
  const [gincanaMode, setGincanaMode] = useState<GincanaModeId>('none');
  const [mysteryRevealed, setMysteryRevealed] = useState(false);
  const [beforeAfterRatio, setBeforeAfterRatio] = useState(0.5);
  const [paradeTrophyAwarded, setParadeTrophyAwarded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticBgRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const startMsRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const tickleTimerRef = useRef<number | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);

  const fmtInfo = useMemo(
    () => FORMATS.find((f) => f.id === config.fmt) || FORMATS[0],
    [config.fmt]
  );

  const strands = useMemo(() => buildStrands(config), [config]);
  const timing = useMemo(
    () => computeTiming(strands.length, config.speed),
    [strands.length, config.speed]
  );

  const grandTotalSec = useMemo(() => {
    return scenes.reduce((sum, sc) => {
      const stCount = buildStrands(sc.config).length;
      return sum + computeTiming(stCount, sc.config.speed).total;
    }, 0);
  }, [scenes]);

  const narrationScript = useMemo(
    () => buildNarrationScript(scenes, strands.length),
    [scenes, strands.length]
  );

  const stageModeOpts = useMemo<StageModeOpts | undefined>(() => {
    if (gincanaMode === 'before_after') {
      return { splitBeforeAfter: beforeAfterRatio };
    }
    if (gincanaMode === 'mystery' && !mysteryRevealed) {
      const styleObj =
        HAIR_STYLES.find((s) => s.id === config.style) || HAIR_STYLES[0];
      return {
        mysteryCurtain: true,
        mysteryClue: `Dica: ${styleObj.shortDesc}!`,
      };
    }
    if (gincanaMode === 'parade' && paradeTrophyAwarded) {
      return { trophyBanner: 'Campeão do Desfile!' };
    }
    return undefined;
  }, [
    beforeAfterRatio,
    config.style,
    gincanaMode,
    mysteryRevealed,
    paradeTrophyAwarded,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rewards));
    } catch {
      // ignore storage errors
    }
  }, [rewards]);

  const triggerCelebration = useCallback(
    (
      title: string,
      subtitle: string,
      starsAdded: number,
      withConfetti = true
    ) => {
      if (withConfetti) {
        setConfettiKey((k) => k + 1);
      }
      setCelebrationBanner({
        id: Date.now(),
        title,
        subtitle,
        starsAdded,
      });
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebrationBanner(null);
      }, 4200);
    },
    []
  );

  const applyRewardDelta = useCallback(
    (updater: (prev: RewardState) => RewardState, fanfare = false) => {
      setRewards((prev) => {
        let next = updater(prev);
        let bonusStars = 0;
        const newlyDone: string[] = [];

        CHALLENGES.forEach((ch) => {
          if (!next.completedChallenges.includes(ch.id) && ch.check(next)) {
            newlyDone.push(ch.id);
            bonusStars += ch.starsReward;
          }
        });

        if (newlyDone.length > 0) {
          next = {
            ...next,
            stars: next.stars + bonusStars,
            completedChallenges: [...next.completedChallenges, ...newlyDone],
          };
        }

        const newlyUnlocked = STICKERS.filter(
          (st) =>
            next.stars >= st.requiredStars &&
            !next.unlockedStickers.includes(st.id)
        );
        if (newlyUnlocked.length > 0) {
          next = {
            ...next,
            unlockedStickers: [
              ...next.unlockedStickers,
              ...newlyUnlocked.map((s) => s.id),
            ],
          };
        }

        if (next.stars > prev.stars) {
          setStarPulse(true);
          window.setTimeout(() => setStarPulse(false), 380);
        }

        if (newlyUnlocked.length > 0) {
          playRewardFanfare(config.music);
          triggerCelebration(
            `Nova Figurinha: ${newlyUnlocked[0].title}!`,
            newlyUnlocked[0].description,
            next.stars - prev.stars,
            true
          );
        } else if (newlyDone.length > 0) {
          playRewardFanfare(config.music);
          const chObj = CHALLENGES.find((c) => c.id === newlyDone[0]);
          triggerCelebration(
            'Missão Concluída!',
            chObj?.title || 'Você ganhou bônus!',
            bonusStars,
            true
          );
        } else if (fanfare) {
          playRewardFanfare(config.music);
        }

        return next;
      });
    },
    [config.music, triggerCelebration]
  );

  // Rebuild static background for active idle preview
  useEffect(() => {
    staticBgRef.current = buildScenarioStaticBg(config, fmtInfo.w, fmtInfo.h);
  }, [config, fmtInfo.w, fmtInfo.h]);

  const drawCurrentPoster = useCallback(
    (timeOverride?: number) => {
      const cv = canvasRef.current;
      if (!cv) return;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      if (!staticBgRef.current) {
        staticBgRef.current = buildScenarioStaticBg(config, fmtInfo.w, fmtInfo.h);
      }
      const t = timeOverride !== undefined ? timeOverride : timing.tEnd + 0.5;
      renderFrame(
        ctx,
        staticBgRef.current,
        config,
        strands,
        timing,
        fmtInfo.w,
        fmtInfo.h,
        t,
        isTickled,
        stamps,
        activeSceneIndex,
        scenes.length,
        stageModeOpts
      );
    },
    [
      activeSceneIndex,
      config,
      fmtInfo.h,
      fmtInfo.w,
      isTickled,
      scenes.length,
      stageModeOpts,
      stamps,
      strands,
      timing,
    ]
  );

  useEffect(() => {
    if (!playing) {
      drawCurrentPoster();
      setPlayTimeSec(grandTotalSec);
    }
  }, [playing, drawCurrentPoster, grandTotalSec]);

  // Animate special hair effects live on idle poster so kids see the magic right away
  useEffect(() => {
    if (playing || (config.effect || 'none') === 'none') return;
    let rafId = 0;
    const t0 = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - t0) / 1000;
      drawCurrentPoster(timing.tEnd + 0.5 + elapsed);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, config.effect, drawCurrentPoster, timing.tEnd]);

  useEffect(() => {
    try {
      void document.fonts.load('800 40px "Baloo 2"').then(() => {
        if (!playing) drawCurrentPoster();
      });
    } catch {
      // ignore
    }
  }, [playing, drawCurrentPoster]);

  const stopPlayback = useCallback(() => {
    setPlaying(false);
    setPlayingSceneIndex(null);
    setIsRecording(false);
    cancelAnimationFrame(rafRef.current);
    stopEpisodeAudio();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
  }, []);

  const startPlayback = useCallback(
    (record: boolean, overrideScenes?: SceneItem[]) => {
      stopPlayback();
      const targetScenes = overrideScenes || scenes;
      if (!targetScenes.length) return;

      const globalFmt = targetScenes[0].config.fmt;
      const globalMusic = targetScenes[0].config.music;
      const activeFmt =
        FORMATS.find((f) => f.id === globalFmt) || FORMATS[0];

      // Precompute strands, timings, and offsets for all scenes (1..30)
      let cursor = 0;
      const timeline = targetScenes.map((sc) => {
        const scStrands = buildStrands(sc.config);
        const scTiming = computeTiming(scStrands.length, sc.config.speed);
        const startOffset = cursor;
        cursor += scTiming.total;
        return {
          scene: sc,
          strands: scStrands,
          timing: scTiming,
          startOffset,
        };
      });
      const totalVideoSec = cursor;

      // Keep at most 2 offscreen 1920x1080 static backgrounds cached in memory at once
      const bgCache = new Map<number, HTMLCanvasElement>();
      const getBg = (idx: number): HTMLCanvasElement => {
        let cached = bgCache.get(idx);
        if (!cached) {
          cached = buildScenarioStaticBg(
            timeline[idx].scene.config,
            activeFmt.w,
            activeFmt.h
          );
          bgCache.set(idx, cached);
        }
        return cached;
      };
      getBg(0);

      setPlaying(true);
      setPlayingSceneIndex(0);
      setPlayTimeSec(0);

      const audioScenes: AudioSceneTiming[] = timeline.map((entry) => ({
        seed: entry.scene.config.seed,
        strandCount: entry.strands.length,
        startOffset: entry.startOffset,
        T0: entry.timing.T0,
        D: entry.timing.D,
        tEnd: entry.timing.tEnd,
        total: entry.timing.total,
      }));

      const audioDest = globalMusic
        ? startEpisodeAudio(audioScenes, totalVideoSec)
        : null;

      if (record) {
        const cv = canvasRef.current;
        if (!cv) return;
        try {
          const stream = cv.captureStream(30);
          if (audioDest) {
            audioDest.stream
              .getAudioTracks()
              .forEach((tr) => stream.addTrack(tr));
          }
          const mt = [
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm',
          ].find((x) => MediaRecorder.isTypeSupported(x));

          chunksRef.current = [];
          const rc = new MediaRecorder(stream, {
            mimeType: mt,
            videoBitsPerSecond: 8_000_000,
          });
          recorderRef.current = rc;
          rc.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
          };
          rc.onstop = () => {
            bgCache.clear();
            if (!chunksRef.current.length) return;
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setRecordedBlob(blob);
            setRecordedUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return URL.createObjectURL(blob);
            });
            setIsRecording(false);
            setStatusMessage('Vídeo completo gravado! Baixe abaixo para o YouTube.');
            const recBonus = targetScenes.length >= 15 ? 35 : 20;
            applyRewardDelta(
              (prev) => ({
                ...prev,
                stars: prev.stars + recBonus,
                videosRecorded: prev.videosRecorded + 1,
              }),
              true
            );
            triggerCelebration(
              'Vídeo Gravado com Sucesso!',
              `Episódio com ${targetScenes.length} cena(s) pronto para o YouTube!`,
              recBonus,
              true
            );
          };
          rc.start(250);
          setIsRecording(true);
          setStatusMessage(
            `Gravando ${targetScenes.length} cena(s)... não feche a aba!`
          );
        } catch {
          bgCache.clear();
          setStatusMessage(
            'Este navegador não conseguiu gravar vídeo. Tente Chrome ou Edge.'
          );
          setPlaying(false);
          setPlayingSceneIndex(null);
          setIsRecording(false);
          stopEpisodeAudio();
          return;
        }
      } else {
        setStatusMessage(
          targetScenes.length > 1
            ? `Passando maratona com ${targetScenes.length} cenas!`
            : 'Episódio passando na telinha!'
        );
      }

      startMsRef.current = performance.now();

      const loop = () => {
        const cv = canvasRef.current;
        if (!cv) return;
        const ctx = cv.getContext('2d');
        if (!ctx) return;

        const t = (performance.now() - startMsRef.current) / 1000;
        if (t >= totalVideoSec) {
          const lastIdx = timeline.length - 1;
          const last = timeline[lastIdx];
          renderFrame(
            ctx,
            getBg(lastIdx),
            last.scene.config,
            last.strands,
            last.timing,
            activeFmt.w,
            activeFmt.h,
            last.timing.total,
            false,
            last.scene.stamps,
            lastIdx,
            timeline.length,
            stageModeOpts
          );
          setPlayTimeSec(totalVideoSec);
          const rc = recorderRef.current;
          window.setTimeout(() => {
            setPlaying(false);
            setPlayingSceneIndex(null);
            stopEpisodeAudio();
            if (rc && rc.state !== 'inactive') {
              rc.stop();
            } else {
              bgCache.clear();
              const earned =
                targetScenes.length >= 20 ? 35 : targetScenes.length >= 6 ? 20 : 10;
              setStatusMessage(
                `Episódio concluído (${targetScenes.length} cena(s))! Você ganhou +${earned} ⭐!`
              );
              applyRewardDelta(
                (prev) => ({
                  ...prev,
                  stars: prev.stars + earned,
                  episodesWatched: prev.episodesWatched + 1,
                }),
                true
              );
            }
            recorderRef.current = null;
          }, record ? 300 : 0);
          return;
        }

        // Find current scene for global time t
        let idx = timeline.length - 1;
        for (let i = 0; i < timeline.length; i++) {
          if (t < timeline[i].startOffset + timeline[i].timing.total) {
            idx = i;
            break;
          }
        }
        const entry = timeline[idx];
        const localT = Math.max(0, t - entry.startOffset);

        // Pre-warm next scene background mid-scene & evict old ones to keep memory low across 30 scenes
        if (localT > 0.6 && idx + 1 < timeline.length && !bgCache.has(idx + 1)) {
          getBg(idx + 1);
          if (idx - 1 >= 0) bgCache.delete(idx - 1);
        }

        setPlayingSceneIndex((prev) => (prev === idx ? prev : idx));

        renderFrame(
          ctx,
          getBg(idx),
          entry.scene.config,
          entry.strands,
          entry.timing,
          activeFmt.w,
          activeFmt.h,
          localT,
          false,
          entry.scene.stamps,
          idx,
          timeline.length,
          stageModeOpts
        );
        setPlayTimeSec(t);
        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    },
    [applyRewardDelta, scenes, stageModeOpts, stopPlayback, triggerCelebration]
  );

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      stopEpisodeAudio();
      stopSpeaking();
    };
  }, []);

  const updateConfig = useCallback(
    (patch: Partial<EpisodeConfig>, stopFirst = true) => {
      if (stopFirst && playing) stopPlayback();
      playPopSound(patch.music ?? config.music, 1.05);

      const isGlobalField = patch.fmt !== undefined || patch.music !== undefined;

      setScenes((prev) =>
        prev.map((sc, idx) => {
          if (isGlobalField) {
            const globalPatch: Partial<EpisodeConfig> = {};
            if (patch.fmt !== undefined) globalPatch.fmt = patch.fmt;
            if (patch.music !== undefined) globalPatch.music = patch.music;
            return {
              ...sc,
              config: {
                ...sc.config,
                ...(idx === activeSceneIndex ? patch : globalPatch),
              },
            };
          }
          if (idx !== activeSceneIndex) return sc;
          return {
            ...sc,
            config: { ...sc.config, ...patch },
          };
        })
      );

      if (patch.style || patch.scenario || patch.character) {
        applyRewardDelta((prev) => {
          const testedStyles =
            patch.style && !prev.testedStyles.includes(patch.style)
              ? [...prev.testedStyles, patch.style]
              : prev.testedStyles;
          const testedScenarios =
            patch.scenario && !prev.testedScenarios.includes(patch.scenario)
              ? [...prev.testedScenarios, patch.scenario]
              : prev.testedScenarios;
          const testedCharacters =
            patch.character && !prev.testedCharacters.includes(patch.character)
              ? [...prev.testedCharacters, patch.character]
              : prev.testedCharacters;
          const isNewDiscovery =
            testedStyles.length > prev.testedStyles.length ||
            testedScenarios.length > prev.testedScenarios.length ||
            testedCharacters.length > prev.testedCharacters.length;

          return {
            ...prev,
            stars: prev.stars + (isNewDiscovery ? 3 : 0),
            testedStyles,
            testedScenarios,
            testedCharacters,
          };
        });
      }
    },
    [activeSceneIndex, applyRewardDelta, config.music, playing, stopPlayback]
  );

  const handleAddScene = useCallback(() => {
    if (scenes.length >= MAX_SCENES) return;
    if (playing) stopPlayback();

    const nextIdx = scenes.length;
    const styleObj = HAIR_STYLES[nextIdx % HAIR_STYLES.length];
    const charObj = CHARACTERS[nextIdx % CHARACTERS.length];
    const scenarioObj = SCENARIOS[nextIdx % SCENARIOS.length];
    const acc = ACCESSORIES[nextIdx % ACCESSORIES.length].id;

    const canHaveFacialHair =
      charObj.id !== 'bibi' && charObj.id !== 'mermaid_kid';
    const rollFacial = (): 'none' | 'mustache' | 'beard' | 'beard_mustache' => {
      if (!canHaveFacialHair || Math.random() >= 0.18) return 'none';
      const r = Math.random();
      if (r < 0.45) return 'mustache';
      if (r < 0.78) return 'beard';
      return 'beard_mustache';
    };

    const effectObj =
      nextIdx % 2 === 0
        ? HAIR_EFFECTS[1 + (nextIdx % (HAIR_EFFECTS.length - 1))]
        : HAIR_EFFECTS[0];

    const newScene: SceneItem = {
      id: makeSceneId(nextIdx + 1),
      config: {
        ...config,
        style: styleObj.id,
        character: charObj.id,
        scenario: scenarioObj.id,
        accessory: acc,
        effect: effectObj.id,
        color: nextIdx % COLORS.length,
        skin: charObj.defaultSkin,
        shirt: nextIdx % SHIRTS.length,
        glasses: nextIdx % 2 === 0,
        facialHair: rollFacial(),
        seed: 10 + nextIdx * 37,
        title: `${charObj.name}: Cabelo ${styleObj.name}!`,
        endText: 'Ficou demais!',
      },
      stamps: [],
    };

    playPopSound(config.music, 1.2);
    setScenes((prev) => [...prev, newScene]);
    setActiveSceneIndex(nextIdx);
    setStatusMessage(`Cena ${nextIdx + 1} adicionada! Personalize ou dê play.`);
  }, [config, playing, scenes.length, stopPlayback]);

  const handleDeleteScene = useCallback(
    (idx: number) => {
      if (scenes.length <= 1) return;
      if (playing) stopPlayback();
      playPopSound(config.music, 0.85);
      setScenes((prev) => prev.filter((_, i) => i !== idx));
      setActiveSceneIndex((prev) => {
        if (prev === idx) return Math.max(0, idx - 1);
        if (prev > idx) return prev - 1;
        return prev;
      });
    },
    [config.music, playing, scenes.length, stopPlayback]
  );

  const handleGenerate30Scenes = useCallback(() => {
    if (playing) stopPlayback();

    const ends = [
      'Ficou demais!',
      'Que cabelo maluco!',
      'Uau, que estilo!',
      'Brilhou muito!',
      'Super divertido!',
      'Amei esse visual!',
    ];

    const shuffled = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const firstRoundStyles = shuffled(HAIR_STYLES);
    const secondRoundStyles = shuffled(HAIR_STYLES);
    const pickedStyles = [...firstRoundStyles, ...secondRoundStyles].slice(
      0,
      MAX_SCENES
    );
    const pickedChars = shuffled(CHARACTERS);
    const pickedScenarios = shuffled(SCENARIOS);

    // Escolhe 6 cenas ocasionais entre as 30 (~20%) para ter bigode, barba ou barba+bigode (não em todas!)
    const facialSlots = new Map<number, 'mustache' | 'beard' | 'beard_mustache'>([
      [2 + Math.floor(Math.random() * 2), 'mustache'],
      [7 + Math.floor(Math.random() * 2), 'beard'],
      [12 + Math.floor(Math.random() * 2), 'beard_mustache'],
      [17 + Math.floor(Math.random() * 2), 'mustache'],
      [22 + Math.floor(Math.random() * 2), 'beard'],
      [27 + Math.floor(Math.random() * 2), 'beard_mustache'],
    ]);

    const generated: SceneItem[] = pickedStyles.map((styleObj, i) => {
      let charObj = pickedChars[i % pickedChars.length];
      const facialKind = facialSlots.get(i);
      if (
        facialKind &&
        (charObj.id === 'bibi' || charObj.id === 'mermaid_kid')
      ) {
        const alt = pickedChars.find(
          (c) => c.id !== 'bibi' && c.id !== 'mermaid_kid'
        );
        if (alt) charObj = alt;
      }
      const scenarioObj = pickedScenarios[i % pickedScenarios.length];
      const acc = ACCESSORIES[i % ACCESSORIES.length].id;
      const eff =
        i % 2 === 0
          ? HAIR_EFFECTS[1 + (i % (HAIR_EFFECTS.length - 1))].id
          : 'none';
      return {
        id: makeSceneId(`30-${i}`),
        config: {
          ...config,
          style: styleObj.id,
          character: charObj.id,
          scenario: scenarioObj.id,
          accessory: acc,
          facialHair: facialKind || 'none',
          effect: eff,
          color:
            styleObj.id === 'rainbow'
              ? -1
              : (i + Math.floor(i / HAIR_STYLES.length) * 3) % COLORS.length,
          skin: charObj.defaultSkin,
          shirt: (i * 2) % SHIRTS.length,
          glasses: i % 3 === 0,
          count: 10 + (i % 6) * 2,
          seed: 15 + i * 43,
          title: `${i + 1}. ${charObj.name} — ${styleObj.name}!`,
          endText: ends[i % ends.length],
        },
        stamps: [],
      };
    });

    playRewardFanfare(config.music);
    setScenes(generated);
    setActiveSceneIndex(0);
    setStatusMessage(
      '30 cenas criadas! Aperte Ver Episódio ou Gravar para o vídeo completo!'
    );
    triggerCelebration(
      'Super Maratona de 30 Cenas!',
      'Todas as 30 cenas com penteados, personagens e cenários variados!',
      10,
      true
    );
    applyRewardDelta((prev) => ({
      ...prev,
      stars: prev.stars + 10,
      testedStyles: HAIR_STYLES.map((h) => h.id),
      testedScenarios: SCENARIOS.map((s) => s.id),
      testedCharacters: CHARACTERS.map((c) => c.id),
    }));
  }, [applyRewardDelta, config, playing, stopPlayback, triggerCelebration]);

  const handleResetSingleScene = useCallback(() => {
    if (playing) stopPlayback();
    setScenes((prev) => [prev[activeSceneIndex] || prev[0]]);
    setActiveSceneIndex(0);
    setStatusMessage('Voltou para 1 cena!');
  }, [activeSceneIndex, playing, stopPlayback]);

  const handleSurprise = useCallback(() => {
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const chosenChar = pick(CHARACTERS);
    const chosenStyle = pick(HAIR_STYLES);
    const chosenScenario = pick(SCENARIOS);
    const titles = [
      'Cabelo maluco de massinha!',
      `O novo visual de ${chosenChar.name}!`,
      'Que penteado divertido!',
      'Massinha mágica em ação!',
      'Hoje o cabelo é super doido!',
    ];
    const ends = [
      'Ficou demais!',
      'Que cabelo maluco!',
      'Uau, que estilo!',
      'Amei muito!',
    ];

    const nextCfg: EpisodeConfig = {
      ...config,
      style: chosenStyle.id,
      character: chosenChar.id,
      scenario: chosenScenario.id,
      accessory: pick([
        'none',
        'bow',
        'crown',
        'party_hat',
        'star_clip',
        'headphones',
      ]),
      color:
        Math.random() < 0.25 ? -1 : Math.floor(Math.random() * COLORS.length),
      skin: chosenChar.defaultSkin,
      shirt: Math.floor(Math.random() * SHIRTS.length),
      glasses: Math.random() < 0.6,
      facialHair: (() => {
        if (
          chosenChar.id === 'bibi' ||
          chosenChar.id === 'mermaid_kid' ||
          Math.random() >= 0.18
        ) {
          return 'none';
        }
        const r = Math.random();
        if (r < 0.45) return 'mustache';
        if (r < 0.78) return 'beard';
        return 'beard_mustache';
      })(),
      effect:
        Math.random() < 0.65
          ? HAIR_EFFECTS[1 + Math.floor(Math.random() * (HAIR_EFFECTS.length - 1))].id
          : 'none',
      count: 10 + Math.floor(Math.random() * 12),
      seed: 1 + Math.floor(Math.random() * 999),
      title: pick(titles),
      endText: pick(ends),
    };

    const nextScenes = scenes.map((sc, idx) =>
      idx === activeSceneIndex ? { ...sc, config: nextCfg, stamps: [] } : sc
    );
    setScenes(nextScenes);
    playPopSound(nextCfg.music, 1.25);
    startPlayback(false, nextScenes);
  }, [activeSceneIndex, config, scenes, startPlayback]);

  const handleSelectPreset = useCallback(
    (preset: PresetEpisode) => {
      const nextCfg: EpisodeConfig = {
        ...config,
        facialHair: 'none',
        effect: 'none',
        ...preset.config,
      };
      const nextScenes = scenes.map((sc, idx) =>
        idx === activeSceneIndex ? { ...sc, config: nextCfg, stamps: [] } : sc
      );
      setScenes(nextScenes);
      playPopSound(nextCfg.music, 1.15);
      startPlayback(false, nextScenes);
    },
    [activeSceneIndex, config, scenes, startPlayback]
  );

  const handleChangeGincanaMode = useCallback(
    (mode: GincanaModeId) => {
      playPopSound(config.music, 1.15);
      setGincanaMode(mode);
      setParadeTrophyAwarded(false);
      if (mode === 'mystery') {
        setMysteryRevealed(false);
        setStatusMessage('Modo Cabelo Misterioso! Tente adivinhar antes de revelar!');
      } else if (mode === 'parade') {
        setStatusMessage('Desfile Seguro! Todos ganham palmas e troféu!');
      } else if (mode === 'battle') {
        setStatusMessage('Batalha Amigável! Vote e torça com alegria!');
      } else if (mode === 'raffle') {
        setStatusMessage('Sorteio Maluco pronto! Gire a roleta!');
      } else if (mode === 'before_after') {
        setBeforeAfterRatio(0.5);
        setStatusMessage('Antes e Depois ativo! Arraste a divisória para comparar!');
      } else {
        setStatusMessage('Modo Estúdio Livre ativado!');
      }
    },
    [config.music]
  );

  const handleRaffleApply = useCallback(() => {
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const chosenChar = pick(CHARACTERS);
    const chosenStyle = pick(HAIR_STYLES);
    const chosenEffect =
      HAIR_EFFECTS[1 + Math.floor(Math.random() * (HAIR_EFFECTS.length - 1))];
    updateConfig(
      {
        character: chosenChar.id,
        skin: chosenChar.defaultSkin,
        shirt: chosenChar.defaultShirt,
        style: chosenStyle.id,
        effect: chosenEffect.id,
        title: `Sorteio: ${chosenChar.name} ${chosenStyle.name}!`,
      },
      true
    );
    playRewardFanfare(config.music);
    triggerCelebration(
      'Sorteio Maluco!',
      `${chosenChar.name} tirou ${chosenStyle.name} com ${chosenEffect.name}!`,
      3,
      true
    );
    applyRewardDelta((prev) => ({ ...prev, stars: prev.stars + 3 }));
  }, [applyRewardDelta, config.music, triggerCelebration, updateConfig]);

  const addFloatingBurst = (
    xPct: number,
    yPct: number,
    label: string,
    color: string
  ) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [
      ...prev.slice(-8),
      { id, x: xPct, y: yPct, label, color },
    ]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 950);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const cx = ((e.clientX - rect.left) / rect.width) * fmtInfo.w;
    const cy = ((e.clientY - rect.top) / rect.height) * fmtInfo.h;

    const cw = mainCW(fmtInfo.w, fmtInfo.h);
    const ch = cw * 1.12;
    const R = cw * 0.21;
    const zoom = playing ? 1.03 : 1.06;
    const headCenterX = fmtInfo.w / 2;
    const headCenterY = fmtInfo.h * 0.56 + ch * 0.14 * zoom;

    const nx = (cx - headCenterX) / (R * zoom);
    const ny = (cy - headCenterY) / (R * zoom);

    if (toolMode === 'tickle') {
      playGiggleSound(config.music);
      setIsTickled(true);
      if (tickleTimerRef.current) window.clearTimeout(tickleTimerRef.current);
      tickleTimerRef.current = window.setTimeout(() => setIsTickled(false), 650);
      addFloatingBurst(xPct, yPct, 'Hehe! +1 ⭐', '#FFC83A');
      setStatusMessage('Hihi! O personagem adorou as cócegas!');
      applyRewardDelta((prev) => ({
        ...prev,
        stars: prev.stars + 1,
        ticklesCount: prev.ticklesCount + 1,
      }));
    } else {
      const clayCol =
        config.color < 0
          ? RAINBOW[Math.floor(Math.random() * RAINBOW.length)]
          : COLORS[config.color]?.[1] || '#ffd21f';
      const newStamp: ClayStamp = {
        id: `${Date.now()}-${Math.random()}`,
        nx: Math.max(-2.3, Math.min(2.3, nx)),
        ny: Math.max(-2.5, Math.min(2.0, ny)),
        kind: toolMode === 'stamp_ball' ? 'ball' : 'star',
        color: clayCol,
        size: 0.22 + Math.random() * 0.08,
      };
      setScenes((prev) =>
        prev.map((sc, idx) =>
          idx === activeSceneIndex
            ? { ...sc, stamps: [...sc.stamps, newStamp] }
            : sc
        )
      );
      playPopSound(config.music, 1.3);
      addFloatingBurst(
        xPct,
        yPct,
        toolMode === 'stamp_ball' ? 'Plop! +1 ⭐' : 'Brilhou! +1 ⭐',
        clayCol
      );
      applyRewardDelta((prev) => ({
        ...prev,
        stars: prev.stars + 1,
        stampsPlaced: prev.stampsPlaced + 1,
      }));
    }
  };

  const handleLike = () => {
    playPopSound(config.music, 1.4);
    setLikedPulse(true);
    window.setTimeout(() => setLikedPulse(false), 450);
    applyRewardDelta((prev) => ({
      ...prev,
      stars: prev.stars + 1,
      likesGiven: prev.likesGiven + 1,
    }));
  };

  const handleCelebrateParty = () => {
    playRewardFanfare(config.music);
    setIsTickled(true);
    window.setTimeout(() => setIsTickled(false), 900);
    triggerCelebration(
      'Festa da Massinha!',
      'Todo mundo comemorando seu cabelo maluco!',
      2,
      true
    );
    applyRewardDelta((prev) => ({
      ...prev,
      stars: prev.stars + 2,
    }));
  };

  const handleDownloadVideo = () => {
    if (!recordedBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(recordedBlob);
    a.download =
      scenes.length > 1
        ? `cabelo-maluco-${scenes.length}-cenas.webm`
        : `cabelo-maluco-${config.character}-${config.style}.webm`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatusMessage('Download do vídeo iniciado!');
  };

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      const ok = speakScript(narrationScript, () => setIsSpeaking(false));
      if (ok) {
        setIsSpeaking(true);
      } else {
        setStatusMessage('Leitura por voz não disponível neste navegador.');
      }
    }
  };

  const handleCopyScript = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(narrationScript);
      setStatusMessage('Roteiro copiado!');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <YouTubeHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        stars={rewards.stars}
        starPulse={starPulse}
        onOpenRewards={() => setRewardsOpen(true)}
        onRecord={() => startPlayback(true)}
        isRecording={isRecording}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-5">
        <div
          className={`grid gap-5 items-start ${
            theaterMode
              ? 'grid-cols-1'
              : 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px]'
          }`}
        >
          <VideoPlayerStage
            canvasRef={canvasRef}
            config={config}
            scenes={scenes}
            activeSceneIndex={activeSceneIndex}
            playingSceneIndex={playingSceneIndex}
            playing={playing}
            isRecording={isRecording}
            progress={
              grandTotalSec > 0
                ? playing
                  ? playTimeSec / grandTotalSec
                  : 1
                : 1
            }
            currentTimeSec={playing ? playTimeSec : grandTotalSec}
            totalTimeSec={grandTotalSec}
            statusMessage={statusMessage}
            toolMode={toolMode}
            stampsCount={stamps.length}
            bursts={bursts}
            likesCount={rewards.likesGiven}
            likedPulse={likedPulse}
            theaterMode={theaterMode}
            recordedUrl={recordedUrl}
            narrationScript={narrationScript}
            isSpeaking={isSpeaking}
            onCanvasPointerDown={handleCanvasPointerDown}
            onTogglePlay={() => {
              if (playing) {
                stopPlayback();
                setStatusMessage('Episódio pausado.');
              } else {
                startPlayback(false);
              }
            }}
            onSurprise={handleSurprise}
            onToggleMusic={() => updateConfig({ music: !config.music }, false)}
            onChangeFormat={(fmt: FormatId) => updateConfig({ fmt }, true)}
            onToggleTheater={() => setTheaterMode((v) => !v)}
            onSetToolMode={setToolMode}
            onClearStamps={() => {
              setScenes((prev) =>
                prev.map((sc, idx) =>
                  idx === activeSceneIndex ? { ...sc, stamps: [] } : sc
                )
              );
              playPopSound(config.music, 0.8);
            }}
            onSelectScene={(idx) => {
              if (playing) stopPlayback();
              setActiveSceneIndex(idx);
              playPopSound(config.music, 1.0);
              setStatusMessage(`Editando Cena ${idx + 1} de ${scenes.length}.`);
            }}
            onAddScene={handleAddScene}
            onDeleteScene={handleDeleteScene}
            onGenerate30Scenes={handleGenerate30Scenes}
            onResetSingleScene={handleResetSingleScene}
            onLike={handleLike}
            onCelebrateParty={handleCelebrateParty}
            onOpenSeo={() => setSeoOpen(true)}
            onDownloadVideo={handleDownloadVideo}
            onToggleSpeakScript={handleToggleSpeak}
            onCopyScript={handleCopyScript}
            gincanaMode={gincanaMode}
            mysteryRevealed={mysteryRevealed}
            beforeAfterRatio={beforeAfterRatio}
            paradeTrophyAwarded={paradeTrophyAwarded}
            onChangeGincanaMode={handleChangeGincanaMode}
            onRevealMystery={() => {
              setMysteryRevealed(true);
              playRewardFanfare(config.music);
              triggerCelebration(
                'Cabelo Misterioso Revelado!',
                'Que surpresa divertida! Todo mundo acertou?',
                3,
                true
              );
              applyRewardDelta((prev) => ({ ...prev, stars: prev.stars + 3 }));
            }}
            onHideMystery={() => {
              const chosenStyle =
                HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)];
              updateConfig({ style: chosenStyle.id }, true);
              setMysteryRevealed(false);
            }}
            onChangeBeforeAfter={(ratio) => setBeforeAfterRatio(ratio)}
            onAwardParadeTrophy={() => {
              setParadeTrophyAwarded(true);
              playRewardFanfare(config.music);
              triggerCelebration(
                'Troféu do Desfile Entregue!',
                'Competição segura: todos os estilos brilharam até o final!',
                5,
                true
              );
              applyRewardDelta((prev) => ({ ...prev, stars: prev.stars + 5 }));
            }}
            onRaffleApply={handleRaffleApply}
            onNextScene={() => {
              const next = (activeSceneIndex + 1) % scenes.length;
              setActiveSceneIndex(next);
              setParadeTrophyAwarded(false);
              playPopSound(config.music, 1.15);
            }}
            onCheerBattle={(winnerTitle) => {
              playRewardFanfare(config.music);
              triggerCelebration(
                winnerTitle,
                'Na gincana segura todo mundo ganha aplausos!',
                2,
                true
              );
              applyRewardDelta((prev) => ({ ...prev, stars: prev.stars + 2 }));
            }}
          />

          <ControlSidebar
            config={config}
            searchQuery={searchQuery}
            onUpdate={updateConfig}
            onSelectPreset={handleSelectPreset}
          />
        </div>
      </main>

      <RewardsModal
        open={rewardsOpen}
        rewardState={rewards}
        onClose={() => setRewardsOpen(false)}
        onStickerTap={(st) => {
          playRewardFanfare(config.music);
          triggerCelebration(st.title, st.description, 0, true);
        }}
        onResetRewards={() => {
          setRewards(INITIAL_REWARDS);
          setRewardsOpen(false);
        }}
      />

      <SeoThumbnailModal
        open={seoOpen}
        config={config}
        stamps={stamps}
        strandCount={strands.length}
        scenes={scenes}
        onClose={() => setSeoOpen(false)}
        onApplyVideoTitle={(newTitle) => {
          updateConfig({ title: newTitle }, false);
          setStatusMessage('Título aplicado na cena!');
        }}
        onThumbnailDownloaded={() => {
          playRewardFanfare(config.music);
          triggerCelebration(
            'Capa do YouTube Baixada!',
            'Thumbnail 1280×720 pronta para o canal!',
            15,
            true
          );
          applyRewardDelta((prev) => ({
            ...prev,
            stars: prev.stars + 15,
          }));
        }}
      />

      <RewardCelebration
        banner={celebrationBanner}
        confettiKey={confettiKey}
        onDismiss={() => setCelebrationBanner(null)}
      />
    </div>
  );
}
