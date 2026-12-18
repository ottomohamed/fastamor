type Section = [string, string[]];
export const SHORTCUT_LINK: string;
export function askUrl(lang: string): string;
export const VOICE_HELP: Record<string, { title: string; intro: string; mic: Section; siri: [string, string, string[]]; address: string; copy: string; copied: string; get: string; use: Section; link: [string, string]; example: string; open: string }>;
