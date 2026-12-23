import { SearchService } from './search.service';
import { ElasticService } from './elastic.service';
import { ReindexProgressService } from './reindex-progress.service';

export const services = [SearchService, ElasticService, ReindexProgressService];
