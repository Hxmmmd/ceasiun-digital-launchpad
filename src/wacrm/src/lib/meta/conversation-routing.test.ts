import { describe, expect, it } from "vitest";
import { normalizeMetaConversationControl } from "@wacrm/lib/meta/conversation-routing";

describe("normalizeMetaConversationControl", () => {
    it("recognizes pass and take ownership for this app", () => {
        for (const action of ["pass_thread_control", "take_thread_control"]) {
            expect(normalizeMetaConversationControl({
                eventType: "messaging.handover",
                payload: {
                    sender: { id: "page-1" }, recipient: { id: "user-1" },
                    [action]: { new_owner_app_id: "app-1" },
                },
                platformAccountId: "page-1", currentAppId: "app-1",
            })).toEqual({ customerExternalId: "user-1", status: "owned", ownerAppId: "app-1", reason: null });
        }
    });

    it("marks another app owner and Business Agent handoffs as not owned", () => {
        expect(normalizeMetaConversationControl({
            eventType: "change.messaging_handover",
            payload: { value: {
                sender: { id: "page-1" }, recipient: { id: "user-1" },
                pass_thread_control: { new_owner_app_id: "other-app" },
            } },
            platformAccountId: "page-1", currentAppId: "app-1",
        })).toMatchObject({ status: "not_owned", ownerAppId: "other-app" });
        expect(normalizeMetaConversationControl({
            eventType: "messaging.message",
            payload: {
                sender: { id: "user-1" }, recipient: { id: "page-1" },
                message: { admin_text: "A human will take it from here." }, handoff_reason: "human_requested",
            },
            platformAccountId: "page-1", currentAppId: "app-1",
        })).toMatchObject({ status: "not_owned", reason: "human_requested" });
    });

    it("does not claim ownership from a request or malformed participant IDs", () => {
        expect(normalizeMetaConversationControl({
            eventType: "messaging.handover",
            payload: {
                sender: { id: "page-1" }, recipient: { id: "user-1" },
                request_thread_control: { requested_owner_app_id: "app-1" },
            },
            platformAccountId: "page-1", currentAppId: "app-1",
        })).toBeNull();
        expect(normalizeMetaConversationControl({
            eventType: "messaging.handover",
            payload: { sender: { id: "page-1" }, recipient: { id: "user-1" }, pass_thread_control: {} },
            platformAccountId: "page-1", currentAppId: "app-1",
        })).toBeNull();
    });
});
