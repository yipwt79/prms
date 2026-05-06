import { Injectable, PipeTransform } from '@nestjs/common';
import { GetResourceTrackingQueryDto } from './get-resource-tracking-query.dto';

@Injectable()
export class ParseResourceTrackingQueryPipe implements PipeTransform<GetResourceTrackingQueryDto, GetResourceTrackingQueryDto> {
  transform(query: GetResourceTrackingQueryDto): GetResourceTrackingQueryDto {
    const raw = query as any;

    if (!query.filters) {
      const status = raw['filters[status]'];
      const userId = raw['filters[userId]'];
      const resourceId = raw['filters[resourceId]'];

      if (status || userId || resourceId) {
        query.filters = { status, userId, resourceId };
      }

    }

    return query;
  }
}
