import { Transform, Type } from 'class-transformer';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, ValidateIf, ValidateNested } from 'class-validator';
import { PAYMENT_METHODS } from '../../common/constants';

export class CardDto {
  // "4111 1111 1111 1111" -> "4111111111111111" before validation
  @Transform(({ value }) => String(value ?? '').replace(/\s/g, ''))
  @Matches(/^\d{16}$/, { message: 'Card number must be 16 digits.' })
  number: string;

  @IsString()
  @IsNotEmpty({ message: 'Enter the name on the card.' })
  name: string;

  @Matches(/^(0[1-9]|1[0-2])\/\d{2}$/, { message: 'Expiry must be in MM/YY format.' })
  expiry: string;

  @Matches(/^\d{3,4}$/, { message: 'Enter a valid CVV.' })
  cvv: string;
}

export class CheckoutDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @Matches(/^[0-9+\-\s]{10,15}$/, { message: 'Enter a valid phone number.' })
  phone: string;

  @IsEmail({}, { message: 'Enter a valid email address.' })
  email: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsOptional()
  zip?: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsOptional()
  note?: string;

  @IsIn(PAYMENT_METHODS, { message: `paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}` })
  @IsOptional()
  paymentMethod?: string;

  // card details are only checked when paymentMethod is "Card"
  @ValidateIf((o) => o.paymentMethod === 'Card')
  @ValidateNested()
  @Type(() => CardDto)
  card?: CardDto;
}
