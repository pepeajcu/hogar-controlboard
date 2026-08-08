CREATE TYPE "public"."completion_estado" AS ENUM('hecha', 'omitida', 'reasignada');--> statement-breakpoint
CREATE TYPE "public"."frecuencia" AS ENUM('diaria', 'semanal', 'quincenal', 'mensual', 'trimestral');--> statement-breakpoint
CREATE TYPE "public"."member_role" AS ENUM('adulto', 'nino');--> statement-breakpoint
CREATE TABLE "andon_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"scheduled_block_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"motivo" text NOT NULL,
	"resuelto_en" timestamp with time zone,
	"resolucion" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_card_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"vigente_desde" timestamp with time zone DEFAULT now() NOT NULL,
	"vigente_hasta" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "availability_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"dia_semana" integer NOT NULL,
	"hora_inicio" time NOT NULL,
	"hora_fin" time NOT NULL,
	"ninos_despiertos" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "capacity_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"horas_sueno" double precision NOT NULL,
	"horas_trabajo" double precision NOT NULL,
	"horas_cuidado_personal" double precision NOT NULL,
	"horas_reserva_personal" double precision NOT NULL,
	"horas_reserva_pareja" double precision NOT NULL,
	"horas_reserva_crianza" double precision NOT NULL,
	"buffer_pct" double precision DEFAULT 0.3 NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "card_exclusions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_card_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"motivo" text
);
--> statement-breakpoint
CREATE TABLE "completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheduled_block_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"estado" "completion_estado" NOT NULL,
	"duracion_real_min" integer,
	"completado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"nota" text
);
--> statement-breakpoint
CREATE TABLE "households" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"caduca_en" timestamp with time zone NOT NULL,
	"usado_en" timestamp with time zone,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"rol" "member_role" DEFAULT 'adulto' NOT NULL,
	"color" text NOT NULL,
	"pin_hash" text,
	"intentos_fallidos" integer DEFAULT 0 NOT NULL,
	"bloqueado_hasta" timestamp with time zone,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduled_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"task_card_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"fecha" date NOT NULL,
	"hora_inicio" time,
	"duracion_prevista_min" integer NOT NULL,
	"ancla" text
);
--> statement-breakpoint
CREATE TABLE "task_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"area" text NOT NULL,
	"frecuencia" "frecuencia" NOT NULL,
	"veces_por_semana" double precision NOT NULL,
	"tiempo_estandar_min" integer NOT NULL,
	"factor_interrupcion" double precision DEFAULT 1 NOT NULL,
	"definicion_terminado" text NOT NULL,
	"peso_mental" integer DEFAULT 1 NOT NULL,
	"rotativa" boolean DEFAULT false NOT NULL,
	"activa" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weekly_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"semana_inicio" date NOT NULL,
	"cumpli_lo_prometido" text,
	"notas" text,
	"compromisos" text
);
--> statement-breakpoint
CREATE TABLE "wigs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"enunciado" text NOT NULL,
	"valor_desde" text NOT NULL,
	"valor_hasta" text NOT NULL,
	"fecha_limite" date NOT NULL,
	"activa" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "andon_events" ADD CONSTRAINT "andon_events_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "andon_events" ADD CONSTRAINT "andon_events_scheduled_block_id_scheduled_blocks_id_fk" FOREIGN KEY ("scheduled_block_id") REFERENCES "public"."scheduled_blocks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "andon_events" ADD CONSTRAINT "andon_events_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_task_card_id_task_cards_id_fk" FOREIGN KEY ("task_card_id") REFERENCES "public"."task_cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "availability_blocks" ADD CONSTRAINT "availability_blocks_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "availability_blocks" ADD CONSTRAINT "availability_blocks_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_profiles" ADD CONSTRAINT "capacity_profiles_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_profiles" ADD CONSTRAINT "capacity_profiles_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_exclusions" ADD CONSTRAINT "card_exclusions_task_card_id_task_cards_id_fk" FOREIGN KEY ("task_card_id") REFERENCES "public"."task_cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_exclusions" ADD CONSTRAINT "card_exclusions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "completions" ADD CONSTRAINT "completions_scheduled_block_id_scheduled_blocks_id_fk" FOREIGN KEY ("scheduled_block_id") REFERENCES "public"."scheduled_blocks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "completions" ADD CONSTRAINT "completions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invites" ADD CONSTRAINT "invites_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invites" ADD CONSTRAINT "invites_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_blocks" ADD CONSTRAINT "scheduled_blocks_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_blocks" ADD CONSTRAINT "scheduled_blocks_task_card_id_task_cards_id_fk" FOREIGN KEY ("task_card_id") REFERENCES "public"."task_cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_blocks" ADD CONSTRAINT "scheduled_blocks_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_cards" ADD CONSTRAINT "task_cards_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_reviews" ADD CONSTRAINT "weekly_reviews_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wigs" ADD CONSTRAINT "wigs_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "andon_events_household_idx" ON "andon_events" USING btree ("household_id");--> statement-breakpoint
CREATE INDEX "assignments_card_idx" ON "assignments" USING btree ("task_card_id");--> statement-breakpoint
CREATE INDEX "assignments_member_idx" ON "assignments" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "availability_blocks_household_idx" ON "availability_blocks" USING btree ("household_id");--> statement-breakpoint
CREATE UNIQUE INDEX "capacity_profiles_member_key" ON "capacity_profiles" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "capacity_profiles_household_idx" ON "capacity_profiles" USING btree ("household_id");--> statement-breakpoint
CREATE INDEX "card_exclusions_card_idx" ON "card_exclusions" USING btree ("task_card_id");--> statement-breakpoint
CREATE UNIQUE INDEX "completions_scheduled_block_key" ON "completions" USING btree ("scheduled_block_id");--> statement-breakpoint
CREATE UNIQUE INDEX "invites_token_hash_key" ON "invites" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "invites_household_idx" ON "invites" USING btree ("household_id");--> statement-breakpoint
CREATE INDEX "members_household_idx" ON "members" USING btree ("household_id");--> statement-breakpoint
CREATE INDEX "scheduled_blocks_household_fecha_idx" ON "scheduled_blocks" USING btree ("household_id","fecha");--> statement-breakpoint
CREATE INDEX "scheduled_blocks_member_fecha_idx" ON "scheduled_blocks" USING btree ("member_id","fecha");--> statement-breakpoint
CREATE INDEX "task_cards_household_idx" ON "task_cards" USING btree ("household_id");--> statement-breakpoint
CREATE UNIQUE INDEX "weekly_reviews_household_semana_key" ON "weekly_reviews" USING btree ("household_id","semana_inicio");--> statement-breakpoint
CREATE INDEX "wigs_household_idx" ON "wigs" USING btree ("household_id");