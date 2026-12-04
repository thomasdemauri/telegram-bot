ALTER TABLE "movements" DROP CONSTRAINT "movements_quantity_positive";--> statement-breakpoint
ALTER TABLE "movements" ADD COLUMN "defective" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "movements" ADD CONSTRAINT "movements_quantity_not_negative" CHECK ("movements"."quantity" >= 0);--> statement-breakpoint
ALTER TABLE "movements" ADD CONSTRAINT "movements_defective_not_negative" CHECK ("movements"."defective" >= 0);--> statement-breakpoint
ALTER TABLE "movements" ADD CONSTRAINT "movements_has_pieces" CHECK ("movements"."quantity" + "movements"."defective" > 0);