export const HOME_FIRST_LOAD_JS_LIMIT_KB: 116;
export const REQUIRED_NEXT_VERSION: "15.5.29";

export type FirstLoadJsSize = {
  raw: string;
  kilobytes: number;
};

export function sizeToKilobytes(value: number, unit: string): number;
export function parseSizeToken(token: string): FirstLoadJsSize;
export function parseHomeFirstLoadJs(buildOutput: string): FirstLoadJsSize;
export function homeFirstLoadJsExceedsLimit(buildOutput: string, limitKb?: number): boolean;
