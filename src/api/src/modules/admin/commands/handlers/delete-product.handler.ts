import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeleteProductCommand } from '../impl/delete-product.command';
import { Product } from '../../entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { DeleteDocumentCommand } from '../../../catalog/commands/impl/delete-document.command';
import { elasticDocumentId } from '../../../catalog/services/elastic.service';
import { ProductImage } from '../../entities/product-images.entity';
import { ProductService } from '../../services/product.service';
import { getDetailsErrorUtil } from '../../../../common/utils/error.utils';

@CommandHandler(DeleteProductCommand)
export class DeleteProductHandler implements ICommandHandler<DeleteProductCommand> {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly repoImages: Repository<ProductImage>,

    private readonly commandBus: CommandBus,
    private readonly productService: ProductService,
  ) {}

  /**
   * Удаляет продукт из БД, документ из Elasticsearch и файлы изображений.
   * @param command — команда с id продукта
   */
  async execute(command: DeleteProductCommand) {
    try {
      const product = await this.repo.findOneBy({ id: command.id });
      const productImages = await this.repoImages.find({
        where: { productId: command.id },
      });
      const imagePaths = productImages.map((image) => image.path);

      if (!product) {
        await this.productService.clearProductImages(command.id, imagePaths);
        throw new NotFoundException(`Product with id ${command.id} not found`);
      }

      await this.repo.remove(product);
      await this.commandBus.execute(
        new DeleteDocumentCommand(elasticDocumentId('element', command.id)),
      );
      await this.productService.clearProductImages(command.id, imagePaths);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException({
        success: false,
        message: 'Failed to delete product',
        details: getDetailsErrorUtil(error),
      });
    }
  }
}
