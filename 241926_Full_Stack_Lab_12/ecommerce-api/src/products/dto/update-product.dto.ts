import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class UpdateProductDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  cat?: string;

  @IsString()
  @IsOptional()
  tag?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  price?: number;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  desc?: string;

  @IsString()
  @IsOptional()
  img?: string;
}
