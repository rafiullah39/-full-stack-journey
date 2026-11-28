import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class AddReviewDto {
  @IsInt({ message: 'rating must be a whole number from 1 to 5' })
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  comment: string;
}
