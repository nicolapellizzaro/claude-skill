CREATE TYPE "public"."airing" AS ENUM('annunciato', 'in_corso', 'concluso', 'cancellato');--> statement-breakpoint
CREATE TYPE "public"."list_status" AS ENUM('da_vedere', 'in_visione', 'completato', 'abbandonato');--> statement-breakpoint
CREATE TYPE "public"."relation_kind" AS ENUM('seguito', 'prequel', 'spin_off', 'stesso_universo');--> statement-breakpoint
CREATE TYPE "public"."report_reason" AS ENUM('spoiler', 'offensivo', 'spam', 'altro');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('aperta', 'accolta', 'respinta');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('user', 'moderator', 'admin');--> statement-breakpoint
CREATE TYPE "public"."season" AS ENUM('inverno', 'primavera', 'estate', 'autunno');--> statement-breakpoint
CREATE TYPE "public"."visibility" AS ENUM('visibile', 'coperto', 'rimosso');--> statement-breakpoint
CREATE TABLE "anime" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"source" text NOT NULL,
	"source_id" text,
	"title" text NOT NULL,
	"title_original" text,
	"title_international" text,
	"overview" text DEFAULT '' NOT NULL,
	"author" text,
	"studio" text,
	"year" integer,
	"season" "season",
	"airing" "airing" NOT NULL,
	"episodes" integer DEFAULT 1 NOT NULL,
	"aired" integer DEFAULT 0 NOT NULL,
	"seasons" integer DEFAULT 1 NOT NULL,
	"minutes" integer,
	"next_episode_on" date,
	"genres" text[] DEFAULT '{}'::text[] NOT NULL,
	"popularity" real DEFAULT 0 NOT NULL,
	"poster_url" text,
	"backdrop_url" text,
	"art" text,
	"trailer_url" text,
	"providers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"providers_url" text,
	"edited" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "anime_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "attempts" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dismissed" (
	"user_id" uuid NOT NULL,
	"anime_id" integer NOT NULL,
	CONSTRAINT "dismissed_user_id_anime_id_pk" PRIMARY KEY("user_id","anime_id")
);
--> statement-breakpoint
CREATE TABLE "library" (
	"user_id" uuid NOT NULL,
	"anime_id" integer NOT NULL,
	"status" "list_status" NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"rating" smallint,
	"favorite" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "library_user_id_anime_id_pk" PRIMARY KEY("user_id","anime_id"),
	CONSTRAINT "rating_range" CHECK ("library"."rating" between 1 and 10),
	CONSTRAINT "progress_positive" CHECK ("library"."progress" >= 0)
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"anime_id" integer NOT NULL,
	"episode" integer NOT NULL,
	"user_id" uuid NOT NULL,
	"parent_id" uuid,
	"body" text NOT NULL,
	"visibility" "visibility" DEFAULT 'visibile' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "relations" (
	"anime_id" integer NOT NULL,
	"related_id" integer NOT NULL,
	"kind" "relation_kind" NOT NULL,
	CONSTRAINT "relations_anime_id_related_id_pk" PRIMARY KEY("anime_id","related_id")
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reporter_id" uuid NOT NULL,
	"post_id" uuid,
	"review_id" uuid,
	"reason" "report_reason" NOT NULL,
	"status" "report_status" DEFAULT 'aperta' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."review_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"anime_id" integer NOT NULL,
	"body" text NOT NULL,
	"spoiler" boolean DEFAULT false NOT NULL,
	"episodes_seen" integer NOT NULL,
	"visibility" "visibility" DEFAULT 'visibile' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "role" DEFAULT 'user' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"avatar" smallint DEFAULT 0 NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"suspended" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "watch_log" (
	"user_id" uuid NOT NULL,
	"anime_id" integer NOT NULL,
	"episode" integer NOT NULL,
	"watched_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "watch_log_user_id_anime_id_episode_pk" PRIMARY KEY("user_id","anime_id","episode")
);
--> statement-breakpoint
ALTER TABLE "dismissed" ADD CONSTRAINT "dismissed_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dismissed" ADD CONSTRAINT "dismissed_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library" ADD CONSTRAINT "library_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library" ADD CONSTRAINT "library_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relations" ADD CONSTRAINT "relations_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relations" ADD CONSTRAINT "relations_related_id_anime_id_fk" FOREIGN KEY ("related_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_users_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_review_id_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watch_log" ADD CONSTRAINT "watch_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watch_log" ADD CONSTRAINT "watch_log_anime_id_anime_id_fk" FOREIGN KEY ("anime_id") REFERENCES "public"."anime"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "anime_source" ON "anime" USING btree ("source","source_id");--> statement-breakpoint
CREATE INDEX "anime_genres" ON "anime" USING gin ("genres");--> statement-breakpoint
CREATE INDEX "anime_year" ON "anime" USING btree ("year","season");--> statement-breakpoint
CREATE INDEX "anime_popularity" ON "anime" USING btree ("popularity");--> statement-breakpoint
CREATE INDEX "attempts_key" ON "attempts" USING btree ("key","at");--> statement-breakpoint
CREATE INDEX "library_anime" ON "library" USING btree ("anime_id");--> statement-breakpoint
CREATE INDEX "posts_place" ON "posts" USING btree ("anime_id","episode","created_at");--> statement-breakpoint
CREATE INDEX "posts_time" ON "posts" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "reports_post_once" ON "reports" USING btree ("reporter_id","post_id");--> statement-breakpoint
CREATE UNIQUE INDEX "reports_review_once" ON "reports" USING btree ("reporter_id","review_id");--> statement-breakpoint
CREATE INDEX "reports_status" ON "reports" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_one" ON "reviews" USING btree ("user_id","anime_id");--> statement-breakpoint
CREATE INDEX "reviews_anime" ON "reviews" USING btree ("anime_id");--> statement-breakpoint
CREATE INDEX "sessions_user" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "watch_log_time" ON "watch_log" USING btree ("user_id","watched_at");