import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  cat: string;

  @IsString()
  @IsOptional()
  tag?: string;

  @IsInt({ message: 'price must be a whole number (Rs.)' })
  @Min(1)
  price: number;

  @IsString()
  @IsNotEmpty()
  desc: string;

  @IsString()
  @IsOptional()
  img?: string;
}
