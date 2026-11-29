export type DemoRole =
    "Super Admin" | "Admin" | "Manager" | "Sales Representative" | "Employee";
export function isDemoMode() {
    return (
        process.env.NODE_ENV !== "production" &&
        process.env.BUSINESS_DATA_MODE === "demo"
    );
}
export function getBusinessDataMode() {
    return isDemoMode() ? "demo" : "database";
}
