import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';
import { trace } from '../trace';

// Custom GLOBAL pipe: trims spaces from every string in the request body (so "  Rafi " becomes "Rafi").
// It runs BEFORE ValidationPipe, so validation sees the cleaned data.
@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body' || typeof value !== 'object' || value === null) return value;
    trace('5 PIPE (trim)', 'trimming body strings');
    return this.trim(value);
  }

  private trim(v: any): any {
    if (typeof v === 'string') return v.trim();
    if (Array.isArray(v)) return v.map((x) => this.trim(x));
    if (v && typeof v === 'object') {
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, this.trim(x)]));
    }
    return v;
  }
}
