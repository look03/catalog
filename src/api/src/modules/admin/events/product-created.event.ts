import { UpdateFiles } from '../../../types/global.catalog';
import { ProductIndexEvent } from '../types/product.types';

export class ProductCreatedEvent implements ProductIndexEvent {
  constructor(public readonly images: UpdateFiles[] | null | undefined) {}
}
