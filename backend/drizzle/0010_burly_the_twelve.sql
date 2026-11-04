ALTER TABLE "conversations" ADD COLUMN "user_last_read_message_id" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "partner_last_read_message_id" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE "conversations" SET 
    "user_last_read_message_id" = COALESCE((SELECT MAX("id") FROM "messages" WHERE "conversation_id" = "conversations"."id"), 0), "partner_last_read_message_id" = COALESCE((SELECT MAX("id") FROM "messages" WHERE "conversation_id" = "conversations"."id"), 0);

