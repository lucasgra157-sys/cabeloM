import React from 'react';
import { CharacterId, HairStyleId, ScenarioId } from '../types/studio';

export const HairMiniSvg: React.FC<{ styleId: HairStyleId; color?: string }> = ({
  styleId,
  color = '#ff6fae',
}) => {
  return (
    <svg viewBox="0 0 64 56" className="w-12 h-11 shrink-0" aria-hidden="true">
      {/* Hair behind/above head */}
      {styleId === 'spiky' && (
        <g stroke="#222" strokeWidth="2" strokeLinejoin="round" fill={color}>
          <path d="M16 32 L10 14 L24 22 L28 6 L36 20 L48 8 L46 24 L56 18 L48 34 Z" />
        </g>
      )}
      {styleId === 'curly' && (
        <g fill={color} stroke="#222" strokeWidth="2">
          <circle cx="18" cy="24" r="8" />
          <circle cx="27" cy="15" r="8" />
          <circle cx="38" cy="15" r="8" />
          <circle cx="46" cy="24" r="8" />
        </g>
      )}
      {styleId === 'pigtails' && (
        <g fill={color} stroke="#222" strokeWidth="2">
          <path d="M16 26 C8 28 8 44 14 48 C18 46 20 34 20 28 Z" />
          <path d="M48 26 C56 28 56 44 50 48 C46 46 44 34 44 28 Z" />
          <path d="M18 28 Q32 14 46 28" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'mohawk' && (
        <g fill={color} stroke="#222" strokeWidth="2" strokeLinejoin="round">
          <path d="M26 24 L25 8 L32 14 L36 4 L40 16 L43 10 L39 24 Z" />
        </g>
      )}
      {styleId === 'rainbow' && (
        <g stroke="#222" strokeWidth="1.5" strokeLinecap="round">
          <line x1="20" y1="26" x2="10" y2="14" stroke="#ff4a4a" strokeWidth="5" />
          <line x1="25" y1="22" x2="20" y2="8" stroke="#ffd21f" strokeWidth="5" />
          <line x1="32" y1="20" x2="32" y2="6" stroke="#5ccf4a" strokeWidth="5" />
          <line x1="39" y1="22" x2="44" y2="8" stroke="#3aa7ff" strokeWidth="5" />
          <line x1="44" y1="26" x2="54" y2="14" stroke="#a46bff" strokeWidth="5" />
        </g>
      )}
      {styleId === 'balls' && (
        <g fill={color} stroke="#222" strokeWidth="1.8">
          <circle cx="17" cy="24" r="6" />
          <circle cx="25" cy="14" r="6" />
          <circle cx="38" cy="14" r="6" />
          <circle cx="47" cy="24" r="6" />
          <circle cx="32" cy="10" r="6" />
        </g>
      )}
      {styleId === 'buns' && (
        <g fill={color} stroke="#222" strokeWidth="2">
          <circle cx="18" cy="16" r="8" />
          <circle cx="46" cy="16" r="8" />
          <circle cx="22" cy="21" r="2.5" fill="#ffd21f" />
          <circle cx="42" cy="21" r="2.5" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'afro' && (
        <path
          d="M14 34 C8 28 10 16 18 14 C22 6 42 6 46 14 C54 16 56 28 50 34 Z"
          fill={color}
          stroke="#222"
          strokeWidth="2"
        />
      )}
      {styleId === 'springs' && (
        <g fill="none" stroke={color} strokeWidth="4" strokeLinecap="round">
          <path d="M22 24 C16 20 26 16 20 12 C14 8 24 6 20 4" />
          <path d="M32 22 C26 18 38 14 32 10 C26 6 36 4 32 2" />
          <path d="M42 24 C36 20 48 16 42 12 C36 8 46 6 42 4" />
        </g>
      )}
      {styleId === 'crown' && (
        <g stroke="#222" strokeWidth="1.8">
          <path d="M18 26 L16 12 L26 20 L32 8 L38 20 L48 12 L46 26 Z" fill="#ffd21f" />
          <circle cx="16" cy="11" r="3" fill="#ff4a4a" />
          <circle cx="32" cy="7" r="3.5" fill="#3aa7ff" />
          <circle cx="48" cy="11" r="3" fill="#5ccf4a" />
        </g>
      )}
      {styleId === 'tentacles' && (
        <g fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
          <path d="M20 28 C12 24 8 34 10 42" />
          <path d="M26 22 C20 10 12 12 12 20" />
          <path d="M38 22 C44 10 52 12 52 20" />
          <path d="M44 28 C52 24 56 34 54 42" />
        </g>
      )}
      {styleId === 'icecream' && (
        <g stroke="#222" strokeWidth="1.8">
          <rect x="18" y="20" width="28" height="9" rx="4.5" fill={color} />
          <rect x="21" y="13" width="22" height="8" rx="4" fill="#ffd21f" />
          <rect x="25" y="7" width="14" height="7" rx="3.5" fill="#3aa7ff" />
          <circle cx="32" cy="5" r="3.5" fill="#ff3b5c" />
        </g>
      )}
      {styleId === 'fire' && (
        <g stroke="#222" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M18 28 Q16 14 23 12 Q26 18 32 4 Q38 18 42 12 Q48 16 46 28 Z" fill="#ff8a1f" />
          <path d="M25 26 Q28 14 32 10 Q36 14 39 26 Z" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'mermaid' && (
        <g fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
          <path d="M18 26 C10 30 14 40 10 48" />
          <path d="M46 26 C54 30 50 40 54 48" />
          <path d="M18 26 Q32 14 46 26" stroke={color} strokeWidth="6" />
        </g>
      )}
      {styleId === 'cactus' && (
        <g stroke="#222" strokeWidth="1.8">
          <rect x="27" y="7" width="10" height="20" rx="5" fill="#5ccf4a" />
          <path d="M27 17 H19 V11" fill="none" stroke="#5ccf4a" strokeWidth="5" strokeLinecap="round" />
          <path d="M37 15 H45 V10" fill="none" stroke="#5ccf4a" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="6" r="3.2" fill="#ff6fae" />
          <circle cx="19" cy="10" r="2.5" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'heart' && (
        <g fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
          <path d="M32 24 C24 8 12 14 20 26" />
          <path d="M32 24 C40 8 52 14 44 26" />
          <circle cx="32" cy="16" r="3.5" fill="#ffd21f" stroke="#222" strokeWidth="1.5" />
        </g>
      )}
      {styleId === 'braid_crown' && (
        <g fill={color} stroke="#222" strokeWidth="1.6">
          <circle cx="18" cy="24" r="4.5" />
          <circle cx="24" cy="18" r="4.5" />
          <circle cx="32" cy="16" r="4.5" />
          <circle cx="40" cy="18" r="4.5" />
          <circle cx="46" cy="24" r="4.5" />
        </g>
      )}
      {styleId === 'donut' && (
        <g stroke="#222" strokeWidth="2">
          <circle cx="18" cy="16" r="7.5" fill={color} />
          <circle cx="18" cy="16" r="2.5" fill="#fff" />
          <circle cx="46" cy="16" r="7.5" fill={color} />
          <circle cx="46" cy="16" r="2.5" fill="#fff" />
        </g>
      )}
      {styleId === 'pineapple' && (
        <g stroke="#222" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M26 14 L20 4 L29 10 L32 2 L35 10 L44 4 L38 14 Z" fill="#5ccf4a" />
          <rect x="20" y="13" width="24" height="14" rx="6" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'tornado' && (
        <g stroke="#222" strokeWidth="1.8">
          <rect x="17" y="21" width="30" height="7" rx="3.5" fill={color} />
          <rect x="21" y="15" width="22" height="7" rx="3.5" fill={color} />
          <rect x="25" y="9" width="14" height="7" rx="3.5" fill={color} />
          <circle cx="32" cy="5" r="3" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'butterfly' && (
        <g stroke="#222" strokeWidth="1.8">
          <path d="M31 24 C16 6 8 18 22 28 Z" fill={color} />
          <path d="M33 24 C48 6 56 18 42 28 Z" fill={color} />
          <circle cx="21" cy="18" r="3" fill="#ffd21f" />
          <circle cx="43" cy="18" r="3" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'bob' && (
        <g stroke="#222" strokeWidth="2">
          <path d="M14 38 C14 14 50 14 50 38 L44 38 L44 26 L20 26 L20 38 Z" fill={color} />
        </g>
      )}
      {styleId === 'pompadour' && (
        <g stroke="#222" strokeWidth="2" strokeLinejoin="round">
          <path d="M18 28 C14 14 34 4 48 14 C52 18 46 26 38 24 C30 22 24 28 18 28 Z" fill={color} />
        </g>
      )}
      {styleId === 'galaxy' && (
        <g stroke="#222" strokeWidth="1.6">
          <ellipse cx="32" cy="20" rx="22" ry="7" fill="none" stroke="#ffd21f" strokeWidth="3.5" transform="rotate(-10 32 20)" />
          <circle cx="32" cy="12" r="5" fill={color} />
          <circle cx="15" cy="18" r="4" fill="#ff6fae" />
          <circle cx="49" cy="16" r="4.5" fill="#3aa7ff" />
        </g>
      )}
      {styleId === 'spaghetti' && (
        <g stroke="#222" strokeWidth="1.6" strokeLinecap="round">
          <path d="M18 32 Q12 14 24 12 Q32 6 40 12 Q52 14 46 32" fill="none" stroke="#fbbf24" strokeWidth="5" />
          <path d="M22 22 Q32 14 42 22" fill="none" stroke="#ef4444" strokeWidth="4" />
          <circle cx="26" cy="14" r="3.5" fill="#9a6236" />
          <circle cx="38" cy="14" r="3.5" fill="#9a6236" />
        </g>
      )}
      {styleId === 'popcorn' && (
        <g stroke="#222" strokeWidth="1.6">
          <rect x="21" y="18" width="22" height="10" rx="2" fill="#ef4444" />
          <line x1="28" y1="18" x2="28" y2="28" stroke="#fff" strokeWidth="3" />
          <line x1="36" y1="18" x2="36" y2="28" stroke="#fff" strokeWidth="3" />
          <circle cx="23" cy="13" r="4.5" fill="#fffbeb" />
          <circle cx="32" cy="10" r="5" fill="#fef08a" />
          <circle cx="41" cy="13" r="4.5" fill="#fffbeb" />
        </g>
      )}
      {styleId === 'cotton_candy' && (
        <g stroke="#222" strokeWidth="1.6">
          <circle cx="22" cy="18" r="7" fill="#ff6fae" />
          <circle cx="42" cy="18" r="7" fill="#7dd3fc" />
          <circle cx="32" cy="12" r="8.5" fill="#f472b6" />
        </g>
      )}
      {styleId === 'christmas_tree' && (
        <g stroke="#222" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="16,26 32,7 48,26" fill="#22c55e" />
          <circle cx="26" cy="21" r="2.2" fill="#ef4444" />
          <circle cx="38" cy="21" r="2.2" fill="#3aa7ff" />
          <circle cx="32" cy="6" r="3.5" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'bird_nest' && (
        <g stroke="#222" strokeWidth="1.6">
          <ellipse cx="32" cy="21" rx="14" ry="6" fill="#9a6236" />
          <circle cx="32" cy="14" r="5.5" fill="#38bdf8" />
          <polygon points="36,13 42,15 36,17" fill="#ff8a1f" />
        </g>
      )}
      {styleId === 'volcano' && (
        <g stroke="#222" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="17,26 26,11 38,11 47,26" fill="#78350f" />
          <path d="M27 11 Q32 3 37 11" fill="none" stroke="#ff8a1f" strokeWidth="3.5" />
          <circle cx="25" cy="6" r="2.5" fill="#ef4444" />
          <circle cx="39" cy="5" r="2.5" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'jelly' && (
        <g stroke="#222" strokeWidth="1.6">
          <path d="M18 26 Q20 11 32 10 Q44 11 46 26 Z" fill="#ff4a6e" />
          <circle cx="32" cy="8" r="3" fill="#ef4444" />
        </g>
      )}
      {styleId === 'cupcake' && (
        <g stroke="#222" strokeWidth="1.6">
          <rect x="20" y="19" width="24" height="8" rx="2" fill="#f472b6" />
          <ellipse cx="32" cy="16" rx="13" ry="6" fill={color} />
          <circle cx="32" cy="8" r="3.2" fill="#ef4444" />
        </g>
      )}
      {styleId === 'invisible' && (
        <g stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="3 2.5" fill="none">
          <path d="M16 26 Q20 7 32 9 Q44 7 48 26" />
          <circle cx="22" cy="11" r="2" fill="#fde047" stroke="none" />
          <circle cx="42" cy="11" r="2" fill="#67e8f9" stroke="none" />
        </g>
      )}
      {styleId === 'watermelon' && (
        <g stroke="#222" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="16,25 32,6 48,25" fill="#22c55e" />
          <polygon points="20,24 32,10 44,24" fill="#ef4444" />
          <circle cx="29" cy="20" r="1.2" fill="#1e293b" stroke="none" />
          <circle cx="35" cy="20" r="1.2" fill="#1e293b" stroke="none" />
        </g>
      )}
      {styleId === 'cloud_rain' && (
        <g stroke="#222" strokeWidth="1.5">
          <circle cx="23" cy="17" r="6" fill="#fff" />
          <circle cx="32" cy="13" r="7" fill="#fff" />
          <circle cx="41" cy="17" r="6" fill="#fff" />
          <line x1="18" y1="24" x2="18" y2="30" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="46" y1="24" x2="46" y2="30" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'mushroom' && (
        <g stroke="#222" strokeWidth="1.6">
          <rect x="27" y="18" width="10" height="9" fill="#fef3c7" />
          <path d="M14 20 Q32 2 50 20 Z" fill="#ef4444" />
          <circle cx="25" cy="14" r="2.5" fill="#fff" stroke="none" />
          <circle cx="38" cy="15" r="2.5" fill="#fff" stroke="none" />
        </g>
      )}
      {styleId === 'pizza' && (
        <g stroke="#222" strokeWidth="1.6" strokeLinejoin="round">
          <polygon points="16,25 32,7 48,25" fill="#f59e0b" />
          <polygon points="20,24 32,11 44,24" fill="#fde047" />
          <circle cx="29" cy="20" r="2.4" fill="#ef4444" />
          <circle cx="35" cy="19" r="2.2" fill="#ef4444" />
        </g>
      )}
      {styleId === 'rocket_clay' && (
        <g stroke="#222" strokeWidth="1.6">
          <rect x="26" y="10" width="12" height="16" rx="4" fill="#f8fafc" />
          <polygon points="25,11 32,2 39,11" fill="#ef4444" />
          <circle cx="32" cy="17" r="3" fill="#38bdf8" />
        </g>
      )}
      {styleId === 'sunflower' && (
        <g stroke="#222" strokeWidth="1.5">
          <circle cx="20" cy="16" r="5" fill="#ffd21f" />
          <circle cx="26" cy="9" r="5" fill="#ffd21f" />
          <circle cx="38" cy="9" r="5" fill="#ffd21f" />
          <circle cx="44" cy="16" r="5" fill="#ffd21f" />
          <circle cx="32" cy="16" r="6.5" fill="#78350f" />
        </g>
      )}
      {styleId === 'music_notes' && (
        <g stroke="#222" strokeWidth="1.6" fill={color}>
          <circle cx="22" cy="19" r="4" />
          <path d="M26 19 V8 L32 10" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="17" r="4" fill="#a46bff" />
          <path d="M44 17 V6 L50 8" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'balloon_bunch' && (
        <g stroke="#222" strokeWidth="1.5">
          <circle cx="21" cy="14" r="5.5" fill="#ff4a6e" />
          <circle cx="32" cy="9" r="6" fill="#ffd21f" />
          <circle cx="43" cy="14" r="5.5" fill="#3aa7ff" />
        </g>
      )}
      {styleId === 'honeycomb' && (
        <g stroke="#222" strokeWidth="1.5">
          <circle cx="25" cy="18" r="5" fill="#ffd21f" />
          <circle cx="39" cy="18" r="5" fill="#f59e0b" />
          <circle cx="32" cy="11" r="5" fill="#ffd21f" />
          <circle cx="44" cy="9" r="3" fill="#1e293b" />
        </g>
      )}
      {styleId === 'lego_blocks' && (
        <g stroke="#222" strokeWidth="1.6">
          <rect x="17" y="18" width="14" height="8" rx="1.5" fill="#ef4444" />
          <rect x="33" y="18" width="14" height="8" rx="1.5" fill="#3aa7ff" />
          <rect x="24" y="10" width="16" height="8" rx="1.5" fill="#ffd21f" />
        </g>
      )}
      {styleId === 'snail_shell' && (
        <g stroke="#222" strokeWidth="1.8" fill="none">
          <circle cx="32" cy="15" r="9.5" fill={color} />
          <path d="M32 15 m-4 0 a 4 4 0 1 0 8 0 a 2 2 0 1 0 -4 0" />
          <circle cx="20" cy="14" r="2.2" fill="#fef08a" />
          <circle cx="44" cy="14" r="2.2" fill="#fef08a" />
        </g>
      )}

      {/* Simple friendly head */}
      <circle cx="32" cy="36" r="14" fill="#f6d2a8" stroke="#222" strokeWidth="2" />
      <circle cx="27" cy="35" r="2" fill="#222" />
      <circle cx="37" cy="35" r="2" fill="#222" />
      <path d="M28 40 Q32 44 36 40" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export const CharacterMiniSvg: React.FC<{ charId: CharacterId }> = ({ charId }) => {
  const skinMap: Record<CharacterId, string> = {
    leo: '#f6d2a8',
    mila: '#e8b184',
    bibi: '#fde0c5',
    dino: '#9be870',
    neko: '#fde0c5',
    robot: '#b8d8ff',
    unicorn: '#f4c2ff',
    alien: '#9be870',
    pirate: '#e8b184',
    astronaut: '#f6d2a8',
    panda: '#fde0c5',
    frog: '#9be870',
    bunny: '#fde0c5',
    superhero: '#c98a5b',
    chef: '#f6d2a8',
    wizard: '#fde0c5',
    fox: '#ffae63',
    bear: '#c98a5b',
    mermaid_kid: '#99f6e4',
    detective: '#e8b184',
    capybara: '#c68642',
    macaw: '#38bdf8',
    boto: '#f9a8d4',
    toucan: '#334155',
  };
  const skin = skinMap[charId];
  return (
    <svg viewBox="0 0 64 56" className="w-12 h-11 shrink-0" aria-hidden="true">
      {(charId === 'neko' || charId === 'fox') && (
        <g fill={skin} stroke="#222" strokeWidth="2">
          <polygon points="18,22 14,8 28,16" />
          <polygon points="46,22 50,8 36,16" />
        </g>
      )}
      {charId === 'panda' && (
        <g fill="#1e293b" stroke="#222" strokeWidth="2">
          <circle cx="19" cy="17" r="6" />
          <circle cx="45" cy="17" r="6" />
        </g>
      )}
      {charId === 'bear' && (
        <g fill={skin} stroke="#222" strokeWidth="2">
          <circle cx="19" cy="17" r="6" />
          <circle cx="45" cy="17" r="6" />
          <circle cx="19" cy="17" r="2.8" fill="#fde68a" stroke="none" />
          <circle cx="45" cy="17" r="2.8" fill="#fde68a" stroke="none" />
        </g>
      )}
      {charId === 'bunny' && (
        <g fill={skin} stroke="#222" strokeWidth="2">
          <ellipse cx="24" cy="12" rx="4.5" ry="10" transform="rotate(-8 24 12)" />
          <ellipse cx="40" cy="12" rx="4.5" ry="10" transform="rotate(8 40 12)" />
        </g>
      )}
      {charId === 'unicorn' && (
        <polygon points="28,18 32,3 36,18" fill="#ffd21f" stroke="#222" strokeWidth="2" />
      )}
      {charId === 'alien' && (
        <g stroke="#222" strokeWidth="2">
          <line x1="20" y1="20" x2="12" y2="10" />
          <circle cx="12" cy="10" r="3.5" fill="#ffd21f" />
          <line x1="44" y1="20" x2="52" y2="10" />
          <circle cx="52" cy="10" r="3.5" fill="#ffd21f" />
        </g>
      )}
      {charId === 'frog' && (
        <g fill={skin} stroke="#222" strokeWidth="2">
          <circle cx="24" cy="17" r="5.5" />
          <circle cx="40" cy="17" r="5.5" />
        </g>
      )}
      {charId === 'mermaid_kid' && (
        <g fill="#26d0ce" stroke="#222" strokeWidth="1.8">
          <ellipse cx="16" cy="30" rx="4" ry="6" transform="rotate(18 16 30)" />
          <ellipse cx="48" cy="30" rx="4" ry="6" transform="rotate(-18 48 30)" />
        </g>
      )}
      {charId === 'capybara' && (
        <g fill="#c68642" stroke="#222" strokeWidth="2">
          <ellipse cx="20" cy="18" rx="4" ry="5" />
          <ellipse cx="44" cy="18" rx="4" ry="5" />
        </g>
      )}
      {charId === 'macaw' && (
        <g stroke="#222" strokeWidth="1.6">
          <ellipse cx="16" cy="27" rx="4" ry="2.8" fill="#ffd21f" />
          <ellipse cx="48" cy="27" rx="4" ry="2.8" fill="#ffd21f" />
        </g>
      )}
      {charId === 'boto' && (
        <g fill="#f9a8d4" stroke="#222" strokeWidth="1.8">
          <ellipse cx="15" cy="33" rx="4.5" ry="2.6" transform="rotate(25 15 33)" />
          <ellipse cx="49" cy="33" rx="4.5" ry="2.6" transform="rotate(-25 49 33)" />
        </g>
      )}

      {charId === 'robot' ? (
        <rect x="16" y="14" width="32" height="30" rx="8" fill={skin} stroke="#222" strokeWidth="2" />
      ) : (
        <circle cx="32" cy="30" r="16" fill={skin} stroke="#222" strokeWidth="2" />
      )}

      {charId === 'astronaut' && (
        <circle cx="32" cy="30" r="18.5" fill="none" stroke="#94a3b8" strokeWidth="3" />
      )}
      {charId === 'superhero' && (
        <rect x="18" y="25" width="28" height="8" rx="4" fill="#ff4a4a" stroke="#222" strokeWidth="1.6" />
      )}
      {charId === 'panda' && (
        <g fill="#1e293b">
          <ellipse cx="26" cy="29" rx="4" ry="5" />
          <ellipse cx="38" cy="29" rx="4" ry="5" />
        </g>
      )}
      {charId === 'bear' && (
        <ellipse cx="32" cy="36" rx="7" ry="5" fill="#fef3c7" />
      )}
      {charId === 'fox' && (
        <g fill="#fff7ed">
          <ellipse cx="22" cy="35" rx="5" ry="3.5" />
          <ellipse cx="42" cy="35" rx="5" ry="3.5" />
        </g>
      )}
      {charId === 'wizard' && (
        <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
          <line x1="23" y1="24" x2="29" y2="22" />
          <line x1="35" y1="22" x2="41" y2="24" />
        </g>
      )}
      {charId === 'macaw' && (
        <g fill="#f8fafc">
          <ellipse cx="26" cy="29" rx="5.5" ry="5" />
          <ellipse cx="38" cy="29" rx="5.5" ry="5" />
        </g>
      )}
      {charId === 'toucan' && (
        <g>
          <path d="M22 39 Q32 48 42 39" fill="#fde047" />
          <circle cx="26" cy="29" r="4.5" fill="#38bdf8" />
          <circle cx="38" cy="29" r="4.5" fill="#38bdf8" />
        </g>
      )}
      {charId === 'capybara' && (
        <ellipse cx="32" cy="36" rx="8" ry="5" fill="#92400e" />
      )}

      <circle
        cx="26"
        cy={charId === 'frog' ? '17' : '29'}
        r="2.5"
        fill={charId === 'robot' ? '#0284c7' : charId === 'panda' ? '#fff' : '#222'}
      />
      <circle
        cx="38"
        cy={charId === 'frog' ? '17' : '29'}
        r="2.5"
        fill={charId === 'robot' ? '#0284c7' : charId === 'panda' ? '#fff' : '#222'}
      />

      {charId === 'detective' && (
        <circle cx="38" cy="29" r="5" fill="none" stroke="#ffd21f" strokeWidth="2" />
      )}
      {charId === 'chef' && (
        <g fill="#ff4a4a">
          <circle cx="32" cy="46" r="3" />
        </g>
      )}
      {charId === 'pirate' && (
        <g>
          <line x1="17" y1="23" x2="46" y2="33" stroke="#1e293b" strokeWidth="2" />
          <circle cx="26" cy="29" r="4.5" fill="#0f172a" />
        </g>
      )}
      {charId === 'leo' && (
        <g fill="#b45309">
          <circle cx="22" cy="34" r="1.2" />
          <circle cx="42" cy="34" r="1.2" />
        </g>
      )}
      {(charId === 'mila' || charId === 'bibi' || charId === 'bunny' || charId === 'mermaid_kid') && (
        <g fill="#ff6fae" opacity="0.55">
          <circle cx="22" cy="34" r="3" />
          <circle cx="42" cy="34" r="3" />
        </g>
      )}
      {charId === 'dino' && (
        <g fill="#2f9e44">
          <circle cx="21" cy="24" r="2" />
          <circle cx="43" cy="24" r="2" />
        </g>
      )}
      {charId === 'toucan' ? (
        <path d="M30 33 Q40 31 44 38 Q35 41 29 38 Z" fill="#ff8a1f" stroke="#222" strokeWidth="1.6" />
      ) : charId === 'macaw' ? (
        <polygon points="29,33 35,33 32,39" fill="#ffd21f" stroke="#222" strokeWidth="1.5" />
      ) : (
        <path d="M27 36 Q32 41 37 36" fill="none" stroke="#222" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const ScenarioMiniSvg: React.FC<{ scenarioId: ScenarioId }> = ({ scenarioId }) => {
  if (scenarioId === 'wood') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0 border border-black/10" aria-hidden="true">
        <rect width="64" height="44" fill="#d9a869" />
        <line x1="0" y1="15" x2="64" y2="15" stroke="#9a6236" strokeWidth="1.5" />
        <line x1="0" y1="30" x2="64" y2="30" stroke="#9a6236" strokeWidth="1.5" />
        <circle cx="14" cy="22" r="7" fill="#4fc22f" />
        <circle cx="14" cy="22" r="3.5" fill="#ff6fae" />
      </svg>
    );
  }
  if (scenarioId === 'space') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#1b1f4b" />
        <circle cx="20" cy="18" r="7" fill="#ff8a1f" />
        <ellipse cx="20" cy="18" rx="13" ry="3.5" fill="none" stroke="#ffd21f" strokeWidth="2" transform="rotate(-18 20 18)" />
        <circle cx="48" cy="12" r="5" fill="#fef08a" />
        <circle cx="42" cy="32" r="1.5" fill="#fff" />
        <circle cx="12" cy="34" r="1.5" fill="#ffd21f" />
      </svg>
    );
  }
  if (scenarioId === 'ocean') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#0284c7" />
        <path d="M0 36 Q32 30 64 36 L64 44 L0 44 Z" fill="#f6d28b" />
        <circle cx="18" cy="18" r="4" fill="rgba(255,255,255,0.45)" stroke="#fff" strokeWidth="1" />
        <circle cx="46" cy="12" r="3" fill="rgba(255,255,255,0.45)" stroke="#fff" strokeWidth="1" />
      </svg>
    );
  }
  if (scenarioId === 'forest') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#7dd3fc" />
        <circle cx="12" cy="11" r="5" fill="#ffd21f" />
        <ellipse cx="32" cy="40" rx="36" ry="14" fill="#4ade80" />
        <circle cx="48" cy="30" r="4" fill="#ff6fae" />
      </svg>
    );
  }
  if (scenarioId === 'party') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#ffe4f2" />
        <polygon points="0,0 16,0 8,10" fill="#ff4a4a" />
        <polygon points="16,0 32,0 24,10" fill="#ffd21f" />
        <polygon points="32,0 48,0 40,10" fill="#3aa7ff" />
        <polygon points="48,0 64,0 56,10" fill="#5ccf4a" />
        <ellipse cx="16" cy="27" rx="6" ry="8" fill="#ff6fae" />
        <ellipse cx="48" cy="25" rx="6" ry="8" fill="#a46bff" />
      </svg>
    );
  }
  if (scenarioId === 'candy') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#fbcfe8" />
        <line x1="16" y1="20" x2="16" y2="44" stroke="#fff" strokeWidth="3" />
        <circle cx="16" cy="18" r="7" fill="#ff4a6e" />
        <line x1="48" y1="22" x2="48" y2="44" stroke="#fff" strokeWidth="3" />
        <circle cx="48" cy="19" r="6" fill="#a46bff" />
      </svg>
    );
  }
  if (scenarioId === 'circus') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="16" height="44" x="0" fill="#ef4444" />
        <rect width="16" height="44" x="16" fill="#fef3c7" />
        <rect width="16" height="44" x="32" fill="#ef4444" />
        <rect width="16" height="44" x="48" fill="#fef3c7" />
        <ellipse cx="32" cy="42" rx="28" ry="8" fill="#fde047" />
      </svg>
    );
  }
  if (scenarioId === 'dino_park') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
        <rect width="64" height="44" fill="#fdba74" />
        <polygon points="8,36 16,18 22,18 30,36" fill="#78350f" />
        <circle cx="19" cy="12" r="3" fill="#ff8a1f" />
        <rect y="34" width="64" height="10" fill="#22c55e" />
      </svg>
    );
  }
  if (scenarioId === 'snow') {
    return (
      <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0 border border-slate-200" aria-hidden="true">
        <rect width="64" height="44" fill="#38bdf8" />
        <ellipse cx="32" cy="42" rx="34" ry="12" fill="#fff" />
        <circle cx="16" cy="12" r="2.5" fill="#fff" />
        <circle cx="46" cy="16" r="2" fill="#fff" />
        <circle cx="30" cy="8" r="2" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 44" className="w-14 h-10 rounded-lg shrink-0" aria-hidden="true">
      <rect width="64" height="44" fill="#e0f2fe" />
      <path d="M8 40 A24 24 0 0 1 56 40" fill="none" stroke="#ff4a4a" strokeWidth="4" />
      <path d="M13 40 A19 19 0 0 1 51 40" fill="none" stroke="#ffd21f" strokeWidth="4" />
      <path d="M18 40 A14 14 0 0 1 46 40" fill="none" stroke="#3aa7ff" strokeWidth="4" />
    </svg>
  );
};
