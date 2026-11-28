import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { SIZES } from '../constants';

// Custom PARAMETER pipe: used like @Param('size', ParseSizePipe). Accepts "m" or "M", returns "M".
@Injectable()
export class ParseSizePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const size = String(value).toUpperCase();
    if (!SIZES.includes(size)) throw new BadRequestException(`Size must be one of: ${SIZES.join(', ')}`);
    return size;
  }
}
