import { ProductIndexEvent } from '../types/product.types';
import { UpdateFiles } from '../../../types/global.catalog';

export class ProductUpdatedEvent implements ProductIndexEvent {
  constructor(
    public readonly images: UpdateFiles[] | null | undefined,
    public readonly oldFileDir?: string | null,
    public readonly filesToDelete?: string[],
  ) {}
}
