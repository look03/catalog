import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitCatalog1798020096604 implements MigrationInterface {
  name = 'InitCatalog1798020096604';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id" SERIAL NOT NULL,
        "name" character varying NOT NULL,
        CONSTRAINT "UQ_roles_name" UNIQUE ("name"),
        CONSTRAINT "PK_roles" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "passwordHash" character varying NOT NULL,
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_roles" (
        "user_id" uuid NOT NULL,
        "role_id" integer NOT NULL,
        CONSTRAINT "PK_user_roles" PRIMARY KEY ("user_id", "role_id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_user_roles_user_id" ON "user_roles" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_user_roles_role_id" ON "user_roles" ("role_id")`);
    await queryRunner.query(`
      ALTER TABLE "user_roles"
        ADD CONSTRAINT "FK_user_roles_user_id"
        FOREIGN KEY ("user_id") REFERENCES "users"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "user_roles"
        ADD CONSTRAINT "FK_user_roles_role_id"
        FOREIGN KEY ("role_id") REFERENCES "roles"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      CREATE TABLE "brands" (
        "id" SERIAL NOT NULL,
        "name" character varying NOT NULL,
        "code" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_brands_name" UNIQUE ("name"),
        CONSTRAINT "UQ_brands_code" UNIQUE ("code"),
        CONSTRAINT "PK_brands" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`COMMENT ON COLUMN "brands"."name" IS 'Наименование бренда'`);
    await queryRunner.query(`COMMENT ON COLUMN "brands"."code" IS 'Символьный код бренда'`);
    await queryRunner.query(`COMMENT ON COLUMN "brands"."created_at" IS 'Дата добавления бренда'`);
    await queryRunner.query(`COMMENT ON COLUMN "brands"."updated_at" IS 'Дата изменения бренда'`);

    await queryRunner.query(`
      CREATE TABLE "sections" (
        "id" SERIAL NOT NULL,
        "active" boolean NOT NULL DEFAULT true,
        "title" character varying NOT NULL,
        "code" character varying NOT NULL,
        "path" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "parent_section_id" integer,
        CONSTRAINT "UQ_sections_title" UNIQUE ("title"),
        CONSTRAINT "UQ_sections_code" UNIQUE ("code"),
        CONSTRAINT "PK_sections" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."active" IS 'Активность раздела'`);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."title" IS 'Наименование раздела'`);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."code" IS 'Символьный код раздела'`);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."path" IS 'Путь к разделу'`);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."created_at" IS 'Дата создания раздела'`);
    await queryRunner.query(`COMMENT ON COLUMN "sections"."updated_at" IS 'Дата последнего изменения раздела'`);
    await queryRunner.query(`
      ALTER TABLE "sections"
        ADD CONSTRAINT "FK_sections_parent_section_id"
        FOREIGN KEY ("parent_section_id") REFERENCES "sections"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" SERIAL NOT NULL,
        "active" boolean NOT NULL DEFAULT true,
        "title" character varying NOT NULL,
        "code" character varying NOT NULL,
        "price" double precision NOT NULL,
        "color" character varying,
        "preview_text" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "brand_id" integer,
        CONSTRAINT "UQ_products_title" UNIQUE ("title"),
        CONSTRAINT "UQ_products_code" UNIQUE ("code"),
        CONSTRAINT "PK_products" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`COMMENT ON COLUMN "products"."active" IS 'Активность товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."title" IS 'Наименование товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."code" IS 'Символьный код товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."price" IS 'Цена товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."color" IS 'Цвет товара (hex)'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."preview_text" IS 'Краткое описание товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."created_at" IS 'Дата создания товара'`);
    await queryRunner.query(`COMMENT ON COLUMN "products"."updated_at" IS 'Дата последнего изменения товара'`);
    await queryRunner.query(`
      ALTER TABLE "products"
        ADD CONSTRAINT "FK_products_brand_id"
        FOREIGN KEY ("brand_id") REFERENCES "brands"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE TABLE "product_sections" (
        "id" SERIAL NOT NULL,
        "product_id" integer NOT NULL,
        "section_id" integer NOT NULL,
        CONSTRAINT "UQ_product_sections_product_section" UNIQUE ("product_id", "section_id"),
        CONSTRAINT "PK_product_sections" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "product_sections"
        ADD CONSTRAINT "FK_product_sections_product_id"
        FOREIGN KEY ("product_id") REFERENCES "products"("id")
        ON DELETE CASCADE ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "product_sections"
        ADD CONSTRAINT "FK_product_sections_section_id"
        FOREIGN KEY ("section_id") REFERENCES "sections"("id")
        ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE TABLE "product_images" (
        "id" SERIAL NOT NULL,
        "filename" character varying NOT NULL,
        "product_id" integer NOT NULL,
        "path" character varying NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_product_images" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`COMMENT ON COLUMN "product_images"."filename" IS 'Наименование картинки'`);
    await queryRunner.query(`COMMENT ON COLUMN "product_images"."path" IS 'Путь к картинке'`);
    await queryRunner.query(`COMMENT ON COLUMN "product_images"."created_at" IS 'Дата создания картинки'`);
    await queryRunner.query(`
      ALTER TABLE "product_images"
        ADD CONSTRAINT "FK_product_images_product_id"
        FOREIGN KEY ("product_id") REFERENCES "products"("id")
        ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE TABLE "sync_meta" (
        "entityName" character varying NOT NULL,
        "lastSyncAt" TIMESTAMP WITH TIME ZONE NOT NULL,
        CONSTRAINT "PK_sync_meta" PRIMARY KEY ("entityName")
      )
    `);

    await queryRunner.query(`
      INSERT INTO "roles" ("id", "name")
      VALUES (1, 'admin'), (2, 'user')
    `);
    await queryRunner.query(`SELECT setval(pg_get_serial_sequence('roles', 'id'), 2, true)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "sync_meta"`);
    await queryRunner.query(`DROP TABLE "product_images"`);
    await queryRunner.query(`DROP TABLE "product_sections"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(`DROP TABLE "sections"`);
    await queryRunner.query(`DROP TABLE "brands"`);
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "roles"`);
  }
}
