import { Transform } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateLoanDto {
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined ? undefined : Number(value))
  @IsInt({ message: 'Buku wajib dipilih' })
  @Min(1, { message: 'Buku wajib dipilih' })
  book_id;
}