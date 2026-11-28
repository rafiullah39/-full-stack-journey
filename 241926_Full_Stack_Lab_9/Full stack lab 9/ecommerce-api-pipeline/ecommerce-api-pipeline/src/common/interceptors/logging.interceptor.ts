import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { trace } from '../trace';

// STAGE 4 + 7 - INTERCEPTOR: wraps the handler. Code BEFORE next.handle() runs before pipes/controller,
// code inside tap() runs AFTER the controller returns.
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const name = `${context.getClass().name}.${context.getHandler().name}()`;
    const started = Date.now();
    trace('4 INTERCEPTOR (before)', `about to run ${name}`);
    return next
      .handle()
      .pipe(tap(() => trace('7 INTERCEPTOR (after)', `${name} finished in ${Date.now() - started}ms`)));
  }
}
