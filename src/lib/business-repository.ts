import type { DemoData } from "@/lib/demo-store";
import { isDemoMode } from "@/lib/business-data-mode";
import {
    readDemoData as readLocal,
    updateDemoData as updateLocal,
    resetDemoData as resetLocal,
    exportDemoData as exportLocal,
    importDemoData as importLocal,
} from "@/lib/demo-store";

export interface BusinessRepository {
    read(): Promise<DemoData>;
    update<T>(mutate: (draft: DemoData) => T | Promise<T>): Promise<T>;
    reset(): Promise<DemoData>;
    export(): Promise<string>;
    import(raw: string): Promise<DemoData>;
}

const localDemoRepository: BusinessRepository = {
    read: readLocal,
    update: updateLocal,
    reset: resetLocal,
    export: exportLocal,
    import: importLocal,
};

export function getDemoBusinessRepository(): BusinessRepository {
    if (!isDemoMode()) {
        throw new Error(
            "The local business repository is available only in demo mode.",
        );
    }
    return localDemoRepository;
}
