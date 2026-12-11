export interface KeyEntry { code: string; value: string }

/** Replaces each name, size, wallet and time with a code name. The same value always gets the same code name. */
export declare function mask(text: string): { masked: string; key: KeyEntry[] };
/** Puts the real values back. It leaves a code name that is not in the key. */
export declare function unmask(text: string, key: KeyEntry[]): string;
