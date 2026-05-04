import { Injectable, PipeTransform } from '@nestjs/common';
import { GetResourceQueryDto } from './get-resource-query.dto';

@Injectable()
export class ParseResourceQueryPipe implements PipeTransform<GetResourceQueryDto, GetResourceQueryDto> {
  transform(query: GetResourceQueryDto): GetResourceQueryDto {
    const raw = query as any;

    if (!query.filters) {
      const name = raw['filters[name]'];
      const code = raw['filters[code]'];
      const type = raw['filters[type]'];

      if (name || code || type) {
        query.filters = { name, code, type };
      }

    }

    return query;
  }
}
