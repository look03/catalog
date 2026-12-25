import { IsOptional, IsInt, Min, Max, IsString, IsIn, IsObject, ValidateNested } from 'class-validator';
import { PAGINATION_MAX_LIMIT } from '../../../common/constants/security.constants';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { TransformJsonDto } from '../../../common/transforms/json-string.transformer';
import { AdminFiltersDto } from './admin-filters.dto';

export class BasePaginationFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({ example: '1', description: 'Номер страницы' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PAGINATION_MAX_LIMIT)
  @ApiProperty({ example: '1', description: 'Лимит на странице' })
  limit?: number = 10;

  @IsOptional()
  @IsString()
  @IsIn(['id', 'active', 'name', 'createdAt', 'updatedAt'], {
    message: 'sortBy must be one of id, name, createdAt, updatedAt',
  })
  @ApiProperty({ example: 'id', description: 'Поле для сортировки' })
  sort?: string = 'id';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'], { message: 'sortDirection must be "asc" or "desc"' })
  @ApiProperty({ example: 'asc', description: 'Тип сортировки' })
  order?: 'asc' | 'desc' = 'asc';

  @IsOptional()
  @Transform(TransformJsonDto(AdminFiltersDto))
  @IsObject()
  @ValidateNested()
  @Type(() => AdminFiltersDto)
  @ApiProperty({
    example: '{"name":"тест"}',
    description: 'JSON-фильтры списка',
    required: false,
  })
  filters?: AdminFiltersDto;
}
