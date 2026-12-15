CREATE UNIQUE INDEX "wacrm_ai_configs_account_id_key" ON "ai_configs"("account_id");
CREATE UNIQUE INDEX "wacrm_contact_custom_values_contact_field_key" ON "contact_custom_values"("contact_id", "custom_field_id");
CREATE UNIQUE INDEX "wacrm_contact_tags_contact_tag_key" ON "contact_tags"("contact_id", "tag_id");
CREATE UNIQUE INDEX "wacrm_messages_conversation_message_key" ON "messages"("conversation_id", "message_id");
CREATE UNIQUE INDEX "wacrm_pending_status_account_wamid_status_key" ON "pending_message_statuses"("account_id", "wamid", "status");
CREATE UNIQUE INDEX "wacrm_message_reaction_actor_key" ON "message_reactions"("message_id", "actor_type", "actor_id");
CREATE UNIQUE INDEX "wacrm_whatsapp_config_account_id_key" ON "whatsapp_config"("account_id");

CREATE INDEX "wacrm_conversations_account_created_idx" ON "conversations"("account_id", "created_at" DESC);
CREATE INDEX "wacrm_messages_conversation_created_idx" ON "messages"("conversation_id", "created_at");
CREATE INDEX "wacrm_pipeline_stages_pipeline_position_idx" ON "pipeline_stages"("pipeline_id", "position");
CREATE INDEX "wacrm_deals_account_created_idx" ON "deals"("account_id", "created_at" DESC);
CREATE INDEX "wacrm_contacts_account_created_idx" ON "contacts"("account_id", "created_at" DESC);
