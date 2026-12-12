import { IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDto {
  @IsIn(['Dikembalikan'], { message: 'Status harus Dikembalikan' })
  status;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;
}