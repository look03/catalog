import { MigrationInterface, QueryRunner } from 'typeorm';

export class LoginAttempts1798021000000 implements MigrationInterface {
  name = 'LoginAttempts1798021000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "login_attempts" (
        "ip" text NOT NULL,
        "failures" integer NOT NULL,
        "window_started_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "locked_until" TIMESTAMP WITH TIME ZONE,
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_login_attempts" PRIMARY KEY ("ip")
      )
    `);
    await queryRunner.query(`
      COMMENT ON TABLE "login_attempts" IS 'Неудачные входы по IP. 5 попыток за 2 часа. Сброс: DELETE FROM login_attempts WHERE ip = ''адрес'';'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "login_attempts"`);
  }
}
