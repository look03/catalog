import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { BULK_DELETE_MAX_IDS } from '../../../common/constants/security.constants';

export class BulkDeleteDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(BULK_DELETE_MAX_IDS)
  @Type(() => Number)
  @IsInt({ each: true })
  @ApiProperty({ example: [1, 2, 3], description: 'Идентификаторы записей для удаления' })
  ids: number[];
}
