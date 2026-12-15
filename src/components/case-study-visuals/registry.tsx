import type { ComponentType } from "react";
import EcommercePaymentVisual from "./EcommercePaymentVisual";
import LogisticsSaasVisual from "./LogisticsSaasVisual";
import AccountingAutomationVisual from "./AccountingAutomationVisual";
import SeoInfrastructureVisual from "./SeoInfrastructureVisual";
import MarketingAttributionVisual from "./MarketingAttributionVisual";
import CrmConsolidationVisual from "./CrmConsolidationVisual";
import AiSupportSystemVisual from "./AiSupportSystemVisual";
import SecurityArchitectureVisual from "./SecurityArchitectureVisual";
import DevopsPipelineVisual from "./DevopsPipelineVisual";
import MobileFieldAppVisual from "./MobileFieldAppVisual";
import BrandConsolidationVisual from "./BrandConsolidationVisual";
import B2bPlatformVisual from "./B2bPlatformVisual";
import MultiLocationLeadVisual from "./MultiLocationLeadVisual";
import PerformanceConversionVisual from "./PerformanceConversionVisual";
import ClientPortalVisual from "./ClientPortalVisual";

const registry: Record<string, ComponentType> = {
    "cs-01": EcommercePaymentVisual,
    "cs-02": LogisticsSaasVisual,
    "cs-03": AccountingAutomationVisual,
    "cs-04": SeoInfrastructureVisual,
    "cs-05": MarketingAttributionVisual,
    "cs-06": CrmConsolidationVisual,
    "cs-07": AiSupportSystemVisual,
    "cs-08": SecurityArchitectureVisual,
    "cs-09": DevopsPipelineVisual,
    "cs-10": MobileFieldAppVisual,
    "cs-11": BrandConsolidationVisual,
    "cs-12": B2bPlatformVisual,
    "cs-13": MultiLocationLeadVisual,
    "cs-14": PerformanceConversionVisual,
    "cs-15": ClientPortalVisual,
};

export function getCaseStudyVisual(slug: string): ComponentType | null {
    return registry[slug] ?? null;
}
