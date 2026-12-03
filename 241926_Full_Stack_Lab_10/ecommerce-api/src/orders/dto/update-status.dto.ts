import { IsIn } from 'class-validator';
import { ORDER_STATUSES } from '../../common/constants';

export class UpdateStatusDto {
  @IsIn(ORDER_STATUSES, { message: `status must be one of: ${ORDER_STATUSES.join(', ')}` })
  status: string;
}
