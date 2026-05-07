import { Injectable, PipeTransform } from '@nestjs/common';
import { GetUsersQueryDto } from './get-users-query.dto';

@Injectable()
export class ParseUsersQueryPipe implements PipeTransform<GetUsersQueryDto, GetUsersQueryDto> {
  transform(query: GetUsersQueryDto): GetUsersQueryDto {
    const raw = query as any;

    if (!query.filters) {
      const fullName = raw['filters[fullName]'];
      const passengerLevel = raw['filters[passengerLevel]'];
      const role = raw['filters[role]'];

      if (fullName || passengerLevel || role) {
        query.filters = { fullName, passengerLevel, role };
      }
    }

    return query;
  }
}
