import { SectionService } from './section.service';
import { ProductService } from './product.service';
import { IndexSearchService } from './index-search.service';
import { CsvImportService } from './csv-import.service';
import { ImportProgressService } from './import-progress.service';
import { CryptoService } from '../../auth/services/crypto.service';
export const services = [
  SectionService,
  ProductService,
  IndexSearchService,
  CsvImportService,
  ImportProgressService,
  CryptoService,
];
