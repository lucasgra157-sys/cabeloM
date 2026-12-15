export type HairStyleId =
  | 'spiky'
  | 'curly'
  | 'pigtails'
  | 'mohawk'
  | 'rainbow'
  | 'balls'
  | 'buns'
  | 'afro'
  | 'springs'
  | 'crown'
  | 'tentacles'
  | 'icecream'
  | 'fire'
  | 'mermaid'
  | 'cactus'
  | 'heart'
  | 'braid_crown'
  | 'donut'
  | 'pineapple'
  | 'tornado'
  | 'butterfly'
  | 'bob'
  | 'pompadour'
  | 'galaxy';

export type CharacterId =
  | 'leo'
  | 'mila'
  | 'bibi'
  | 'dino'
  | 'neko'
  | 'robot'
  | 'unicorn'
  | 'alien'
  | 'pirate'
  | 'astronaut'
  | 'panda'
  | 'frog'
  | 'bunny'
  | 'superhero'
  | 'chef'
  | 'wizard'
  | 'fox'
  | 'bear'
  | 'mermaid_kid'
  | 'detective';

export type ScenarioId =
  | 'wood'
  | 'space'
  | 'ocean'
  | 'forest'
  | 'party'
  | 'rainbow_room'
  | 'candy'
  | 'circus'
  | 'dino_park'
  | 'snow';

export type AccessoryId =
  | 'none'
  | 'bow'
  | 'crown'
  | 'party_hat'
  | 'star_clip'
  | 'headphones';

export type FacialHairId = 'none' | 'mustache' | 'beard' | 'beard_mustache';

export type FormatId = 'hor' | 'ver' | 'sq';

export type CanvasToolMode = 'tickle' | 'stamp_ball' | 'stamp_star';

export interface ClayStamp {
  id: string;
  nx: number; // normalized relative to card center R (-2.6..2.6)
  ny: number;
  kind: 'ball' | 'star';
  color: string;
  size: number;
}

export interface EpisodeConfig {
  style: HairStyleId;
  character: CharacterId;
  scenario: ScenarioId;
  accessory: AccessoryId;
  facialHair: FacialHairId;
  color: number; // -1 = rainbow/multicolor
  skin: number;
  shirt: number;
  glasses: boolean;
  count: number;
  speed: number;
  fmt: FormatId;
  music: boolean;
  title: string;
  endText: string;
  seed: number;
}

export interface SceneItem {
  id: string;
  config: EpisodeConfig;
  stamps: ClayStamp[];
}

export interface HairStyleInfo {
  id: HairStyleId;
  name: string;
  shortDesc: string;
  scriptLine: string;
  badgeColor: string;
}

export interface CharacterInfo {
  id: CharacterId;
  name: string;
  role: string;
  defaultSkin: number;
  defaultShirt: number;
  accentColor: string;
}

export interface ScenarioInfo {
  id: ScenarioId;
  name: string;
  shortDesc: string;
  bgPreview: string;
}

export interface PresetEpisode {
  id: string;
  title: string;
  channelNote: string;
  durationLabel: string;
  viewsLabel: string;
  config: Partial<EpisodeConfig>;
}

export interface StickerReward {
  id: string;
  title: string;
  description: string;
  requiredStars: number;
  color: string;
  iconKey:
    | 'scissors'
    | 'clay'
    | 'youtube'
    | 'rainbow'
    | 'dino'
    | 'rocket'
    | 'crown'
    | 'trophy';
}

export interface ChallengeItem {
  id: string;
  title: string;
  starsReward: number;
  check: (state: {
    episodesWatched: number;
    videosRecorded: number;
    ticklesCount: number;
    stampsPlaced: number;
    testedStyles: string[];
    testedScenarios: string[];
    testedCharacters: string[];
  }) => boolean;
}

export interface RewardState {
  stars: number;
  episodesWatched: number;
  videosRecorded: number;
  ticklesCount: number;
  stampsPlaced: number;
  likesGiven: number;
  testedStyles: string[];
  testedScenarios: string[];
  testedCharacters: string[];
  unlockedStickers: string[];
  completedChallenges: string[];
}

export interface FloatingBurst {
  id: number;
  x: number;
  y: number;
  label: string;
  color: string;
}
