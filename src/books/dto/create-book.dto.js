import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
// FormData mengirim angka sebagai teks, jadi diubah ke angka dulu
const toNumber = ({ value }) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  author;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  publisher;

  @Transform(toNumber)
  @IsInt({ message: 'Tahun terbit wajib diisi dengan angka' })
  @Min(1000, { message: 'Tahun terbit tidak valid' })
  @Max(2100, { message: 'Tahun terbit tidak valid' })
  published_year;

  @Transform(toNumber)
  @IsInt({ message: 'Stok wajib diisi dengan angka' })
  @Min(0, { message: 'Stok tidak boleh negatif' })
  stock;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  description;
}