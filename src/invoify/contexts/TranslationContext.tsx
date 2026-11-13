import React, { createContext, useContext } from "react";

import enMessages from "@/invoify/messages/en.json";

const defaultTranslationContext = {
    _t: (key: string) => "",
};

export const TranslationContext = createContext(defaultTranslationContext);

// `useTranslation` was an identical second export of this hook, unused
// anywhere in the app.
export const useTranslationContext = () => {
    return useContext(TranslationContext);
};

type TranslationProviderProps = {
    children: React.ReactNode;
};

export const TranslationProvider = ({ children }: TranslationProviderProps) => {
    const _t = (key: string) => {
        const value = key.split(".").reduce<unknown>((node, part) =>
            node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined,
            enMessages
        );
        return typeof value === "string" ? value : key;
    };

    return (
        <TranslationContext.Provider value={{ _t }}>
            {children}
        </TranslationContext.Provider>
    );
};
