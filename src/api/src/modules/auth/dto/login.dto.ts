import { IsEmail, IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'test@mai.ru', description: 'email' })
  email: string;

  @IsNotEmpty()
  @ApiProperty({ example: '23121dqwe', description: 'password' })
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
