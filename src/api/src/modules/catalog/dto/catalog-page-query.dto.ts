import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  Max,
  IsNotEmpty,
  IsBoolean,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransformJsonDto } from '../../../common/transforms/json-string.transformer';
import { CatalogFiltersDto } from './catalog-filters.dto';

export class CatalogPageQueryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: '/catalog/bryuki/bryuki-zhenskie/bryuki-muzhskie-1/',
    description: 'Url',
  })
  url: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({ example: '1', description: 'page' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @ApiProperty({ example: '24', description: 'limit' })
  limit?: number = 24;

  @IsOptional()
  @IsEnum(['price', 'newest'])
  @ApiProperty({ example: 'price', description: 'sort' })
  sort?: 'price' | 'newest';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  @ApiProperty({ example: 'asc', description: 'order' })
  order?: 'asc' | 'desc';

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ example: 'false', description: 'onlyFilter' })
  onlyFilter?: boolean;

  @IsOptional()
  @Transform(TransformJsonDto(CatalogFiltersDto))
  @IsObject()
  @ValidateNested()
  @Type(() => CatalogFiltersDto)
  @ApiProperty({
    example: '{"priceFrom":200}',
    description: 'JSON-фильтры каталога',
    required: false,
  })
  filter?: CatalogFiltersDto;
}
