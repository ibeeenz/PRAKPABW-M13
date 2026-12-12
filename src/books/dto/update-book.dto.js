import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toNumber = ({ value }) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  author;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  publisher;

  @IsOptional()
  @Transform(toNumber)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  @Min(1000, { message: 'Tahun terbit tidak valid' })
  @Max(2100, { message: 'Tahun terbit tidak valid' })
  published_year;

  @IsOptional()
  @Transform(toNumber)
  @IsInt({ message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok tidak boleh negatif' })
  stock;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  description;

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  // Bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}