import { Injectable, PipeTransform } from '@nestjs/common';
import { GetUsersQueryDto } from './get-users-query.dto';

@Injectable()
export class ParseUsersQueryPipe implements PipeTransform<GetUsersQueryDto, GetUsersQueryDto> {
  transform(query: GetUsersQueryDto): GetUsersQueryDto {
    const raw = query as any;

    if (!query.filters) {
      const fullName = raw['filters[fullName]'];
      const passengerLevel = raw['filters[passengerLevel]'];

      if (fullName || passengerLevel) {
        query.filters = { fullName, passengerLevel };
      }
    }

    return query;
  }
}
