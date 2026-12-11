import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @ValidateIf((o) => !o.bookIds || o.bookIds.length === 0)
  @IsString()
  bookId?: string;

  @ValidateIf((o) => !o.bookId)
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  bookIds?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
