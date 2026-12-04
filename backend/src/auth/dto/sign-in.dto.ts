import { IsEmail, IsString, MaxLength } from 'class-validator';
import { NormalizeEmail } from '../../common/decorators/normalize-email.decorator';

export class SignInDto {
  @NormalizeEmail()
  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(128)
  password: string;
}
