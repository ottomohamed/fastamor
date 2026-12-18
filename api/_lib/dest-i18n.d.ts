export function localizeDest<T>(d: T): T & { image_credit?: { src: string; author: string; license: string; page: string } };
export function destTitle(name: string, country: string | undefined, guide: string, lang: string): string;
