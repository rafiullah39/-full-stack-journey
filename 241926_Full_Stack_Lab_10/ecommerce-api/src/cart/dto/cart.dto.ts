import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { SIZES } from '../../common/constants';

export class AddToCartDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsIn(SIZES, { message: `size must be one of: ${SIZES.join(', ')}` })
  @IsOptional()
  size?: string;
}

export class UpdateQtyDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsIn(SIZES, { message: `size must be one of: ${SIZES.join(', ')}` })
  size: string;

  @IsInt({ message: 'qty must be a whole number (0 removes the item)' })
  @Min(0)
  qty: number;
}

export class ChangeSizeDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsIn(SIZES)
  size: string;

  @IsIn(SIZES)
  newSize: string;
}
