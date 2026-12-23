import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransformStringToBoolean } from '../../../common/transforms/string-to-boolean.transformer';

export class AdminFiltersDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ example: '67', description: 'id' })
  id?: string;

  @IsOptional()
  @Transform(TransformStringToBoolean())
  @IsBoolean()
  @ApiProperty({ example: 'false', description: 'active' })
  active?: boolean;

  @IsOptional()
  @Type(() => String)
  @IsString()
  @ApiProperty({ example: 'test', description: 'code' })
  code?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'тест', description: 'name' })
  name?: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  @ApiProperty({ example: [1, 2], description: 'ID разделов для фильтра списка товаров' })
  section_ids?: number[];
}
