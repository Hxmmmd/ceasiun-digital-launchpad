-- The legacy CRM invitation table represented a second user/account system.
-- Membership and roles now come from Better Auth Team users only.
DROP TABLE IF EXISTS "account_invitations";

-- Shared workspace owner and all tenant roots refer to the Team user and
-- shared CRM workspace that now own these records.
ALTER TABLE "accounts" ADD CONSTRAINT "wacrm_accounts_owner_user_fkey"
  FOREIGN KEY ("owner_user_id") REFERENCES "user"("id") ON DELETE RESTRICT;
ALTER TABLE "ai_configs" ADD CONSTRAINT "wacrm_ai_configs_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "ai_knowledge_documents" ADD CONSTRAINT "wacrm_ai_documents_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "ai_knowledge_chunks" ADD CONSTRAINT "wacrm_ai_chunks_document_fkey"
  FOREIGN KEY ("document_id") REFERENCES "ai_knowledge_documents"("id") ON DELETE CASCADE;
ALTER TABLE "ai_knowledge_chunks" ADD CONSTRAINT "wacrm_ai_chunks_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "ai_usage_log" ADD CONSTRAINT "wacrm_ai_usage_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "ai_usage_log" ADD CONSTRAINT "wacrm_ai_usage_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL;
ALTER TABLE "api_keys" ADD CONSTRAINT "wacrm_api_keys_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;

ALTER TABLE "contacts" ADD CONSTRAINT "wacrm_contacts_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "contact_notes" ADD CONSTRAINT "wacrm_contact_notes_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "contact_notes" ADD CONSTRAINT "wacrm_contact_notes_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE;
ALTER TABLE "contact_tags" ADD CONSTRAINT "wacrm_contact_tags_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE;
ALTER TABLE "contact_tags" ADD CONSTRAINT "wacrm_contact_tags_tag_fkey"
  FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE;
ALTER TABLE "contact_custom_values" ADD CONSTRAINT "wacrm_contact_values_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE;
ALTER TABLE "contact_custom_values" ADD CONSTRAINT "wacrm_contact_values_field_fkey"
  FOREIGN KEY ("custom_field_id") REFERENCES "custom_fields"("id") ON DELETE CASCADE;

ALTER TABLE "conversations" ADD CONSTRAINT "wacrm_conversations_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "conversations" ADD CONSTRAINT "wacrm_conversations_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE RESTRICT;
ALTER TABLE "messages" ADD CONSTRAINT "wacrm_messages_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;
ALTER TABLE "messages" ADD CONSTRAINT "wacrm_messages_reply_fkey"
  FOREIGN KEY ("reply_to_message_id") REFERENCES "messages"("id") ON DELETE SET NULL;
ALTER TABLE "message_reactions" ADD CONSTRAINT "wacrm_reactions_message_fkey"
  FOREIGN KEY ("message_id") REFERENCES "messages"("id") ON DELETE CASCADE;
ALTER TABLE "message_reactions" ADD CONSTRAINT "wacrm_reactions_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "wacrm_notifications_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "wacrm_notifications_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "wacrm_notifications_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "pending_message_statuses" ADD CONSTRAINT "wacrm_pending_status_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;

ALTER TABLE "custom_fields" ADD CONSTRAINT "wacrm_custom_fields_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "tags" ADD CONSTRAINT "wacrm_tags_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "pipelines" ADD CONSTRAINT "wacrm_pipelines_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "pipeline_stages" ADD CONSTRAINT "wacrm_pipeline_stages_pipeline_fkey"
  FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE CASCADE;
ALTER TABLE "deals" ADD CONSTRAINT "wacrm_deals_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "deals" ADD CONSTRAINT "wacrm_deals_pipeline_fkey"
  FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE CASCADE;
ALTER TABLE "deals" ADD CONSTRAINT "wacrm_deals_stage_fkey"
  FOREIGN KEY ("stage_id") REFERENCES "pipeline_stages"("id") ON DELETE RESTRICT;
ALTER TABLE "deals" ADD CONSTRAINT "wacrm_deals_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "deals" ADD CONSTRAINT "wacrm_deals_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL;

ALTER TABLE "broadcasts" ADD CONSTRAINT "wacrm_broadcasts_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "broadcast_recipients" ADD CONSTRAINT "wacrm_broadcast_recipients_broadcast_fkey"
  FOREIGN KEY ("broadcast_id") REFERENCES "broadcasts"("id") ON DELETE CASCADE;
ALTER TABLE "broadcast_recipients" ADD CONSTRAINT "wacrm_broadcast_recipients_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "message_templates" ADD CONSTRAINT "wacrm_templates_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "quick_replies" ADD CONSTRAINT "wacrm_quick_replies_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "whatsapp_config" ADD CONSTRAINT "wacrm_whatsapp_config_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "webhook_endpoints" ADD CONSTRAINT "wacrm_webhooks_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;

ALTER TABLE "automations" ADD CONSTRAINT "wacrm_automations_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "automation_steps" ADD CONSTRAINT "wacrm_automation_steps_parent_fkey"
  FOREIGN KEY ("parent_step_id") REFERENCES "automation_steps"("id") ON DELETE CASCADE;
ALTER TABLE "automation_steps" ADD CONSTRAINT "wacrm_automation_steps_automation_fkey"
  FOREIGN KEY ("automation_id") REFERENCES "automations"("id") ON DELETE CASCADE;
ALTER TABLE "automation_logs" ADD CONSTRAINT "wacrm_automation_logs_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "automation_logs" ADD CONSTRAINT "wacrm_automation_logs_automation_fkey"
  FOREIGN KEY ("automation_id") REFERENCES "automations"("id") ON DELETE CASCADE;
ALTER TABLE "automation_logs" ADD CONSTRAINT "wacrm_automation_logs_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_automation_fkey"
  FOREIGN KEY ("automation_id") REFERENCES "automations"("id") ON DELETE CASCADE;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_log_fkey"
  FOREIGN KEY ("log_id") REFERENCES "automation_logs"("id") ON DELETE CASCADE;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_parent_step_fkey"
  FOREIGN KEY ("parent_step_id") REFERENCES "automation_steps"("id") ON DELETE SET NULL;
ALTER TABLE "automation_pending_executions" ADD CONSTRAINT "wacrm_automation_pending_parked_step_fkey"
  FOREIGN KEY ("parked_step_id") REFERENCES "automation_steps"("id") ON DELETE SET NULL;

ALTER TABLE "flows" ADD CONSTRAINT "wacrm_flows_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "flow_nodes" ADD CONSTRAINT "wacrm_flow_nodes_flow_fkey"
  FOREIGN KEY ("flow_id") REFERENCES "flows"("id") ON DELETE CASCADE;
ALTER TABLE "flow_runs" ADD CONSTRAINT "wacrm_flow_runs_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "flow_runs" ADD CONSTRAINT "wacrm_flow_runs_flow_fkey"
  FOREIGN KEY ("flow_id") REFERENCES "flows"("id") ON DELETE CASCADE;
ALTER TABLE "flow_runs" ADD CONSTRAINT "wacrm_flow_runs_contact_fkey"
  FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL;
ALTER TABLE "flow_runs" ADD CONSTRAINT "wacrm_flow_runs_conversation_fkey"
  FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL;
ALTER TABLE "flow_runs" ADD CONSTRAINT "wacrm_flow_runs_prompt_message_fkey"
  FOREIGN KEY ("last_prompt_message_id") REFERENCES "messages"("id") ON DELETE SET NULL;
ALTER TABLE "flow_run_events" ADD CONSTRAINT "wacrm_flow_run_events_run_fkey"
  FOREIGN KEY ("flow_run_id") REFERENCES "flow_runs"("id") ON DELETE CASCADE;
ALTER TABLE "member_presence" ADD CONSTRAINT "wacrm_member_presence_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
ALTER TABLE "member_presence" ADD CONSTRAINT "wacrm_member_presence_team_user_fkey"
  FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;
ALTER TABLE "wacrm_storage_objects" ADD CONSTRAINT "wacrm_storage_account_fkey"
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;
