import { IntlMessageFormat } from "intl-messageformat";
import type { ReactNode } from "react";

import englishMessages from "../../../messages/en.json";

type Catalogue = Record<string, unknown>;
export type TranslateValues = Record<string, string | number | Date | bigint | boolean | null | undefined>;
type RichValue = string | number | Date | bigint | boolean | null | undefined | ((chunks: Array<string | ReactNode>) => string | ReactNode);
export type Translate = ((key: string, values?: TranslateValues) => string) & {
  raw: (key: string) => string;
  has: (key: string) => boolean;
  rich: (key: string, values?: Record<string, RichValue>) => ReactNode;
  markup: (key: string, values?: Record<string, (chunks: string[]) => string>) => string;
};

const catalogue = englishMessages as Catalogue;
const formatterCache = new Map<string, IntlMessageFormat>();
const translatorCache = new Map<string, Translate>();

function lookup(namespace: string, key: string): unknown {
  let value: unknown = catalogue;
  for (const part of `${namespace}.${key}`.split(".")) {
    if (typeof value !== "object" || value === null || !(part in value)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

function getFormatter(namespace: string, key: string, message: string): IntlMessageFormat {
  const id = `${namespace}.${key}`;
  let formatter = formatterCache.get(id);
  if (!formatter) {
    formatter = new IntlMessageFormat(message, "en-US");
    formatterCache.set(id, formatter);
  }
  return formatter;
}

function createEnglishTranslator(namespace: string): Translate {
  const translate = ((key: string, values?: TranslateValues) => {
    const message = lookup(namespace, key);
    if (typeof message !== "string") return key;
    return String(getFormatter(namespace, key, message).format(values));
  }) as Translate;

  translate.raw = (key) => {
    const message = lookup(namespace, key);
    return typeof message === "string" ? message : key;
  };
  translate.has = (key) => typeof lookup(namespace, key) === "string";
  translate.rich = (key, values) => {
    const message = lookup(namespace, key);
    if (typeof message !== "string") return key;
    const formatter = getFormatter(namespace, key, message);
    return formatter.format(values as never) as ReactNode;
  };
  translate.markup = (key, values) => {
    const message = lookup(namespace, key);
    if (typeof message !== "string") return key;
    return String(getFormatter(namespace, key, message).format(values as never));
  };

  return translate;
}

/** English-only message lookup for server and client components. */
export function getEnglish(namespace: string): Translate {
  let translator = translatorCache.get(namespace);
  if (!translator) {
    translator = createEnglishTranslator(namespace);
    translatorCache.set(namespace, translator);
  }
  return translator;
}

/** English-only message lookup for server code and shared utilities. */
export function getT(namespace: string): Translate {
  return getEnglish(namespace);
}

/** Locale-independent formatting helpers with fixed US English output. */
const englishFormatter = {
  number: (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat("en-US", options).format(value),
  dateTime: (value: Date, options?: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", options).format(value),
};

export function getEnglishFormatter() {
  return englishFormatter;
}
