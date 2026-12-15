export const ACCOUNT_TYPES = ["Admin", "Regular User", "Client"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

// UI choices only. These are not persisted as auth roles or permissions.
export const BUSINESS_ROLE_OPTIONS = [
    "Admin",
    "Manager",
    "Sales Representative",
    "Employee",
    "Affiliate Marketer",
    "Client",
] as const;

export const EMPLOYEE_CATEGORIES = [
    "Graphic Designer",
    "UI/UX Designer",
    "Web Developer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "DevOps Engineer",
    "System Administrator",
    "Network Administrator",
    "Cybersecurity Specialist",
    "Social Media Manager",
    "Digital Marketing Specialist",
    "SEO Specialist",
    "Content Writer",
    "Branding Specialist",
    "AI Automation Specialist",
    "Accountant",
    "Finance",
    "Project Coordinator",
    "Customer Support",
    "Sales & Business Development",
    "HR",
    "Other / Custom",
] as const;

export const ADMIN_SPECIALIZATIONS = [
    "General Administration",
    "Technical Administration",
    "Web Development Administration",
    "Graphic Design Administration",
    "Social Media Administration",
    "Marketing Administration",
    "Customer Support Administration",
    "Finance Administration",
    "IT & Infrastructure Administration",
    "Cybersecurity Administration",
    "Custom",
] as const;
