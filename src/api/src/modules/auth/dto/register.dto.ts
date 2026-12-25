import { IsEmail, IsNotEmpty, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PASSWORD_MIN_LENGTH } from '../../../common/constants/security.constants';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'test@mail.ru', description: 'Почта' })
  email: string;

  @IsNotEmpty()
  @MinLength(PASSWORD_MIN_LENGTH)
  @Matches(/[A-Za-z]/, { message: 'Password must contain a letter' })
  @Matches(/\d/, { message: 'Password must contain a digit' })
  @ApiProperty({ example: 'abc*1234', description: 'Пароль' })
  password: string;

  @IsUUID()
  @ApiProperty({ description: 'id выданной капчи' })
  captchaId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(16)
  @ApiProperty({ example: 'A7K2P', description: 'ответ на капчу' })
  captcha: string;
}
