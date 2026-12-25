import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { ReIndexCommand } from '../impl/re-index.command';
import { ElasticService } from '../../services/elastic.service';
import { ReindexProgressService } from '../../services/reindex-progress.service';
import { InternalServerErrorException } from '@nestjs/common';
import * as process from 'node:process';
import { getDetailsErrorUtil } from '../../../../common/utils/error.utils';
import { getElasticNumberOfReplicas } from '../../services/elastic.config';

@CommandHandler(ReIndexCommand)
export class ReIndexHandler implements ICommandHandler<ReIndexCommand> {
  private readonly bulkChunkSize = 50;

  constructor(
    private readonly dataSource: DataSource,
    private readonly eventBus: EventBus,
    private readonly elasticService: ElasticService,
    private readonly reindexProgressService: ReindexProgressService,
  ) {}

  /**
   * Возвращает settings и mapping для индекса каталога (type, name, code, price, paths и т.д.).
   * @returns объект settings и маппинга
   */
  private getMapping(): object {
    return {
      settings: {
        number_of_shards: 1,
        number_of_replicas: getElasticNumberOfReplicas(),
      },
      mappings: {
        properties: {
          type: {
            type: 'keyword',
          },
          id: {
            type: 'keyword',
          },
          active: {
            type: 'boolean',
          },
          title: {
            type: 'text',
            fields: {
              keyword: {
                type: 'keyword',
                ignore_above: 256,
              },
            },
          },
          name: {
            type: 'text',
            fields: {
              keyword: {
                type: 'keyword',
                ignore_above: 256,
              },
            },
          },
          code: {
            type: 'keyword',
          },
          price: {
            type: 'double',
          },
          brand_code: {
            type: 'keyword',
          },
          brand: {
            properties: {
              name: {
                type: 'keyword',
              },
              code: {
                type: 'keyword',
              },
            },
          },
          parent_section_id: {
            type: 'keyword',
          },
          path: {
            type: 'keyword',
          },
          paths: {
            type: 'keyword',
          },
          section_ids: {
            type: 'keyword',
          },
          created_at: {
            type: 'date',
          },
          updated_at: {
            type: 'date',
          },
        },
      },
    };
  }

  /**
   * Создаёт новый индекс, загружает в него секции и продукты, переключает алиас.
   * @param command — команда с массивами sections и products
   */
  async execute(command: ReIndexCommand) {
    try {
      const alias: string | undefined = process.env.ELASTIC_ALIAS || undefined;
      const newIndex = `${alias}_${Date.now()}`;
      await this.elasticService.createIndex(newIndex, this.getMapping());
      this.reindexProgressService.setPercent(20);

      const docs = [...command.sections, ...command.products].map(
        (doc) => ({ ...doc }) as Record<string, unknown>,
      );
      await this.bulkInChunks(newIndex, docs);
      this.reindexProgressService.setPercent(90);

      await this.elasticService.switchAlias(alias, newIndex);
      this.reindexProgressService.setPercent(95);
    } catch (error) {
      throw new InternalServerErrorException({
        success: false,
        message: 'Failed to create index elastic',
        details: getDetailsErrorUtil(error),
      });
    }
  }

  /**
   * Записывает документы в индекс пачками и обновляет процент переиндексации.
   * @param index — имя нового индекса
   * @param docs — секции и товары для записи
   */
  private async bulkInChunks(index: string, docs: Array<Record<string, unknown>>): Promise<void> {
    if (!docs.length) {
      this.reindexProgressService.setPercent(90);
      return;
    }

    for (let offset = 0; offset < docs.length; offset += this.bulkChunkSize) {
      const chunk = docs.slice(offset, offset + this.bulkChunkSize);
      await this.elasticService.bulk(index, chunk);

      const indexedCount = Math.min(docs.length, offset + chunk.length);
      const bulkPercent = 20 + Math.round((indexedCount / docs.length) * 70);
      this.reindexProgressService.setPercent(bulkPercent);
    }
  }
}
