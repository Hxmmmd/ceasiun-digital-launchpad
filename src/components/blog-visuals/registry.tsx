import type { ComponentType } from "react";
import DevOpsPipeline from "./DevOpsPipeline";
import AIAgentWorkflow from "./AIAgentWorkflow";
import AutomationComparison from "./AutomationComparison";
import SecurityLayers from "./SecurityLayers";
import ReactNativeArchitecture from "./ReactNativeArchitecture";
import ReactNativeVsFlutter from "./ReactNativeVsFlutter";
import ManagedITWorkflow from "./ManagedITWorkflow";
import InHouseVsManagedIT from "./InHouseVsManagedIT";
import ConversionFunnel from "./ConversionFunnel";
import BrandIdentitySystem from "./BrandIdentitySystem";
import CoreWebVitals from "./CoreWebVitals";
import SmallBusinessAutomations from "./SmallBusinessAutomations";
import MobileAppDecision from "./MobileAppDecision";
import WebsiteAsAsset from "./WebsiteAsAsset";
import DigitalMarketingSystem from "./DigitalMarketingSystem";
import SocialMediaOps from "./SocialMediaOps";
import DesignHierarchy from "./DesignHierarchy";
import LogoVsBrand from "./LogoVsBrand";
import WorkflowAutomation from "./WorkflowAutomation";
import DigitalSecurityFoundation from "./DigitalSecurityFoundation";
import WebsiteLifecycle from "./WebsiteLifecycle";
import ManagedServicesScope from "./ManagedServicesScope";
import AgencySelectionFramework from "./AgencySelectionFramework";
import AppCostBreakdown from "./AppCostBreakdown";
import WebsiteBuilderComparison from "./WebsiteBuilderComparison";
import EcommerceDevGuide from "./EcommerceDevGuide";

export const blogVisuals: Record<string, ComponentType> = {
    // existing
    "what-is-devops-explained": DevOpsPipeline,
    "what-are-ai-agents-business-guide": AIAgentWorkflow,
    "which-business-processes-should-you-automate-first": AutomationComparison,
    "how-to-protect-your-business-website-from-cyber-attacks": SecurityLayers,
    "what-is-react-native-business-guide": ReactNativeArchitecture,
    "react-native-vs-flutter-business-comparison": ReactNativeVsFlutter,
    "what-is-managed-it-services": ManagedITWorkflow,
    "managed-it-services-vs-in-house-it-team": InHouseVsManagedIT,
    "why-your-business-website-isnt-generating-leads": ConversionFunnel,
    "brand-identity-vs-logo-design": BrandIdentitySystem,
    // new
    "why-core-web-vitals-matter": CoreWebVitals,
    "ai-automation-for-small-business": SmallBusinessAutomations,
    "when-does-your-business-need-a-mobile-app": MobileAppDecision,
    "website-development-as-a-business-asset": WebsiteAsAsset,
    "digital-marketing-is-a-system-not-a-tactic": DigitalMarketingSystem,
    "social-media-management-is-brand-operations": SocialMediaOps,
    "graphic-design-that-makes-ideas-clear": DesignHierarchy,
    "a-logo-is-not-a-brand": LogoVsBrand,
    "turn-repetitive-work-into-a-better-system": WorkflowAutomation,
    "security-is-part-of-the-digital-foundation": DigitalSecurityFoundation,
    "a-website-is-not-done-at-launch": WebsiteLifecycle,
    "senior-technical-capability-without-the-overhead": ManagedServicesScope,
    "how-to-choose-a-web-development-company": AgencySelectionFramework,
    "how-much-does-mobile-app-development-cost": AppCostBreakdown,
    "custom-website-vs-website-builder": WebsiteBuilderComparison,
    "ecommerce-website-development-guide": EcommerceDevGuide,
};
